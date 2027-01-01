# Phiolet

Phiolet is a high-contrast Obsidian theme in blues and purples. Headings are purple, links are blue and tags are indigo, on white text in dark mode and on near-black text in light mode. The theme has five dark levels, from Deep to Lighter, and two light themes, Day and Day Haze. The dark levels differ only in their backgrounds. Day Haze has a deeper page than Day, and most code colours are deeper to match.

![One note in Obsidian, half in the dark theme and half in the light theme.](screenshot.png)

Phiolet needs Obsidian 1.13 or later. In an older version the callouts lose their colours.

## Install

Phiolet is not in Obsidian's list of community themes yet, so you install it by hand.

1. Create the folder `.obsidian/themes/Phiolet` in your vault. The name must be exactly `Phiolet`. The `.obsidian` folder is hidden in most file managers.
2. Copy `manifest.json` and `theme.css` into that folder. In the main Phiolet repository, both files are in the folder [`obsidian/Phiolet`](https://github.com/fzizzle/phiolet/tree/main/obsidian/Phiolet).
3. Restart Obsidian, open **Settings → Appearance → Themes** and choose **Phiolet**.

To update, replace the two files. If you use the [Day Haze snippet](snippets/phiolet-day-haze.css), replace it too. A theme that you install by hand does not update by itself.

## Choose a level

Obsidian decides between dark and light with **Settings → Appearance → Base color scheme**. Phiolet follows that setting, and it follows the system if you chose that. Without further steps, dark mode uses the level called Phiolet and light mode uses Phiolet Day.

### With Style Settings

1. Install and enable the community plugin [Style Settings](https://community.obsidian.md/plugins/obsidian-style-settings).
2. Open **Settings → Style Settings → Phiolet**.
3. Choose a level under **Dark background** and one under **Light background**.

When Obsidian starts, the standard level can show for a moment before the plugin loads.

### With a CSS snippet

You do not need a plugin. This snippet turns dark mode into Phiolet Deep:

<!-- snippet -->
```css
/* Phiolet Deep */
.theme-dark.theme-dark {
  --phiolet-side: #111218;
  --phiolet-bg: #16161e;
  --phiolet-hover: #1a1a23;
  --phiolet-hi: #1e1f28;
  --phiolet-active: #23242e;
  --phiolet-border: #292a35;
  --phiolet-sel: #373847;
}
```
<!-- /snippet -->

1. Save it as a file that ends in `.css`, for example `phiolet-level.css`, in the folder `.obsidian/snippets` of your vault.
2. Turn it on under **Settings → Appearance → CSS snippets**.

For another dark level, replace the seven colours with a row from this table.

<!-- levels -->
| Level | `side` | `bg` | `hover` | `hi` | `active` | `border` | `sel` |
|---|---|---|---|---|---|---|---|
| Phiolet Deep | `#111218` | `#16161e` | `#1a1a23` | `#1e1f28` | `#23242e` | `#292a35` | `#373847` |
| Phiolet Between | `#14151c` | `#191a23` | `#1d1e28` | `#21222d` | `#262733` | `#2d2e3b` | `#3a3b4d` |
| Phiolet | `#171821` | `#1c1d28` | `#20212d` | `#242532` | `#2a2b39` | `#303141` | `#3e3f54` |
| Phiolet Light | `#1f202b` | `#242533` | `#282939` | `#2d2e3e` | `#323345` | `#393a4e` | `#41425d` |
| Phiolet Lighter | `#262734` | `#2b2c3d` | `#2f3043` | `#343548` | `#393a4f` | `#404158` | `#404260` |
<!-- /levels -->

A light theme is more than seven colours, so Phiolet Day Haze has a file of its own. Copy [`phiolet-day-haze.css`](snippets/phiolet-day-haze.css) into the snippets folder and turn it on in the same way. It changes light mode only.

A snippet takes priority over Style Settings, so use one or the other.

## If something looks wrong

- **Phiolet Deep, Between, Light or Lighter is in your list of themes.** Before version 1.0, each level was a theme of its own. Choose **Phiolet**, set the level as described above, and delete the folders of the old themes from `.obsidian/themes`.
- **A colour is not from Phiolet.** Other CSS snippets take priority over the theme. Turn them off under **Settings → Appearance → CSS snippets** to find the one that causes it.
- **The accent colour setting does nothing.** Phiolet always uses its own purple, because the other colours are chosen to be readable next to it.
- **An exported PDF is light.** Obsidian always exports in light mode, so the PDF uses the light colours of Phiolet on a white page.

## Other apps

Phiolet also exists for editors, terminals and other apps. All versions come from one palette, and `theme.css` is generated from it, so please report problems and suggest changes in the [main repository](https://github.com/fzizzle/phiolet).

## Licence

[MIT](LICENSE)
