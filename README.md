# Maxsuel Einstein Portfolio

[Versão em português](README.pt-BR.md)

This repository contains my personal portfolio as a software developer. The site presents my professional background, technical focus, work experience, and personal projects in a direct, responsive, and accessible format.

The content is intentionally written in English first because I am preparing for international opportunities. The website also includes a Portuguese language option, with the visitor's preference saved locally for future visits.

## About The Site

- Static portfolio built with HTML, CSS, and JavaScript.
- English-first content with a Portuguese translation toggle.
- Language preference persisted in `localStorage`.
- Layout from the Figma file "ME", with desktop, tablet and mobile versions.
- "Pixel City" hero: a terminal boot, a pixelated night city whose real photo the pointer reveals, and a TEST button that runs a simulated suite and lights the whole city up for a few seconds.
- Animations from the Figma documentation: typed code window, metric counters, scroll parallax, project video loops, the Einstein head in the contact section and the decoding name in the footer. All of them respect `prefers-reduced-motion`.
- Responsive WebP images and lightweight MP4 loops (720 px and 480 px), loaded only when they scroll into view.
- Sections for introduction, background, experience, projects, and contact.

## Development

- `npm test` runs the test suite (Node's built-in test runner, no dependencies).
- `python scripts/build-assets.py` rebuilds `assets/img` and `assets/video` from the Figma and Magnific exports in `assets-src/` (not committed). It needs Pillow and ffmpeg.
- `python scripts/build-product-pages.py` rebuilds the product pages (`/prumo/`, `/stratega/`, `/rende/`, `/cuponomia/`, `/dockyard/`) and their EN/PT texts from `content/products/*.json`. Edit the JSON, not the generated pages.
- `python scripts/build-og-images.py` renders the share images (`assets/og/*.jpg`, 1200x630) from `scripts/og/template.html` with headless Chrome. Run it after changing a page title or its numbers.
- Any static server works for local preview, for example `python -m http.server`.

## Professional Focus

- System architecture: layers, API contracts that evolve without breaking clients, data isolation and multi-tenant SaaS.
- AI-driven development with agents: spec, plan, TDD, sub-agents and adversarial review, with project context written for agents.
- Architecture rules turned into tests, plus contract tests, CI/CD and static analysis.
- The language is a tool: projects shipped in PHP, TypeScript, Java and Rust.

## Projects

**Prumo** is a personal finance product that grew out of Stratega, Rende and a fork of the open source Recta into a project of its own, with a new name: statement import (OFX, CSV, XLSX), Open Finance via Pluggy, an investment portfolio, an Android app with over-the-air updates and encrypted daily backups on GitHub Actions.

- Live demo (fictitious data): [prumo.maxsueleinstein.dev/demo](https://prumo.maxsueleinstein.dev/demo)
- Product page: [maxsueleinstein.dev/prumo](https://maxsueleinstein.dev/prumo/)
- Back-end repository: [github.com/maxeinstein-dev/prumo-backend](https://github.com/maxeinstein-dev/prumo-backend)
- Front-end repository: [github.com/maxeinstein-dev/prumo-frontend](https://github.com/maxeinstein-dev/prumo-frontend)

**Stratega** is a financial planning API in Java and Spring Boot with hexagonal architecture: multi-currency wallets, dashboards, savings goals, group expenses and recurring entries.

- Product page: [maxsueleinstein.dev/stratega](https://maxsueleinstein.dev/stratega/)
- Back-end repository: [github.com/maxeinstein-dev/Stratega](https://github.com/maxeinstein-dev/Stratega)
- Front-end repository: [github.com/maxeinstein-dev/Stratega-Front](https://github.com/maxeinstein-dev/Stratega-Front)

**Rende** is an investment comparator: fixed income net of tax under the Focus bulletin scenarios, a portfolio view, monthly income goals and stocks with market data from brapi, on Cloudflare Pages Functions with Workers KV.

- Live app: [rende.maxsueleinstein.dev](https://rende.maxsueleinstein.dev/)
- Product page: [maxsueleinstein.dev/rende](https://maxsueleinstein.dev/rende/)
- Repository: [github.com/maxeinstein-dev/onde-investir](https://github.com/maxeinstein-dev/onde-investir)

**Cuponomia** is an event-driven coupon platform with separate management and checkout validation services, Kafka events, independent databases, Swagger examples and a recruiter-facing demo guide.

- Product page: [maxsueleinstein.dev/cuponomia](https://maxsueleinstein.dev/cuponomia/)
- Repository: [github.com/maxeinstein-dev/Cuponomia](https://github.com/maxeinstein-dev/Cuponomia)
- Demo guide: [Cuponomia demo guide](https://github.com/maxeinstein-dev/Cuponomia/blob/master/docs/DEMO_GUIDE.md)

**Dockyard** is a Windows desktop app in Rust, Tauri 2 and React that takes the place of the taskbar, with decisions recorded in ADRs and an installer on GitHub Releases.

- Product page: [maxsueleinstein.dev/dockyard](https://maxsueleinstein.dev/dockyard/)
- Repository: [github.com/maxeinstein-dev/Dockyard](https://github.com/maxeinstein-dev/Dockyard)

## Contact

- LinkedIn: [linkedin.com/in/maxsuel-einstein](https://linkedin.com/in/maxsuel-einstein)
- GitHub: [github.com/maxeinstein-dev](https://github.com/maxeinstein-dev)
- Email: [maxsueleinstein.dev@gmail.com](mailto:maxsueleinstein.dev@gmail.com)
