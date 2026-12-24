# Phiolet for lazygit

Each file holds dark and light colours. lazygit 0.66 or later asks the terminal for its background and uses the matching block. The dark block is Phiolet in both files. The light one is Phiolet Day in `phiolet.yml` and Phiolet Day Haze in `phiolet-haze.yml`.

## Install

If you have no lazygit settings yet, run this from a copy of the repository:

```sh
mkdir -p ~/.config/lazygit
cp extras/lazygit/phiolet.yml ~/.config/lazygit/config.yml
```

For Haze, copy `phiolet-haze.yml` instead. On macOS the folder is `~/Library/Application Support/lazygit`.

If you already have a `config.yml`, either merge the `gui` part into it, or keep the theme in its own file:

```sh
cp extras/lazygit/phiolet.yml ~/.config/lazygit/phiolet.yml
```

Then name both files in `~/.bashrc` or `~/.zshrc`:

```sh
export LG_CONFIG_FILE="$HOME/.config/lazygit/config.yml,$HOME/.config/lazygit/phiolet.yml"
```

## Good to know

- The theme sets borders, selected rows, authors and branch names. lazygit takes the rest, such as the colours of a diff and of commit hashes, from the 16 colours of the terminal, so use a Phiolet theme there too.
- All authors have one colour and all branches another. lazygit would otherwise give every author a random colour, and some branches the green, yellow or red that mark a status here. Delete `authorColors` and `branchColorPatterns` to have that back.
- The marks of files with unstaged changes are red in the dark theme and purple in the light one, where red is left to deleted lines and errors.
- If the wrong half is used, set `gui.colorScheme` to `dark` or `light`.
