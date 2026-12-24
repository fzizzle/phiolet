-- Phiolet for lualine. https://github.com/fzizzle/phiolet, MIT licence.
-- The files in lua/lualine/themes/ call this, so that lualine finds a theme named after each colour scheme.

local M = {}

---@param name string
function M.get(name)
  local p = require("phiolet.palettes")[name]
  local bar = require("phiolet").config.transparent and "NONE" or p.side

  local function mode(colour)
    return {
      a = { fg = p.onAccent, bg = colour, gui = "bold" },
      b = { fg = p.fg, bg = p.soft or p.active },
      c = { fg = p.muted, bg = bar },
    }
  end
  local quiet = { fg = p.muted, bg = bar }

  return {
    normal = mode(p.accent),
    insert = mode(p.blue),
    visual = mode(p.type),
    replace = mode(p.str),
    command = mode(p.num),
    terminal = mode(p.blue),
    inactive = { a = quiet, b = quiet, c = quiet },
  }
end

return M
