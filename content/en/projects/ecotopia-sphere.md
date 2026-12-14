---
category: web
title: EcoTopia Sphere
shortDescription: An eco-friendly lifestyle education platform with tips, smart city innovations, and a feature for sharing green actions.
subcategory: frontend
projectType: academic
status: COMPLETED
role: Frontend Developer & UI Designer
featured: false
featuredOrder: null
start: 2025-09-01
end: 2025-12-19
published: true
cover:
  src: /uploads/projects/ecotopia-sphere-cover.webp
  alt: EcoTopia Sphere cover
technologies:
  - vue-js
  - tailwind-css
  - vite
  - vercel
  - git
  - github
links:
  demo: https://ecotopia-sphere.vercel.app/
  repo: https://github.com/Chrisimana/ecotopia-sphere
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/ecotopia-sphere-beranda.webp
    alt: EcoTopia Sphere home page with a green city hero and the platform tagline
  - src: /uploads/projects/ecotopia-sphere-tips.webp
    alt: Green lifestyle Tips page with category filters
  - src: /uploads/projects/ecotopia-sphere-smart-action.webp
    alt: Smart Action page with a form for sharing green actions
web:
  problem: Information about green living is often scattered and unstructured, which makes it hard for people to get started. Smart city innovations are rarely explained in a visual, easy-to-understand way, and there are few digital spaces where people can share green actions to inspire one another.
  features:
    - 'Green lifestyle tips with category filters: Energy, Water, Waste, Transportation'
    - 12 tip articles, each with its own reading page
    - Showcase of 10 green technology innovations for smart cities
    - 'Smart Action: a form for sharing green actions by category, with a community action list'
    - Action data is saved in the browser, so it persists after a page reload
    - Impact statistics with animated counters on the home page
    - About page covering the vision, mission, name meaning, and logo philosophy
  uiHighlights:
    - 'Component-based architecture: each page section is a reusable Vue component'
    - Composition API (ref, computed, onMounted) for the tip filters and the action form
    - 'Component communication through props and emits: form -> Smart Action page -> localStorage'
    - Custom green color palette in Tailwind CSS and a responsive layout from phone to desktop
    - Lazy-loaded article pages for a lighter initial load
  architecture: A Vue 3 single-page application that runs entirely in the browser with no backend. Vue Router (history mode) handles 5 main pages and 12 lazy-loaded article pages. Action data from the Smart Action form is passed to the parent component through an emit and saved in localStorage. The interface is built with Tailwind CSS and the app is deployed on Vercel.
  architectureDiagram: null
  endpoints: []
  database: localStorage
  impact: Visitors can learn simple steps toward a greener lifestyle, discover smart city innovations, and share their own green actions right in the browser, on both phone and desktop. I also used this website as the subject of a usability evaluation in my Human-Computer Interaction course.
seo: null
---

## Overview

EcoTopia Sphere is an interactive web platform that raises awareness of eco-friendly living in the smart city era. It brings three pillars together in one ecosystem: education through tips and articles, innovation through a showcase of green technologies, and action through a feature for sharing green actions between users.

## My Role

I built this project on my own, from planning the component structure and data flow, designing the layout and color palette, and building every Vue component with the Composition API, to setting up routing with lazy loading and writing all the article and innovation content.

## Challenges & Solutions

- **User actions disappeared on page reload.** Submitted actions are saved in localStorage and loaded back when the page opens.
- **Many article pages bloated the initial bundle.** All 12 article pages are lazy-loaded, so they are only downloaded when opened.
- **The navbar and footer distracted from reading.** They are hidden on article pages so readers can focus.
- **Test data piled up during development.** I added a hidden shortcut (press D three times) to clear all action data.

## What I Learned

This project trained me to structure a clean, component-based Vue 3 app, use the Composition API along with props and emits for data flow between components, configure a custom theme in Tailwind CSS, and apply lazy loading to keep performance in check.
