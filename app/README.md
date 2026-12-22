# EMDR Prompt Machine

Private, offline PWA that runs one timed bilateral-tapping session on a single memory. Spec: `../EMDR Prompt Machine — PRD.md`.

## Run

```sh
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build to dist/
npm run preview    # serve dist/ on http://localhost:4173
npm run lint
```

Must be served over **HTTPS** (or localhost): Web Crypto and the service worker need a secure context.

## Where things are

- `src/wording.ts` — every user-visible string. Edit wording here only; review it in Settings → Review mode.
- `src/engine/` — session timeline, wall-clock runner, chimes.
- `src/lib/` — IndexedDB, encryption (PBKDF2 → AES-GCM), saved sessions, recovery copy, ink.
- `src/screens/`, `src/components/` — UI.

## Data

Everything stays on the device. Saved items and the recovery copy are encrypted with a key derived from the passcode; a forgotten passcode cannot be recovered. Only the theme and recovery-copy preference are stored unencrypted.
