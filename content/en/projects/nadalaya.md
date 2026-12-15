---
category: web
title: Nadalaya
shortDescription: A solfeggio vocal practice website that automatically scores singing pitch accuracy with CREPE and DTW, right in the browser.
subcategory: fullstack
projectType: academic
status: COMPLETED
role: Full-Stack Developer
featured: true
featuredOrder: 2
start: 2026-09-01
end: 2026-12-08
published: true
cover:
  src: /uploads/projects/nadalaya-cover.webp
  alt: Cover Nadalaya
technologies:
  - nextjs
  - react
  - supabase
  - typescript
  - tailwind-css
  - tensorflowjs
  - chartjs
  - vitest
  - netlify
  - git
  - github
  - midtrans
  - docker
  - node-js
  - postgresql
links:
  demo: https://nadalaya-app.netlify.app/
  repo: ''
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/nadalaya-beranda.webp
    alt: Nadalaya home page with an illustration comparing the reference and sung pitch
  - src: /uploads/projects/nadalaya-hasil-latihan.webp
    alt: Practice result showing the accuracy score, pitch chart, and off-pitch notes
  - src: /uploads/projects/nadalaya-progres.webp
    alt: Score progress chart by material type
web:
  problem: The solfeggio part of music skills tests demands pitch accuracy that is usually judged only by a trained ear. Without a tutor, test candidates struggle to tell whether their singing is accurate, too high, or too low, and by how much.
  features:
    - Practice materials for scales, intervals, and melodies at Basic, Intermediate, and Advanced levels
    - A MIDI reference with staff notation that highlights the note being played
    - In-browser voice recording (2–60 seconds) with a level meter
    - 'Automatic pitch analysis with CREPE + DTW: a 0–100 score, a pitch chart, and off-pitch notes in cents'
    - Practice history and score progress charts for Premium users
    - Free, Premium Trial, Premium, and Test Prep plans with Midtrans payments (Virtual Account and QRIS)
    - 'Admin panel: manage materials and MIDI files, manage users, practice statistics, and transaction reports'
  uiHighlights:
    - The CREPE model runs in the browser with TensorFlow.js, so recordings are never uploaded to a server
    - 'A clear three-step practice flow: listen to the reference -> record your singing -> analysis and results'
    - Pitch and progress charts with Chart.js, plus a table view as an accessible alternative
    - Bottom navigation on phones and a responsive layout on every page
  architecture: 'A Next.js app (App Router, TypeScript) styled with Tailwind CSS. Supabase handles authentication, a PostgreSQL database with Row Level Security, and MIDI file storage. Pitch analysis runs on the client: CREPE (TensorFlow.js) reads the pitch of the recording, then DTW aligns it with the MIDI reference before the score is calculated; only the analysis results are stored. Payments use Midtrans with automatic status updates through notifications, and the app is deployed on Netlify.'
  architectureDiagram: null
  endpoints: []
  database: PostgreSQL (Supabase)
  impact: Nadalaya is live at nadalaya-app.netlify.app and can be used to practice solfeggio independently with objective feedback. The project includes 173 unit tests and 17 end-to-end tests, a security audit with 14 findings fixed, plus a user guide, an admin guide, and a glossary.
seo:
  title: 'Nadalaya: Solfeggio Vocal Practice Website with AI Pitch Analysis'
  description: 'Practice solfeggio in your browser: listen to a MIDI reference, record your singing, and get an accuracy score and pitch chart from CREPE and DTW analysis.'
---

## Overview

Nadalaya is a solfeggio vocal practice website for preparing for music skills tests. Users choose a material, listen to a MIDI reference while reading staff notation, and then record their singing. Within seconds, Nadalaya shows an accuracy score, a pitch chart, and exactly which notes were off.

## My Role

I built Nadalaya from start to finish: writing the SRS and SDD documents, designing the interface, building the frontend and backend with Next.js and Supabase, integrating in-browser CREPE + DTW pitch analysis, connecting Midtrans payments, creating the admin panel, writing tests and a security audit, and putting together the user guide and glossary.

## Challenges & Solutions

- **Voice recordings are personal.** Pitch analysis runs entirely in the browser with TensorFlow.js, so recordings never leave the device and only the analysis results are saved.
- **Everyone sings at a different tempo and octave.** DTW aligns the singing with the reference, so singing slightly faster, slower, or an octave apart is still judged on pitch accuracy.
- **The CREPE model is too large to load every time.** It is downloaded once and cached in the browser, which makes later analyses faster. Failed analyses also do not use up the daily quota.
- **Notation must always match the reference.** Staff notation is generated automatically from the MIDI file, and files uploaded by the admin are validated to contain a single melody line.

## What I Learned

This project trained me to build a complete full-stack application, from requirements documents to a live product: running a deep learning model in the browser, designing Row Level Security in Supabase, handling real payments, and maintaining quality through automated testing and a security audit.
