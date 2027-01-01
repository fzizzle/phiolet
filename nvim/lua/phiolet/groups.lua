-- Phiolet for Neovim: every highlight group. https://github.com/fzizzle/phiolet, MIT licence.
-- Written by hand. It names colours from palettes.lua by their role and never a colour value.
--
-- Rules: red, amber and strong green (err, warn, add) are only for errors, warnings, git and diffs.
-- Titles and the cursor are purple, links and folders are blue, borders stay quiet.
-- The light themes take these groups too. `day`, near the end, replaces the ones that need another role there.

---@alias phiolet.Palette table<string, any>
---@alias phiolet.Groups table<string, vim.api.keyset.highlight>

local M = {}

---@param p phiolet.Palette
---@param config phiolet.Config
---@return phiolet.Groups
local function editor(p, config)
  local bg = config.transparent and "NONE" or p.bg
  local bar = config.transparent and "NONE" or p.side
  local row = { bg = p.row }

  return {
    Normal = { fg = p.fg, bg = bg },
    NormalNC = { fg = p.fg, bg = bg },
    NormalFloat = { fg = p.fg, bg = p.float },
    FloatBorder = { fg = p.frame, bg = p.float },
    FloatTitle = { fg = p.title, bg = p.float, bold = true },
    FloatFooter = { fg = p.muted, bg = p.float },
    FloatShadow = { bg = "#000000", blend = 80 },
    FloatShadowThrough = { bg = "#000000", blend = 100 },

    Cursor = { fg = p.onAccent, bg = p.accent },
    lCursor = { link = "Cursor" },
    CursorIM = { link = "Cursor" },
    TermCursor = { link = "Cursor" },
    CursorLine = { bg = p.hi },
    CursorColumn = { bg = p.hi },
    ColorColumn = { bg = p.hover },
    LineNr = { fg = p.lineNo },
    LineNrAbove = { link = "LineNr" },
    LineNrBelow = { link = "LineNr" },
    CursorLineNr = { fg = p.fg, bold = true },
    CursorLineSign = { link = "SignColumn" },
    CursorLineFold = { link = "FoldColumn" },
    SignColumn = { fg = p.lineNo, bg = bg },
    FoldColumn = { fg = p.lineNo, bg = bg },
    Folded = { fg = p.muted, bg = p.side },

    Visual = { fg = p.selFg, bg = p.sel },
    VisualNOS = { link = "Visual" },
    Search = { fg = p.findFg, bg = p.find },
    CurSearch = { fg = p.curFg, bg = p.cur, bold = true },
    IncSearch = { link = "CurSearch" },
    Substitute = { fg = p.onAccent, bg = p.accent, bold = true },
    MatchParen = { fg = p.fn, bg = p.bracket, bold = true },
    MCursor = { link = "Cursor" },
    MCursorVisual = { link = "Visual" },
    SnippetTabstop = { bg = p.word },
    SnippetTabstopActive = { bg = p.wordStrong },

    NonText = { fg = p.dim },
    Whitespace = { fg = p.border },
    SpecialKey = { fg = p.dim },
    EndOfBuffer = { fg = p.border },
    Conceal = { fg = p.muted },
    Dimmed = { fg = p.muted },
    Directory = { fg = p.blue },
    Title = { fg = p.title, bold = true },

    WinSeparator = { fg = p.border, bg = bg },
    VertSplit = { link = "WinSeparator" },
    MsgSeparator = { link = "WinSeparator" },
    StatusLine = { fg = p.fg, bg = bar },
    StatusLineNC = { fg = p.muted, bg = bar },
    StatusLineTerm = { link = "StatusLine" },
    StatusLineTermNC = { link = "StatusLineNC" },
    StatusLineRemote = { fg = p.type, bg = bar },
    TabLine = { fg = p.muted, bg = bar },
    TabLineFill = { bg = bar },
    TabLineSel = { fg = p.fg, bg = p.bg, bold = true },
    WinBar = { fg = p.muted, bg = bg },
    WinBarNC = { fg = p.muted, bg = bg },

    Pmenu = { fg = p.fg, bg = p.float },
    PmenuSel = row,
    PmenuKind = { fg = p.type, bg = p.float },
    PmenuKindSel = { fg = p.type, bg = p.row },
    PmenuExtra = { fg = p.muted, bg = p.float },
    PmenuExtraSel = { fg = p.label or p.muted, bg = p.row },
    PmenuMatch = { fg = p.kw, bold = true },
    PmenuMatchSel = { fg = p.kw, bold = true },
    PmenuSbar = { bg = p.float },
    PmenuThumb = { bg = p.frame },
    PmenuBorder = { link = "FloatBorder" },
    PmenuShadow = { link = "FloatShadow" },
    PmenuShadowThrough = { link = "FloatShadowThrough" },
    WildMenu = { link = "PmenuSel" },
    ComplMatchIns = { fg = p.kw },
    ComplHint = { fg = p.dim },
    ComplHintMore = { fg = p.muted },
    PreInsert = { fg = p.dim },

    MsgArea = { fg = p.fg },
    ModeMsg = { fg = p.muted, bold = true },
    MoreMsg = { fg = p.blue },
    Question = { fg = p.blue },
    ErrorMsg = { fg = p.err },
    WarningMsg = { fg = p.warn },
    OkMsg = { fg = p.add },
    StderrMsg = { link = "ErrorMsg" },
    StdoutMsg = { link = "MsgArea" },
    QuickFixLine = row,

    SpellBad = { sp = p.err, undercurl = true },
    SpellCap = { sp = p.warn, undercurl = true },
    SpellLocal = { sp = p.type, undercurl = true },
    SpellRare = { sp = p.title, undercurl = true },

    DiffAdd = { bg = p.addBg },
    DiffChange = { bg = p.modBg },
    DiffText = { bg = p.modText },
    DiffTextAdd = { bg = p.addText },
    DiffDelete = { fg = p.border }, -- in a diff view these are the lines that exist only on the other side
    Added = { fg = p.add },
    Changed = { fg = p.mod },
    Removed = { fg = p.err },
  }
