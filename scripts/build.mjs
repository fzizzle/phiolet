// Generates every theme file from scripts/palette.mjs.
// Run: node scripts/build.mjs            all apps
//      node scripts/build.mjs zed kitty  only these

const APPS = [
  'zed', 'vscode', 'obsidian', 't3code', 'nvim',
  'kitty', 'btop', 'fish', 'fzf', 'lazygit', 'eza', 'micro', 'tmtheme',
  'claude', 'noctalia', 'chromium', 'firefox',
];

const wanted = process.argv.slice(2);
const unknown = wanted.filter((name) => !APPS.includes(name));
if (unknown.length) {
  console.error(`Unknown: ${unknown.join(', ')}. Choose from: ${APPS.join(', ')}`);
  process.exit(1);
}
for (const name of wanted.length ? wanted : APPS) {
  const { build } = await import(`./${name}.mjs`);
  await build();
}
