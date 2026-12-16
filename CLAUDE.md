# In 1 Suite (formerly Office In 1): notes for Claude sessions

## The name
- **In 1 Suite** since 2026-12-15 (Martin). The Microsoft Store refused "Office In 1" under policy 10.1.1.1 (a name with
  the title of another product in it); "In 1 Suite" is reserved in Partner Center for product 9NW4XQH95MRB.
- Renamed: everything a person reads on the site and in the app (manifest `name`, wordmark "In 1 Suite" with the 1 in
  gold, the five languages, promo kit, /get/, privacy and terms), and the desktop window title.
- NOT renamed, on purpose: the site address `/oi1/`, the manifest id/start_url/scope, the icons, the Store package
  identity `MartinBalla.OfficeIn1`, the Tauri `identifier` and `mainBinaryName` (the program stays `OfficeIn1.exe`), and
  the release file names `OfficeIn1-*`. The hub's update channel and the installed apps depend on them (no reinstall, ever).
- Installers (step 2, 2026-12-16): `productName` is "In 1 Suite", so the Windows installer, the Start menu, "Installed
  apps", the Mac app and the Android label say In 1 Suite. On Windows the installer takes over from "Office In 1":
  `src-tauri/windows/handover.nsh` installs into the folder the old name is in, renames its shortcuts and removes its
  old line in Installed apps, so one app is left. The MSI keeps the old upgrade code (`bundle.windows.wix.upgradeCode`,
  never change it). The Windows job tests the take-over on a real Windows at every build, from the last old-name
  installer (v0.1.561). On a Mac that updates itself, the app's file keeps its old name in Finder until it is
  downloaded again (not tested on a Mac).
- Never write "Office" as a name for the suite or for one of its apps again (an app is "an app", not "an Office").

## One fault found, the whole suite checked
Martin, 2026-12-15 (standing rule): every time a fault is found in one app of In 1 Suite, check every other app for
the same fault without being asked, fix it wherever it is, and add a check that covers all of them. Say in the report
which apps were tested and which were not. First case: a line left against the ribbon in Letter was also in Notes,
Mail and Code+ (`ui/caretScroll`, `npm run check:caret`).

## CI and merging
The workflow picks its mode from the repo's visibility (see the top of .github/workflows/build.yml).
- **Now: PUBLIC** (Martin, 2026-11-01: oi1 stays public until he says all work is finished; never ask him to
  make it private before that). Minutes are free: every PR and every push runs all checks and builds all apps,
  as before. Merge on green.
- **Once PRIVATE**: Pro includes 3,000 Actions minutes a month; Martin's overage budget is $5.
  - Pull requests run NOTHING by default. When a PR is ready to merge, add the label `verifier`
    (`gh api -X POST repos/fisbal/oi1/issues/N/labels -f "labels[]=verifier"`). That runs every web check
    (phone, tablet, PC, Mac, both orientations: rule 16), again on later pushes while the label is on.
    Merge only when that run is green on the PR's current head; iterate with local checks before labelling.
  - Push to main only builds and publishes the web app. Windows, Mac, Android and the Release are built on
    Mondays when main changed, or with "Run workflow" (~95 minutes: Mac x10). Never add native jobs to PRs.

## Updates and public files
- Installed apps update from the hub's public channel: https://fisbal.github.io/updates/oi1/ (copied every
  30 minutes from this repo's newest release by fisbal/fisbal.github.io `factory/mirror_updates.py`).
  Release assets of this private repo are NOT downloadable by users.
- The shield list is published on the site at https://fisbal.github.io/oi1/shield/ (gh-pages /shield/).
- Never change the site URL, manifest id, start_url/scope or icons (MS Store package, rule 14). The name changed
  once, to In 1 Suite, because the Store required it (see "The name"); do not change it again without Martin.
- Promo kit (Martin, 2026-11-01): https://fisbal.github.io/oi1/promo/ and the QR target /get/ are remade at every
  build by `scripts/promo.mjs` (CI step "Make the promo kit"). When an app becomes ready or a feature line changes,
  update FEATURES in `public/promo/kit.js`; links only in `public/promo/config.json`. Never change the /get/ address.
