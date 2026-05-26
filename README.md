# HSM Vessel Handover Inspection — Web App (PWA)

An offline-capable inspection app for Hidden Sea Marine Co. — covers all 16 research
vessels (type-aware), records each item as **Accept / Accept with condition / Reject / N/A**
with comments, captures GPS location, shows live statistics, and exports:

- the **filled checklist** as a branded Hidden Sea PDF (per vessel or whole fleet), and
- a separate **Finding Log** workbook (Excel) with live Summary statistics and Fleet Status.

Everything runs in the browser. No server, no login, no running cost. It works offline once
installed to the home screen.

---

## 1. Put it on GitHub (one time, ~3 minutes)

1. Create a free account at github.com (if you don't have one).
2. Click **New repository** → name it e.g. `hsm-inspection` → **Public** → **Create**.
3. On the repo page click **Add file → Upload files**, drag in **everything in this folder**
   (index.html, the `lib/` and `assets/` folders, and all the other files), then **Commit changes**.
4. Go to **Settings → Pages**. Under *Build and deployment*, set **Source = Deploy from a branch**,
   **Branch = main**, folder **/ (root)** → **Save**.
5. Wait ~1 minute, then your app is live at:
   `https://<your-username>.github.io/hsm-inspection/`

To update the app later, just upload changed files to the repo — it refreshes automatically.

## 2. Install on iPad / iPhone (one time)

1. Open the link above in **Safari** (must be Safari) **while on Wi-Fi** the first time.
2. Tap the **Share** button → **Add to Home Screen** → **Add**.
3. Open it from the new home-screen icon. It now runs full-screen and **works offline**.

> Open it once online so it can cache itself; after that it works with no signal at the jetty.

## 3. Use it

- **Fleet screen:** tap any vessel card to inspect. The strip at the top shows boats complete /
  remaining and live Accept / Condition / Reject / N/A totals.
- **Vessel screen:** fill the header (name, registration, jetty, **Use GPS** for coordinates,
  date, inspector, witness), then rate every item and add comments. Tap a rating again to clear it.
  Everything saves automatically.
- **Export:** "Export Filled Checklist (PDF)" on a vessel, or "All Checklists (PDF)" and
  "Finding Log (Excel)" on the fleet screen.

## Important — keep a permanent copy

Data is stored **on the device**. iOS does not guarantee permanent storage, so **export your
PDFs and the Finding Log regularly** (e.g. after each vessel) — the exported files are the
permanent record. The exports save to Files / Downloads and can be shared or backed up.

## Files

```
index.html              app shell
app.js                  UI + local storage + GPS + export triggers
data.js                 16 vessels + type-aware checklist content
exports.js              filled-PDF + Finding-Log generators
styles.css              Hidden Sea branding
manifest.webmanifest    PWA manifest
sw.js                   offline service worker
assets/                 letterhead background + app icons
lib/                    jsPDF, jsPDF-AutoTable, SheetJS (bundled for offline)
```
