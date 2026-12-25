<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo/wordmark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/logo/wordmark-day.svg">
  <img src="assets/logo/wordmark-day.svg" alt="The Phiolet logo: the name with a rainbow P in green, cyan, blue, indigo and violet." width="320">
</picture>

# Phiolet

Phiolet is a high-contrast colour theme for editors, terminals and other apps. Code is coloured in blues and purples on white plain text, with one pale tea green for numbers and constants. The background is a gray with a little ultraviolet in it, and it comes in five darkness levels. There are two light themes as well, called [Phiolet Day](#phiolet-day).

It covers Zed, VS Code, Obsidian, T3 Code, Neovim, Claude Code, Codex, Chromium browsers, Firefox, kitty, fish, bat, btop, eza, fzf, lazygit, micro and Noctalia. [Install](#install) says how to add it to each of them.

![A scan line sweeps across an editor and steps the background through five darkness levels, from Deep to Lighter.](assets/darkness.webp)

## Five darkness levels

In most apps each level is a separate theme in the theme picker, so one install gives you all five. Only the backgrounds change between levels. The text and code colours stay the same.

![One editor window cut into five slanted bands, one for each darkness level.](assets/darkness.png)

| Theme | Editor | Sidebar and panels | Current line | Selection |
|---|---|---|---|---|
| Phiolet Deep | `#16161e` | `#111218` | `#1e1f28` | `#373847` |
| Phiolet Between | `#191a23` | `#14151c` | `#21222d` | `#3a3b4d` |
| Phiolet | `#1c1d28` | `#171821` | `#242532` | `#3e3f54` |
| Phiolet Light | `#242533` | `#1f202b` | `#2d2e3e` | `#41425d` |
| Phiolet Lighter | `#2b2c3d` | `#262734` | `#343548` | `#404260` |

## Colours

![Twelve colour cards: plain text, keywords, functions, strings, types, numbers, comments, punctuation, line numbers, errors, warnings and added lines.](assets/palette.png)

Comments, docstrings, keywords and parameters are italic. Red, amber and a stronger green appear only as status colours: errors, warnings and git changes.

The contrast column gives the WCAG contrast ratio against the editor background, on the darkest level and on the lightest.

| Role | Colour | Contrast, Deep to Lighter |
|---|---|---|
| Plain text | `#ffffff` | 18.0 to 13.7 |
| Punctuation | `#dee0e2` | 13.6 to 10.4 |
| Comments | `#c4c6c8` | 10.5 to 8.0 |
| Keywords | `#87c8ff` | 10.1 to 7.7 |
| Functions, titles and headings | `#dac8ff` | 11.7 to 8.9 |
| Strings | `#98a8ff` | 8.0 to 6.1 |
| Types | `#abf0ff` | 14.3 to 10.9 |
| Numbers, constants, decorators | `#ceecbe` | 14.0 to 10.7 |

## Phiolet Day

Phiolet Day is the light version. It comes in two backgrounds: Phiolet Day is a pale lilac-gray, and Phiolet Day Haze has a stronger lilac tint and less glare.

![Python in Phiolet Day.](assets/phiolet-day.png)

| Theme | Editor | Sidebar and panels | Current line |
|---|---|---|---|
| Phiolet Day | `#eeeff8` | `#e6e6f6` | `#fafafe` |
| Phiolet Day Haze | `#e4e5f4` | `#dcdcee` | `#f1f1fe` |

The current line, the open file, its tab and the bar with its path are lighter than what is around them. The code colours, the grays and most status colours are a little darker in Haze, so that they read about as well there as in Day.

The roles of blue and purple are swapped against the dark themes: keywords are a pastel blue-violet and functions are blue. Near-black text covers most of a light page, so the purple sits on the most frequent coloured word.

![Twelve colour cards for Phiolet Day.](assets/palette-day.png)

| Role | Colour | Contrast, Day and Haze |
|---|---|---|
| Plain text | `#141423` | 15.9 and 14.6 |
| Punctuation | `#3d3a51` | 9.5 and 8.7 |
| Comments | `#66637c`, `#605d77` in Haze | 5.0 and 5.0 |
| Keywords, titles and headings | `#7058d2`, `#684fc8` in Haze | 4.6 and 4.7 |
| Functions | `#0466b3`, `#0264ac` in Haze | 5.2 and 4.9 |
| Strings | `#3b30b6`, `#362bb1` in Haze | 8.0 and 7.9 |
| Types, and code inside Markdown text | `#057073`, `#056a6e` in Haze | 5.1 and 5.1 |
| Numbers, constants, decorators | `#4a7137`, `#456b31` in Haze | 4.9 and 4.9 |

Search matches are teal. A highlight can only be dark with light text where the editor recolours the text on it, and the two editors differ:

- **VS Code** does not recolour a selection, so the selection there is a light lilac with the code colours kept. It turns grayer while you type in another panel. Search matches are teal with dark text, because the results list of the Search view uses the same background and keeps its own text colour. The match you are on has to follow them, because versions before 1.145 swap the two text colours. Other occurrences of the same word have a pale fill and a faint violet outline, and matching brackets a solid outline. Pairs of brackets have deeper versions of the code colours.
- **Zed** has no text colour for highlights in a theme. It lightens text that sits on a dark highlight by itself, so search matches are a teal dark enough for white text, and the match you are on is a vivid violet. The selection is a pale see-through purple, and with Zed's default settings the code on it keeps its colours. The setting `minimum_contrast_for_highlights` changes both. At its default, `45`, text on a search match has a contrast of about 3 to 1. At `75` it has about 5 to 1, but Zed then also turns selected text almost black. In its terminal panel Zed does not lighten the text on a highlight. Plain text there has a contrast of 3.3 to 1 on a search match and 3 to 1 on the match you are on, and coloured words are hard to read until you clear the search. A theme cannot change that.

<details>
<summary>More Phiolet Day screenshots</summary>

![TypeScript in Phiolet Day.](assets/phiolet-day-typescript.png)
![Python in Phiolet Day Haze.](assets/phiolet-day-haze.png)

</details>

## Screenshots

The first images are renders, not captures of an editor. The code is highlighted by [Shiki](https://shiki.style) with the VS Code theme file from this repository, inside a drawn editor window. The font is Dank Mono.

![Python in Phiolet Between.](assets/phiolet-between.png)

![TypeScript in Phiolet Between.](assets/phiolet-between-typescript.png)

<details>
<summary>All five levels</summary>

![Phiolet Deep.](assets/phiolet-deep.png)
![Phiolet Between.](assets/phiolet-between.png)
![Phiolet.](assets/phiolet.png)
![Phiolet Light.](assets/phiolet-light.png)
![Phiolet Lighter.](assets/phiolet-lighter.png)

</details>

### In the apps

These are captures of the apps themselves, each in the theme called Phiolet and in Phiolet Day.

![Zed with Phiolet: Python code beside the file tree.](assets/zed-dark.png)

![The same window in Phiolet Day.](assets/zed-day.png)

<details>
<summary>VS Code</summary>

The captures show VSCodium, the free build of VS Code.

![VSCodium with Phiolet: Python code, the file tree with git colours and a terminal.](assets/vscode-dark.png)
![The same window in Phiolet Day.](assets/vscode-day.png)

</details>

<details>
<summary>Obsidian</summary>

[`scripts/obsidian-preview.mjs`](scripts/obsidian-preview.mjs) takes these pictures. It opens the sample notes in `scripts/obsidian-vault/` in Obsidian.

![A note in Obsidian with Phiolet: lilac headings, indigo tags, blue links, a callout and a Python code block.](assets/obsidian-phiolet.png)
![The same note in Phiolet Day.](assets/obsidian-phiolet-day.png)
![The same note in Phiolet Day Haze.](assets/obsidian-phiolet-day-haze.png)
![The lower half of the note in Phiolet Between: the code block, a table, a blockquote and a task list.](assets/obsidian-phiolet-between-lower.png)

The other dark levels:

![Phiolet Deep.](assets/obsidian-phiolet-deep.png)
![Phiolet Between.](assets/obsidian-phiolet-between.png)
![Phiolet Light.](assets/obsidian-phiolet-light.png)
![Phiolet Lighter.](assets/obsidian-phiolet-lighter.png)

</details>

<details>
<summary>Neovim</summary>

![LazyVim with Phiolet: the file explorer, TypeScript code and the completion menu with its documentation.](assets/nvim-dark.png)
![The same window in Phiolet Day.](assets/nvim-day.png)

</details>

<details>
<summary>Terminal</summary>

![A kitty window split in four, with Phiolet: fish with a file listing from eza, micro, lazygit, and fzf with a preview from bat.](assets/terminal-dark.png)
![The same window in Phiolet Day.](assets/terminal-day.png)

</details>

<details>
<summary>Claude Code</summary>

![Claude Code with Phiolet: a change to a Python file and the question whether to make it.](assets/claude-code-dark.png)
![The same screen in Phiolet Day.](assets/claude-code-day.png)

</details>

<details>
<summary>Browser</summary>

![Chromium with Phiolet: four tabs, the address bar and the bookmarks bar around a page.](assets/browser-dark.png)
![The same window in Phiolet Day.](assets/browser-day.png)

</details>

## Install

Phiolet is not in any theme store yet, so it installs from this repository. The steps for Zed, VS Code, Obsidian and T3 Code are below. The other apps have a README of their own:

| App | Themes | Instructions |
|---|---|---|
| Neovim | all seven | [nvim](nvim/README.md) |
| Claude Code | Phiolet and both light themes | [claude-code](claude-code/README.md) |
| Codex | Phiolet and both light themes | [extras/codex](extras/codex/README.md) |
| Chrome, Chromium, Helium | all seven | [extras/chromium](extras/chromium/README.md) |
| Firefox | Phiolet and both light themes | [extras/firefox](extras/firefox/README.md) |
| kitty | all seven | [extras/kitty](extras/kitty/README.md) |
| bat | all seven | [extras/bat](extras/bat/README.md) |
| btop | all seven | [extras/btop](extras/btop/README.md) |
| micro | all seven | [extras/micro](extras/micro/README.md) |
| fish | one dark, two light | [extras/fish](extras/fish/README.md) |
| eza | one dark, two light | [extras/eza](extras/eza/README.md) |
| fzf | one dark, two light | [extras/fzf](extras/fzf/README.md) |
| lazygit | one dark, two light | [extras/lazygit](extras/lazygit/README.md) |
| Noctalia | Phiolet and both light themes | [extras/noctalia](extras/noctalia/README.md) |

fish, eza, fzf and lazygit leave the background to the terminal, so one dark theme fits all five levels.

### Zed

1. Download the theme file into Zed's theme folder:

   ```sh
   mkdir -p ~/.config/zed/themes
   curl -fsSL https://raw.githubusercontent.com/fzizzle/phiolet/main/themes/phiolet.json -o ~/.config/zed/themes/phiolet.json
   ```

2. Open the theme selector (`cmd-k cmd-t` on macOS, `ctrl-k ctrl-t` on Linux) and choose a Phiolet theme.

### VS Code and VSCodium

Phiolet needs VS Code 1.111 or newer.

1. Clone the repository and build the extension package:

   ```sh
   git clone https://github.com/fzizzle/phiolet
   cd phiolet/vscode
   npx @vscode/vsce@4.1.1 package
   ```

2. Install the package. Use `codium` in place of `code` for VSCodium.

   ```sh
   code --install-extension phiolet-1.0.0.vsix
   ```

3. Run **Preferences: Color Theme** from the command palette and choose a Phiolet theme.

### Obsidian

There is one theme, called Phiolet, and it follows Obsidian's light or dark mode. Phiolet needs Obsidian 1.13 or later.

1. Clone the repository and copy the theme folder into your vault. Set `VAULT` to the path of your vault first.

   ```sh
   git clone https://github.com/fzizzle/phiolet
   VAULT="$HOME/path/to/your/vault"
   mkdir -p "$VAULT/.obsidian/themes"
   cp -r phiolet/obsidian/Phiolet "$VAULT/.obsidian/themes/"
   ```

2. Restart Obsidian, open **Settings → Appearance → Themes** and choose Phiolet.

The other levels and Phiolet Day Haze need either the Style Settings plugin or a small CSS snippet. [obsidian/README.md](obsidian/README.md#choose-a-level) explains both.

A CSS snippet that sets colours takes priority over the theme. Turn such snippets off under **Settings → Appearance → CSS snippets** if the colours look wrong.

### T3 Code

1. Download the seven `.json` files from the folder [`t3code`](t3code).
2. In T3 Code, open **Settings → Appearance**, press **Add theme**, then **Choose files**, and select them.
3. Choose one theme for light mode and one for dark mode.

Links, headings and a few other details have no setting in T3 Code's theme format, so the files change them with CSS that relies on names inside the app. An update to T3 Code can break that part. [t3code/README.md](t3code/README.md) also explains how to add the themes on the server, for every browser that opens it.

## Build

All theme files are generated from [`scripts/palette.mjs`](scripts/palette.mjs), which holds one palette for the dark themes and one for the light themes. Each app has a script that says which colour goes where. Edit the palette or one of these scripts, then regenerate the files:

```sh
node scripts/build.mjs          # all apps
node scripts/build.mjs zed nvim # only some of them
npm install                     # once: preview.mjs needs Shiki
node scripts/preview.mjs        # editor screenshots; needs Chromium
python3 scripts/showcase.py     # the banded image and the animation; needs Pillow
```

For Neovim, the file that maps the colours is `nvim/lua/phiolet/groups.lua`, and it is written by hand.

The Obsidian screenshots need Obsidian installed. The script runs it without a window, in a temporary vault of its own:

```sh
node scripts/obsidian-preview.mjs --level between obsidian/Phiolet assets/obsidian-phiolet-between.png
```

## Website

[phiolet.vercel.app](https://phiolet.vercel.app) is [`website/index.html`](website/index.html). It is a single file with no build step, and it loads nothing from other sites. The colours are written in the file itself, so a change to the palette has to be made there too.

The fonts in it are cut-down copies of Young Serif, Instrument Sans and IBM Plex Mono, which is called Phiolet Mono there. They are under the SIL Open Font License, and the licence texts are in [`website/fonts/`](website/fonts).

## Licence

[MIT](LICENSE)
