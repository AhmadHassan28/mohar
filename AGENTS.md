# Mohar — project rules

## What this is
"Mohar" is a free, privacy-first web app for Pakistanis who hand over copies of
their ID documents (CNIC) for visas, jobs, banks, SIMs, rent, HEC verification.
One job, two steps: "Kaghaz dene se pehle: naam pakka, copy mehfooz."
1. Naam Check: compare how the user's name (and father's name) is written across
   their documents and flag spelling/order/missing-name mismatches.
2. Mohar: put a purpose-specific watermark ("Sirf HEC verification ke liye · date")
   across a photo of the ID, and export JPG or an A4 PDF (front+back).
Plus a local "Copy Diary" log of who received a copy, when, and why.

## Hard rules
- 100% client-side. NO backend, NO external APIs, NO analytics, NO network calls
  at runtime except loading the app itself. Must work offline after first load.
- NEVER upload, store, or log images. Images live only in memory/canvas.
- NEVER ask for, store, or display a CNIC number. Diary stores only:
  date, purpose, recipient, document type.
- localStorage only for the Diary and UI settings.
- Zero cost: free libraries only. Hosting on Vercel free tier.
- Mobile-first (most users on Android Chrome; also test iPhone Safari).
- Bilingual UI: Roman Urdu/Urdu + English via a simple i18n dictionary.
- Honest copy: watermark makes misuse harder, not impossible. Name Check is a
  first check, not legal advice.
- Demo data: only the fake "NAMOONA / SPECIMEN" card in /src/assets. Never use or
  commit a real person's ID.

## Tech
- Vite + React (JavaScript, not TypeScript) + Tailwind CSS
- jspdf (PDF), qrcode (optional), vite-plugin-pwa (offline), vitest (tests)
- No router library; use simple state-based navigation with hash (#home, #mohar...)

## Structure
src/
  App.jsx, main.jsx, index.css
  pages/ Landing.jsx Home.jsx NameCheck.jsx Mohar.jsx Diary.jsx
  components/ (small reusable UI pieces)
  lib/ watermark.js perspective.js names.js pdf.js diary.js i18n.js ics.js
  data/ variants.json
  assets/ namoona-front.svg namoona-back.svg
tests/ names.test.js watermark.test.js

## Code style
- Small pure functions in lib/, UI in pages/components.
- Comment the non-obvious math (homography, scoring).
- After each task: run `npm run build` and `npm test`, fix all errors,
  and summarise what changed and how to test it manually.
