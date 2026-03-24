# Privacy Policy — TrustPilot Exporter

**Last updated:** 2026-03-24

## Summary

TrustPilot Exporter does **not collect, transmit, or store any personal data**.

## What this extension does

- Reads review data from TrustPilot pages **already loaded in your browser**
- Generates export files (CSV, Excel, JSON, Markdown) **locally on your device**
- Stores a single preference flag (`disclaimer accepted`) in `chrome.storage.local`

## What this extension does NOT do

- It does **not make any HTTP requests** to any server (ours or third-party)
- It does **not collect analytics**, telemetry, or usage data
- It does **not track** browsing history, keystrokes, or user behavior
- It does **not send** any data to external servers, APIs, or cloud services
- It does **not access** any pages other than TrustPilot review pages (`trustpilot.com/review/*`)

## Data storage

| Data | Where | Persistence | Purpose |
|---|---|---|---|
| Disclaimer acceptance flag | `chrome.storage.local` | Until extension uninstall | Avoid re-showing disclaimer |
| Collected reviews | Browser memory (JS variable) | Until page refresh or tab close | Temporary, for export only |
| Exported files | User's Downloads folder | Controlled by user | The export itself |

## Permissions explained

| Permission | Why we need it |
|---|---|
| `activeTab` | To read the current TrustPilot page |
| `clipboardWrite` | For the "Copy JSON" feature |
| `notifications` | To notify when collection is complete |
| `storage` | To remember the disclaimer acceptance |
| `host_permissions: trustpilot.com/review/*` | To inject the content script on review pages only |

## Third-party libraries

This extension bundles [SheetJS](https://sheetjs.com/) (Apache-2.0 license) locally for Excel file generation. SheetJS runs entirely in your browser and does not make any network requests.

## Contact

For privacy concerns, open an issue at: https://github.com/joelviglo/trustpilot-exporter/issues

## Changes

Any changes to this privacy policy will be documented in the [CHANGELOG.md](./CHANGELOG.md).

---

*Part of the [FlintKit](https://github.com/joelviglo) open-source toolkit.*