end

---The classic groups. Languages without a treesitter parser use these.
---@param p phiolet.Palette
---@return phiolet.Groups
local function syntax(p)
  return {
    Comment = { fg = p.comment, italic = true },
    SpecialComment = { link = "Comment" },
    Constant = { fg = p.num },
    String = { fg = p.str },
    Character = { fg = p.str },
    Number = { fg = p.num },
    Boolean = { fg = p.num },
    Float = { fg = p.num },
    Identifier = { fg = p.fg },
    Function = { fg = p.fn },
    Statement = { fg = p.kw, italic = true },
    Conditional = { link = "Statement" },
    Repeat = { link = "Statement" },
    Exception = { link = "Statement" },
    Keyword = { link = "Statement" },
    Include = { link = "Statement" },
    StorageClass = { link = "Statement" },
    Label = { fg = p.type },
    Operator = { fg = p.punct },
    Delimiter = { fg = p.punct },
    PreProc = { fg = p.kw },
    Define = { link = "PreProc" },
    PreCondit = { link = "PreProc" },
    Macro = { fg = p.fn },
    Type = { fg = p.type },
    Structure = { link = "Type" },
    Typedef = { link = "Type" },
    Special = { fg = p.type },
    SpecialChar = { fg = p.type },
    Regexp = { fg = p.type },
    Tag = { fg = p.kw },
    Debug = { fg = p.num },
    Underlined = { fg = p.blue, underline = true },
    Ignore = { fg = p.dim },
    Error = { fg = p.err },
    Todo = { fg = p.blue, bold = true },
    healthSuccess = { fg = p.add },

    -- CSS and data files without a parser: the same colours that treesitter gives them below
    cssProp = { fg = p.kw },
    cssCustomProp = { fg = p.kw },
    cssTagName = { fg = p.kw },
    cssPseudoClassId = { fg = p.fn },
    cssBraces = { link = "Delimiter" },
    cssFunctionComma = { link = "Delimiter" },
    cssSelectorOp = { link = "Delimiter" },
    cssSelectorOp2 = { link = "Delimiter" },
    cssAttrComma = { link = "Delimiter" },
    jsonKeyword = { fg = p.kw },
    jsonNull = { link = "Constant" },
    yamlMappingKey = { fg = p.kw },
    yamlMappingKeyStart = { link = "Delimiter" },
    yamlKeyValueDelimiter = { link = "Delimiter" },
    tomlKey = { fg = p.kw },
    tomlKeyDq = { fg = p.kw },
    tomlKeySq = { fg = p.kw },
    dosiniLabel = { fg = p.kw },
    dosiniHeader = { link = "Title" },
  }
end

---Treesitter captures. A capture that is not listed uses its parent: @function.method uses @function.
---@param p phiolet.Palette
---@return phiolet.Groups
local function treesitter(p)
  local plain = { fg = p.fg }
  local named = { fg = p.fg, italic = true }

  local groups = {
    ["@variable"] = plain,
    ["@variable.member"] = plain,
    ["@variable.builtin"] = named, -- self, this
    ["@variable.parameter"] = named,
    ["@variable.parameter.builtin"] = named,
    ["@property"] = plain,
    ["@module"] = plain,
    ["@module.builtin"] = plain,
    ["@none"] = {},

    ["@constant"] = { link = "Constant" },
    ["@constant.builtin"] = { link = "Constant" },
    ["@constant.macro"] = { link = "Constant" },
    ["@attribute"] = { fg = p.num }, -- decorators
    ["@attribute.builtin"] = { fg = p.num },

    ["@string.documentation"] = { fg = p.str, italic = true },
    ["@string.regexp"] = { link = "Regexp" },
    ["@string.escape"] = { link = "SpecialChar" },
    ["@string.special"] = { link = "SpecialChar" },
    ["@string.special.symbol"] = { fg = p.num },
    ["@string.special.path"] = { fg = p.str },
    ["@string.special.url"] = { link = "Underlined" },
    ["@character.special"] = { link = "SpecialChar" },

    ["@type.builtin"] = { link = "Type" },
    ["@constructor"] = { link = "Type" },
    ["@constructor.lua"] = { link = "Delimiter" }, -- the braces of a table
    ["@function.builtin"] = { link = "Function" },
    ["@function.method"] = { link = "Function" },
    ["@function.macro"] = { link = "Function" },

    ["@keyword.directive"] = { link = "PreProc" },
    ["@keyword.conditional.ternary"] = { link = "Operator" },
    ["@punctuation.special"] = { link = "Delimiter" },
    ["@punctuation.special.markdown"] = { fg = p.muted }, -- rules, also in hover windows, and table lines
    ["@label"] = { link = "Label" },

    ["@tag"] = { fg = p.kw },
    ["@tag.builtin"] = { fg = p.kw },
    ["@tag.attribute"] = { fg = p.type },
    ["@tag.delimiter"] = { link = "Delimiter" },

    ["@comment.error"] = { fg = p.err, bold = true },
    ["@comment.warning"] = { fg = p.warn, bold = true },
    ["@comment.todo"] = { link = "Todo" },
    ["@comment.note"] = { fg = p.type, bold = true },

    ["@markup"] = plain,
    ["@markup.heading"] = { link = "Title" },
    ["@markup.heading.1.delimiter.vimdoc"] = { fg = p.bg, sp = p.dim, underdouble = true, nocombine = true },
    ["@markup.heading.2.delimiter.vimdoc"] = { fg = p.bg, sp = p.dim, underline = true, nocombine = true },
    ["@markup.quote"] = { fg = p.comment, italic = true },
    ["@markup.math"] = { fg = p.num },
    ["@markup.raw"] = { fg = p.fn },
    ["@markup.raw.block"] = plain,
    ["@markup.link"] = { fg = p.blue },
    ["@markup.link.label"] = { fg = p.blue },
    ["@markup.link.url"] = { link = "Underlined" },
    ["@markup.list"] = { fg = p.num },
    ["@markup.list.checked"] = { fg = p.accent },
    ["@markup.list.unchecked"] = { fg = p.muted },

    ["@type.css"] = { fg = p.fn }, -- selectors: .class, #id and :hover
    ["@constant.css"] = { fg = p.fn },
    ["@attribute.css"] = { fg = p.fn },
  }
  -- the keys of a data file are its structure, so they get the keyword colour
  for _, lang in ipairs({ "json", "jsonc", "json5", "yaml", "toml", "css", "scss", "ini" }) do
    groups["@property." .. lang] = { fg = p.kw }
  end
  return groups
