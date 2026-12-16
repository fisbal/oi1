# In 1 Suite on Google Play

- `listing-fr.md` / `listing-en.md`: store texts, ready to paste (checked by `npm run check:playlisting`).
- `data-safety.md`: answers for "Data safety" and "App content", with the facts behind them.
- Graphics (icon 512, feature graphic 1024x500, phone and tablet screenshots): in the project files folder `play-store/`.

How the build works (`.github/workflows/build.yml`, android job):
- Each release also makes `OfficeIn1-play.aab` (Android App Bundle, the only format Play takes for new apps), signed
  with the same key as the APK (same secrets). Package name `io.github.fisbal.oi1`: never change it, Play would see a
  new app.
- Its web part is built with `VITE_STORE=play`, which turns off the in-app "new APK" offer (Play's Device and Network
  Abuse policy forbids self-updates; Play updates the app itself).
- Target API raised to at least 36 (Android 16) by `scripts/android-zoom.mjs`: Play requires it since 31 August 2026.
- Once the secret `PLAY_SERVICE_ACCOUNT_JSON` exists, each release is sent to the track in the repository variable
  `PLAY_TRACK` (default `internal`; `alpha` = closed test; `production` once the app is approved).

Play App Signing: choose "Use a different key" > "Export and upload a key from Java keystore", then run the workflow
"Google Play signing key" with the encryption key Play shows. It exports the suite's own key with Google's PEPK tool,
so the APK and the Play version stay the same app (a phone with the APK moves to Play without uninstalling).

Rules checked on 2026-12-16:
- Personal developer accounts made after 13 November 2023: a closed test with at least 12 testers opted in for
  14 days in a row, then "Apply for production" (review about 7 days).
  https://support.google.com/googleplay/android-developer/answer/14151465
- Target API 36: https://developer.android.com/google/play/requirements/target-sdk
- AI-Generated Content: in-app reporting. https://support.google.com/googleplay/android-developer/answer/13985936
- Android developer verification (sideloaded APKs need a verified developer: 4 countries since 30 September 2026,
  worldwide in 2027): https://android-developers.googleblog.com/2026/03/android-developer-verification-rolling-out-to-all-developers.html
