<div align="center">

# 🚀 Kothapally Anjan Reddy — Engineering Portfolio & 3D Solar Overview

**B.Tech CSE (IIIT Dharwad · CGPA 8.99/10.0 · Minor: Generative AI)**  
Backend Systems · Applied AI & LLM Research · 3D Computer Vision

[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](./tsconfig.json)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0A0F1A)](./package.json)
[![Vite](https://img.shields.io/badge/Vite-Static%20SPA-646CFF?style=flat-square&logo=vite&logoColor=white)](./vite.config.ts)
[![WebGL2](https://img.shields.io/badge/Graphics-Native%20WebGL2%20GLSL-0EA5E9?style=flat-square)](./src/components/SolarWebGLCanvas.tsx)
[![Docker](https://img.shields.io/badge/Docker-Nginx%20Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](./Dockerfile)

</div>

---

## ✨ Overview & Highlights

A fast, lightweight developer portfolio engineered with React 19, Tailwind CSS, Framer Motion (`motion/react`), interactive CLI navigation, and a **custom native WebGL2 3D Solar System Overview** (`Mercury` → `Pluto`) built without heavy external 3D runtime dependencies.

- 💻 **Interactive Terminal Workspace** — Boot sequence with command history (`whoami`, `projects`, `skills`, `overview`, `resume --download`, `github`) and inline fullscreen expansion.
- 🧠 **Projects & Research Showcase** — Four featured repositories with problem framing, beneficiary mapping (*Who It Helps*), interactive pipeline flow diagrams, and detail modals.
- 🏆 **Separated Experience & Academic Credentials** — Clean metrics sidebar (`8.99` B.Tech CGPA, `975/1000` Intermediate, `10/10` 10th, `250+` DSA problems) paired with equal-height modal cards for National Ideathon, Minor, YHills ML Certification, and Competitive Programming.
- 🪐 **Interactive 3D Space Overview** — GPU ray-traced procedural planets, real-time sunlight terminators, Saturn multi-ringlet shadows, 60fps curved Bezier flight physics, rear-chase cruiser telemetry, and keyboard/mouse navigation (`W`/`S`, Arrows, Scroll, Direct Click).
- 📄 **Built-In Resume Viewer** — Embedded [`Resume.pdf`](./docs/Resume.pdf) with browser print and direct PDF download.

---

## 🏗️ System Architecture & Navigation Flow

```mermaid
flowchart LR
  User["Visitor / Recruiter 🌐"] --> SPA["React 19 SPA Portfolio ⚡"]
  SPA --> Hero["Hero + Interactive CLI 💻"]
  SPA --> Projects["4 Featured Projects & Diagrams 🔍"]
  SPA --> Exp["Experience & Credentials Grid 🏆"]
  SPA --> Skills["Capabilities & Tooling Stack 🧩"]
  SPA --> OverviewEntry["Overview Launch Pad 🚀"]
  OverviewEntry -->|75vh Rocket & Smoke Transition| WebGL["Native WebGL2 3D Solar Engine 🪐"]
  WebGL --> Planets["9 Panoramic Stations · Mercury → Pluto ✨"]
  WebGL -->|Go Home| SPA
```

### 🔄 Automated CI/CD & Hosting Pipeline

```mermaid
flowchart TD
  Push["Push to main 📦"] --> Actions["GitHub Actions · deploy.yml"]
  Push -->|Optional Self-Hosted CI| Jenkins["Jenkinsfile Pipeline"]
  Actions --> Build["npm ci → tsc --noEmit → vite build"]
  Build --> Pages["GitHub Pages · Static SPA 🌐"]
  Jenkins --> Docker["Docker Multi-Stage Nginx Build 🐳"]
  Docker --> Smoke["HTTP 200 Container Smoke Test ✅"]
```

---

## 🛠️ Featured Projects & Research

| # | Work | Focus | Highlights | Repository |
|:-:|:-----|:------|:-----------|:-----------|
| 1 | **End-to-End Interview Agent** | AI Agents & Full-Stack Portal | CLI prep flow + FastAPI portal, Gemini online/offline modes, webcam CV proctoring, PG/SQLite | [View Repo ↗](https://github.com/Kothapally-Anjan-Reddy/End-to-End-Interview-Agent) |
| 2 | **Next-Token Prediction Research** | Research Study · LLMs | PyTorch causal GPT comparing Char / Word / BPE & 1M–10M scaling using Bits Per Character (BPC) | [View Repo ↗](https://github.com/Kothapally-Anjan-Reddy/Next-token-prediction-research) |
| 3 | **Intelligent Traffic Monitor & Anomaly Detector** | Backend, Observability & Security | Redis sliding-window gateway, Isolation Forest alerts with explanations & live WebSocket dashboard | [View Repo ↗](https://github.com/Kothapally-Anjan-Reddy/Intelligent-Traffic-Monitor-Anomaly-Detector) |
| 4 | **Multi-View 3D Reconstruction & Geometric Modeling** | 3D Computer Vision · SfM | SIFT feature matching, epipolar RANSAC init, pose tracking & Levenberg–Marquardt bundle adjustment | [View Repo ↗](https://github.com/Kothapally-Anjan-Reddy/Multi-View-Geom-Modeling) |

---

## 🎓 Education & Verified Standing

| Milestone | Institution | Result / Recognition |
|:----------|:------------|:---------------------|
| 🎓 **B.Tech CSE (Minor: Generative AI)** | IIIT Dharwad *(2023–2027)* | **CGPA: 8.99 / 10.0** |
| 🏅 **IIIT Delhi Ideathon (2025)** | Indraprastha Institute of Information Technology, Delhi | **National Semifinalist (350+ Teams)** |
| 🧮 **Competitive Programming** | LeetCode & CodeChef | **250+ Problems Solved · 15+ Contests** |
| 📜 **Machine Learning & AI** | YHills Edtech *(2025)* | **Certified Program** |
| 📘 **Intermediate (12th MPC)** | Sri Chaitanya Junior College, Madhapur, Hyderabad | **975 / 1000 Marks** |
| 🏫 **Secondary (10th)** | Sri Chaitanya Techno School, ECIL | **10 / 10 CGPA** |

---

## 📁 Repository Structure

```text
Portfolio/
├── .github/workflows/deploy.yml   # GitHub Actions Pages workflow
├── docs/                          # Documentation & canonical Resume.pdf
│   ├── ARCHITECTURE.md            # Graphics, camera & SPA internals
│   ├── DEPLOYMENT.md              # GitHub Pages, Docker & Jenkins instructions
│   ├── UPDATING.md                # Self-service guide to update Resume & content
│   └── Resume.pdf                 # Canonical PDF resume (auto-served at ./Resume.pdf)
├── src/
│   ├── assets/                    # 3D-rendered cruiser & launch rocket sprites
│   ├── components/                # Sections, modals, diagrams & WebGL2 engine
│   ├── data/portfolioData.ts      # Portfolio content & Overview coordinates
│   └── hooks/useBodyScrollLock.ts # Modal viewport scroll-chaining guard
├── Dockerfile                     # Node 22 builder -> Nginx 1.27 static container
├── Jenkinsfile                    # Jenkins automated build, Docker smoke & deploy
├── nginx.conf                     # Gzip & cache configuration
├── package.json
└── vite.config.ts
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- **Node.js 20+** and **npm**

```bash
# 1. Install dependencies
npm install

# 2. Run development server (http://localhost:3000)
npm run dev

# 3. Typecheck and build production bundle
npm run lint && npm run build

# 4. Preview production build locally
npm run preview
```

### 🐳 Run with Docker

```bash
docker build -t anjan-reddy-portfolio .
docker run --rm -p 8080:80 anjan-reddy-portfolio
```

For full deployment instructions (GitHub Pages vs. Jenkins + Docker), see [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

---

## 📬 Connect

- **Email:** [kothapallyanjan@gmail.com](mailto:kothapallyanjan@gmail.com)
- **GitHub:** [Kothapally-Anjan-Reddy](https://github.com/Kothapally-Anjan-Reddy)
- **LinkedIn:** [Kothapally Anjan Reddy](https://www.linkedin.com/in/kothapally-anjan-reddy-715b2b2a2/)
- **LeetCode:** [kKEHr8Sorj](https://leetcode.com/u/kKEHr8Sorj)