end

---@param p phiolet.Palette
---@return phiolet.Groups
local function lsp(p)
  return {
    -- For these the language server knows less than treesitter, so they add nothing.
    ["@lsp.type.variable"] = {},
    ["@lsp.type.comment"] = {},
    ["@lsp.type.keyword"] = {},
    ["@lsp.type.operator"] = {},
    ["@lsp.type.string"] = {},

    -- Neovim's own links for these lead to another colour.
    ["@lsp.type.modifier"] = { link = "@keyword.modifier" },
    ["@lsp.type.macro"] = { link = "@function.macro" },
    ["@lsp.type.typeParameter"] = { link = "@type" },

    -- names that single language servers add
    ["@lsp.type.selfParameter"] = { link = "@variable.builtin" },
    ["@lsp.type.clsParameter"] = { link = "@variable.builtin" },
    ["@lsp.type.selfKeyword"] = { link = "@variable.builtin" },
    ["@lsp.type.selfTypeKeyword"] = { link = "@type.builtin" },
    ["@lsp.type.builtinConstant"] = { link = "@constant.builtin" },
    ["@lsp.type.builtinType"] = { link = "@type.builtin" },
    ["@lsp.type.typeAlias"] = { link = "@type" },
    ["@lsp.type.escapeSequence"] = { link = "@string.escape" },
    ["@lsp.type.formatSpecifier"] = { link = "@string.escape" },
    ["@lsp.type.lifetime"] = { link = "@label" },
    ["@lsp.type.unresolvedReference"] = { sp = p.err, undercurl = true },

    LspReferenceText = { bg = p.word },
    LspReferenceRead = { bg = p.word },
    LspReferenceWrite = { bg = p.wordStrong },
    LspReferenceTarget = { bg = p.word },
    LspInlayHint = { fg = p.muted },
    LspCodeLens = { fg = p.muted },
    LspCodeLensSeparator = { fg = p.dim },
    LspSignatureActiveParameter = { bg = p.wordStrong, bold = true },

    DiagnosticError = { fg = p.err },
    DiagnosticWarn = { fg = p.warn },
    DiagnosticInfo = { fg = p.info or p.blue },
    DiagnosticHint = { fg = p.muted },
    DiagnosticOk = { fg = p.add },
    DiagnosticUnnecessary = { fg = p.muted },
    DiagnosticDeprecated = { sp = p.dim, strikethrough = true },
    DiagnosticVirtualTextError = { fg = p.err, bg = p.errBg },
    DiagnosticVirtualTextWarn = { fg = p.warn, bg = p.warnBg },
    DiagnosticVirtualTextInfo = { fg = p.info or p.blue, bg = p.infoBg },
    DiagnosticVirtualTextHint = { fg = p.muted, bg = p.side },
    DiagnosticVirtualTextOk = { fg = p.add, bg = p.addBg },
    DiagnosticUnderlineError = { sp = p.err, undercurl = true },
    DiagnosticUnderlineWarn = { sp = p.warn, undercurl = true },
    DiagnosticUnderlineInfo = { sp = p.info or p.blue, undercurl = true },
    DiagnosticUnderlineHint = { sp = p.dim, undercurl = true },
    DiagnosticUnderlineOk = { sp = p.add, undercurl = true },
  }
end

---Colours for the symbols in completion menus, by kind.
local KINDS = {
  fn = { "Function", "Method", "Constructor" },
  type = { "Class", "Interface", "Struct", "Enum", "TypeParameter" },
  kw = { "Keyword", "Operator" },
  num = { "Constant", "EnumMember", "Value", "Unit", "Event", "Color" },
  str = { "Text", "Snippet" },
  blue = { "File", "Folder", "Reference" },
  punct = { "Variable", "Field", "Property", "Module" },
}

---mini.icons sorts its icons into nine colours. Red, orange and yellow would read as a status here.
local ICONS = {
  Azure = "blue",
  Blue = "str",
  Cyan = "type",
  Green = "num",
  Grey = "muted",
  Orange = "title",
  Purple = "title",
  Red = "str",
  Yellow = "num",
}

