# Phiolet for fzf

There are three files with colour options: `phiolet.fzfrc` for all five dark levels, `phiolet-day.fzfrc` and `phiolet-day-haze.fzfrc`. The background is left to the terminal, so one file fits every dark level.

## Install

Run this from a copy of the repository:

```sh
mkdir -p ~/.config/fzf
cp extras/fzf/*.fzfrc ~/.config/fzf/
```

Then point fzf at one of them.

In fish, in `~/.config/fish/config.fish`:

```fish
set -gx FZF_DEFAULT_OPTS_FILE ~/.config/fzf/phiolet.fzfrc
```

In bash or zsh, in `~/.bashrc` or `~/.zshrc`:

```sh
export FZF_DEFAULT_OPTS_FILE="$HOME/.config/fzf/phiolet.fzfrc"
```

## Good to know

- Add `--highlight-line` to your own options if you want the picked line filled over its whole width.
- In the light files the picked line is lavender with dark text, as in the lists of the editor themes, and lines marked with `Tab` have a much paler fill beside the violet bar. Matched letters are purple and underlined.
- fzf reads only one options file. If you already have one, paste the `--color` lines into it.
- Colours in `FZF_DEFAULT_OPTS` win over the file, so remove old `--color` options there.
- fzf does not switch between light and dark by itself.
- The files were made for fzf 0.75. An older version stops with "invalid color specification" if it does not know one of the names.
