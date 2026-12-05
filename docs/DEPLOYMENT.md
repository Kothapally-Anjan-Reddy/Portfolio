# 🚀 Deployment Guide

## Option 1: GitHub Actions → GitHub Pages (Recommended)

This repository includes [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) triggered automatically on every push to `main`.

1. Open **GitHub Repository Settings → Pages → Build and deployment**.
2. Set **Source** to **`GitHub Actions`**.
3. Push to `main`: Actions runs `npm ci`, `npm run lint`, `npm run build`, and deploys `./dist` via `actions/deploy-pages@v4`.

## Option 2: Docker + Nginx Container

Build and run locally on port `8080`:

```bash
docker build -t anjan-reddy-portfolio .
docker run --rm -p 8080:80 anjan-reddy-portfolio
```

Open `http://localhost:8080`. The multi-stage [`Dockerfile`](../Dockerfile) compiles static assets in `node:22-alpine` and serves them via `nginx:1.27-alpine` using [`nginx.conf`](../nginx.conf).

## Option 3: Jenkins CI/CD Pipeline

[`Jenkinsfile`](../Jenkinsfile) automates:
1. Dependency install (`npm ci`) & TypeScript check (`npm run lint`)
2. Production bundle (`npm run build`)
3. Docker image build & HTTP smoke check (`http://127.0.0.1:18080/`)
4. Optional `gh-pages` branch publish using Jenkins secret credential `github-pages-token`.

> **Tip:** To avoid duplicate GitHub Pages deployments, choose either GitHub Actions **or** Jenkins `gh-pages` branch deployment as your active Pages source.
