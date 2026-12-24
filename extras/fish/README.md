# Phiolet for fish

Each file holds light and dark colours. They need fish 4.3 or later, which asks the terminal for its background and picks the matching half.

## Install

Run this from a copy of the repository:

```sh
mkdir -p ~/.config/fish/themes
cp extras/fish/*.theme ~/.config/fish/themes/
```

Then add this line to `~/.config/fish/config.fish`:

```fish
fish_config theme choose phiolet
```

The light half of `phiolet` is Phiolet Day. If your terminal uses Phiolet Day Haze, choose `phiolet-haze` instead. The dark half is the same in both, because the five dark levels only differ in their background, and that comes from the terminal.

## Good to know

- To force one half, add `--color-theme=dark` or `--color-theme=light` to the line.
- If the terminal does not report its background, fish uses the dark colours.
- Do not use `fish_config theme save`. It stores one half for good and stops following the terminal.
- In the light half, the part that matches when you search the history with the arrow keys is white on teal. In the dark half it has a violet background.
- A prompt with its own colours, such as Tide or Starship, keeps them.
