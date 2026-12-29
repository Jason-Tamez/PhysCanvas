# PhysCanvas

Native iOS physics diagram studio, simulator, and step-by-step solver. Built with Expo, React Native, and TypeScript. This is a real native app (Xcode / development build), not a home-screen web app.

## Why `ios/` is generated, not committed
The cleaner path is **generate `ios/` with prebuild**. PhysCanvas is an Expo managed project: camera permissions, secure store, GL, and other native modules are declared in `app.json` plugins. Running `npx expo prebuild --platform ios` writes a fresh Xcode project that matches those plugins. Committing `ios/` would freeze a snapshot that drifts the next time a plugin or SDK version changes. After prebuild, open the `.xcworkspace` in Xcode like any other native app.

## Beginner: clone to iPhone through Xcode
You need a Mac, Xcode from the Mac App Store, Node.js, and an iPhone with a cable.

1. Install Xcode and open it once so it finishes installing components.
2. Install Node.js LTS from nodejs.org.
3. Clone and install:
   ```bash
   git clone https://github.com/Jason-Tamez/PhysCanvas.git
   cd PhysCanvas
   npm install
   ```
4. Generate the native iOS project:
   ```bash
   npx expo prebuild --platform ios
   cd ios
   pod install
   cd ..
   ```
5. Open the workspace, **not** the `.xcodeproj`:
   ```bash
   open ios/PhysCanvas.xcworkspace
   ```
6. In Xcode, select the **PhysCanvas** target → **Signing & Capabilities**.
7. Check **Automatically manage signing**.
8. Choose your **Team**. A free Apple ID works for installing on your own phone: Xcode → Settings → Accounts → add Apple ID, then pick that Personal Team.
9. Bundle identifier can stay `com.physcanvas.studio`. If Xcode says it is unavailable, change it to something unique such as `com.yourname.physcanvas`.
10. Plug in the iPhone, unlock it, and tap **Trust** if asked.
11. On the iPhone, enable **Developer Mode**: Settings → Privacy & Security → Developer Mode → On, then restart.
12. In Xcode, pick your iPhone as the run destination and press Run.
13. The first launch may say the developer is untrusted. On the phone: Settings → General → VPN & Device Management → trust your Apple ID.

A free Apple ID install expires after about 7 days; run again from Xcode to refresh it.

## Tests
```bash
npx tsc --noEmit
npx vitest run
npx expo export --platform ios
```

## TestFlight later
See `APP_STORE_CHECKLIST.md`. After you join the paid Apple Developer Program:
```bash
eas build --platform ios
```

## Architecture
Pure TypeScript lives in `src/core` and each module's `schema.ts` / `solver.ts`. Diagrams live in `Diagram.tsx`. Optional photo parsing uses a user-supplied Vision endpoint; the solver still computes every number.

## Third-party content

PhysCanvas is built on open-source packages installed with `npm install`, including [Expo](https://expo.dev), React Native, and [three.js](https://threejs.org) (used for the 3D viewers). Each package keeps its own license; see `package.json` and `package-lock.json`.

## License

Released under the [MIT License](LICENSE).
