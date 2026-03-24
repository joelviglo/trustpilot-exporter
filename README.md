# TrustPilot Exporter

> A free, open-source browser extension that helps **business owners** export their own TrustPilot reviews — with zero automated requests.

![Version](https://img.shields.io/badge/version-1.0.0-00B67A)
![License](https://img.shields.io/badge/license-MIT-blue)
![Browsers](https://img.shields.io/badge/browsers-Chrome%20%7C%20Edge%20%7C%20Arc%20%7C%20Opera%20%7C%20Firefox-orange)
![Manifest](https://img.shields.io/badge/manifest-v3-green)

---

## What it does

When you visit **your own** TrustPilot company page, this extension lets you:

1. **Capture** reviews from each page as you navigate manually (zero automated requests)
2. **Export** the full dataset in the format of your choice
3. **Download** your file instantly — no account, no server, no data sent anywhere

All processing happens locally in your browser. Zero telemetry. Zero automated HTTP requests.

---

## Features

- **Disclaimer screen** — reminds users this tool is for their own company reviews only
- **Passive reading** — reads data already loaded in your browser, makes zero HTTP requests
- **Manual page navigation** — you click "Next page" on TrustPilot yourself, the extension captures each page
- **Visual page tracker** — see which pages have been captured (green), which are pending (gray)
- **Live progress bar** — shows real-time count of collected reviews
- **Browser notification** — notifies you when all pages have been captured
- **4 export formats** — CSV, Excel (.xlsx), JSON, Markdown
- **Clipboard copy** — paste JSON directly into any CRM, Notion, Airtable, etc.
- **Rich data** — 16 fields per review including reply from company, verification status, dates

### Data captured per review

| Field | Description |
|---|---|
| `id` | Unique TrustPilot review ID |
| `name` | Reviewer display name |
| `rating` | Star rating (1–5) |
| `country` | Reviewer country code |
| `reviewerTotalReviews` | Total reviews written by this reviewer |
| `isVerified` | Whether the review is verified |
| `verificationLevel` | `invited`, `verified`, etc. |
| `source` | Origin of the review |
| `language` | Review language |
| `experiencedDate` | Date of the actual experience |
| `publishedDate` | Date the review was posted |
| `updatedDate` | Date the review was last updated |
| `title` | Review title |
| `text` | Full review body |
| `replyMessage` | Company reply (if any) |
| `replyDate` | Date of the company reply |

---

## Supported Browsers

| Browser | Support | Notes |
|---|---|---|
| **Google Chrome** | ✅ Full | Manifest V3 native |
| **Microsoft Edge** | ✅ Full | Chromium-based, same package |
| **Arc** | ✅ Full | Chromium-based, same package |
| **Opera** | ✅ Full | Chromium-based, same package |
| **Firefox** | ✅ Full | Manifest V3, Firefox 109+ required |
| **Safari** | ❌ Not supported | Requires paid Apple Developer account ($99/year) + Xcode. Out of scope for this open-source project. |
| **Internet Explorer** | ❌ Not supported | Officially retired by Microsoft in June 2022. Use Microsoft Edge instead. |

---

## Installation

See [INSTALL.md](./INSTALL.md) for detailed, browser-by-browser installation guides with screenshots.

### Quick install (Chrome / Edge / Arc / Opera)

```bash
# 1. Clone the repository
git clone https://github.com/joelviglo/trustpilot-exporter.git
cd trustpilot-exporter

# 2. Run setup (downloads SheetJS for Excel export)
bash setup.sh

# 3. Load in your browser
# → Open chrome://extensions (or edge://extensions, etc.)
# → Enable "Developer mode"
# → Click "Load unpacked"
# → Select this folder
```

### Quick install (Firefox)

```bash
# 1–2. Same as above

# 3. Load in Firefox
# → Open about:debugging
# → Click "This Firefox"
# → Click "Load Temporary Add-on…"
# → Select the manifest.json file in this folder
```

> **Note for Firefox:** For a permanent installation (non-temporary), the extension must be signed by Mozilla. See [INSTALL.md](./INSTALL.md) for details.

---

## How to use

1. Navigate to **your own** TrustPilot company page — e.g. `https://www.trustpilot.com/review/your-company.com`
2. Click the **TrustPilot Exporter** icon in your browser toolbar
3. On first use, read and accept the **disclaimer** (shown once)
4. The popup shows your company name, trust score, total reviews, and a **page tracker**
5. Click **"Capture this page"** to read the reviews on the current page
6. Navigate to the **next page** on TrustPilot using TrustPilot's own pagination
7. Reopen the popup and click **"Capture this page"** again
8. Repeat until all pages show green in the tracker
9. The export screen appears — choose your format (CSV, Excel, JSON, Markdown)
10. Click **"New scraping"** to reset and start over

> **Key principle:** The extension never makes any HTTP request on its own. It only reads data that your browser has already loaded — like a copy-paste assistant.

---

## Export formats

### CSV (`;` separator)
- UTF-8 with BOM (opens natively in Excel FR/EN)
- 16 columns, one row per review
- Filename: `trustpilot_{domain}_{date}_sep-semicolon.csv`

### Excel (.xlsx)
- Two sheets: **Reviews** (full data) + **Summary** (rating distribution, reply count, stats)
- Column widths auto-set for readability
- Filename: `trustpilot_{domain}_{date}.xlsx`

### JSON
- Structured object with `meta` block + `reviews` array
- `meta` includes export timestamp, company info, trust score
- Filename: `trustpilot_{domain}_{date}.json`

### Markdown (.md)
- Human-readable document with a table per review
- Includes company replies in blockquote format
- Ideal for documentation, Notion import, or reporting
- Filename: `trustpilot_{domain}_{date}.md`

### Copy JSON (clipboard)
- Copies the same JSON payload to your clipboard
- Paste directly into Notion, Airtable, Zapier, or any CRM

---

## Tech stack

- **Manifest V3** — works on Chrome, Edge, Arc, Opera, Firefox 109+
- **Vanilla JS** — no framework, no build step required
- **[SheetJS (xlsx)](https://sheetjs.com/)** — Excel export (Apache-2.0 license, bundled locally)
- **TrustPilot `__NEXT_DATA__`** — reads server-side rendered JSON already present in DOM (no HTTP requests, no DOM scraping, no CSS selectors)
- **Zero automated requests** — reads only pages the user navigates to manually

---

## Privacy

- **No data is ever sent** to any external server
- **No analytics**, no tracking, no telemetry of any kind
- All scraping and file generation happens **locally in your browser**
- The extension only has permission to access `trustpilot.com` pages

---

## Security & legal notice

### What TrustPilot prohibits

TrustPilot's [Terms of Use](https://corporate.trustpilot.com/legal/for-reviewers/terms-of-use-for-consumers) explicitly state:

> *"You must not carry out in any way any text mining, data mining or web scraping of our platform for any purpose without our express permission."*

Their `robots.txt` contains `User-agent: * / Disallow: /` — blocking all automated access.

### Why this extension is different

| Traditional scraping | This extension |
|---|---|
| Makes automated HTTP requests | **Zero HTTP requests** |
| Runs scripts or bots in background | **Only reads data your browser already loaded** |
| Works without user interaction | **Requires manual page navigation** |
| Accesses pages the user hasn't visited | **Only reads the current page** |

This extension functions as a **reading assistant** — it reads the same data that is already displayed in your browser and formats it for export. It does not crawl, scrape, or fetch any page that the user hasn't manually loaded themselves.

### Who should use this extension

This extension is intended **exclusively** for:
- **Business owners** exporting reviews from their own TrustPilot page
- **Internal CRM/analytics** workflows
- **Reputation management** teams working on their own company data

### Who should NOT use this extension
- Anyone scraping competitor reviews
- Anyone collecting data from pages they do not own
- Anyone redistributing or reselling TrustPilot data

### Official alternative

TrustPilot offers an [official Business API](https://developers.trustpilot.com/) for businesses to access their own review data programmatically. API access requires a paid plan (Premium at $629/month or higher). If budget allows, the official API is the recommended approach.

TrustPilot also offers a manual CSV export from the Business Dashboard (free plan).

### Disclaimer

**Use at your own risk.** The authors of this extension are not responsible for any consequences resulting from its use, including but not limited to account suspension, IP blocking, or legal action by TrustPilot. By using this extension, you acknowledge that you are the rightful owner or authorized representative of the TrustPilot business page you are exporting data from.

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

```
trustpilot-exporter/
├── manifest.json       # Extension manifest (MV3, Chrome + Firefox)
├── content.js          # Core scraping logic + all export formats
├── background.js       # Service worker (notifications + badge)
├── popup.html          # Extension UI
├── popup.css           # Styles
├── popup.js            # Popup logic
├── lib/
│   └── xlsx.min.js     # SheetJS (run setup.sh to download)
├── icons/              # Extension icons (16, 48, 128px)
├── setup.sh            # Dependency installer
├── INSTALL.md          # Browser-specific installation guides
├── CONTRIBUTING.md     # Contribution guidelines
└── CHANGELOG.md        # Version history
```

---

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).

---

## License

MIT — see [LICENSE](./LICENSE).

---

## About

This extension is part of **FlintKit** — a collection of free, open-source browser tools built for productivity.

> Published by [@joelviglo](https://github.com/joelviglo) on behalf of the FlintKit project.
> The FlintKit tools are community-driven and not affiliated with any company.
