# Phiolet for micro

There are seven colour schemes, one for each theme.

## Install

Run this from a copy of the repository:

```sh
mkdir -p ~/.config/micro/colorschemes
cp extras/micro/*.micro ~/.config/micro/colorschemes/
```

In micro, press `Ctrl-e` and type:

```text
set colorscheme phiolet
```

The other names are `phiolet-deep`, `phiolet-between`, `phiolet-light`, `phiolet-lighter`, `phiolet-day` and `phiolet-day-haze`. Only the last two are light.

## Good to know

- The schemes need true colour. If the colours look coarse, check that the variable `COLORTERM` is set to `truecolor`.
- micro does not switch between light and dark by itself.
- micro sorts code into fewer groups than larger editors. In Python, `self` has the green of constants and decorators look like keywords, because micro uses one group for decorators and for words such as `#include` in C or `func` in Go.
- For the same reason `return` and `break` in Go, and brackets in shell scripts and CSS, have the purple of Markdown headings.
- For the background of your terminal, delete the comma and the second colour in the `default` line.
