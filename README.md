<div align="center">

<img src="src/img/logo.png" alt="agnote logo" width="128">

# agnote

**Notes, whiteboards and to-dos in one Windows app.**<br>
Works offline, needs no account, and keeps your data on your own PC.

[![Version](https://img.shields.io/github/v/release/tiendat13ns/agnote?label=version&color=262626)](https://github.com/tiendat13ns/agnote/releases/latest) [![Downloads](https://img.shields.io/github/downloads/tiendat13ns/agnote/total?label=downloads&color=525252)](https://github.com/tiendat13ns/agnote/releases) ![Windows x64](https://img.shields.io/badge/Windows-x64-737373) ![Electron](https://img.shields.io/badge/Electron-45-737373?logo=electron&logoColor=white)

[**Download**](https://github.com/tiendat13ns/agnote/releases/latest) · [Features](#features) · [What's new](https://github.com/tiendat13ns/agnote/releases) · [Shortcuts](#shortcuts) · [For developers](#for-developers)

<img src="docs/month.png" alt="Month view with tasks and lunar dates in each day" width="880">

</div>

## Features

### Notes

A familiar, Word-style editor with headings, lists, checklists, tables, images, highlights and links. Type `/` to insert anything quickly. Nest pages inside pages, and jump around with the outline on the right. Lock a page so it can't be deleted by accident. Export to PDF, Word, HTML, Markdown or TXT.

<img src="docs/note.png" alt="A note with headings, lists and a checklist" width="880">

### Boards

An infinite whiteboard for sketching, drawing diagrams, and placing sticky notes and images. Arrows snap to shapes and follow them when you move things around. Export to PNG or SVG.

<img src="docs/board.png" alt="A board with a diagram and sticky notes" width="880">

### To-dos

Plan by day, by week or on a full month grid, with optional **Vietnamese lunar dates** and holidays. Type `14:00 Team meeting` and agnote picks up the time. Click a task to check it off, or drag it to another day to move it. The Today page reminds you of unfinished tasks from earlier days.

<img src="docs/today.png" alt="The Today page in dark mode, with a reminder of unfinished tasks" width="880">

### Two pages side by side

Open any two pages together, notes or boards: hold <kbd>Alt</kbd> and click a page in the sidebar, or right-click it and choose **Open beside**. Drag the divider to resize.

<img src="docs/side-by-side.png" alt="A note and a board open side by side on a gradient background" width="880">

### And more

- Light, dark or follow Windows, a softer low-glare mode, your own accent color, and optional gradient backgrounds.
- Four languages: Vietnamese, English, Spanish and Japanese. Change it anytime in Settings.
- Saves automatically as you type and draw.
- Tells you when a new version is out, and updates only when you click.

## Install

1. Download `agnote-Setup-<version>.exe` from the [latest release](https://github.com/tiendat13ns/agnote/releases/latest).
2. Open the file and follow the steps.

> [!NOTE]
> The installer is not code-signed yet, so Windows SmartScreen may show a warning. Click **More info → Run anyway** to continue.

## Your data

Notes, boards, tasks and images are stored as files in `%APPDATA%\agnote\data`. Nothing is uploaded; the app only contacts GitHub to check for and download new versions.

- **Back up:** copy the `data` folder somewhere safe.
- **Uninstall, reinstall or update:** your data stays where it is.

## Shortcuts

| Keys | Action |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>N</kbd> | New note |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> | New board |
| <kbd>Ctrl</kbd>+<kbd>T</kbd> | To-dos |
| <kbd>Ctrl</kbd>+<kbd>P</kbd> | Find a page |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>E</kbd> | Export |
| <kbd>Ctrl</kbd>+<kbd>&#92;</kbd> | Show or hide the sidebar |
| <kbd>F1</kbd> | User guide and all shortcuts |

## For developers

agnote is built with Electron and plain JavaScript, with no UI framework. You need [Node.js](https://nodejs.org) and Git.

```bash
git clone https://github.com/tiendat13ns/agnote.git
cd agnote
npm install
npm start
```

| Command | What it does |
|---|---|
| `npm start` | Run the app from source |
| `npm run dist` | Build the installer into `dist/` |
| `npm run release` | Build and publish to Releases (needs the `GH_TOKEN` environment variable) |

Running from source uses the same data as the installed app. Set the `AGNOTE_DATA` environment variable to use a different data folder while testing.

<details>
<summary><b>Source layout</b></summary>

Code comments are in Vietnamese.

| Path | Role |
|---|---|
| `electron/` | `main.js`, `preload.js`: window, file access, updates, bridge to the UI |
| `src/app.js` | Sidebar, pages, search, export |
| `src/editor.js` | Note editor |
| `src/board.js` | Whiteboard |
| `src/docx.js` | Word (.docx) export |
| `src/tasks.js`, `src/lunar.js` | To-dos and the lunar calendar |
| `src/theme.js`, `src/motion.js`, `src/style.css` | Colors, motion, styling |
| `src/profile.js`, `src/tour.js`, `src/help.js` | Welcome screen, first-run tips, settings, F1 guide |
| `src/changelog.js` | Contents of "What's new" in the app |
| `src/i18n.js`, `src/lang/` | Translations |
| `src/img/` | Logos shown in the app |
| `build/` | App icon and installer script |

</details>

<details>
<summary><b>Add or fix a translation</b></summary>

Vietnamese is the source language: every visible string is written as `_t('Vietnamese text')`. Translations live in `src/lang/en.js`, `src/lang/es.js` and `src/lang/ja.js`. Strings without a translation fall back to Vietnamese.

</details>

<details>
<summary><b>Release a new version</b></summary>

1. Bump `version` in `package.json` and add an entry with the same version at the top of `src/changelog.js`, in all four languages.
2. Run `npm run dist`.
3. Create a Release tagged `v<version>` and attach the three files from `dist/`: `agnote-Setup-<version>.exe`, its `.blockmap`, and `latest.yml`.

Installed apps will find the new version and show a card in the sidebar.

</details>

## License

agnote is released under the [MIT License](LICENSE), except for `src/lunar.js`.

The lunar calendar conversion in `src/lunar.js` is based on the algorithm and code by **Hồ Ngọc Đức**. It is not covered by agnote's MIT license; anyone who wants to reuse it, especially commercially, must follow the original author's terms.
