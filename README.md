# QuizAtlas

A gamified general-knowledge trivia game: 8,648 questions across science, film, history, geography, flags, world landmarks and general knowledge, played through a 100-level journey, daily challenges and an endless marathon mode. Ships as a web app (installable PWA) and as a signed Android APK.

## Play

- Web: https://work-1-ankihwhegwxeanry.prod-runtime.all-hands.dev/
- Download page: https://work-2-ankihwhegwxeanry.prod-runtime.all-hands.dev/
- Android APK (GitHub release): https://github.com/gizatupu/QuizAtlas/releases/download/v1.0/QuizAtlas-1.0.apk (13 MB, Android 5.1+)
- Source: https://github.com/gizatupu/QuizAtlas

## Content

| Topic | Questions | Assets |
| --- | --- | --- |
| Film | 1,805 | — |
| Geography | 1,610 | — |
| Science | 1,437 | — |
| General | 1,355 | — |
| History | 1,002 | — |
| Landmarks (POI) | 933 | 234 photos |
| Flags | 506 | 250 flag images |

- 100 levels in 10 worlds, 10 questions per level, difficulty and timer ramp per world.
- Every question is generated from structured data (`tools/data/*.py`) so the bank can grow by re-running the generator.
- All flags and landmark photos are bundled locally — the game is fully playable offline.

## Game systems

- XP with player levels and rank titles, coins, per-level stars (1–3), topic mastery.
- Hearts (3 lives) in levels, daily and marathon; practice mode has no timer and no lives.
- Power-ups: 50:50 (40 coins), +12s (30), Skip (60).
- 17 achievements, daily challenge (deterministic per day, 10 questions, 2 per topic), marathon endless run, streak tracking, sound and haptics toggles.
- Progress persists in `localStorage` under `quizatlas.progress.v1`.

## Project layout

```
src/
  App.tsx                 app shell, routing, level-up celebration
  screens/                Home, Levels, Quiz, Result, Play, Profile
  components/             icons, glyphs, charts, confetti
  lib/bank.ts             question/level loading, selection strategies
  lib/game.ts             XP, ranks, stars, achievements, mastery
  lib/sound.ts            WebAudio SFX + haptics
  data/questions.json     generated bank (8,648 items)
  data/levels.json        generated 100-level curriculum
  data/*.ts               typed loaders
public/
  flags/ poi/ icons/      bundled images
  sw.js                   offline service worker (network-first shell)
tools/
  generate_bank.py        builds questions.json + levels.json
  fetch_assets.py         downloads flag SVGs and landmark photos
  data/                   source facts (countries, films, history, gk, pois)
android/                  Capacitor Android project
release/                  distributable APKs + download page
```

## Develop

```bash
npm install
npm run dev        # http://localhost:12000
npm run build      # type-check + production bundle into dist/
npm run preview    # serve dist/ on port 12000
```

Regenerate content after editing the source facts:

```bash
python3 tools/generate_bank.py
```

## Build the Android APK

Requires JDK 17 and the Android SDK.

```bash
npm run build
npx cap sync android
cd android
JAVA_HOME=/workspace/tools/jdk-17.0.13+11 ./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../release/QuizAtlas-1.0.apk
```

Create your own keystore before shipping a signed build (it is not committed):

```bash
keytool -genkeypair -v -keystore android/quizatlas.keystore -alias quizatlas \
  -keyalg RSA -keysize 2048 -validity 10000
```

Then add a `signingConfigs.release` block in `android/app/build.gradle` pointing at it. For Google Play, prefer Play App Signing over shipping a keystore.

## Serve the download page

```bash
python3 -m http.server 12001 --directory release
```
