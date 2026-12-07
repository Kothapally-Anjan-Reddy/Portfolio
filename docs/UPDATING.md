# 🛠️ How to Update Your Resume & Portfolio Details

You never need to edit component code or duplicate files for routine content updates. Everything flows cleanly from two places:

## 1. Updating Your Resume (`docs/Resume.pdf`)
- **File to replace:** [`docs/Resume.pdf`](./Resume.pdf) *(keep exact filename `Resume.pdf` inside `docs/`)*.
- **How it works automatically:** [`vite.config.ts`](../vite.config.ts) serves `docs/Resume.pdf` live during local development (`npm run dev`) and copies it to `dist/Resume.pdf` during every production build (`npm run build`, Docker, and GitHub Actions Pages).
- Just overwrite `docs/Resume.pdf` and push to `main` — both the modal preview (`View Resume`) and `Download PDF` update everywhere automatically.

---

## 2. Updating Profile, Scores, Projects, Skills & Overview Cards
Edit [`src/data/portfolioData.ts`](../src/data/portfolioData.ts):

| What you want to change | Symbol inside `src/data/portfolioData.ts` |
| :--- | :--- |
| Name, role, email, GitHub, LinkedIn, LeetCode, bio, summary stats (`8.99` CGPA, `975/1000`, `10/10`, `250+` DSA) | `ENGINEER_PROFILE` |
| Projects & Research cards, descriptions, *"Who It Helps"*, tech tags & GitHub repository links | `PROJECTS` |
| Experience, Ideathon, Degree & Minor, Certification & Competitive Programming popup cards | `EXPERIENCE_CREDENTIALS` |
| Capabilities cards & technology badges (`Languages`, `Backend`, `AI/ML & 3D Vision`, `DevOps`) | `SKILL_DOMAINS` |
| Academic institutions & campus systems cards (`IIIT Dharwad`, `Sri Chaitanya`, `Exam Scheduler`) | `EDUCATION_ACTIVITIES` |
| The 9 interactive 3D planet cards (`Mercury` → `Pluto`) | `SOLAR_MILESTONES` |

*(Also update `STANDING_ROWS` at the top of [`src/components/AboutSection.tsx`](../src/components/AboutSection.tsx) if you change scores in the summary table alongside `ENGINEER_PROFILE.metrics`.)*

---

## 3. Publishing Your Edits
```bash
npm run lint && npm run build   # optional local check
git add -A
git commit -m "update: refresh resume and portfolio details"
git push origin main
```
Once pushed, GitHub Actions ([`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml)) automatically rebuilds and redeploys GitHub Pages.
