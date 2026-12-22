# Deployment Guide — Logpulse

Deploy **Logpulse** across **Vercel** (React + Vite frontend) and **Render** / Docker (Spring Boot 3.4.3 / Java 21 backend) with **Neon PostgreSQL**.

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
   - `SPRING_DATASOURCE_URL`: `jdbc:postgresql://ep-your-project-pooler.region.aws.neon.tech/neondb?sslmode=require`
   - `SPRING_DATASOURCE_USERNAME`: `your_neon_username`
   - `SPRING_DATASOURCE_PASSWORD`: `your_neon_password`
   - `SPRING_JPA_DDL_AUTO`: `update` (switch to `validate` once schema is initialized & verified)

Health check path: `/actuator/health`.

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
4. Deploy. `frontend/vercel.json` includes the SPA rewrite so refreshing nested routes like `/dashboard` or `/docs` works cleanly.

---

## 3. Local Development

- **Backend**:
  ```bash
  cd backend
  set -a && source .env && set +a
  mvn spring-boot:run   # http://localhost:8080 (use -Dspring-boot.run.profiles=dev for H2)
  ```
- **Frontend**:
  ```bash
  cd frontend
  npm install
  npm run dev           # http://localhost:5173 (strictPort, proxies /api to localhost:8080)
  ```
