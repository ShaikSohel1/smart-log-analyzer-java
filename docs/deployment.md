# 🌐 Deployment Guide: Vercel, Render & Docker Compose

## 1. Backend Deployment on Render

1. Connect your GitHub repository to **Render** using [`render.yaml`](file:///Users/shaiksohel/Downloads/loganalyzer/render.yaml).
2. Blueprint settings:
   - **Root Directory**: `backend`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `Dockerfile`
   - **Health Check Path**: `/actuator/health`
3. Configure Environment Variables in Render:
   - `PORT`: `8080`
   - `FRONTEND_URL`: `https://YOUR-VERCEL-APP.vercel.app`
   - `SUPABASE_DB_URL`: `jdbc:postgresql://YOUR_SUPABASE_HOST:5432/postgres?sslmode=require`
   - `SUPABASE_DB_USER`: `postgres.YOUR_PROJECT_REF`
   - `SUPABASE_DB_PASSWORD`: `YOUR_SUPABASE_PASSWORD`

---

## 2. Frontend Deployment on Vercel

1. Connect your GitHub repository to **Vercel**.
2. Configure Project Settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set Environment Variable:
   - `VITE_API_BASE_URL`: `https://YOUR-RENDER-APP.onrender.com`

---

## 3. Full-Stack Local Docker Compose

```bash
docker compose up --build
```
Starts PostgreSQL 16 (`5432`), Spring Boot backend (`8080`), and Nginx-served React frontend (`3000`).
