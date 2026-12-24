#!/usr/bin/env node
// Captures a real headless screenshot of Obsidian with a given theme folder.
// Usage:
//   node scripts/obsidian-preview.mjs [options] "<path to theme folder>" <output.png>
// Options:
//   --mode reading|live   reading view (the default) or live-preview editing
//   --light               light mode instead of dark
//   --level <name>        a level of Phiolet: deep, between, phiolet, light, lighter, day or haze.
//                         Without it the theme shows its default. Day and haze turn on light mode.
//   --size <W>x<H>        window size, 1200x760 by default. The picture has twice as many pixels.
//   --scroll <pixels>     scroll the note down before the capture
//   --command <id>        run an Obsidian command before the capture, for example
//                         app:open-settings or command-palette:open
// obsidian/screenshot.png, the small picture for the theme store, is two captures of 700x520, one
// with --level phiolet and one with --level day, each cut to the note and scaled to 256x288.
// The script needs Obsidian installed. Set OBSIDIAN_ELECTRON and OBSIDIAN_ASAR if the
// Electron binary and Obsidian's app.asar are not at the paths below. The vault, the settings and
// the profile are throwaway copies in the temporary folder (TMPDIR), and nothing opens on the desktop.

import { spawn } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SAMPLE_VAULT_SRC = join(SCRIPT_DIR, 'obsidian-vault');
const ELECTRON_BIN = process.env.OBSIDIAN_ELECTRON || 'electron43';
const OBSIDIAN_ASAR = process.env.OBSIDIAN_ASAR || '/usr/lib/obsidian/app.asar';

const DEFAULT_WIDTH = 1200;
const DEFAULT_HEIGHT = 760;
const DEFAULT_SIZE = `${DEFAULT_WIDTH}x${DEFAULT_HEIGHT}`;
const SCALE = 2;
const MAIN_NOTE = 'Bar element.md';
const VAULT_NAME = 'FEM Notes';

// The class that the Style Settings plugin puts on <body> for each level of Phiolet.
const LEVELS = {
  deep: 'phiolet-dark-deep',
  between: 'phiolet-dark-between',
  phiolet: 'phiolet-dark-default',
  light: 'phiolet-dark-light',
  lighter: 'phiolet-dark-lighter',
  day: 'phiolet-light-day',
  haze: 'phiolet-light-haze',
};

const USAGE =
  'Usage: node scripts/obsidian-preview.mjs [--mode reading|live] [--light] [--level <name>] [--size <W>x<H>] [--scroll <pixels>] [--command <id>] "<theme-folder>" <output.png>';

function parseArgs(argv) {
  let mode = 'reading';
  let scroll = 0;
  let command = null;
  let light = false;
  let level = null;
  let size = DEFAULT_SIZE;
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--mode') {
      mode = argv[++i];
    } else if (arg.startsWith('--mode=')) {
      mode = arg.slice('--mode='.length);
    } else if (arg === '--scroll') {
      scroll = Number(argv[++i]);
    } else if (arg === '--command') {
      command = argv[++i];
    } else if (arg === '--light') {
      light = true;
    } else if (arg === '--level') {
      level = argv[++i];
    } else if (arg === '--size') {
      size = argv[++i];
    } else if (arg === '-h' || arg === '--help') {
      console.log(USAGE);
      process.exit(0);
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (mode !== 'reading' && mode !== 'live') {
    throw new Error(`Invalid --mode "${mode}". Expected "reading" or "live".`);
  }
  if (!Number.isFinite(scroll) || scroll < 0) {
    throw new Error('Invalid --scroll. Expected a number of pixels.');
  }
  if (level !== null && !Object.hasOwn(LEVELS, level)) {
    throw new Error(`Invalid --level "${level}". Expected one of: ${Object.keys(LEVELS).join(', ')}.`);
  }
  const levelClass = level && LEVELS[level];
  const lightLevel = Boolean(levelClass?.startsWith('phiolet-light-'));
  if (light && level && !lightLevel) {
    throw new Error(`--level ${level} is a dark level, so it does not go with --light.`);
  }
  const [, width, height] = (/^(\d+)x(\d+)$/.exec(size) ?? []).map(Number);
  if (!width || !height) {
    throw new Error(`Invalid --size "${size}". Expected a width and a height, for example ${DEFAULT_SIZE}.`);
  }
  if (positional.length !== 2) {
    throw new Error(USAGE);
  }
  const themeDir = resolve(positional[0]);
  const outputPath = resolve(positional[1]);
  if (!existsSync(themeDir) || !statSync(themeDir).isDirectory()) {
    throw new Error(`Theme folder not found: ${themeDir}`);
  }
  if (!existsSync(join(themeDir, 'theme.css'))) {
    throw new Error(`theme.css not found in: ${themeDir}`);
  }
  if (!existsSync(join(themeDir, 'manifest.json'))) {
    throw new Error(`manifest.json not found in: ${themeDir}`);
  }
  if (!existsSync(SAMPLE_VAULT_SRC) || !statSync(SAMPLE_VAULT_SRC).isDirectory()) {
    throw new Error(`Sample vault directory not found: ${SAMPLE_VAULT_SRC}`);
  }
  return {
    mode,
    scroll,
    command,
    light: light || lightLevel,
    levelClass,
    width,
    height,
    themeDir,
    themeName: basename(themeDir),
    outputPath,
  };
}

