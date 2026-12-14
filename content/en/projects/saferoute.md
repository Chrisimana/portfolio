---
category: web
title: SafeRoute
shortDescription: A disaster preparedness platform with risk-zone maps, evacuation routes, and real-time weather monitoring.
subcategory: frontend
projectType: competition
status: COMPLETED
role: Frontend Developer
featured: false
featuredOrder: null
start: 2026-03-01
end: 2026-03-31
published: true
cover:
  src: /uploads/projects/saferoute-cover.webp
  alt: Cover SafeRoute
technologies:
  - vue-js
  - pinia
  - vitest
  - vite
  - chartjs
  - vercel
  - git
  - github
links:
  demo: https://saferoute-drab.vercel.app/
  repo: https://github.com/Chrisimana/saferoute
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/saferoute-beranda.webp
    alt: SafeRoute home page with local risk status and current weather
  - src: /uploads/projects/saferoute-peta-evakuasi.webp
    alt: Interactive map with evacuation points across Indonesia
  - src: /uploads/projects/saferoute-analitik.webp
    alt: Risk analytics with a 24-hour rainfall chart
web:
  problem: Disaster risk information is often hard for the public to understand, location-based evacuation guidance is limited so people don't know where to go when disaster strikes, and safety procedures are scattered across many sources. Fast-changing weather calls for risk information that is always up to date and accessible right in the browser.
  features:
    - Interactive color-coded risk-zone map (GeoJSON) with clickable evacuation points
    - Evacuation routes from the user's location to the nearest shelter
    - Real-time weather and a 7-day forecast with predicted risk levels
    - Automatic risk detection (Low, Medium, High) based on rainfall
    - Emergency browser notifications when risk rises to High, without duplicates
    - 'Risk analytics: 24-hour rainfall chart and risk level distribution'
    - Safety guides for 8 disaster types and 80+ shelters across 38 provinces
  uiHighlights:
    - Composition API with reusable composables (e.g. the risk calculator)
    - 'Pinia stores connected through watchers: weather -> risk -> notifications'
    - Data history saved in localStorage for analytics without a backend
    - Responsive interface with a consistent blue theme and attention to accessibility
  architecture: A Vue 3 single-page application that runs entirely in the browser with no backend. Data flows from the user's location (Geolocation API) to weather data from Open-Meteo, then to a rainfall-threshold risk engine, and finally to notifications and history stored in localStorage. The map is rendered with Leaflet on OpenStreetMap, evacuation routes are calculated with Leaflet Routing Machine (OSRM), and analytics charts use Chart.js.
  architectureDiagram: null
  endpoints: []
  database: Tanpa database (localStorage)
  impact: 'Users can see nearby risk zones, find a route to the nearest evacuation point, and monitor weather and risk in real time directly in the browser, free and without installing anything. The project was built for the IDCamp 2025 Developer Challenge: Small Apps for Big Preparedness by Dicoding Indonesia, with 34 unit tests and property-based tests.'
seo: null
---

## Overview

SafeRoute is a web platform that helps people in Indonesia prepare for and respond to natural disasters. Users can see safe and hazardous zones, find the fastest evacuation route, monitor local weather and risk in real time, and receive emergency alerts through the browser, all without installing anything.

## My Role

I built this project on my own for the IDCamp 2025 Developer Challenge: designing the data flow from location to notifications, building the Vue 3 interface, integrating the Leaflet map with GeoJSON zones and evacuation routing, writing the risk engine, creating analytics charts with Chart.js, compiling data for 80+ evacuation points and 8 disaster procedures, and writing unit and property-based tests.

## Challenges & Solutions

- **Leaflet Routing Machine needs Leaflet as a global variable.** I exposed Leaflet on `window` before loading the routing plugin, so the older plugin works in an ES-module project.
- **The map rendered cut off on page load.** The map size is recalculated (`invalidateSize`) after its container finishes rendering.
- **Emergency notifications could repeat.** I added duplicate prevention within a 10-minute window, plus an in-app warning banner when browser notification permission is denied.
- **The weather API sometimes failed.** The app retries automatically after 60 seconds.

## What I Learned

This project deepened my understanding of the Composition API and composables in Vue 3, reactive data flow between Pinia stores, integrating older map libraries into a modern project, and property-based testing with fast-check to make sure the risk logic always follows its thresholds.
