# Phiolet for Neovim

Phiolet is a high-contrast colour scheme in blues and purples. It has five dark levels and two light themes. Red, amber and strong green appear only as status: errors, warnings and git changes.

![LazyVim with Phiolet: the file explorer, TypeScript code and the completion menu with its documentation.](https://raw.githubusercontent.com/fzizzle/phiolet/main/assets/nvim-dark.png)

![The same window with Phiolet Day.](https://raw.githubusercontent.com/fzizzle/phiolet/main/assets/nvim-day.png)

It covers the editor, treesitter, LSP semantic tokens, diagnostics, diffs, the built-in terminal and the plugins that LazyVim installs, for example snacks, blink.cmp, which-key, flash, trouble, noice, bufferline, lualine and gitsigns. It also covers render-markdown, neo-tree, fzf-lua, neotest and crates.nvim.

Phiolet needs Neovim 0.10 or later and a terminal with 24-bit colour. It was tested with LazyVim on Neovim 0.13, and it loads without errors on 0.10.4 and 0.11.5.

## Install

The plugin is the folder `nvim` of the [Phiolet repository](https://github.com/fzizzle/phiolet). Plugin managers expect it at the top of a repository, so each way below has one line that tells Neovim where the folder is.

### LazyVim

Create `~/.config/nvim/lua/plugins/phiolet.lua` with this content and restart Neovim:

```lua
return {
  {
    "fzizzle/phiolet",
    init = function(plugin)
      vim.opt.rtp:append(plugin.dir .. "/nvim")
    end,
  },
  { "LazyVim/LazyVim", opts = { colorscheme = "phiolet" } },
}
```

The line must be in `init`. In `config` it comes too late: LazyVim has already looked for the theme by then, and falls back to another one.

### lazy.nvim without LazyVim

```lua
{
  "fzizzle/phiolet",
  lazy = false,
  priority = 1000,
  init = function(plugin)
    vim.opt.rtp:append(plugin.dir .. "/nvim")
  end,
  config = function()
    vim.cmd.colorscheme("phiolet")
  end,
}
```

### Without a plugin manager

```sh
git clone https://github.com/fzizzle/phiolet ~/.local/share/phiolet
```

Then add this to `init.lua`:

```lua
vim.opt.rtp:append(vim.fn.expand("~/.local/share/phiolet/nvim"))
vim.cmd.colorscheme("phiolet")
```

## Choose a level

Every level is a colour scheme of its own. Only the backgrounds differ between the five dark levels. Phiolet Day Haze has a deeper background than Phiolet Day, and slightly deeper text colours to match.

| Name | Background |
|---|---|
| `phiolet-deep` | the darkest |
| `phiolet-between` | between Deep and Phiolet |
| `phiolet` | the standard level |
| `phiolet-light` | lighter, still a dark theme |
| `phiolet-lighter` | the lightest dark level |
| `phiolet-day` | light, a pale lilac-gray |
| `phiolet-day-haze` | light, with a stronger lilac tint and less glare |

Try one with `:colorscheme phiolet-deep`. To keep it, write its name in the configuration above.

The status line needs no setting. lualine finds the theme by itself as long as its `theme` is `auto`, which is the default in LazyVim too.

## Options

You do not have to call `setup`. If you want to change one of the two options, call it before the colour scheme loads. With the lazy.nvim snippets, that is in `init`, after the line that is already there:

```lua
require("phiolet").setup({
  transparent = false, -- true shows the background of the terminal behind the text
  italics = true, -- false turns off italic keywords, comments, docstrings and parameters
})
```

With `transparent = true`, sidebars, menus and other floating windows keep their own background so that they stay readable.

## If something looks wrong

**The colours are not those of Phiolet, although `:colorscheme` shows its name.** Another plugin paints over the theme. This happens when a desktop tool such as Noctalia or matugen writes a base16 file for Neovim, often `lua/plugins/base16.lua`, because that file runs after LazyVim. Add this line to your `phiolet.lua`, next to the LazyVim line:

```lua
{ "RRethy/base16-nvim", enabled = false },
```

The line also holds when the tool writes its file again. If the file names another plugin, use that name. You can also delete the file, but then turn off the Neovim template in the tool as well.

**`:set background=light` removes the theme.** Each Phiolet scheme is either dark or light, so Neovim drops it when you ask for the other one. Use `:colorscheme phiolet-day` instead.

**Neovim says "module 'phiolet' not found".** The folder is not on the runtime path. If you put it in a `pack/*/opt` folder, run `:packadd` with its name before `:colorscheme`.

**The colours are coarse, or italic text is upright.** The terminal does not have 24-bit colour, or its font has no italics. In tmux, both also depend on the `default-terminal` and `terminal-features` settings.

**The page dims when a window opens in front of it.** Some plugins cover the page while a window such as the file picker is open. They use black, and the light themes replace it with violet for snacks, lazy.nvim and Mason. To turn the dimming off for the windows of snacks:

```lua
{ "folke/snacks.nvim", opts = { win = { backdrop = false } } },
```

The windows of lazy.nvim and Mason have an option for it too: `ui = { backdrop = 100 }`.

**The current line is paler in one of two windows.** In the light themes the window with the cursor has the brighter line and the bold line number, so that you can see which split you are in. To make them the same, run this after the scheme has loaded:

```lua
vim.api.nvim_clear_autocmds({ group = "phiolet", event = { "WinLeave", "WinNew" } })
```

**The cursor changes colour in visual mode.** In the light themes it turns a very dark violet there, so that you can see it in the selection. The terminal chooses the colour of the character under it: Phiolet for kitty makes it light, but a terminal with its own black cursor text hides that character. The light themes do this by adding `v-ve:PhioletSelCursor` to the option `guicursor`, and take it out again when you load another colour scheme. To keep the purple cursor, remove it after the scheme has loaded:

```lua
vim.opt.guicursor:remove("v-ve:PhioletSelCursor")
```

## Change the theme

`lua/phiolet/groups.lua` says which colour each highlight group gets. The files in `colors` and `lua/lualine`, and `lua/phiolet/palettes.lua`, are generated by `scripts/nvim.mjs` in the Phiolet repository, so change that script and not the files.

## Licence

MIT. See [LICENSE](LICENSE).
