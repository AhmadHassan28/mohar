# Mohar — naam pakka, copy mehfooz

**Live:** https://mohar-five-alpha.vercel.app/

**Mohar** is a free, privacy-first web app for people in Pakistan who hand over copies of their ID (CNIC) for a visa, HEC verification, a job, a bank, a SIM or a rent agreement.

1. **Naam Check**: compares how your name and your father's name are written across your documents (CNIC, Passport, Matric, Degree…) and flags spelling variants, initials, order changes and missing names.
2. **Mohar**: puts a purpose-specific watermark ("Sirf HEC verification ke liye • date") across a photo of your ID. It has scanner-like corner cropping and exports a JPG or an A4 PDF (front + back at real card size).
3. **Copy Diary**: a local log of who got a copy, when, and why, plus a reminder to check your SIMs (PTA 668).

## Privacy promise
- 100% client-side. No backend, no analytics, no external requests. Works offline after the first visit (PWA).
- Images are never uploaded or stored. They live only in memory and canvas.
- The app never asks for, stores or shows a CNIC number. The Diary stores only date, purpose, recipient, application and sides.
- The demo uses only a fake **NAMOONA / SPECIMEN** card.

Honestly: a watermark makes misuse harder, not impossible. Naam Check is a first check, not legal advice.

## Run locally
```bash
npm install
npm run dev          # http://localhost:5173
npm run dev -- --host  # open on your phone over the same Wi-Fi
npm test
npm run build && npm run preview
```

## Tech
Vite + React (JS) + Tailwind CSS v4, jsPDF, vite-plugin-pwa, Vitest. Hash-based navigation (`#home`, `#mohar`…), so no server rewrites are needed on Vercel.
