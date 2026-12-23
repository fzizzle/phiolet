<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo/wordmark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/logo/wordmark-day.svg">
  <img src="assets/logo/wordmark-day.svg" alt="The Phiolet logo: the name with a rainbow P in green, cyan, blue, indigo and violet." width="320">
</picture>

# Phiolet

Phiolet is a high-contrast dark theme for Zed, VS Code, Obsidian and T3 Code. Code is coloured in blues and purples on white plain text, with one pale tea green for numbers and constants. The background is a gray with a little ultraviolet in it, and it comes in five darkness levels. Zed and VS Code also get two light themes, [Phiolet Day](#phiolet-day).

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

Phiolet Day is the light version, for Zed and VS Code. It comes in two backgrounds: Phiolet Day is a pale lilac-gray, and Phiolet Day Haze has a stronger lilac tint and less glare.

![Python in Phiolet Day.](assets/phiolet-day.png)

| Theme | Editor | Sidebar and panels | Current line |
|---|---|---|---|
| Phiolet Day | `#eeeff8` | `#e6e7f1` | `#e2e3f0` |
| Phiolet Day Haze | `#e4e5f4` | `#dbdded` | `#d7d9ed` |

The roles of blue and purple are swapped against the dark themes: keywords are a pastel blue-violet and functions are blue. Near-black text covers most of a light page, so the purple sits on the most frequent coloured word.

![Twelve colour cards for Phiolet Day.](assets/palette-day.png)

| Role | Colour | Contrast, Day and Haze |
|---|---|---|
| Plain text | `#141423` | 15.9 and 14.6 |
| Punctuation | `#3d3a51` | 9.5 and 8.7 |
| Comments | `#626079` | 5.3 and 4.8 |
| Keywords, titles and headings | `#7058d2` | 4.6 and 4.2 |
| Functions | `#0056aa` | 6.3 and 5.8 |
| Strings | `#3757df` | 5.1 and 4.7 |
| Types | `#056070` | 6.3 and 5.8 |
| Numbers, constants, decorators | `#2a5e1e` | 6.7 and 6.2 |

Search matches are teal with white text, and the current match is a darker teal. A highlight can only be dark where the editor recolours the text on it, and the two editors differ:

- **VS Code** recolours the text of search matches and matching brackets, but not of a selection, so the selection there is a pale lilac with the code colours kept.
- **Zed** has no text colour for highlights in a theme. It lightens text that sits on a dark highlight by itself (the editor setting `minimum_contrast_for_highlights`), so the selection there is a deep violet.

<details>
<summary>More Phiolet Day screenshots</summary>

![TypeScript in Phiolet Day.](assets/phiolet-day-typescript.png)
![Python in Phiolet Day Haze.](assets/phiolet-day-haze.png)

</details>

## Screenshots

The editor images are renders, not captures of an editor. The code is highlighted by [Shiki](https://shiki.style) with the VS Code theme file from this repository, inside a drawn editor window. The font is Dank Mono.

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

### Obsidian

The Obsidian images are captures of the app itself. [`scripts/obsidian-preview.mjs`](scripts/obsidian-preview.mjs) opens the sample notes in `scripts/obsidian-vault/` in Obsidian and saves a screenshot.

![A note in Obsidian with Phiolet Between: lilac headings, indigo tags, blue links, a callout and a Python code block.](assets/obsidian-phiolet-between.png)

![The lower half of the same note: the code block, a table, a blockquote and a task list.](assets/obsidian-phiolet-between-lower.png)

<details>
<summary>All five levels in Obsidian</summary>

![Obsidian with Phiolet Deep.](assets/obsidian-phiolet-deep.png)
![Obsidian with Phiolet Between.](assets/obsidian-phiolet-between.png)
![Obsidian with Phiolet.](assets/obsidian-phiolet.png)
![Obsidian with Phiolet Light.](assets/obsidian-phiolet-light.png)
![Obsidian with Phiolet Lighter.](assets/obsidian-phiolet-lighter.png)

</details>

## Install

Phiolet is not yet in the Zed extension list, the VS Code Marketplace or Obsidian's community themes, so it installs from this repository.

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

### Obsidian

The Obsidian theme is dark only; Phiolet Day is not available for it yet. Each darkness level is its own theme, so no plugin is needed to switch between them.

1. Clone the repository and copy the five theme folders into your vault's theme folder. Set `VAULT` to the path of your vault first.

   ```sh
   git clone https://github.com/fzizzle/phiolet
   VAULT="$HOME/path/to/your/vault"
   mkdir -p "$VAULT/.obsidian/themes"
   cp -r phiolet/obsidian/Phiolet* "$VAULT/.obsidian/themes/"
   ```

2. Open **Settings → Appearance → Themes** and choose a Phiolet theme.

A CSS snippet that sets colours takes priority over the theme. Turn such snippets off under **Settings → Appearance → CSS snippets** if the colours look wrong.

### T3 Code

The T3 Code themes are dark only. They colour the app, its links and the code blocks in chat. T3 Code has no setting for links or for syntax colours, so the themes recolour those with CSS that relies on the app's internal names. An update to T3 Code can break that part. The diff panel keeps T3 Code's own syntax colours.

1. Clone the repository and run the installer, which copies the five theme files into `~/.t3/userdata/themes`:

   ```sh
   git clone https://github.com/fzizzle/phiolet
   sh phiolet/t3code/install.sh
   ```

2. Choose a Phiolet theme in T3 Code's appearance settings. Restart the app if the themes are not listed.

## Build

The Zed, VS Code and Obsidian theme files are generated from [`scripts/palette.mjs`](scripts/palette.mjs), which holds one palette for the dark themes and one for the light themes. Edit the palette, then regenerate the files:

```sh
node scripts/build.mjs       # themes/, vscode/ and obsidian/
node scripts/t3code.mjs      # the css field of the themes in t3code/
npm install                  # once: preview.mjs needs Shiki
node scripts/preview.mjs     # editor screenshots; needs Chromium
python3 scripts/showcase.py  # the banded image and the animation; needs Pillow
```

In the T3 Code themes in `t3code/`, the colour roles are edited by hand and only the `css` field is generated.

The Obsidian screenshots need Obsidian installed. The script runs it without a window, in a temporary vault of its own:

```sh
node scripts/obsidian-preview.mjs "obsidian/Phiolet Between" assets/obsidian-phiolet-between.png
```

## Licence

[MIT](LICENSE)
