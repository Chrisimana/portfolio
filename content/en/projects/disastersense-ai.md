---
category: web
title: DisasterSense AI
shortDescription: An early-warning web app that automatically estimates disaster risk from real-time, location-based weather data.
subcategory: frontend
projectType: competition
status: COMPLETED
role: Frontend Developer
featured: false
featuredOrder: null
start: 2026-02-01
end: 2026-02-28
published: true
cover:
  src: /uploads/projects/disastersense-ai-cover.webp
  alt: DisasterSense AI cover
technologies:
  - git
  - github
  - react
  - typescript
  - vercel
  - vite
  - vitest
links:
  demo: https://disastersense-ai.vercel.app/
  repo: https://github.com/Chrisimana/disastersense-ai
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/disastersense-ai-beranda.webp
    alt: DisasterSense AI landing page with a check-risk button
  - src: /uploads/projects/disastersense-ai-dashboard.webp
    alt: Risk dashboard with status, weather data, and recommended actions
  - src: /uploads/projects/disastersense-ai-peta-risiko.webp
    alt: Interactive risk map with hazard-level markers
web:
  problem: Existing disaster warning systems are often too technical for the general public, preparedness information is scattered across many sources, and many solutions require installing an app. In an emergency, people need easy-to-understand, location-based risk information that works directly in the browser.
  features:
    - Automatic location detection via GPS, or manual input with reverse geocoding
    - 'Real-time weather data: rainfall, wind speed, humidity, and temperature'
    - 'Automatic risk calculation with three levels: Safe, Alert, Danger'
    - Interactive risk map with color-coded hazard markers
    - Preparedness guides for 11 types of natural disasters in Indonesia
    - Browser notifications and a history of risk status changes
  uiHighlights:
    - Lightweight global state with Zustand (location, weather, risk, alert history)
    - Last known weather data stays visible when the API fails (stale data fallback)
    - Last location saved in localStorage
    - Responsive interface with a consistent dark blue theme
  architecture: The app runs entirely in the browser with no backend. Data flows from the user's location (GPS or manual input) to weather data from the Open-Meteo API, then to a risk engine that classifies Safe/Alert/Danger using rainfall and wind-speed thresholds, and finally to notifications and alert history. The map is rendered with Leaflet on OpenStreetMap, and reverse geocoding uses Nominatim.
  architectureDiagram: null
  endpoints: []
  database: Tanpa database (localStorage)
  impact: 'Users can check the estimated disaster risk for their location, along with recommended actions, directly in the browser without installing anything. The project was built for the IDCamp 2025 Developer Challenge: Small Apps for Big Preparedness by Dicoding Indonesia, and its core logic is covered by unit tests and property-based tests.'
seo:
  title: DisasterSense AI
  description: An early-warning web app that automatically estimates disaster risk from real-time, location-based weather data.
---

\## Overview

DisasterSense AI is an early-warning web app that helps people in Indonesia prepare for natural disasters. It analyzes real-time weather data for the user's location, automatically calculates the risk level, and gives easy-to-follow recommended actions.

\## My Role

I built this project on my own for the IDCamp 2025 Developer Challenge: designing the data flow from location to notifications, building the React and TypeScript interface, integrating the Leaflet map, writing the risk calculation engine, creating preparedness content for 11 disaster types, and writing unit and property-based tests for every service.

\## Challenges & Solutions

\- \*\*Setting risk thresholds from raw weather data.\*\* I used transparent, easy-to-explain rules: rainfall above 50 mm/h or wind above 70 km/h means Danger, and the middle ranges mean Alert.

\- \*\*Users denying location access.\*\* I added manual input by city name or coordinates with reverse geocoding, so the flow still works smoothly.

\- \*\*Weather API unavailable.\*\* The app shows the last successfully fetched data, marked as outdated, so users never see an empty screen.

\## What I Learned

This project deepened my understanding of minimal state management with Zustand, data fallback patterns when an API fails, and property-based testing with fast-check to make sure the risk logic always returns a valid status.
