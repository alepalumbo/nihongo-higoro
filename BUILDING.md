# Building the Android APK — Nihongo Higoro

The app is a Vite/React web app wrapped with **Capacitor**. It runs 100% offline
after install (all data in the WebView `localStorage`; no backend, no network).

## Prerequisites (one time)
- Node.js 18+ and npm
- **Android Studio** (includes the Android SDK + Gradle)
- A JDK 21 (bundled with recent Android Studio)

> Network note: this network intercepts TLS. If `npm install` fails with
> `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, export the Windows root certificates to a
> PEM file and set `NODE_EXTRA_CA_CERTS` to it (verification stays on). For git:
> `git config --global http.sslBackend schannel`.

## Build steps (every time you change the app)
1. Make changes to the React app (under `src/`).
2. Build the web assets:
   ```
   npm run build
   ```
3. Copy the build into the native project:
   ```
   npx cap sync android
   ```
4. Open the Android project in Android Studio:
   ```
   npx cap open android
   ```
5. In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   (or **Generate Signed Bundle / APK** for a release build).
6. The debug APK lands in:
   ```
   android/app/build/outputs/apk/debug/app-debug.apk
   ```
7. Transfer the APK to your device and install it.
   Enable **Settings → Security → Install from unknown sources** first.

## Command-line APK (optional, no Android Studio UI)
From the `android/` folder, with the SDK on PATH:
```
cd android
./gradlew assembleDebug      # Windows: gradlew.bat assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Regenerating the app icon / splash
The only source is `resources/icon.png` (square, at least 1024 px; it is never
redrawn or stretched). This rebuilds favicon, PWA icons, `nihongo.ico`, the
Android launcher icons (legacy + adaptive) and the splash screens:
```
npm run icons
```

## Key config
- `capacitor.config.ts` — appId `com.nihongohigoro.app`, appName `Nihongo Higoro`,
  webDir `dist`, splash screen settings.
- `vite.config.js` — `base: '/'`: Capacitor and the PWA both serve the app from the root.
- `android/app/src/main/AndroidManifest.xml` — offline-safe
  (`usesCleartextTraffic="false"`), storage permissions for the file picker,
  `screenOrientation="unspecified"` (portrait + landscape for tablets).

## Offline / persistence check
1. Build, install, open the app.
2. Upload a CSV (flashcards) and an MD (lesson).
3. Force-close the app completely, turn on airplane mode, reopen.
4. Cards and lessons must still be there and fully usable — confirms
   `localStorage` persistence and offline operation.

## If the phone still shows the old version
Up to version 1.0 the APK registered the PWA service worker, whose cache hid
every update. Since 1.1 it is registered on the web only and `MainActivity`
deletes the old one at startup (user data is kept). Raise `versionCode` /
`versionName` in `android/app/build.gradle` at each release: the version shown
in the phone's app info tells which APK is installed.
