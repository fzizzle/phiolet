# Phiolet for Codex

There are three themes for the Codex command line tool: `phiolet` is dark, and `phiolet-day` and `phiolet-day-haze` are light. They colour code, Markdown, diffs and the status line. The background comes from the terminal, so the dark one fits all five levels. Take the light one that has the name of your terminal theme.

## Install

Run this from a copy of the repository:

```sh
mkdir -p ~/.codex/themes
cp extras/codex/*.tmTheme ~/.codex/themes/
```

In Codex, type `/theme` and pick one of them. You can also set it in `~/.codex/config.toml`:

```toml
[tui]
theme = "phiolet"
```

## Good to know

- With a fixed theme, Codex no longer switches between light and dark by itself.
- Codex does not show italics from a theme.
- The bar on the selected row of a menu stays in Codex's own blue. A theme cannot change it.
- If the file is missing or damaged, Codex shows a warning at the start and uses its default theme.
