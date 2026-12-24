# Phiolet for bat

There are seven themes. They use the same colour rules as the VS Code theme, with additions for the syntax files that bat uses.

## Install

Run this from a copy of the repository:

```sh
mkdir -p "$(bat --config-dir)/themes"
cp extras/bat/*.tmTheme "$(bat --config-dir)/themes/"
bat cache --build
```

Then add these lines to the file that `bat --config-file` names:

```conf
--theme-dark="Phiolet"
--theme-light="Phiolet Day"
--italic-text=always
```

bat asks the terminal for its background and picks one of the two. The other names are `Phiolet Deep`, `Phiolet Between`, `Phiolet Light`, `Phiolet Lighter` and `Phiolet Day Haze`. Only the two Day themes are light.

## Good to know

- Without `--italic-text=always`, bat shows no italics.
- bat does not paint a background. The levels only differ in the line marked with `--highlight-line`.
- When its output goes to another program, for example in an fzf preview, bat cannot see the terminal and ignores both settings. Name a theme there: `bat --theme="Phiolet" --color=always`.
- Run `bat --list-themes` to check the result. If another theme in the folder has a mistake in it, bat leaves out all of them.
- The marks for git changes next to the line numbers use the colours of the terminal.
