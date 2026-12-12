---
title: Example — Fullstack Web App
shortDescription: "Sample Web entry: a booking app with a Vue frontend and a Node.js REST API."
category: web
subcategory: fullstack
projectType: personal
status: COMPLETED
role: Fullstack Developer
featured: false
start: 2025-01-06
end: 2025-03-28
published: true
cover:
  src: /uploads/projects/contoh-web-fullstack/cover.webp
  alt: Cover image of the sample fullstack web project
technologies: [vue, typescript, nodejs, postgresql]
links:
  demo: https://example.com
  repo: https://github.com/example/contoh-web
  apiDocs: https://example.com/docs
web:
  problem: "Sample problem: customers booked over chat, so schedules often clashed and were hard to track."
  features:
    - Online schedule booking
    - Admin dashboard to manage bookings
    - Automatic email notifications
  uiHighlights:
    - Interactive calendar showing available slots
    - State management with Pinia
  architecture: The Vue frontend calls an Express REST API. Data is stored in PostgreSQL and accessed through a repository layer.
  architectureDiagram:
    src: /uploads/projects/contoh-web-fullstack/arsitektur.webp
    alt: "Sample architecture diagram: frontend, API, and database"
  endpoints:
    - method: GET
      path: /api/slots
      description: List available slots
    - method: POST
      path: /api/bookings
      description: Create a new booking
    - method: DELETE
      path: /api/bookings/:id
      description: Cancel a booking
  database: PostgreSQL
  impact: "Sample result: fewer schedule clashes and admins save time every week."
---

## Overview

This is a sample entry. Replace each section with your project story, or delete this entry.

## Problem

This is a sample entry. Replace each section with your project story, or delete this entry.

## My Role

This is a sample entry. Replace each section with your project story, or delete this entry.

## Key Features

This is a sample entry. Replace each section with your project story, or delete this entry.

## Architecture

This is a sample entry. Replace each section with your project story, or delete this entry.

## Challenges & Solutions

This is a sample entry. Replace each section with your project story, or delete this entry.

## Result

This is a sample entry. Replace each section with your project story, or delete this entry.
