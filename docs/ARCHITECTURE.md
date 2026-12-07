# 📐 Architecture Overview

This portfolio combines a responsive React 19 single-page engineering showcase (featuring Daylight Sun & Deep Galaxy dual themes) with a lightweight, zero-heavy-library **native WebGL2 3D Solar System Overview** (`Mercury` → `Pluto`).

## 🧩 Core Design Choices

- **Single Canonical Resume Pipeline:** [`docs/Resume.pdf`](./Resume.pdf) is the sole resume file in the repository. [`vite.config.ts`](../vite.config.ts) streams it directly at `/Resume.pdf` in dev mode and bundles it to `dist/Resume.pdf` at build time.
- **Zero Heavy 3D Dependencies:** All procedural spheres, Rayleigh atmospheric limbs, night-side city lights, Saturn multi-ringlet Cassini divisions + shadows, and rotated deep-space starfields run inside custom GLSL fragment shaders in [`SolarWebGLCanvas.tsx`](../src/components/SolarWebGLCanvas.tsx).
- **Idle-Safe Animation Loops & Modal Scroll Lock:** Canvas and WebGL `requestAnimationFrame` loops pause cleanly on `document.hidden` (`visibilitychange`), while [`useBodyScrollLock.ts`](../src/hooks/useBodyScrollLock.ts) prevents background page scroll bleed across all popups.
- **Static Deployment First:** Vite builds relative `./` asset paths (`base: './'`) so the compiled bundle runs seamlessly from root domains, `/Portfolio/` GitHub Pages subpaths, or standalone Docker/Nginx containers.

## 🗂️ Directory Map

```text
Portfolio/
├── .github/workflows/deploy.yml   # GitHub Actions Pages CI/CD pipeline
├── docs/                          # Documentation & single canonical Resume.pdf
│   ├── ARCHITECTURE.md            # Graphics, camera & SPA architecture notes
│   ├── DEPLOYMENT.md              # GitHub Pages, Docker & Jenkins setup
│   ├── UPDATING.md                # Self-service guide for updating Resume & details
│   └── Resume.pdf                 # Canonical resume PDF (served & bundled as ./Resume.pdf)
├── src/
│   ├── assets/                    # Transparent 3D-rendered spacecraft & rocket sprites
│   ├── components/                # UI sections, modals, terminal CLI & WebGL2 engine
│   ├── data/portfolioData.ts      # Structured profile, projects, scores & overview data
│   └── hooks/useBodyScrollLock.ts # Reference-counted modal scroll lock
├── Dockerfile                     # Multi-stage Node builder -> Nginx runner
├── Jenkinsfile                    # Jenkins pipeline (lint, build, Docker smoke test)
├── nginx.conf                     # Static Nginx cache & gzip configuration
└── vite.config.ts                 # Vite configuration serving & bundling docs/Resume.pdf
```
