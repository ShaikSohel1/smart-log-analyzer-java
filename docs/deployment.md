# Deployment Guide — Logpulse

Deploy **Logpulse** across **Vercel** (React + Vite frontend) and **Render** / Docker (Spring Boot 3.4 backend) with **PostgreSQL** (Supabase or Neon).

---

## 1. Backend Deployment on Render

1. Connect `https://github.com/ShaikSohel1/smart-log-analyzer-java` to **Render**.
2. Create a **Web Service** using `render.yaml` or Docker:
   - **Root Directory**: `backend`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `Dockerfile`
3. Configure Environment Variables (matching `backend/src/main/resources/application.properties`):
   - `PORT`: `8080`
   - `FRONTEND_URL`: `https://your-vercel-app.vercel.app`
   - `SUPABASE_DB_URL`: `jdbc:postgresql://your-db-host:5432/postgres?sslmode=require`
   - `SUPABASE_DB_USER`: `your_database_user`
   - `SUPABASE_DB_PASSWORD`: `your_database_password`

Health check path: `/v3/api-docs`.

---

## 2. Frontend Deployment on Vercel

1. Import the repository into **Vercel**.
2. Configure project settings (matches `frontend/vercel.json`):
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set Environment Variable:
   - `VITE_API_BASE_URL`: `https://your-backend.onrender.com`
4. Deploy. `frontend/vercel.json` includes the SPA rewrite (`/(.*) -> /index.html`) so refreshing nested routes like `/dashboard` or `/docs` works cleanly.

---

## 3. Local Development

- **Backend**:
  ```bash
  cd backend
  ./mvnw spring-boot:run   # http://localhost:8080
  ```
- **Frontend**:
  ```bash
  cd frontend
  npm install
  npm run dev              # http://localhost:5173 (proxies /api to localhost:8080)
  ```