function getFreePort() {
  return new Promise((resolvePort, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolvePort(port)));
    });
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchJsonWithTimeout(url, timeoutMs = 2000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function waitForPageTarget(port, child, timeoutMs = 25000) {
  const deadline = Date.now() + timeoutMs;
  let lastTargets = [];
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Obsidian exited early with code ${child.exitCode}`);
    }
    try {
      const targets = await fetchJsonWithTimeout(`http://127.0.0.1:${port}/json/list`, 1500);
      lastTargets = targets;
      const page = targets.find(
        (t) =>
          t.type === 'page' &&
          t.webSocketDebuggerUrl &&
          (t.url.startsWith('app://obsidian.md') || t.url.includes('index.html'))
      );
      if (page) return page;
    } catch {
      // CDP endpoint not ready yet
    }
    await sleep(150);
  }
  throw new Error(
    `Timed out waiting for Obsidian page target on port ${port}. Last targets: ${JSON.stringify(lastTargets)}`
  );
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
  }

  connect(timeoutMs = 10000) {
    return new Promise((res, rej) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      const timer = setTimeout(() => {
        ws.close();
        rej(new Error(`Timed out connecting to CDP WebSocket: ${this.wsUrl}`));
      }, timeoutMs);

      ws.addEventListener('open', () => {
        clearTimeout(timer);
        res();
      });
      ws.addEventListener('error', (ev) => {
        clearTimeout(timer);
        rej(new Error(`CDP WebSocket error: ${ev.message || 'unknown'}`));
      });
      ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: pRes, reject: pRej, timer: pTimer } = this.pending.get(msg.id);
          clearTimeout(pTimer);
          this.pending.delete(msg.id);
          if (msg.error) {
            pRej(new Error(`CDP error (${msg.error.code}): ${msg.error.message}`));
          } else {
            pRes(msg.result);
          }
        }
      });
      ws.addEventListener('close', () => {
        for (const [, { reject: pRej, timer: pTimer }] of this.pending) {
          clearTimeout(pTimer);
          pRej(new Error('CDP WebSocket closed'));
        }
        this.pending.clear();
      });
    });
  }

  send(method, params = {}, timeoutMs = 15000) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error(`CDP WebSocket not open when calling ${method}`));
    }
    const id = this.nextId++;
    return new Promise((res, rej) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rej(new Error(`CDP call timed out (${timeoutMs}ms): ${method}`));
      }, timeoutMs);
      this.pending.set(id, { resolve: res, reject: rej, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression, { awaitPromise = true, timeoutMs = 15000 } = {}) {
    const result = await this.send(
      'Runtime.evaluate',
      { expression, returnByValue: true, awaitPromise },
      timeoutMs
    );
    if (result.exceptionDetails) {
      const desc =
        result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        JSON.stringify(result.exceptionDetails);
      throw new Error(`Page evaluation error: ${desc}`);
    }
    return result.result?.value;
  }

  close() {
    if (this.ws && this.ws.readyState <= WebSocket.OPEN) {
      this.ws.close();
    }
  }
}