---Plugins define their groups with "default = true", so a group is listed here only where the plugin's
---own choice is a fixed colour or leads to the wrong role.
---@param p phiolet.Palette
---@return phiolet.Groups
local function plugins(p)
  local chip = { fg = p.onButton, bg = p.button, bold = true }
  local row = { bg = p.row }
  local float = { fg = p.fg, bg = p.float }
  local active = { fg = p.focus, bg = p.float } -- the border of the box that takes your typing

  local groups = {
    -- snacks: picker and explorer
    SnacksPickerInputBorder = active,
    SnacksPickerInputCursorLine = { bg = p.float },
    SnacksPickerListCursorLine = row,
    SnacksPickerPreviewCursorLine = { bg = p.hi },
    SnacksPickerPrompt = { fg = p.accent, bold = true },
    SnacksPickerMatch = { fg = p.kw, bold = true },
    SnacksPickerInputSearch = { fg = p.fg },
    SnacksPickerToggle = chip,
    SnacksPickerSelected = { fg = p.accent },
    SnacksPickerUnselected = { fg = p.dim },
    SnacksPickerDir = { fg = p.muted },
    SnacksPickerPathHidden = { fg = p.muted },
    SnacksPickerPathIgnored = { fg = p.dim },
    SnacksPickerLink = { fg = p.muted, italic = true },
    SnacksPickerTree = { fg = p.border },
    SnacksPickerTotals = { fg = p.muted },
    SnacksPickerBufFlags = { fg = p.muted },
    SnacksPickerKeymapRhs = { fg = p.muted },
    SnacksPickerFileType = { fg = p.type },
    SnacksPickerRow = { fg = p.muted },
    SnacksPickerCol = { fg = p.muted },
    SnacksPickerIdx = { fg = p.muted },
    SnacksPickerDesc = { fg = p.muted },
    SnacksPickerPickWin = chip,
    SnacksPickerPickWinCurrent = { fg = p.onAccent, bg = p.accent, bold = true },
    SnacksPickerGitStatusAdded = { fg = p.add },
    SnacksPickerGitStatusStaged = { fg = p.add },
    SnacksPickerGitStatusUntracked = { fg = p.add },
    SnacksPickerGitStatusModified = { fg = p.mod },
    SnacksPickerGitStatusDeleted = { fg = p.err },
    SnacksPickerGitStatusUnmerged = { fg = p.warn },
    SnacksPickerGitStatusIgnored = { fg = p.dim },
    SnacksPickerGitStatus = { fg = p.type },
    SnacksPickerGitDate = { fg = p.muted },

    -- snacks: diff and GitHub
    SnacksDiffHeader = { fg = p.blue, bg = p.infoBg },
    SnacksDiffAdd = { bg = p.addBg },
    SnacksDiffDelete = { bg = p.errBg },
    SnacksDiffContext = { bg = p.float },
    SnacksDiffConflict = { bg = p.warnBg },
    SnacksDiffAddLineNr = { fg = p.add, bg = p.addBg },
    SnacksDiffDeleteLineNr = { fg = p.err, bg = p.errBg },
    SnacksDiffContextLineNr = { fg = p.lineNo, bg = p.float },
    SnacksDiffConflictLineNr = { fg = p.warn, bg = p.warnBg },
    SnacksGhGreen = { fg = p.add },
    SnacksGhRed = { fg = p.err },
    SnacksGhPurple = { fg = p.title },
    SnacksGhGray = { fg = p.muted },
    SnacksGhBotBadge = { fg = p.muted },
    SnacksGhAuthorBadge = { fg = p.title },
    SnacksGhOwnerBadge = { fg = p.title },

    -- snacks: dashboard
    SnacksDashboardHeader = { fg = p.title },
    SnacksDashboardTitle = { fg = p.title, bold = true },
    SnacksDashboardIcon = { fg = p.blue },
    SnacksDashboardKey = { fg = p.title, bold = true },
    SnacksDashboardDesc = { fg = p.fg },
    SnacksDashboardFile = { fg = p.fg },
    SnacksDashboardDir = { fg = p.muted },
    SnacksDashboardFooter = { fg = p.muted },
    SnacksDashboardSpecial = { fg = p.blue },

    -- snacks: the rest
    SnacksIndent = { fg = p.guide, nocombine = true },
    SnacksIndentScope = { fg = p.guideOn, nocombine = true },
    SnacksDim = { fg = p.dim },
    SnacksInputNormal = float,
    SnacksInputBorder = active,
    SnacksInputTitle = { link = "FloatTitle" },
    SnacksInputIcon = { fg = p.accent },
    SnacksFooterKey = chip,
    SnacksFooterDesc = { fg = p.muted, bg = p.float },
    SnacksWinKey = { fg = p.accent, bold = true },
    SnacksWinKeyDesc = { fg = p.fg },
    SnacksStatusColumnMark = { fg = p.accent },
    SnacksZenIcon = { fg = p.accent },

    -- blink.cmp
    BlinkCmpLabelMatch = { fg = p.kw, bold = true },
    BlinkCmpLabelDeprecated = { fg = p.muted, strikethrough = true },
    BlinkCmpMenuBorder = { link = "FloatBorder" },
    BlinkCmpDocBorder = { link = "FloatBorder" },
    BlinkCmpDocSeparator = { link = "FloatBorder" },
    BlinkCmpDocCursorLine = { bg = p.hi },
    BlinkCmpSignatureHelpBorder = { link = "FloatBorder" },
    BlinkCmpGhostText = { fg = p.dim, italic = true },

    -- which-key
    WhichKey = { fg = p.accent, bold = true },
    WhichKeyGroup = { fg = p.blue },
    WhichKeyDesc = { fg = p.fg },
    WhichKeySeparator = { fg = p.dim },
    WhichKeyValue = { fg = p.muted },

    -- flash
    FlashBackdrop = { fg = p.dim },
    FlashMatch = { link = "Search" },
    FlashCurrent = { link = "CurSearch" },
    FlashLabel = { fg = p.onAccent, bg = p.accent, bold = true },
    FlashPromptIcon = { fg = p.accent },

    -- noice
    NoiceCmdlinePopup = float,
    NoiceCmdlinePopupBorder = active,
    NoiceCmdlinePopupBorderSearch = active,
    NoiceCmdlinePopupTitle = { link = "FloatTitle" },
    NoiceCmdlineIcon = { fg = p.accent },
    NoiceCmdlineIconSearch = { fg = p.accent },
    NoiceConfirm = float,
    NoiceConfirmBorder = active,
    NoiceFormatConfirmDefault = chip,
    NoiceFormatProgressDone = chip,
    NoiceFormatDate = { fg = p.muted },
    NoiceFormatEvent = { fg = p.muted },
    NoiceFormatKind = { fg = p.muted },
    NoiceLspProgressSpinner = { fg = p.accent },
    NoiceLspProgressTitle = { fg = p.muted },
    NoiceVirtualText = { fg = p.muted, bg = p.side },

    -- trouble
    TroublePreview = { bg = p.wordStrong },
    TroubleCount = chip,
    TroublePos = { fg = p.muted },
    TroubleIndent = { fg = p.border },
    TroubleIndentFoldClosed = { fg = p.muted },

    -- todo-comments: it takes the other keywords from the diagnostic colours
    TodoBgNOTE = { fg = p.bg, bg = p.type, bold = true },
    TodoFgNOTE = { fg = p.type },
    TodoSignNOTE = { fg = p.type },
    TodoBgPERF = { fg = p.bg, bg = p.num, bold = true },
    TodoFgPERF = { fg = p.num },
    TodoSignPERF = { fg = p.num },
    TodoBgTEST = { fg = p.bg, bg = p.num, bold = true },
    TodoFgTEST = { fg = p.num },
    TodoSignTEST = { fg = p.num },

    -- gitsigns: the signs follow Added, Changed and Removed
    GitSignsCurrentLineBlame = { fg = p.muted, italic = true },
    GitSignsAddPreview = { bg = p.addBg },
    GitSignsDeletePreview = { bg = p.errBg },
    GitSignsDeleteVirtLn = { bg = p.errBg },
    GitSignsAddInline = { bg = p.addText },
    GitSignsChangeInline = { bg = p.modText },
    GitSignsDeleteInline = { bg = p.errText },

    -- render-markdown
    RenderMarkdownCode = { bg = p.code },
    RenderMarkdownCodeInfo = { fg = p.muted },
    RenderMarkdownCodeInline = { fg = p.fn, bg = p.code },
    RenderMarkdownInlineHighlight = { bg = p.wordStrong },
    RenderMarkdownBullet = { fg = p.num },
    RenderMarkdownDash = { fg = p.frame },
    RenderMarkdownQuote = { fg = p.focus },
    RenderMarkdownTableHead = { fg = p.frame },
    RenderMarkdownTableRow = { fg = p.frame },
    RenderMarkdownTodo = { fg = p.muted },
    RenderMarkdownHint = { fg = p.title },
    RenderMarkdownSuccess = { fg = p.num },

    -- grug-far
    GrugFarHelpHeaderKey = { fg = p.accent, bold = true },
    GrugFarHelpWinActionKey = { fg = p.accent, bold = true },
    GrugFarInputPlaceholder = { fg = p.dim },
    GrugFarResultsPath = { fg = p.blue },
    GrugFarResultsMatch = { link = "Search" },
    GrugFarCurrentMatch = { link = "CurSearch" },
    GrugFarResultsMatchAdded = { bg = p.addText },
    GrugFarResultsMatchRemoved = { bg = p.errText },
    GrugFarResultsAddIndicator = { fg = p.add },
    GrugFarResultsChangeIndicator = { fg = p.mod },
    GrugFarResultsRemoveIndicator = { fg = p.err },

    -- lazy.nvim
    LazyH1 = chip,
    LazyButton = { fg = p.fg, bg = p.active },
    LazyButtonActive = chip,
    LazyProgressDone = { fg = p.accent, bold = true },
    LazyProgressTodo = { fg = p.border, bold = true },
    LazyCommit = { fg = p.num },

    -- mason: every colour of its own is fixed
    MasonHeader = chip,
    MasonHeaderSecondary = chip,
    MasonHighlight = { fg = p.blue },
    MasonHighlightSecondary = { fg = p.title },
    MasonHighlightBlock = { fg = p.onButton, bg = p.button },
    MasonHighlightBlockBold = chip,
    MasonHighlightBlockSecondary = { fg = p.onButton, bg = p.button },
    MasonHighlightBlockBoldSecondary = chip,
    MasonMuted = { fg = p.muted },
    MasonMutedBlock = { fg = p.fg, bg = p.active },
    MasonMutedBlockBold = { fg = p.fg, bg = p.active, bold = true },

    -- optional LazyVim extras
    TreesitterContext = { bg = p.hover },
    TreesitterContextLineNumber = { fg = p.lineNo, bg = p.hover },
    NeoTreeNormal = { fg = p.fg, bg = p.side },
    NeoTreeNormalNC = { fg = p.fg, bg = p.side },
    NeoTreeWinSeparator = { fg = p.border, bg = p.side },
    NeoTreeIndentMarker = { fg = p.border },
    NeoTreeDotfile = { fg = p.muted },
    NeoTreeDimText = { fg = p.dim },
    NeoTreeFadeText1 = { fg = p.muted },
    NeoTreeFadeText2 = { fg = p.dim },
    NeoTreeMessage = { fg = p.muted, italic = true },
    NeoTreeModified = { fg = p.mod },
    NeoTreeGitModified = { fg = p.mod },
    NeoTreeGitConflict = { fg = p.warn, bold = true },
    NeoTreeGitUntracked = { fg = p.add },
    NeoTreeTitleBar = chip,
    NeoTreeTabActive = { fg = p.fg, bg = p.bg, bold = true },
    NeoTreeTabInactive = { fg = p.muted, bg = p.side },
    NeoTreeTabSeparatorActive = { fg = p.border, bg = p.bg },
    NeoTreeTabSeparatorInactive = { fg = p.border, bg = p.side },
    MiniIndentscopeSymbol = { fg = p.guideOn, nocombine = true },
    MiniIndentscopeSymbolOff = { fg = p.guide, nocombine = true },

    -- neotest: every colour of its own is fixed
    NeotestPassed = { fg = p.add },
    NeotestFailed = { fg = p.err },
    NeotestRunning = { fg = p.accent },
    NeotestWatching = { fg = p.accent },
    NeotestSkipped = { fg = p.muted },
    NeotestUnknown = { fg = p.muted },
    NeotestAdapterName = { link = "Title" },
    NeotestDir = { link = "Directory" },
    NeotestFile = { fg = p.fg },
    NeotestNamespace = { fg = p.type },
    NeotestTarget = { fg = p.accent },
    NeotestMarked = { fg = p.accent, bold = true },
    NeotestWinSelect = { fg = p.accent, bold = true },
    NeotestIndent = { fg = p.border },
    NeotestExpandMarker = { fg = p.border },

    -- fzf-lua
    FzfLuaNormal = { link = "NormalFloat" },
    FzfLuaBorder = { link = "FloatBorder" },
    FzfLuaTitle = { link = "FloatTitle" },
    FzfLuaTitleFlags = chip,
    FzfLuaCursorLine = row,
    FzfLuaHeaderBind = { fg = p.accent, bold = true },
    FzfLuaHeaderText = { fg = p.muted },
    FzfLuaLivePrompt = { fg = p.accent },
    FzfLuaLiveSym = { fg = p.accent },
    FzfLuaPathLineNr = { fg = p.num },
    FzfLuaPathColNr = { fg = p.muted },
    FzfLuaBufNr = { fg = p.num },
    FzfLuaBufFlagCur = { fg = p.accent },
    FzfLuaBufFlagAlt = { fg = p.muted },
    FzfLuaTabTitle = { fg = p.blue, bold = true },
    FzfLuaTabMarker = { fg = p.accent, bold = true },
    FzfLuaFzfMatch = { fg = p.kw, bold = true },
    FzfLuaFzfPointer = { fg = p.accent },
    FzfLuaFzfPrompt = { fg = p.accent },
    FzfLuaFzfInfo = { fg = p.muted },

    -- crates.nvim
    CratesNvimPopupPillText = { fg = p.fg, bg = p.active },
    CratesNvimPopupPillBorder = { fg = p.active },
    CratesNvimPopupEnabled = { fg = p.accent },
    CratesNvimPopupTransitive = { fg = p.blue },
  }

  for name, role in pairs(ICONS) do
    groups["MiniIcons" .. name] = { fg = p[role] }
  end
  for role, kinds in pairs(KINDS) do
    for _, kind in ipairs(kinds) do
      groups["BlinkCmpKind" .. kind] = { fg = p[role] }
      groups["NoiceCompletionItemKind" .. kind] = { fg = p[role] }
    end
  end

  -- noice gives every kind of prompt its own title group and colours it like the border
  for _, kind in ipairs({ "Cmdline", "Search", "Filter", "Lua", "Help", "Input", "Calculator", "IncRename" }) do
    groups["NoiceCmdlinePopupTitle" .. kind] = { link = "FloatTitle" }
  end

  -- headings are all purple; the bar behind them fades out with the level
  for level = 1, 6 do
    groups["RenderMarkdownH" .. level .. "Bg"] = { bg = level < 3 and p["h" .. level] or p.h3 }
  end

  -- one guide colour at every depth, instead of a rainbow with red and amber in it
  for depth = 1, 8 do
    groups["SnacksIndent" .. depth] = { fg = p.guide, nocombine = true }
  end

  -- notifications: the icon and the title carry the level, the box stays quiet
  local levels = { Error = p.err, Warn = p.warn, Info = p.info or p.blue, Debug = p.muted, Trace = p.muted }
  for level, colour in pairs(levels) do
    groups["SnacksNotifier" .. level] = float
    groups["SnacksNotifierBorder" .. level] = { link = "FloatBorder" }
    groups["SnacksNotifierIcon" .. level] = { fg = colour, bg = p.float }
    groups["SnacksNotifierTitle" .. level] = { fg = colour, bg = p.float, bold = true }
    groups["SnacksNotifierFooter" .. level] = { fg = p.muted, bg = p.float }
  end

  return groups
