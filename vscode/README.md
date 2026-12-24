# Phiolet

Phiolet is a high-contrast theme for Visual Studio Code and VSCodium. Code is coloured in blues and purples, with one green for numbers and constants. The extension has five dark themes and two light ones.

![A Python file, the file explorer and a terminal in the dark theme Phiolet.](https://raw.githubusercontent.com/fzizzle/phiolet/main/assets/vscode-dark.png)

![The same window in the light theme Phiolet Day.](https://raw.githubusercontent.com/fzizzle/phiolet/main/assets/vscode-day.png)

## The seven themes

| Theme | Type | Editor background |
|---|---|---|
| Phiolet Deep | Dark | `#16161e` |
| Phiolet Between | Dark | `#191a23` |
| Phiolet | Dark | `#1c1d28` |
| Phiolet Light | Dark | `#242533` |
| Phiolet Lighter | Dark | `#2b2c3d` |
| Phiolet Day | Light | `#eeeff8` |
| Phiolet Day Haze | Light | `#e4e5f4` |

The five dark themes are one design at five levels of darkness. The code and text colours are the same in all of them. Phiolet Light is a dark theme too: its name only means that it is lighter than Phiolet.

![One editor window cut into five bands, one for each level of darkness.](https://raw.githubusercontent.com/fzizzle/phiolet/main/assets/darkness.png)

In the dark themes keywords are blue and functions are lilac. In the light themes these two swap: keywords are purple and functions are blue. Comments, docstrings, keywords and parameters are italic. Red, amber and strong green are kept for errors, warnings and git changes, and amber also marks search matches in the dark themes.

## Choose a theme

Run **Preferences: Color Theme** from the command palette, or press `Ctrl+K Ctrl+T` (`Cmd+K Cmd+T` on macOS), and pick a Phiolet theme.

To follow the light and dark setting of your system, add this to `settings.json` and change the two names if you prefer another level:

```json
{
  "window.autoDetectColorScheme": true,
  "workbench.preferredDarkColorTheme": "Phiolet",
  "workbench.preferredLightColorTheme": "Phiolet Day"
}
```

## Install from the repository

You need git and Node.js.

```sh
git clone https://github.com/fzizzle/phiolet
cd phiolet/vscode
npx @vscode/vsce@4.1.1 package -o phiolet.vsix
code --install-extension phiolet.vsix
```

Use `codium` in place of `code` for VSCodium.

## Good to know

- Phiolet needs version 1.111 or newer of VS Code or VSCodium. That is the first version in which a theme can recolour matching brackets, which the light themes do.
- Code blocks in the Markdown preview keep the colours of VS Code. A theme cannot change them.
- VS Code does not recolour selected text. In the light themes the purple of keywords has a contrast of 4.5 to 1 or more on the page and 3.9 to 1 or more on a selection.
- The file icons come from your file icon theme, not from Phiolet.
- If a colour looks wrong, check `workbench.colorCustomizations` and `editor.tokenColorCustomizations` in your settings. They take priority over the theme.

Please report problems in the [issue list](https://github.com/fzizzle/phiolet/issues). The [repository](https://github.com/fzizzle/phiolet) has the full colour table and the versions of Phiolet for other apps.

## Licence

[MIT](https://github.com/fzizzle/phiolet/blob/main/LICENSE)
