# QA and release checklist

## Automated checks in this repository

Run `npm run check` to verify JavaScript syntax, script ordering, local asset references, offline font policy, manifest JSON, service-worker cache entries, save migration, progression boundaries and DOM rendering of the new menu, contract board and driver record. These checks catch packaging regressions; they do not replace a browser/device playtest.

## Browser smoke test

1. Serve `www/` over localhost (the service worker requires a secure context or localhost).
2. Confirm the WebGL2 loading screen completes and the main command deck appears with the selected 3D car behind it.
3. Open World Tour, switch each event type, and start a short circuit, time trial and pursuit.
4. Finish a race and verify CR, XP, level progress, sponsor contracts and driver distance update.
5. Reload and verify garage ownership/customization, career progress, driver XP and contract progress persist.
6. Open the app once online, then reload offline to verify the cached app shell and scripts.
7. Test keyboard, gamepad (where available), touch, reduced screen flashing and colour-blind mode.

## Android release

- Install dependencies with `npm install`.
- Run `npm run check`.
- Ensure Android Studio/JDK/SDK are installed, then run `npm run apk`.
- Test the APK on at least one low/mid-range Android device and one high-refresh device. Check landscape orientation, touch hit areas, audio focus, app pause/resume, storage migration and thermals.
- Produce a signed AAB for Play distribution only after real-device tests and application identity/signing review.

## Current verification boundary

This build can be statically validated in the project container. No Android SDK or physical Android device is available in the current work session, so APK compilation and real-device performance testing remain release tasks.
