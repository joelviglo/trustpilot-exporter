# Changelog

All notable changes to **TrustPilot Exporter** will be documented in this file.

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

_Planned for V2:_
- Filter reviews before export (by rating, date range, language)
- Export only reviews without a company reply (useful for CRM follow-up)
- Dark mode popup
- Localization (FR / EN)
- FlintKit branding in popup footer

---

## [1.1.0] — 2026-03-24

### Changed — Security overhaul
- **Zero HTTP requests** — removed all `fetch()` calls for pagination
- **Passive reading mode** — extension only reads `__NEXT_DATA__` from pages the user manually navigates to
- **Manual page navigation** — user clicks "Next page" on TrustPilot, then captures each page individually
- **Disclaimer screen** — shown on first use, reminds users the tool is for their own company reviews only
- **Sender verification** — all message listeners check `sender.id === chrome.runtime.id`
- **Format whitelist** — export format validated against allowed list before execution
- **Input sanitization** — all strings from `__NEXT_DATA__` are sanitized before use
- **No innerHTML** — popup.js uses `createElement` + `textContent` exclusively (XSS prevention)
- **CSP declared** — explicit Content Security Policy in manifest
- **Minimal permissions** — removed unused `scripting` permission, restricted `host_permissions` to `/review/*`
- **SHA-256 integrity check** — `setup.sh` verifies SheetJS file hash after download

### Added
- **Privacy Policy** — `PRIVACY.md` documenting zero data collection
- **Page tracker** — visual badges showing which pages have been captured (green/gray)
- **Firefox support** — `browser_specific_settings.gecko` in manifest for Firefox 109+
- Version bump to 1.1.0

### Removed
- Automatic `fetch()` pagination (replaced by manual navigation)
- `scripting` permission (unused)
- Background scraping capability (replaced by manual page-by-page capture)

---

## [1.0.0] — 2026-03-24

### Added
- Initial release of TrustPilot Exporter
- Manual scraping trigger (never automatic)
- Export to **CSV** (semicolon separator, UTF-8 BOM, Excel FR compatible)
- Export to **Excel** (.xlsx) with two sheets: Reviews + Summary
- Export to **JSON** (structured with `meta` + `reviews` array)
- Export to **Markdown** (.md) with formatted tables and blockquote replies
- **Copy JSON** to clipboard
- Browser notification when collection complete
- Extension badge with review count
- 16 data fields per review
- Compatible with Chrome, Edge, Arc, Opera, Firefox 109+

### Technical
- Reads `window.__NEXT_DATA__` (TrustPilot Next.js SSR)
- SheetJS (xlsx 0.18.5) bundled locally for Excel generation
- No external dependencies at runtime
- No data sent to any server

---

_Part of the [FlintKit](https://github.com/joelviglo) open-source toolkit._
