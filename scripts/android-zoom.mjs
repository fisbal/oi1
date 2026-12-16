// Run after `tauri android init`: the generated Android app must follow the device both ways and let
// people pinch to zoom (required in every app). Tauri's template has neither setting, so this adds them:
// no orientation lock in AndroidManifest.xml, and pinch zoom on in MainActivity's WebView.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = 'src-tauri/gen/android/app/src/main';
const find = (dir, name) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { const r = find(p, name); if (r) return r; } else if (f === name) return p;
  }
};

const manifest = join(root, 'AndroidManifest.xml');
writeFileSync(manifest, readFileSync(manifest, 'utf8').replace(/\s*android:screenOrientation="[^"]*"/g, ''));

const activity = find(join(root, 'java'), 'MainActivity.kt');
let code = readFileSync(activity, 'utf8');
if (!code.includes('builtInZoomControls')) {
  code = code.replace(/^(package [^\n]+\n)/, '$1\nimport android.webkit.WebView\n');
  code = code.replace(/\}\s*$/, `
  // Two-finger pinch zoom, without +/- buttons drawn over the page.
  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    webView.settings.setSupportZoom(true)
    webView.settings.builtInZoomControls = true
    webView.settings.displayZoomControls = false
  }
}
`);
  writeFileSync(activity, code);
}
console.log(`Pinch zoom on and no orientation lock:\n${readFileSync(activity, 'utf8')}`);

// Google Play only takes apps built for a recent Android: since 31 August 2026, new apps and updates must target
// Android 16 (API level 36) (https://developer.android.com/google/play/requirements/target-sdk). Tauri's template can
// lag behind, so the app is raised to at least API 36 here; a newer template value is kept.
const PLAY_SDK = 36;
const gradle = 'src-tauri/gen/android/app/build.gradle.kts';
let g = readFileSync(gradle, 'utf8');
g = g.replace(/\b(compileSdk|targetSdk)\s*=\s*(\d+)/g, (m, k, n) => `${k} = ${Math.max(Number(n), PLAY_SDK)}`);
writeFileSync(gradle, g);
const levels = g.match(/\b(compileSdk|targetSdk|minSdk)\s*=\s*\d+/g) || [];
console.log(`Android SDK levels: ${levels.join(', ')}`);
if (!levels.some(l => l.startsWith('targetSdk'))) { console.error('No targetSdk found in build.gradle.kts'); process.exit(1); }
