# Phiolet for btop

There are seven files, one for each theme, and each sets all 48 colours of btop 1.4.8.

## Install

Run this from a copy of the repository:

```sh
mkdir -p ~/.config/btop/themes
cp extras/btop/*.theme ~/.config/btop/themes/
```

In btop, press `Esc`, open Options and pick a `phiolet` theme under "Color theme". You can also close btop and set it in `~/.config/btop/btop.conf`:

```conf
color_theme = "phiolet"
```

The other names are `phiolet-deep`, `phiolet-between`, `phiolet-light`, `phiolet-lighter`, `phiolet-day` and `phiolet-day-haze`. Only the last two are light.

## Good to know

- The graphs run through blue, indigo and lilac instead of green to red, because a busy processor is not an error. In the light themes the processor goes from blue to violet, and used, available, cached and free memory are violet, blue, teal and green. Temperature is the exception: it goes from blue through green to red, or to a deep orange in the light themes, since a high value there is a real warning.
- btop writes `btop.conf` when it closes, so a change made while it is running is lost.
- btop does not follow the light and dark setting of the system.
- For the background of your terminal instead of the theme's, set `theme_background = false`.