async function waitForCondition(fn, description, timeoutMs = 20000, intervalMs = 150) {
  const deadline = Date.now() + timeoutMs;
  let lastResult;
  while (Date.now() < deadline) {
    lastResult = await fn();
    if (lastResult && lastResult.ok) return lastResult;
    await sleep(intervalMs);
  }
  throw new Error(
    `Timed out waiting for ${description} (${timeoutMs}ms). Last state: ${JSON.stringify(lastResult)}`
  );
}

function buildTempVault(tmpRoot, themeDir, themeName, mode, colorScheme) {
  const userDataDir = join(tmpRoot, 'user-data');
  const xdgConfig = join(tmpRoot, 'xdg-config');
  const xdgCache = join(tmpRoot, 'xdg-cache');
  const xdgState = join(tmpRoot, 'xdg-state');
  const tmpDir = join(tmpRoot, 'tmp');
  const vaultDir = join(tmpRoot, VAULT_NAME);
  const obsidianDir = join(vaultDir, '.obsidian');
  const themeDest = join(obsidianDir, 'themes', themeName);

  mkdirSync(userDataDir, { recursive: true });
  mkdirSync(xdgConfig, { recursive: true });
  mkdirSync(xdgCache, { recursive: true });
  mkdirSync(xdgState, { recursive: true });
  mkdirSync(tmpDir, { recursive: true });
  mkdirSync(themeDest, { recursive: true });

  cpSync(SAMPLE_VAULT_SRC, vaultDir, { recursive: true });
  cpSync(themeDir, themeDest, { recursive: true });

  writeFileSync(
    join(obsidianDir, 'appearance.json'),
    JSON.stringify({ cssTheme: themeName, theme: colorScheme }, null, 2)
  );

  writeFileSync(
    join(obsidianDir, 'app.json'),
    JSON.stringify(
      {
        showInlineTitle: false,
        livePreview: true,
        readableLineLength: true,
        defaultViewMode: mode === 'live' ? 'source' : 'preview',
        promptDelete: false,
        settingsPopoutWindow: false,
      },
      null,
      2
    )
  );

  writeFileSync(
    join(userDataDir, 'obsidian.json'),
    JSON.stringify(
      {
        vaults: {
          preview000000001: {
            path: vaultDir,
            ts: Date.now(),
            open: true,
          },
        },
        updateDisabled: true,
      },
      null,
      2
    )
  );

  return { userDataDir, xdgConfig, xdgCache, xdgState, tmpDir, vaultDir };
}

async function stopProcessGroup(child) {
  if (!child || !child.pid) return;
  const waitForExit = (ms) =>
    new Promise((resolveExit) => {
      if (child.exitCode !== null) return resolveExit(true);
      const onExit = () => {
        clearTimeout(timer);
        resolveExit(true);
      };
      const timer = setTimeout(() => {
        child.off('exit', onExit);
        resolveExit(false);
      }, ms);
      child.once('exit', onExit);
    });

  const killGroup = (signal) => {
    try {
      process.kill(-child.pid, signal);
    } catch {
      try {
        child.kill(signal);
      } catch {
        // already exited
      }
    }
  };

  if (child.exitCode === null) {
    killGroup('SIGTERM');
    if (!(await waitForExit(3000))) {
      killGroup('SIGKILL');
      await waitForExit(2000);
    }
  } else {
    // Ensure any lingering subprocesses in the group are also terminated.
    killGroup('SIGKILL');
  }
}

