# PhysCanvas App Store checklist

## Beginner path: Xcode on your Mac
1. Install Xcode and Node.js.
2. `git clone https://github.com/Jason-Tamez/PhysCanvas.git && cd PhysCanvas && npm install`
3. `npx expo prebuild --platform ios`
4. `cd ios && pod install && cd ..`
5. `open ios/PhysCanvas.xcworkspace`
6. Signing & Capabilities → Automatically manage signing → pick your Team (free Apple ID Personal Team is enough for your own phone).
7. Keep bundle id `com.physcanvas.studio`, or change it if Xcode says it is taken.
8. Trust the computer on the iPhone. Enable Developer Mode (Settings → Privacy & Security → Developer Mode).
9. Select the iPhone in Xcode and press Run.
10. If iOS blocks the app: Settings → General → VPN & Device Management → trust the developer.

## Local verification
```bash
npm install
npx tsc --noEmit
npx vitest run
npx expo export --platform ios
npx expo prebuild --platform ios
```

## EAS / TestFlight (after paid Apple Developer Program)
```bash
npm install -g eas-cli
eas login
eas init
eas build --platform ios --profile production
eas submit --platform ios --profile production
```
Replace placeholder Apple IDs in `eas.json` before submitting.

## Screenshots
- 6.9" iPhone: capture Topics, Studio diagram, Practice, Scan, and Settings.
- 13" iPad: capture the split Studio layout in landscape.
- Use original in-app problems only.

## Review notes
- Core solving is offline. No demo account is required.
- Optional Vision analysis uses a key the user types in Settings.
- Camera and photo-library permission strings are in `app.json`.
- Encryption: `ITSAppUsesNonExemptEncryption` is false.
- iPad landscape is supported.

## Other EAS profiles
```bash
eas build --platform ios --profile development
eas build --platform ios --profile preview
```
