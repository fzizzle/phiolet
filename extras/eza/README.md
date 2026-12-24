# Phiolet for eza

There are three files: `phiolet.yml` for all five dark levels, `phiolet-day.yml` and `phiolet-day-haze.yml`. eza only colours text, so the dark levels would be the same file. The text of Haze is a little darker than that of Day, because its page is darker.

## Install

eza reads one file, which has to be called `theme.yml`. Run this from a copy of the repository:

```sh
mkdir -p ~/.config/eza
cp extras/eza/phiolet.yml ~/.config/eza/theme.yml
```

For a light theme, copy `phiolet-day.yml` or `phiolet-day-haze.yml` to the same name. On macOS the folder is `~/Library/Application Support/eza`.

## Good to know

- `LS_COLORS` and `EZA_COLORS` win over the theme. If the colours look wrong, check that both are empty.
- eza does not switch between light and dark by itself. You can keep two folders and point `EZA_CONFIG_DIR` at one of them.
- File names carry the colour: folders are blue, programs purple, links and archives cyan (teal in the light themes), media indigo. Red, amber and green mark git changes and broken links only.