async function main() {
  const { mode, scroll, command, light, levelClass, width, height, themeDir, themeName, outputPath } =
    parseArgs(process.argv.slice(2));
  // Obsidian's own names for the two base colour schemes, and the class each one puts on <body>.
  const colorScheme = light ? 'moonstone' : 'obsidian';
  const modeClass = light ? 'theme-light' : 'theme-dark';
  const tmpRoot = mkdtempSync(join(tmpdir(), 'obsidian-preview-'));
  let child = null;
  let cdp = null;
  let stderrBuf = '';
  let cleanedUp = false;

  const cleanup = async () => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (cdp) {
      try {
        cdp.close();
      } catch {
        // ignore
      }
      cdp = null;
    }
    if (child) {
      await stopProcessGroup(child);
      child = null;
    }
    try {
      rmSync(tmpRoot, { recursive: true, force: true });
    } catch {
      // ignore
    }
  };

  const onSignal = (sig) => {
    cleanup().finally(() => process.exit(128 + (sig === 'SIGINT' ? 2 : 15)));
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  try {
    const { userDataDir, xdgConfig, xdgCache, xdgState, tmpDir } = buildTempVault(
      tmpRoot,
      themeDir,
      themeName,
      mode,
      colorScheme
    );
    const port = await getFreePort();

    // Strip display variables so Electron cannot possibly connect to a desktop session,
    // and strip ELECTRON_RUN_AS_NODE in case a parent Electron host set it.
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    delete env.ELECTRON_NO_ASAR;
    delete env.WAYLAND_DISPLAY;
    delete env.DISPLAY;
    delete env.XAUTHORITY;
    delete env.HYPRLAND_INSTANCE_SIGNATURE;
    delete env.SWAYSOCK;
    env.XDG_CONFIG_HOME = xdgConfig;
    env.XDG_CACHE_HOME = xdgCache;
    env.XDG_STATE_HOME = xdgState;
    env.TMPDIR = tmpDir; // Electron leaves small folders behind here
    env.ELECTRON_OZONE_PLATFORM_HINT = 'headless';

    const args = [
      OBSIDIAN_ASAR,
      '--ozone-platform=headless',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1',
      `--user-data-dir=${userDataDir}`,
      `--remote-debugging-port=${port}`,
    ];

    child = spawn(ELECTRON_BIN, args, {
      env,
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString();
      if (stderrBuf.length > 8000) stderrBuf = stderrBuf.slice(-8000);
    });

    const target = await waitForPageTarget(port, child, 25000);
    cdp = new CDPClient(target.webSocketDebuggerUrl);
    await cdp.connect(10000);

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    // Wait for Obsidian workspace to finish initialising.
    await waitForCondition(
      () =>
        cdp.eval(`(() => {
          if (typeof app === 'undefined' || !app || !app.workspace) return { ok: false, stage: 'no-app' };
          return {
            ok: Boolean(app.workspace.layoutReady),
            stage: 'workspace',
            url: location.href,
            title: document.title,
          };
        })()`),
      'Obsidian workspace layoutReady',
      25000
    );

    // Resize the Electron window (if accessible) and enforce exact CSS viewport + DPR via CDP.
    await cdp.eval(`(() => {
      try {
        const remote = require('@electron/remote');
        const win = remote.getCurrentWindow();
        win.setContentSize(${width}, ${height});
      } catch {
        // Fallback to CDP metrics override alone
      }
      return true;
    })()`);

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: SCALE,
      mobile: false,
    });

    // Dismiss any startup/trust modal, set theme, mode and level, configure sidebars, and open sample note.
    await cdp.eval(`(async () => {
      for (const btn of document.querySelectorAll('.modal-container .modal-close-button')) {
        btn.click();
      }
      for (const notice of document.querySelectorAll('.notice')) {
        notice.remove();
      }

      if (app.customCss && app.customCss.theme !== ${JSON.stringify(themeName)}) {
        app.customCss.setTheme(${JSON.stringify(themeName)});
      }
      if (!document.body.classList.contains(${JSON.stringify(modeClass)})) {
        app.changeTheme?.(${JSON.stringify(colorScheme)});
        app.setTheme?.(${JSON.stringify(colorScheme)});
      }
      const levelClass = ${JSON.stringify(levelClass)};
      if (levelClass) document.body.classList.add(levelClass);

      app.workspace.leftSplit?.expand?.();
      app.workspace.rightSplit?.collapse?.();
      const explorerLeaf = app.workspace.getLeavesOfType('file-explorer')[0];
      if (explorerLeaf) {
        app.workspace.revealLeaf(explorerLeaf);
      }

      const file = app.vault.getAbstractFileByPath(${JSON.stringify(MAIN_NOTE)});
      if (!file) throw new Error('Main note not found in vault: ' + ${JSON.stringify(MAIN_NOTE)});

      const leaf = app.workspace.getLeaf(false);
      await leaf.openFile(file, {
        active: true,
        state: {
          mode: ${JSON.stringify(mode === 'live' ? 'source' : 'preview')},
          source: false,
        },
      });

      // Expand the Elements folder in the file explorer so child notes are visible.
      if (explorerLeaf?.view?.fileItems) {
        const folderItem = explorerLeaf.view.fileItems['Elements'];
        if (folderItem && folderItem.collapsed) {
          folderItem.setCollapsed(false, false);
        }
      }

      if (${JSON.stringify(mode === 'reading')}) {
        const scroller = leaf.view?.previewMode?.renderer?.sizerEl?.parentElement
          || document.querySelector('.markdown-preview-view');
        if (scroller) scroller.scrollTop = 0;
        document.activeElement?.blur?.();
      } else {
        // Place cursor inside the Python block so the H1 heading stays rendered cleanly
        // while live-preview active-line styling is visible.
        const editor = leaf.view?.editor;
        if (editor) {
          const lineCount = editor.lineCount();
          for (let i = 0; i < lineCount; i++) {
            if (editor.getLine(i).includes('k = self.E * self.A / self.L')) {
              editor.setCursor({ line: i, ch: 8 });
              break;
            }
          }
        }
        const scroller = document.querySelector('.cm-scroller');
        if (scroller) scroller.scrollTop = 0;
      }

      return true;
    })()`);

    // Wait until theme CSS, fonts, sidebars, note DOM, syntax highlighting, MathJax CHTML CSS,
    // and CSS animations have all finished.
    await waitForCondition(
      () =>
        cdp.eval(`(async () => {
          await document.fonts.ready;
          const mode = ${JSON.stringify(mode)};
          const themeName = ${JSON.stringify(themeName)};

          const themeOk = app.customCss?.theme === themeName
            && document.body.classList.contains(${JSON.stringify(modeClass)})
            && Boolean(app.customCss?.styleEl?.textContent?.trim()?.length);

          const leftEl = document.querySelector('.workspace-split.mod-left-split');
          const rightCollapsed = Boolean(app.workspace.rightSplit?.collapsed);
          const leftVisible = Boolean(leftEl && leftEl.getBoundingClientRect().width >= 150 && !app.workspace.leftSplit?.collapsed);
          const explorerItems = document.querySelectorAll('.nav-file-title, .nav-folder-title').length;

          const modals = document.querySelectorAll('.modal-container').length;
          if (modals > 0) {
            for (const btn of document.querySelectorAll('.modal-container .modal-close-button')) btn.click();
          }

          let contentOk = false;
          let details = {};

          const checkMath = (root) => {
            const mathRendered = root?.querySelectorAll('mjx-container mjx-math, mjx-container svg').length || 0;
            const chtmlUsed = Boolean(root?.querySelector('mjx-container[jax="CHTML"]'));
            const mjxStyle = document.getElementById('MJX-CHTML-styles');
            const mathCssReady = !chtmlUsed || Boolean(mjxStyle && mjxStyle.textContent.length > 1000);
            const fracEl = root?.querySelector('mjx-frac');
            const fracStyled = !fracEl || getComputedStyle(fracEl).display === 'inline-block';
            return { mathRendered, mathCssReady, fracStyled };
          };

          if (mode === 'reading') {
            const view = document.querySelector('.markdown-preview-view');
            const h1 = Boolean(view?.querySelector('h1'));
            const h4 = Boolean(view?.querySelector('h4'));
            const codeTokens = view?.querySelectorAll('pre code .token').length || 0;
            const callout = Boolean(view?.querySelector('.callout'));
            const table = Boolean(view?.querySelector('table'));
            const checkbox = Boolean(view?.querySelector('input[type="checkbox"]'));
            const mathEls = view?.querySelectorAll('.math').length || 0;
            const math = checkMath(view);
            details = { hasView: Boolean(view), h1, h4, codeTokens, callout, table, checkbox, mathEls, ...math };
            // Obsidian only renders the sections near the window, so a low window has no end of the note.
            const wholeNote = ${height < DEFAULT_HEIGHT} || (h4 && callout && table && checkbox);
            contentOk = Boolean(
              view && h1 && codeTokens >= 5 && wholeNote &&
              mathEls >= 1 && math.mathRendered >= mathEls &&
              math.mathCssReady && math.fracStyled
            );
          } else {
            const editor = document.querySelector('.markdown-source-view .cm-content');
            const lines = editor?.querySelectorAll('.cm-line').length || 0;
            const codeTokens = editor?.querySelectorAll('.cm-hmd-codeblock').length || 0;
            const math = checkMath(editor);
            details = { hasEditor: Boolean(editor), lines, codeTokens, ...math };
            contentOk = Boolean(
              editor && lines >= 10 && codeTokens >= 1 &&
              math.mathRendered >= 1 && math.mathCssReady && math.fracStyled
            );
          }

          const runningAnims = document.getAnimations
            ? document.getAnimations().filter((a) => {
                if (a.playState !== 'running') return false;
                const timing = a.effect?.getComputedTiming?.();
                return timing ? timing.iterations !== Infinity : true;
              }).length
            : 0;

          const ok = themeOk && leftVisible && rightCollapsed && explorerItems >= 5 && modals === 0 && contentOk && runningAnims === 0;
          return { ok, themeOk, leftVisible, rightCollapsed, explorerItems, modals, runningAnims, details };
        })()`),
      `note render (${mode})`,
      20000,
      200
    );

    // Set the scroll position right before the capture, give Obsidian time to render the
    // sections that scrolled into view, then wait two animation frames for the paint. Obsidian may
    // have reported "Indexing complete" in the meantime, so that notice goes too.
    await cdp.eval(`new Promise((r) => {
      const scroller = document.querySelector(${JSON.stringify(mode === 'reading' ? '.markdown-preview-view' : '.cm-scroller')});
      if (scroller) scroller.scrollTop = ${scroll};
      for (const notice of document.querySelectorAll('.notice')) notice.remove();
      setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), ${scroll > 0 ? 500 : 0});
    })`);

    if (command) {
      const ran = await cdp.eval(`app.commands.executeCommandById(${JSON.stringify(command)})`);
      if (!ran) throw new Error(`Obsidian has no command with the id "${command}"`);
      // Let the modal or view that the command opened finish its opening animation.
      await cdp.eval(`new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 900))`);
    }

    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' }, 20000);
    const pngBytes = Buffer.from(shot.data, 'base64');

    const imgWidth = pngBytes.readUInt32BE(16);
    const imgHeight = pngBytes.readUInt32BE(20);
    if (imgWidth !== width * SCALE || imgHeight !== height * SCALE) {
      throw new Error(
        `Unexpected screenshot dimensions ${imgWidth}x${imgHeight} (expected ${width * SCALE}x${height * SCALE})`
      );
    }

    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, pngBytes);

    // Ask Obsidian to quit cleanly before closing CDP and reaping the process group.
    try {
      await cdp.eval(`(() => { try { require('@electron/remote').app.quit(); } catch {} return true; })()`, {
        timeoutMs: 2000,
      });
    } catch {
      // Expected if CDP closes while Electron quits
    }

    console.log(`Saved ${outputPath} (${imgWidth}x${imgHeight}, ${mode} view, theme "${themeName}"${levelClass ? `, ${levelClass}` : ''})`);
  } catch (err) {
    if (stderrBuf.trim()) {
      console.error('Obsidian stderr tail:\n' + stderrBuf.trim());
    }
    throw err;
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    await cleanup();
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
