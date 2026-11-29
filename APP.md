# Turning FCAI Hub into an app

The site is a complete installable PWA (manifest, service worker, offline page, maskable icons, install prompt).

## Fastest: PWABuilder (Android APK/AAB, Windows, iOS project)
1. Open https://www.pwabuilder.com and enter https://elmon1.github.io/fcai-hub/
2. Pick Android, download the package, sign it, upload to Google Play (needs a Play developer account, one-time fee).
3. For a full-screen Android app without the URL bar, add the generated `assetlinks.json` under `/.well-known/` of the domain. GitHub Pages project sites cannot serve that path, so use a custom domain for the Play version.

## Alternative: Capacitor (wraps the same files in a native shell)
1. `npm init -y && npm i @capacitor/core @capacitor/cli @capacitor/android`
2. `npx cap init "FCAI Hub" com.fcai.hub --web-dir .` then `npx cap add android`, `npx cap open android`.
3. Build the APK in Android Studio.

## Notes
- Real push notifications need a server (FCM). The site shows alerts when opened.
- Support number: `SUPPORT` in `js/config.js`. Announcements: the "Announcements" Google Sheet.
