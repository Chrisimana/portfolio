---
category: web
title: NearBy Balikpapan
shortDescription: A location-based directory of Balikpapan's small businesses (MSMEs) for finding nearby food, lodging, fashion, souvenirs, and services.
subcategory: fullstack
projectType: academic
status: COMPLETED
role: Frontend Developer & UI/UX Designer
featured: true
featuredOrder: 1
start: 2026-07-01
end: 2026-12-05
published: true
cover:
  src: /uploads/projects/nearby-balikpapan-cover.webp
  alt: Cover
technologies:
  - typescript
  - vue-js
  - tailwind-css
  - pinia
  - threejs
  - vite
  - git
  - github
links:
  demo: https://nearbybalikpapan.com/
  repo: https://github.com/Yoga141/NearBy-Bringing-Busines
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/nearby-balikpapan-beranda.webp
    alt: NearBy Balikpapan home page with business search and recommendations
  - src: /uploads/projects/nearby-balikpapan-daftar-umkm.webp
    alt: MSME list with category and area filters
  - src: /uploads/projects/nearby-balikpapan-panduan.webp
    alt: Guide page on how to register a business
web:
  problem: Many small businesses (MSMEs) in Balikpapan have little digital presence, so local residents struggle to find them. Information about local businesses is scattered across social media and unstructured, while residents need one place to find nearby businesses along with their address, opening hours, contact details, and trustworthy reviews.
  features:
    - MSME catalog with search plus category and area filters (6 districts)
    - 'Business detail page: photo gallery, contact info, opening hours, a WhatsApp button, and a Google Maps link'
    - Reviews and ratings from real users (one review per account per business)
    - Favorites for saving chosen businesses
    - Dashboards for business owners and admins, including Excel import/export
    - Management of business photos and social media videos from the dashboard
    - Light/dark mode and a responsive layout from phone to desktop
  uiHighlights:
    - A home page hero with a 3D particle animation (Three.js) representing businesses around the user, calmer when the user prefers reduced motion
    - Pinia stores for authentication, theme, and favorites
    - 'Separate components per section: hero, categories, areas, a detail gallery with a lightbox, the review form, and mobile navigation'
    - A consistent blue palette with yellow accents across all pages
  architecture: The frontend is a Vue 3 + TypeScript single-page application (Vite, Tailwind CSS, Pinia, Vue Router) that calls a Laravel REST API. Authentication uses Laravel Sanctum tokens with admin, business owner, and user roles. The built frontend and the API are deployed on the same domain through cPanel.
  architectureDiagram: null
  endpoints: []
  database: SQLite, MySQL
  impact: NearBy Balikpapan is live at nearbybalikpapan.com. Residents can find nearby businesses by category and area, while business owners can register and manage their own listings. The project was built as a team for the Social Innovation course at Institut Teknologi Kalimantan to support the digitalization of local MSMEs.
seo: null
---

## Overview

NearBy Balikpapan is a location-based directory that helps residents find local businesses around Balikpapan, from food and lodging to fashion, souvenirs, and services. Business owners can register their business, manage photos and information, and receive reviews from visitors.

## My Role

On the team, I handled the frontend and UI/UX: designing the interface and user flows, then building it with Vue 3, TypeScript, and Tailwind CSS, from the home page, the business catalog and filters, and the detail page to the responsive mobile layout.

## Challenges & Solutions

- **The home page hero needed to feel alive without slowing devices down.** The 3D particle animation is built with Three.js, the canvas resizes with its container, and motion is reduced when the user prefers reduced motion.
- **Many businesses had no photos yet.** Cards and galleries show tidy placeholders, so the layout never breaks.
- **The interface had to be comfortable on phones.** Mobile navigation and grids that adapt to screen width are used on every page.

## What I Learned

This project taught me to work in a team with a clear frontend/backend split, connect a Vue interface to a REST API, manage state with Pinia, and turn UI/UX designs into consistent, responsive components.