end

---bufferline mixes its colours from Normal and gets ones that are not in the palette, so all of them are set.
---@param p phiolet.Palette
---@param config phiolet.Config
---@return phiolet.Groups
local function bufferline(p, config)
  local bar = config.transparent and "NONE" or p.side
  local states = {
    [""] = { fg = p.muted, bg = bar }, -- hidden buffers
    Visible = { fg = p.punct, bg = p.hover }, -- shown in a window without the cursor
    Selected = { fg = p.fg, bg = p.bg },
  }
  local groups = {
    BufferLineFill = { bg = bar },
    BufferLineBackground = states[""],
    BufferLineTab = states[""],
    BufferLineTabSelected = { fg = p.accent, bg = p.bg, bold = true },
    BufferLineTabClose = states[""],
    BufferLineTruncMarker = states[""],
    BufferLineGroupLabel = { fg = p.onButton, bg = p.button },
    BufferLineGroupSeparator = { fg = p.border, bg = bar },
    BufferLineOffsetSeparator = { fg = p.border, bg = bar },
    BufferLineIndicatorSelected = { fg = p.accent, bg = p.bg },
    BufferLineIndicatorVisible = { fg = p.hover, bg = p.hover },
    BufferLineTabSeparator = { fg = p.border, bg = bar },
    BufferLineTabSeparatorSelected = { fg = p.border, bg = p.bg },
  }
  local colours = { Error = p.err, Warning = p.warn, Info = p.blue, Hint = p.muted, Modified = p.mod, Pick = p.accent }

  for suffix, state in pairs(states) do
    for _, part in ipairs({ "Buffer", "Numbers", "CloseButton", "Diagnostic", "Duplicate" }) do
      groups["BufferLine" .. part .. suffix] = state
    end
    for part, colour in pairs(colours) do
      groups["BufferLine" .. part .. suffix] =
        { fg = colour, bg = state.bg, bold = part == "Pick" or suffix == "Selected" }
      groups["BufferLine" .. part .. "Diagnostic" .. suffix] = { fg = colour, bg = state.bg }
    end
    groups["BufferLineSeparator" .. suffix] = { fg = p.border, bg = state.bg }
  end
  -- the file icons: here bufferline calls a visible buffer "Inactive"
  for name, role in pairs(ICONS) do
    groups["BufferLineMiniIcons" .. name] = { fg = p[role], bg = states[""].bg }
    groups["BufferLineMiniIcons" .. name .. "Inactive"] = { fg = p[role], bg = states.Visible.bg }
    groups["BufferLineMiniIcons" .. name .. "Selected"] = { fg = p[role], bg = states.Selected.bg }
  end
  groups.BufferLineBufferSelected = { fg = p.fg, bg = p.bg, bold = true }
  groups.BufferLineHintSelected = groups.BufferLineBufferSelected
  return groups
