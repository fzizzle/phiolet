# Phiolet for kitty

![Phiolet in a kitty window split in four: fish with a file listing from eza, micro, lazygit, and fzf with a preview from bat.](../../assets/terminal-dark.png)

![The same window in Phiolet Day.](../../assets/terminal-day.png)

There are seven files, one for each theme. Phiolet Light and Phiolet Lighter are dark themes, the two lightest of the five dark levels. The light themes are Phiolet Day and Phiolet Day Haze.

## Install

Run this from a copy of the repository:

```sh
mkdir -p ~/.config/kitty/themes
cp extras/kitty/*.conf ~/.config/kitty/themes/
```

Then add one line at the end of `~/.config/kitty/kitty.conf`, and restart kitty:

```conf
include themes/Phiolet.conf
```

The other names are `Phiolet_Deep.conf`, `Phiolet_Between.conf`, `Phiolet_Light.conf`, `Phiolet_Lighter.conf`, `Phiolet_Day.conf` and `Phiolet_Day_Haze.conf`. The line has to come after any other colours in the file, because kitty uses the last value it reads.

You can also run `kitten themes` and pick one from the list. That command downloads kitty's own theme collection first, so it needs a network connection the first time.

## Follow the light and dark setting of the system

kitty 0.38 and later can switch by itself. Copy the themes as above and create three small files in `~/.config/kitty`:

| File | Content |
|---|---|
| `dark-theme.auto.conf` | `include themes/Phiolet.conf` |
| `light-theme.auto.conf` | `include themes/Phiolet_Day.conf` |
| `no-preference-theme.auto.conf` | `include themes/Phiolet_Day.conf` |

Restart kitty once after you create them. GNOME reports no preference when its dark style is off, so the light theme belongs in the third file there. If your desktop reports nothing at all, put the theme you want most of the time in it.

While these files exist, kitty ignores the colours and background images in `kitty.conf`.

## Good to know

- In the dark themes selected text is white. In the light themes the selection is pale violet and the text keeps its colours.
- The bell border is amber. Red, amber and green are otherwise left to the programs that run in kitty.
- The light themes also set `dim_opacity 0.85`, because kitty's own 0.4 makes faint text too pale on a light background. The three files for switching by the system only pass on colours, so with those you need the line in `kitty.conf`, where it makes faint text stronger in the dark theme too.
- Italics come from the programs, not from the theme. Your font needs an italic style to show them.
