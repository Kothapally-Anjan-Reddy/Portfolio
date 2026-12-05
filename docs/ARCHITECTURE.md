# 📐 Architecture Overview

This portfolio combines a responsive React 19 single-page engineering showcase with a lightweight, zero-heavy-library **native WebGL2 3D Solar System Overview** (`Mercury` → `Pluto`).

## 🧩 Core Design Choices

- **Zero Heavy 3D Dependencies:** Rather than bundling external WebGL engines (like Three.js), all planets, Rayleigh atmospheric limbs, night-side Earth city lights, Saturn multi-ringlet Cassini divisions + self-shadows, and the 3D starfield skybox run natively inside custom GLSL fragment shaders in [`SolarWebGLCanvas.tsx`](../src/components/SolarWebGLCanvas.tsx).
- **60fps 3D Orbital Camera & Bezier Spline Navigation:** [`MemoriesSolarSystem.tsx`](../src/components/MemoriesSolarSystem.tsx) drives a quintic-eased 3D quadratic Bezier trajectory (`CameraPose` with look-ahead target, turn banking `roll`, and dynamic `fovBoost`), paired with [`SolarCockpitCrew.tsx`](../src/components/SolarCockpitCrew.tsx) applying real-time 60fps chase-rig pitch/yaw/roll and plasma thruster plumes.
- **Static Deployment First:** Vite builds relative `./` asset paths (`base: './'`) so the compiled bundle runs seamlessly from root domains, `/Portfolio/` GitHub Pages subpaths, or standalone Docker/Nginx containers.

## 🗂️ Directory Map

```text
Portfolio/
├── .github/workflows/deploy.yml   # GitHub Actions Pages CI/CD pipeline
├── docs/                          # Repository documentation & Resume PDF
│   ├── ARCHITECTURE.md            # Graphics, camera & SPA architecture notes
│   ├── DEPLOYMENT.md              # GitHub Pages, Docker & Jenkins setup
│   └── Resume.pdf                 # Canonical resume document
├── public/                        # Static files copied verbatim to dist/
│   └── Resume.pdf                 # Runtime served resume for viewer & downloads
├── src/
│   ├── assets/                    # Transparent 3D-rendered spacecraft & rocket sprites
│   ├── components/                # UI sections, modals, terminal CLI & WebGL2 engine
│   └── data/portfolioData.ts      # Structured profile, projects, scores & overview data
├── Dockerfile                     # Multi-stage Node builder -> Nginx runner
├── Jenkinsfile                    # Jenkins pipeline (lint, build, Docker smoke test)
├── nginx.conf                     # Static Nginx cache & gzip configuration
└── vite.config.ts                 # Vite configuration with relative asset paths
```
