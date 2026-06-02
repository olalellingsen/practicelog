# PracticeLog

A personal practice tracking app for musicians — built for trumpet, but adaptable to any instrument. The goal is to minimize logging friction: just open the app, tap what you're playing, and let the timer run.

Inspired by Strava, but focused on the individual practice session rather than social features.

## Features

- **Session timer** — tap an exercise or category to start a timer. Stop it when done, then save or discard.
- **Technique exercise library** — save named exercises (Clarke studies, long tones, scales etc.) with tags like articulation, flexibility, register, endurance.
- **Pieces library** — track time spent on specific repertoire, etudes, and transcriptions (e.g. "Joy Spring", "Clifford Brown solo").
- **Quick-log categories** — tap Ear-training, Other etc. to log anonymous practice time without naming a piece.
- **Session history** — view past sessions with time of day, total duration, and a per-block breakdown.
- **Category stats** — see how time is distributed across technique, repertoire, transcriptions etc.
- **Auto dark/light mode** — follows system preference.

## Data model

Practice is divided into three types:

| Type | Stored as | Example |
|---|---|---|
| Technique | Named exercise with tags | Clarke No. 2 — flexibility, articulation |
| Pieces | Named piece with category | Joy Spring — Repertoire |
| Quick log | Category only | Ear-training |

Each practice session contains a list of **blocks** — one per exercise or category worked on, with start time, end time, and duration (paused time excluded).

## Tech stack

- [Next.js](https://nextjs.org) (App Router)
- [Firebase](https://firebase.google.com) — Firestore for data, Auth for authentication
- [shadcn/ui](https://ui.shadcn.com) with Radix primitives
- TypeScript, Tailwind CSS

## Getting started

1. Clone the repo and install dependencies:

```bash
npm install
```

2. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com):
   - Enable **Authentication** (Email/Password + Google)
   - Create a **Firestore** database
   - Add a web app and copy the config

3. Create `.env.local` in the project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

4. Add the following Firestore security rule (so only authenticated users can read/write their own data):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

5. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Planned

- PDF / image scanning to auto-populate exercise metadata (title, key, technique type) using Claude vision API
- Audio-based session detection via Web Audio API
- Stats dashboard with charts — time per category over weeks/months
- Per-piece and per-exercise total time tracking across sessions
