# PhysCanvas App Store checklist

## 1. Local verification
```bash
npm install
npx tsc --noEmit
npx vitest run
npx expo start
```
On a Mac with Xcode, press `i` for the iOS Simulator, or scan the QR code with Expo Go on a physical iPhone.

## 2. Apple developer setup
1. Enroll in the Apple Developer Program.
2. In App Store Connect, create an app named **PhysCanvas** with bundle ID `com.physcanvas.studio`.
3. Fill in the privacy questionnaire using `PRIVACY.md` (Data Not Collected, no tracking).
4. Upload the 1024×1024 icon from `assets/images/icon.png` (RGB, no alpha).

## 3. EAS login and project
```bash
npm install -g eas-cli
eas login
eas init
```
Replace the placeholder Apple IDs in `eas.json` (`appleId`, `ascAppId`, `appleTeamId`) before submitting.

## 4. TestFlight build
```bash
eas build --platform ios --profile production
```
When the build finishes:
```bash
eas submit --platform ios --profile production
```
Or upload the `.ipa` from the EAS build page to App Store Connect, then add the build to TestFlight.

## 5. Review notes
- The app is fully offline. No demo account is required.
- iPad landscape is supported (`supportsTablet: true`).
- VoiceOver labels are present on interactive controls.
- Encryption: `ITSAppUsesNonExemptEncryption` is false.

## 6. Other EAS profiles
```bash
eas build --platform ios --profile development
eas build --platform ios --profile preview
```
