# Habit Hero

[![CI](https://github.com/Silence91169/Habit-Hero/actions/workflows/ci.yml/badge.svg)](https://github.com/Silence91169/Habit-Hero/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/demo-habher.vercel.app-black?logo=vercel)](https://habher.vercel.app/)

A responsive habit and task tracker with Firebase Authentication, per-user Firestore data, streaks, XP, activity heatmaps, and analytics.

## Verified capabilities

- Email/password, Google, and GitHub authentication through Firebase.
- Daily and custom-schedule habits, one-off tasks, streak calculation, XP, and levels.
- Realtime dashboard listeners and per-user analytics.
- Owner-scoped Firestore rules for profiles, habits, and tasks.
- Twelve emulator-backed authorization tests covering owner access, cross-user denial, ownership transfer denial, anonymous access, and public read-only quotes.
- CI for the rules tests, zero-warning lint, type-checked production build, and production dependency audit.

The live Vercel frontend was reachable at [habher.vercel.app](https://habher.vercel.app/) on 15 December 2026. Authentication and persistence still depend on the separately configured Firebase project; no production user data was accessed during verification.

## Architecture

```text
Next.js App Router
├── Firebase Authentication
├── Cloud Firestore
│   ├── profiles/{uid}
│   ├── habits/{id}  -> user_id
│   └── tasks/{id}   -> user_id
├── dashboard / habits / analytics / profile / settings
└── Firestore emulator authorization tests
```

Firestore rules require the authenticated UID to match the profile path or document `user_id`. Updates cannot transfer a habit or task to another user. Public quote documents are readable but not writable by clients.

## Local setup

Requirements: Node.js 24, npm, Java for the Firestore emulator, and a Firebase web app.

```bash
git clone https://github.com/Silence91169/Habit-Hero.git
cd Habit-Hero
npm ci
cp .env.example .env.local
```

Fill in the six `NEXT_PUBLIC_FIREBASE_*` values in `.env.local`, then enable the desired Firebase Authentication providers and create Firestore in production mode. Firebase web configuration is intentionally client-visible; authorization is enforced by Authentication and Firestore rules.

```bash
npm run dev
```

Deploy the rules before using the app against a real Firebase project:

```bash
npx firebase-tools deploy --only firestore:rules,firestore:indexes --project YOUR_PROJECT_ID
```

## Verification

```bash
npm test
npm run lint
npm run build
npm audit --omit=dev --audit-level=high
```

`npm test` starts a local Firestore emulator using the pinned CLI version in `package.json`; it does not contact or modify production Firestore data.

## Deployment

Vercel needs all six variables from `.env.example`. The Firebase console must also authorize the deployed domain for authentication. Firestore rules and indexes are deployed separately with the Firebase CLI.

## Evidence limits

- The repository does not contain production Firebase credentials or user data.
- CI uses demo Firebase values and the local emulator, not the production project.
- Screenshots are not included, so none are claimed here.
- No repository license is currently declared.
