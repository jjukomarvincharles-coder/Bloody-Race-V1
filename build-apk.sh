#!/usr/bin/env bash
# Builds a debug APK (and a release AAB if a keystore is configured).
# Needs: Node 18+, JDK 17, Android SDK (ANDROID_HOME set, platform 34 + build-tools 34).
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -d node_modules ]; then npm install; fi
npm run check
[ -d android ] || npx cap add android
# force landscape + fullscreen immersive, hardware-accelerated WebView
M=android/app/src/main/AndroidManifest.xml
grep -q sensorLandscape "$M" || sed -i 's/<activity /<activity android:screenOrientation="sensorLandscape" android:hardwareAccelerated="true" /' "$M"
S=android/app/src/main/res/values/styles.xml
grep -q windowFullscreen "$S" || sed -i 's#</style>#    <item name="android:windowFullscreen">true</item>\n    <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>\n    </style>#' "$S" || true
npx cap sync android
cd android
chmod +x gradlew
./gradlew assembleDebug
echo
echo "APK: $(pwd)/app/build/outputs/apk/debug/app-debug.apk"
