# Installation Guide — TrustPilot Exporter

This guide covers installation for every supported browser.

---

## Prerequisites

Before installing on any browser, run the setup script once:

```bash
git clone https://github.com/joelviglo/trustpilot-exporter.git
cd trustpilot-exporter
bash setup.sh
```

This downloads SheetJS (required for Excel export) and creates placeholder icons.

---

## Google Chrome

**Minimum version:** Chrome 88+

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** using the toggle in the top-right corner
3. Click **"Load unpacked"**
4. Select the `trustpilot-exporter` folder
5. The extension icon appears in the toolbar (you may need to pin it via the puzzle piece icon)

**To update after code changes:** Click the refresh icon (↺) on the extension card at `chrome://extensions`.

---

## Microsoft Edge

**Minimum version:** Edge 88+

Microsoft Edge is Chromium-based and uses the same extension format as Chrome.

1. Open Edge and navigate to `edge://extensions`
2. Enable **Developer mode** using the toggle in the bottom-left sidebar
3. Click **"Load unpacked"**
4. Select the `trustpilot-exporter` folder
5. The extension icon appears in the toolbar

> Edge may show a warning banner: *"You have extensions from outside the Microsoft Store."* — Click **"Keep it on"**.

---

## Arc Browser

**Minimum version:** Arc 1.0+ (all versions are Chromium-based)

Arc handles Chrome extensions natively.

1. Open Arc and press `Cmd+T` to open a new tab
2. Type `chrome://extensions` in the address bar and press Enter
3. Enable **Developer mode** (toggle, top-right)
4. Click **"Load unpacked"**
5. Select the `trustpilot-exporter` folder
6. The extension icon appears in Arc's toolbar or the extensions sidebar

---

## Opera

**Minimum version:** Opera 75+

1. Open Opera and navigate to `opera://extensions`
2. Enable **Developer mode** (toggle, top-right)
3. Click **"Load unpacked"**
4. Select the `trustpilot-exporter` folder
5. The extension icon appears in the toolbar

---

## Firefox

**Minimum version:** Firefox 109+

Firefox uses a slightly different loading mechanism. There are two methods:

### Method 1 — Temporary (development use)

This method loads the extension for the current browser session only.
It will be removed when Firefox restarts.

1. Open Firefox and navigate to `about:debugging`
2. Click **"This Firefox"** in the left sidebar
3. Click **"Load Temporary Add-on…"**
4. Navigate to the `trustpilot-exporter` folder and select `manifest.json`
5. The extension appears in the list and the icon shows in the toolbar

> To reload after code changes: click the **"Reload"** button next to the extension in `about:debugging`.

### Method 2 — Permanent (via Firefox Add-ons / self-distribution)

For a permanent installation, Firefox requires the extension to be signed by Mozilla.
This is free but requires:
- A Mozilla Developer account (free at [addons.mozilla.org](https://addons.mozilla.org/en-US/developers/))
- Submitting the extension for review, or using AMO's self-distribution signing

Steps:
1. Create a free account at [addons.mozilla.org](https://addons.mozilla.org/developers/)
2. Submit the extension for signing (listed or unlisted)
3. Mozilla returns a signed `.xpi` file
4. Install it via `about:addons` → gear icon → **"Install Add-on From File…"**

> For personal/development use, Method 1 (temporary) is sufficient.

---

## Verifying the installation

On any supported browser:

1. Navigate to a TrustPilot company page, e.g.:
   `https://www.trustpilot.com/review/example.com`
2. Click the extension icon in the toolbar
3. The popup should display the company name, trust score, and total review count
4. If you see *"Not on TrustPilot"*, make sure you are on a `/review/` page

---

## Troubleshooting

### The icon doesn't appear in the toolbar
- Chrome/Edge: Click the puzzle piece icon (🧩) in the toolbar → find "TrustPilot Exporter" → click the pin icon
- Firefox: Click the extensions menu → find "TrustPilot Exporter" → click the gear → "Pin to Toolbar"

### The popup shows "Not on TrustPilot"
- Make sure the URL matches `trustpilot.com/review/...`
- Try reloading the TrustPilot page
- If the issue persists, disable and re-enable the extension

### Excel export fails
- Run `bash setup.sh` again to ensure `lib/xlsx.min.js` is present and complete
- The file should be approximately 880 KB

### Firefox: Extension removed after restart
- This is expected for Method 1 (temporary). Use Method 2 for a permanent install.

### "Permissions" warning on install
The extension requests the following permissions:
- `activeTab` — to read the current TrustPilot page
- `scripting` — to inject the content script
- `clipboardWrite` — for the "Copy JSON" feature
- `notifications` — to notify you when scraping is done
- `storage` — for temporary session state

No personal data is collected or transmitted.

---

## Safari (not supported)

Safari requires extensions to be distributed through the Mac App Store and built with Xcode using Apple's web extension converter. This involves:
- A paid Apple Developer membership ($99/year)
- Compilation via Xcode on macOS

Since this project is free and open-source, Safari support is **out of scope**.
If you would like to contribute a Safari port, see [CONTRIBUTING.md](./CONTRIBUTING.md).

## Internet Explorer (not supported)

Internet Explorer was officially retired by Microsoft on **June 15, 2022**.
It does not support modern browser extensions.

Please use **Microsoft Edge** instead — it is Microsoft's current browser and fully supports this extension.
