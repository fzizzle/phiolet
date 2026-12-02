# Phiolet

Phiolet is a high-contrast dark theme for Zed, VS Code and T3 Code. Code is coloured in blues and purples only, on white plain text. The background is a gray with a little ultraviolet in it, and it comes in five darkness levels.

![A scan line sweeps across an editor and steps the background through five darkness levels, from Deep to Lighter.](assets/darkness.webp)

## Five darkness levels

Each level is a separate theme in the theme picker, so one install gives you all five. Only the backgrounds change between levels. The text and code colours stay the same.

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

Comments, docstrings, keywords and parameters are italic. Red, amber and green appear only as status colours: errors, warnings and git changes.

The contrast column gives the WCAG contrast ratio against the editor background, on the darkest level and on the lightest.

| Role | Colour | Contrast, Deep to Lighter |
|---|---|---|
| Plain text | `#ffffff` | 18.0 to 13.7 |
| Punctuation | `#dee0e2` | 13.6 to 10.4 |
| Comments | `#c4c6c8` | 10.5 to 8.0 |
| Keywords | `#87c8ff` | 10.1 to 7.7 |
| Functions | `#dac8ff` | 11.7 to 8.9 |
| Strings | `#98a8ff` | 8.0 to 6.1 |
| Types | `#abf0ff` | 14.3 to 10.9 |
| Numbers, constants, decorators | `#ea8dff` | 8.4 to 6.4 |

## Screenshots

These images are renders, not captures of an editor. The code is highlighted by [Shiki](https://shiki.style) with the VS Code theme file from this repository, inside a drawn editor window. The font is Dank Mono.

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

## Install

Phiolet is not yet in the Zed extension list or the VS Code Marketplace, so it installs from this repository.

### Zed

1. Download the theme file into Zed's theme folder:

   ```sh
   mkdir -p ~/.config/zed/themes
   curl -fsSL https://raw.githubusercontent.com/fzizzle/phiolet/main/themes/phiolet.json -o ~/.config/zed/themes/phiolet.json
   ```

2. Open the theme selector (`cmd-k cmd-t` on macOS, `ctrl-k ctrl-t` on Linux) and choose a Phiolet theme.

### VS Code and VSCodium

1. Clone the repository and build the extension package:

   ```sh
   git clone https://github.com/fzizzle/phiolet
   cd phiolet/vscode
   npx @vscode/vsce package
   ```

2. Install the package. Use `codium` in place of `code` for VSCodium.

   ```sh
   code --install-extension phiolet-0.1.0.vsix
   ```

3. Run **Preferences: Color Theme** from the command palette and choose a Phiolet theme.

### T3 Code

T3 Code themes colour the app itself. They do not change the syntax colours in code blocks.

1. Clone the repository and run the installer, which copies the five theme files into `~/.t3/userdata/themes`:

   ```sh
   git clone https://github.com/fzizzle/phiolet
   sh phiolet/t3code/install.sh
   ```

2. Choose a Phiolet theme in T3 Code's appearance settings. Restart the app if the themes are not listed.

## Build

The Zed and VS Code theme files are generated from one palette, [`scripts/palette.mjs`](scripts/palette.mjs). Edit the palette, then regenerate the files:

```sh
node scripts/build.mjs       # themes/ and vscode/
npm install                  # once: preview.mjs needs Shiki
node scripts/preview.mjs     # screenshots; needs Chromium
python3 scripts/showcase.py  # the banded image and the animation; needs Pillow
```

The T3 Code themes in `t3code/` are edited by hand.

## Licence

[MIT](LICENSE)
