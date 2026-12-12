# 🗂️ Personal Developer Portfolio

<div align="center">

**🌐 Language:** [Bahasa Indonesia](README.md) · **English**

<br />

![Nuxt](https://img.shields.io/badge/Nuxt-4-00DC82?style=flat&logo=nuxtdotjs&logoColor=white)
![Vue.js](https://img.shields.io/badge/Vue.js-3-4FC08D?style=flat&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Nuxt Content](https://img.shields.io/badge/Nuxt_Content-3-00DC82?style=flat&logo=nuxtdotjs&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-static-F38020?style=flat&logo=cloudflarepages&logoColor=white)
![License](https://img.shields.io/badge/license-All_Rights_Reserved-red?style=flat)

<br />

**A personal portfolio site**

</div>

---

## 📋 About

This portfolio presents my profile, experience, projects, and achievements. It is a fully static site: every page is prerendered to HTML at build time, available in Indonesian and English, and deployed to Cloudflare Pages. All content lives in files under `content/` and can be managed through an admin panel at `/admin/` without touching code. No database, no runtime server, and every service used is free.

**Pages:** Home · About · Experience · Projects (+ detail) · Achievements · Contact · Blog (off by default). Each menu can be switched off from the data; a disabled menu disappears from the sidebar, is not built, and returns 404.

---

## 🚀 Featured Projects

| Project | Summary | Links |
|---------|---------|-------|
| **SafeRoute** | A disaster-preparedness platform with an interactive risk map, real-time weather, and evacuation routing (built for the IDCamp 2025 Developer Challenge by Dicoding Indonesia) | [Demo](https://saferoute-drab.vercel.app/#/) · [Code](https://github.com/Chrisimana/saferoute) |
| **DisasterSense AI** | A location-based disaster early-warning system that computes risk levels from real-time weather data (built for the IDCamp 2025 Developer Challenge by Dicoding Indonesia) | [Demo](https://disastersense-ai.vercel.app/) · [Code](https://github.com/Chrisimana/disastersense-ai) |
| **Ecotopia Sphere** | An eco-friendly lifestyle education platform with a green-technology showcase and a community action space (final project of the Web Design course, Informatics ITK) | [Demo](https://ecotopia-sphere.vercel.app/) · [Code](https://github.com/Chrisimana/ecotopia-sphere) |
| **EcoTopia Sphere (UI/UX Design)** | Interface, user-flow, and component-system design for EcoTopia Sphere, done in Figma (part of the final project of the Web Design course, Informatics ITK) | [Figma](https://www.figma.com/design/lhdJK3EnwUYlHKJQvdhUNK/Website-%7C-EcoTopia-Sphere?node-id=3-11) |
| **NearBy Balikpapan** | A location-based directory for discovering nearby small and medium enterprises in Balikpapan (team project, my role: Front-End & UI/UX) | [Demo](https://nearbybalikpapan.com/) · [Code](https://github.com/Yoga141/NearBy-Bringing-Busines) |

Full details for each project are on the site itself.

---

## 🛠️ Built With

- **Nuxt 4** + **Vue 3** (Composition API) + **TypeScript** (`strict`)
- **Tailwind CSS 4** : custom design system, light/dark themes
- **Nuxt Content 3** + **zod** : Markdown/JSON as the single source of truth, validated at build time
- **@nuxtjs/i18n** : bilingual ID/EN with `hreflang` & `canonical`
- **@nuxt/image** : responsive images generated at build time
- **Embla Carousel** : gallery slider with swipe, keyboard, and thumbnails
- **Sveltia CMS** : Git-based admin panel at `/admin/`
- **Vitest** + **Playwright** + **axe-core** : unit, component, E2E, and accessibility tests
- **Cloudflare Pages** : static hosting

---

## ✨ Highlights

- Sidebar layout on desktop, drawer on mobile, page transitions that respect `prefers-reduced-motion`
- Experience durations computed automatically ("1 year 2 months", "Present")
- Filters with counts, search, and sorting on Projects and Achievements
- Gallery slider + lightbox with zoom; every image requires alt text
- Complete SEO: Open Graph, JSON-LD, `sitemap.xml`, `robots.txt`
- Invalid content fails the build with an Indonesian message pointing to the file and field
- Accessibility tested automatically with axe on every page, in both languages and both themes

---

## 💻 Running Locally

Requires **Node.js 22.19+ or 24.11+** (see `.nvmrc`) and Google Chrome (for E2E tests).

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server |
| `npm run generate` | Static build to `dist/` (runs `npm run validate` first) |
| `npm run validate` | Validates content, image sizes, personal data in code, and the admin form vs. the schema |
| `npm run lint` / `npm run typecheck` | ESLint / type checking |
| `npm run test:unit` | Unit and component tests |
| `npm run test:e2e` | Builds a temporary copy with fixtures, then tests navigation, slider, drawer, responsiveness, and axe |

Copy `.env.example` to `.env` if the site uses a domain other than the default (`NUXT_PUBLIC_SITE_URL`).

---

## 📝 Managing Content

All content lives in `content/`, images in `public/uploads/`:

```
content/
  settings/site.json          name, photo, email, CV, social links, menu, SEO
  {id,en}/settings/profile.md roles, focus areas, headline, short bio, full bio (markdown body)
  technologies/*.json         technologies (referenced by projects & experience via slug)
  {id,en}/projects/*.md       projects
  {id,en}/experience/*.md     work & organization experience
  {id,en}/education/*.md      education
  {id,en}/achievements/*.md   achievements
  {id,en}/blog/*.md           blog (on-site posts, or links to Medium/other platforms)
```

The easiest way is the **admin panel** at `/admin/` (Sveltia CMS): fill in a form, press Save, and Cloudflare Pages rebuilds automatically. Images are compressed to WebP automatically. A step-by-step setup guide (in Indonesian) is in **[docs/ADMIN-SETUP.md](docs/ADMIN-SETUP.md)**.

Editing files directly works too; the rules for every field are in `shared/content-schema.ts`. English versions are optional: when one is missing, the site falls back to the Indonesian version.

---

## 📄 License

**All Rights Reserved** © 2026 Christian Imanuel Admojo (Chrisimana).
See [License.md](License.md).

This code is published for **portfolio evaluation only**. No permission is granted to use, copy, modify, merge, publish, distribute, or sell any part or the whole without the author's written consent.

---

## 📬 Contact

- **Email:** christianimanueladmojo@gmail.com
- **LinkedIn:** <https://www.linkedin.com/in/christian-imanuel-admojo-a78102324/>
- **GitHub:** <https://github.com/Chrisimana>