end

---Only for the light themes. Three things differ from the dark ones: the current line and the open tab
---are lighter than the page, panels are darker than the page while popups with a frame are near-white, and
---purple text on a panel, on a tint or in a menu is a step deeper.
---@param p phiolet.Palette
---@param config phiolet.Config
---@return phiolet.Groups
local function day(p, config)
  local bg = config.transparent and "NONE" or p.bg
  local panel = { fg = p.fg, bg = p.side }
  local border = { fg = p.frame, bg = p.side }
  local doc = { fg = p.fg, bg = p.doc }
  local docBorder = { fg = p.frame, bg = p.doc }
  local framed = { fg = p.fg, bg = p.float }
  local title = { fg = p.kwSmall, bg = p.side, bold = true }
  local current = { bg = p.line, sp = p.frame } -- in a diff Neovim draws it as a line below the text, in the colour `sp`

  local groups = {
    -- the current line runs through the line number and the signs
    CursorLine = current,
    CursorColumn = current,
    CursorLineNr = { fg = p.fg, bg = p.line, bold = true },
    CursorLineSign = { fg = p.lineNo, bg = p.line },
    CursorLineFold = { fg = p.lineNo, bg = p.line },
    -- the same in a window without the cursor, see init.lua
    PhioletCursorLineNC = { bg = p.bar, sp = p.frame },
    PhioletCursorLineNrNC = { fg = p.label, bg = p.bar },
    ColorColumn = { bg = p.hi },
    -- Popups without a frame, such as help and diagnostics, open right below the current line, so they are lavender
    -- like the text beside the completion menu. The windows named after them have a frame, or dim the page behind
    -- them, and stay near-white.
    NormalFloat = doc,
    FzfLuaNormal = framed,
    LazyNormal = framed,
    SnacksGhNormal = framed,
    SnacksGhNormalFloat = framed,
    WhichKeyNormal = framed,
    -- no background, so that a border has the one of its window, and a title or a footer the one of the border
    FloatBorder = { fg = p.frame },
    FloatTitle = { fg = p.title, bold = true },
    FloatFooter = { fg = p.muted },
    SnacksFooterDesc = { fg = p.muted },
    PhioletSelCursor = { fg = p.bg, bg = p.selCursor }, -- the cursor in visual mode, see init.lua
    -- A match has a line in its own colour, which covers the one below a word that is written to.
    Search = { fg = p.findFg, bg = p.find, sp = p.find, underline = true },
    CurSearch = { fg = p.curFg, bg = p.cur, sp = p.cur, bold = true, underline = true },
    MatchParen = { fg = p.fg, bg = p.bracket, bold = true },
    -- A closed fold: a dashed line says that something is hidden below. The text colour is for its sign.
    -- The fill is gray, because a lavender line is a changed one in a diff.
    Folded = { fg = p.kwSmall, bg = p.fold, sp = p.box, underdashed = true },
    TabLine = { fg = p.label, bg = config.transparent and "NONE" or p.side },
    TabLineSel = { fg = p.fg, bg = p.bar, bold = true },
    WinBar = { fg = p.label, bg = config.transparent and "NONE" or p.bar },
    WinBarNC = { fg = p.muted, bg = config.transparent and "NONE" or p.bar },

    -- the completion menu, the text beside it and the help for a call
    Pmenu = { fg = p.fg, bg = p.menu },
    PmenuKind = { fg = p.type, bg = p.menu },
    PmenuExtra = { fg = p.muted, bg = p.menu },
    PmenuMatchSel = { fg = p.kwRow, bold = true },
    PmenuSbar = { bg = p.doc },
    PmenuThumb = { bg = p.box },
    PmenuBorder = { fg = p.frame, bg = p.menu },
    BlinkCmpMenuBorder = { fg = p.frame, bg = p.menu },
    BlinkCmpLabelMatch = { fg = p.kwMenu, bold = true },
    BlinkCmpDoc = doc,
    BlinkCmpDocBorder = docBorder,
    BlinkCmpDocSeparator = docBorder,
    BlinkCmpDocCursorLine = { bg = p.line },
    BlinkCmpSignatureHelp = doc,
    BlinkCmpSignatureHelpBorder = docBorder,
    LspSignatureActiveParameter = { bg = p.wordStrong, sp = p.accent, bold = true, underline = true },

    -- text that is not there yet, and hints that are not in the file
    LspInlayHint = { fg = p.muted, bg = p.side },
    ComplHint = { fg = p.ghost, italic = true },
    PreInsert = { fg = p.ghost, italic = true },
    BlinkCmpGhostText = { fg = p.ghost, italic = true },

    -- changed words in a diff. The text turns dark, because the purple of keywords is too pale on them.
    DiffText = { fg = p.fg, bg = p.modText },
    DiffTextAdd = { fg = p.fg, bg = p.addText },
    GitSignsAddInline = { fg = p.fg, bg = p.addText },
    GitSignsChangeInline = { fg = p.fg, bg = p.modText },
    GitSignsDeleteInline = { fg = p.fg, bg = p.errText },
    LuaLineDiffChange = { fg = p.kwSmall }, -- the count in the status line

    -- warnings: marks are brighter than text could be
    DiagnosticVirtualTextWarn = { fg = p.warn, bg = p.warnSoft },
    DiagnosticSignWarn = { fg = p.warnMark },
    DiagnosticUnderlineWarn = { sp = p.warnMark, undercurl = true },
    SpellCap = { sp = p.warnMark, undercurl = true },

    -- The same word elsewhere is a violet fill. Only where it is written to it has a line too, because
    -- blue text with a line is a link.
    LspReferenceWrite = { bg = p.word, sp = p.accent, underline = true },

    -- the fields of a snippet
    SnippetTabstop = { bg = p.word, sp = p.wordLine, underline = true },
    SnippetTabstopActive = { bg = p.wordStrong, sp = p.accent, underline = true },

    -- Markdown: titles are a step deeper, because they lie on a lavender bar. Code is teal, to stay apart
    -- from purple titles and blue links.
    ["@markup.heading"] = { fg = p.kwSmall, bold = true },
    ["@markup.raw"] = { fg = p.inline },
    ["@markup.link.url"] = { fg = p.str, underline = true },
    ["@markup.list.unchecked"] = { fg = p.box },
    RenderMarkdownCodeInline = { fg = p.inline, bg = p.hi },
    RenderMarkdownH1Bg = { bg = p.h1, sp = p.accent, underline = true },
    RenderMarkdownH2Bg = { bg = p.h2, sp = p.frame, underline = true },
    RenderMarkdownH3Bg = { bg = p.h3, sp = p.frame, underdotted = true },
    RenderMarkdownBullet = { fg = p.leaf },

    -- Pickers and the explorer share their groups: the list is a panel and the preview a page. The picked row
    -- is lit and underlined like the open tab. In an explorer without the focus it is lit only.
    SnacksPicker = panel,
    SnacksPickerBorder = border,
    SnacksPickerTitle = title,
    SnacksPickerFooter = { fg = p.muted, bg = p.side },
    SnacksPickerBox = panel,
    SnacksPickerBoxBorder = border,
    SnacksPickerBoxTitle = title,
    SnacksPickerList = panel,
    SnacksPickerListBorder = border,
    SnacksPickerListTitle = title,
    SnacksPickerListCursorLine = { bg = p.line, sp = p.accent, underline = true },
    SnacksPickerInput = panel,
    SnacksPickerInputCursorLine = { bg = p.side },
    SnacksPickerInputBorder = { fg = p.box, bg = p.side },
    SnacksPickerInputTitle = title,
    SnacksPickerPreview = { fg = p.fg, bg = bg },
    SnacksPickerPreviewBorder = { fg = p.frame, bg = bg },
    SnacksPickerPreviewTitle = { fg = p.title, bg = bg, bold = true },
    SnacksPickerPreviewCursorLine = current,
    SnacksPickerMatch = { fg = p.findFg, bg = p.find, sp = p.find, bold = true, underline = true },
    PhioletPanelKeyword = { fg = p.kwSmall, italic = true }, -- keywords in the results of a grep, see init.lua
    SnacksPickerUnselected = { fg = p.box },
    SnacksPickerPathIgnored = { fg = p.ignored },
    SnacksPickerGitStatusIgnored = { fg = p.ignored },
    SnacksPickerGitStatusModified = { fg = p.kwSmall },
    SnacksPickerGitStatusRenamed = { fg = p.renamed },

    -- Other panels. Mason and the splits of noice show a current line, which cannot be seen on a popup.
    MasonNormal = panel,
    MasonHeading = { fg = p.kwSmall, bold = true },
    MasonHighlightSecondary = { fg = p.kwSmall },
    LazyH2 = { fg = p.title, bold = true },
    NoiceSplit = panel,
    NoiceSplitBorder = border,
    SnacksNormal = panel, -- the terminal
    SnacksNormalNC = panel,
    SnacksWinBar = title,
    TroubleNormal = panel,
    TroubleNormalNC = panel,
    NeoTreeDimText = { fg = p.ignored },
    NeoTreeFadeText2 = { fg = p.ignored },
    NeoTreeGitModified = { fg = p.kwSmall },
    NeoTreeGitRenamed = { fg = p.renamed },
    NeoTreeGitIgnored = { fg = p.ignored },
    TreesitterContext = { bg = p.bar },
    TreesitterContextLineNumber = { fg = p.lineNo, bg = p.bar },
    TreesitterContextBottom = { sp = p.edge, underline = true },

    -- the counter beside a search match
    NoiceVirtualText = { fg = p.type, bg = p.matchBg },

    -- which-key uses the colour of its arrows for the words "close" and "back" too
    WhichKeySeparator = { fg = p.muted },

    -- buttons without the purple
    NoiceFormatConfirm = { fg = p.fg, bg = p.control },
    NoiceFormatProgressTodo = { fg = p.fg, bg = p.control },
    LazyButton = { fg = p.fg, bg = p.control },
    MasonMutedBlock = { fg = p.fg, bg = p.control },
    MasonMutedBlockBold = { fg = p.fg, bg = p.control, bold = true },
    CratesNvimPopupPillText = { fg = p.fg, bg = p.control },
    CratesNvimPopupPillBorder = { fg = p.control },
  }

  -- icons: a pale violet, because the purple marks modified files
  for _, name in ipairs({ "Orange", "Purple" }) do
    groups["MiniIcons" .. name] = { fg = p.box }
  end

  -- the tabs of bufferline: names are darker than on the dark themes, the open tab is lit and underlined
  for group, hl in pairs(bufferline(p, config)) do
    local change = {}
    if hl.bg == p.bg then
      change = { bg = p.bar, sp = p.accent, underline = true }
    elseif hl.bg == p.hover then
      change = { bg = p.bg }
    elseif hl.fg == p.muted then
      change = { fg = p.label }
    elseif hl.fg == p.mod then
      change = { fg = p.kwSmall }
    end
    if group:find("MiniIcons") and hl.fg == p.title then
      change.fg = p.box
    end
    groups[group] = vim.tbl_extend("force", hl, change)
  end
  groups.BufferLineIndicatorVisible = { fg = p.bg, bg = p.bg }

  return groups
end

---@param p phiolet.Palette
---@param config phiolet.Config
---@return phiolet.Groups
function M.get(p, config)
  local groups = {}
  local parts = { editor, syntax, treesitter, lsp, plugins, bufferline }
  if p.background == "light" then
    parts[#parts + 1] = day
  end
  for _, part in ipairs(parts) do
    for group, hl in pairs(part(p, config)) do
      groups[group] = hl
    end
  end
  return groups
end

return M
