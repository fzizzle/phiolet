-- Phiolet for Neovim. https://github.com/fzizzle/phiolet, MIT licence.
-- Loads a theme. The colours are in palettes.lua, and groups.lua says what they are used for.

local M = {}

---@class phiolet.Config
M.config = {
  transparent = false, -- let the background of the terminal show through the editor
  italics = true, -- italic keywords, comments, docstrings and parameters
}

---Optional. Call it before the colour scheme is loaded.
---@param opts? { transparent?: boolean, italics?: boolean }
function M.setup(opts)
  M.config = vim.tbl_extend("force", M.config, opts or {})
end

---Snacks, lazy.nvim and Mason dim the page behind a popup with black, which turns a light page gray. This
---gives the dimming the violet of the theme.
---@param name string
---@param p phiolet.Palette
local function backdrops(name, p)
  local group = vim.api.nvim_create_augroup("phiolet", { clear = true })
  if not p.veil then
    return -- a dark theme
  end
  local names = {
    snacks_win_backdrop = "SnacksBackdrop_000000",
    lazy_backdrop = "LazyBackdrop",
    mason_backdrop = "MasonBackdrop",
  }
  vim.api.nvim_create_autocmd("FileType", {
    group = group,
    pattern = vim.tbl_keys(names),
    callback = function(event)
      if vim.g.colors_name == name then
        vim.api.nvim_set_hl(0, names[event.match], { bg = p.veil })
      end
    end,
  })
end

---The results of a grep in snacks are code on a panel, where the purple of keywords is a little pale in the light
---themes. This gives that window the deeper purple. It waits until snacks has set the options of the window.
---@param name string
---@param p phiolet.Palette
local function grep_results(name, p)
  if p.background == "dark" then
    return
  end
  vim.api.nvim_create_autocmd("FileType", {
    group = "phiolet",
    pattern = "snacks_picker_list",
    callback = vim.schedule_wrap(function(event)
      if vim.g.colors_name ~= name then
        return
      end
      for _, win in ipairs(vim.fn.win_findbuf(event.buf)) do
        local value = "Statement:PhioletPanelKeyword," .. vim.wo[win].winhighlight
        vim.api.nvim_set_option_value("winhighlight", value, { scope = "local", win = win })
      end
    end),
  })
end

---Gives visual mode a very dark cursor in the light themes, where the cursor and the selection are both purple.
---Another theme gets its own cursor back.
---@param p phiolet.Palette
local function visual_cursor(p)
  local part = "v-ve:PhioletSelCursor"
  vim.opt.guicursor:remove(part)
  if not p.selCursor or vim.o.guicursor == "" then
    return
  end
  vim.opt.guicursor:append(part)
  vim.api.nvim_create_autocmd("ColorSchemePre", {
    group = "phiolet",
    callback = function()
      vim.opt.guicursor:remove(part)
    end,
  })
end

---Makes the current line paler in the windows without the cursor in the light themes, so that you can see which
---split you are in. Neovim has no highlight group for it, so these windows get a highlight namespace.
---@param name string
---@param p phiolet.Palette
local function other_windows(name, p)
  local ns = vim.api.nvim_create_namespace("phiolet_other_window")
  local function focused(win)
    if vim.api.nvim_get_hl_ns({ winid = win }) == ns then
      vim.api.nvim_win_set_hl_ns(win, -1)
    end
  end
  local function left(win)
    -- not in popups and panels: they choose their own highlights
    if vim.wo[win].winhighlight == "" and vim.api.nvim_win_get_config(win).relative == "" then
      vim.api.nvim_win_set_hl_ns(win, ns)
    end
  end
  local function reset()
    vim.tbl_map(focused, vim.api.nvim_list_wins())
  end

  reset()
  if p.background == "dark" then
    return
  end
  for _, group in ipairs({ "CursorLine", "CursorColumn" }) do
    vim.api.nvim_set_hl(ns, group, { link = "PhioletCursorLineNC" })
  end
  for _, group in ipairs({ "CursorLineNr", "CursorLineSign", "CursorLineFold" }) do
    vim.api.nvim_set_hl(ns, group, { link = "PhioletCursorLineNrNC" })
  end
  for _, win in ipairs(vim.api.nvim_list_wins()) do
    if win ~= vim.api.nvim_get_current_win() then
      left(win)
    end
  end
  -- WinNew is for a window that opens without the cursor. If it gets the cursor, WinEnter follows.
  vim.api.nvim_create_autocmd({ "WinEnter", "WinLeave", "WinNew" }, {
    group = "phiolet",
    callback = function(event)
      local win = vim.api.nvim_get_current_win()
      if event.event == "WinEnter" then
        focused(win)
      elseif vim.g.colors_name == name then
        left(win)
      end
    end,
  })
  vim.api.nvim_create_autocmd("ColorSchemePre", { group = "phiolet", callback = reset })
end

---@param name string
function M.load(name)
  local p = assert(require("phiolet.palettes")[name], "phiolet: there is no theme called " .. tostring(name))

  -- 'background' comes first, because ":highlight clear" resets the groups to the defaults for its value.
  -- Set it even when it is right already: otherwise Neovim follows the terminal, and drops the theme when
  -- the terminal changes between dark and light.
  vim.o.background = p.background
  vim.cmd.highlight("clear")
  vim.o.termguicolors = true
  vim.g.colors_name = name

  for group, hl in pairs(require("phiolet.groups").get(p, M.config)) do
    if not M.config.italics then
      hl.italic = nil
    end
    vim.api.nvim_set_hl(0, group, hl)
  end
  for i, colour in ipairs(p.terminal) do
    vim.g["terminal_color_" .. (i - 1)] = colour
  end
  backdrops(name, p)
  grep_results(name, p)
  visual_cursor(p)
  other_windows(name, p)
end

return M
