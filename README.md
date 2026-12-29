# PhysCanvas

Offline-first iOS physics diagram studio, simulator, and step-by-step solver. Built with Expo, React Native, and TypeScript.

## Features
- 14 mechanics, fluids, wave, and sound modules with forward and reverse solving
- To-scale SVG diagrams and Three.js 3D vector / torque viewers
- Offline word-problem parser, unit engine, Practice mode, and PNG/Markdown export
- Dark Chalkboard and Light Paper themes
- Zero backend, login, or runtime network calls

## Run on iPhone
```bash
npm install
npx expo start
```
Open the project in Expo Go, or press `i` on a Mac for the iOS Simulator.

## Tests and typecheck
```bash
npx tsc --noEmit
npx vitest run
npx expo export --platform ios
```

## TestFlight / App Store
```bash
eas build --platform ios
```
See `APP_STORE_CHECKLIST.md` and `PRIVACY.md`.

## Architecture
Pure TypeScript lives in `src/core` and each module's `schema.ts` / `solver.ts` so Vitest can run in Node. Diagrams live in `Diagram.tsx` (and `Viewer3D.tsx` where needed).
