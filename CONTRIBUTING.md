# Contributing to TrustPilot Exporter

Thank you for your interest in contributing! This project is part of the **FlintKit** open-source toolkit.

---

## Ways to contribute

- **Report bugs** — open an issue with steps to reproduce
- **Suggest features** — open an issue with the label `enhancement`
- **Fix bugs** — submit a pull request
- **Improve documentation** — fix typos, add examples, translate
- **Port to Safari** — see the Safari section below
- **Add a new export format** — follow the export format guide below

---

## Development setup

```bash
git clone https://github.com/joelviglo/trustpilot-exporter.git
cd trustpilot-exporter
bash setup.sh
```

Load the extension as an unpacked extension in your browser (see [INSTALL.md](./INSTALL.md)).

No build step is required. Edit the files directly and reload the extension in your browser.

---

## Project structure

```
manifest.json       Extension manifest (MV3, Chrome + Firefox compatible)
content.js          Core logic: passive DOM reading, all export formats
background.js       Service worker: browser notifications + icon badge
popup.html          Extension popup UI (3 screens: disclaimer, collecting, done)
popup.css           Popup styles (WCAG-compliant focus states)
popup.js            Popup controller (state-driven, zero innerHTML)
lib/xlsx.min.js     SheetJS — Excel export (bundled locally, integrity-checked)
icons/              PNG icons (16, 48, 128px)
setup.sh            Dependency installer with SHA-256 verification
PRIVACY.md          Privacy policy
```

---

## Architecture overview

### Mode lecture passive (zero HTTP requests)

The extension **never makes any HTTP request**. It reads `window.__NEXT_DATA__` from the TrustPilot page that the user has manually navigated to. For multi-page companies, the user navigates to each page themselves using TrustPilot's pagination, and the extension captures each page individually.

### State machine (content.js)

```
idle → collecting → done
          ↓
        error
```

- `idle` — no data collected yet
- `collecting` — some pages captured, more pending
- `done` — all pages captured, ready to export
- `error` — something went wrong

State is held **in memory**. It resets when the page is refreshed.

### Message passing

| Message type | Direction | Description |
|---|---|---|
| `GET_STATUS` | Popup → Content | Get current state |
| `CAPTURE_PAGE` | Popup → Content | Read reviews from current page |
| `EXPORT` | Popup → Content | Generate + download file |
| `RESET` | Popup → Content | Reset to idle |
| `STATE_UPDATE` | Content → Popup | Live state update |
| `SCRAPING_DONE` | Content → Background | Trigger notification + badge |
| `BADGE_CLEAR` | Content → Background | Clear icon badge |

### Security measures

- **Sender verification** — all message listeners check `sender.id === chrome.runtime.id`
- **Format whitelist** — export format validated against `VALID_FORMATS` array
- **Input sanitization** — all strings from `__NEXT_DATA__` are sanitized
- **No innerHTML** — popup uses `createElement` + `textContent` exclusively
- **CSP declared** — `script-src 'self'; object-src 'none'`
- **Minimal permissions** — no `scripting`, `host_permissions` restricted to `/review/*`
- **SHA-256 integrity** — `setup.sh` verifies the SheetJS file hash

### Data source

TrustPilot pages are Next.js SSR apps. All review data is embedded in `window.__NEXT_DATA__` as JSON. The extension reads this object directly — no DOM parsing, no CSS selectors, no HTTP requests.

---

## Adding a new export format

1. Add an export function in `content.js` (follow the pattern of `toCSV`, `toJSON`, etc.)
2. Add the format name to the `VALID_FORMATS` array
3. Add a case to the `handleExport()` switch
4. Add a button in `popup.html` with `data-format="your-format"`
5. Style the button in `popup.css`
6. Update README, CHANGELOG, and PRIVACY.md if needed

---

## Code style

- Vanilla JavaScript only (no frameworks, no build tools)
- `const` and `let` only, never `var`
- Arrow functions preferred
- No `innerHTML` in popup.js — use `createElement` + `textContent`
- All user-facing strings in popup use `textContent`, never template literals in DOM
- IIFE wrapper with `'use strict'` on all scripts

---

## Submitting a pull request

1. Fork the repository
2. Create a branch: `git checkout -b feat/my-feature` or `fix/my-bug`
3. Make your changes
4. Test in at least Chrome and Firefox
5. Update `CHANGELOG.md` under the `[Unreleased]` section
6. Open a pull request with a clear description

---

## Safari port

If you want to contribute a Safari port:
- You will need macOS + Xcode + a paid Apple Developer account ($99/year)
- Use `xcrun safari-web-extension-converter` to convert the extension
- Open an issue first to discuss the approach

---

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
