# Deployment Guide — Vercel (Frontend) + Render (Backend + PostgreSQL)

This application supports both **single-server hosting** and **split deployment** with the **React (Vite) frontend on Vercel** and the **Express + Drizzle + PDFKit backend on Render**.

---

## Step 1: Deploy PostgreSQL Database on Render

1. Open [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **PostgreSQL**.
2. Choose a region (for example **Singapore** to stay close to `asia-southeast1`), set a database name, and click **Create Database**.
3. Copy the **Internal Database URL** (if the Render Web Service is in the same region/account) or **External Database URL**.
   - Format: `postgresql://user:password@host:5432/dbname`

---

## Step 2: Deploy Backend API on Render

1. Push this repository to GitHub/GitLab.
2. In Render Dashboard -> **New +** -> **Web Service**, connect your repository.
3. Configure Build & Start settings:
   - **Runtime**: `Node`
   - **Build Command**:
     ```bash
     npm install --include=dev && npx drizzle-kit push --config=src/db/drizzle.config.js && npm run build
     ```
   - **Start Command**:
     ```bash
     npm start
     ```
   - **Health Check Path**: `/api/health`
4. Add the following **Environment Variables** in Render:

| Variable | Required | Value / Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | Yes | `production` |
| `DATABASE_URL` | Yes | Paste the Render PostgreSQL **Internal Database URL** (or External URL). |
| `JWT_SECRET` | Yes | Random 32+ character secret (e.g. `openssl rand -hex 32`). Prevents invalidating tokens across restarts. |
| `CORS_ORIGIN` | Recommended | Your Vercel frontend URL, e.g. `https://society-dashboard.vercel.app` (supports comma-separated URLs). |
| `ADMIN_PASSCODE` | Optional | Passcode required when activating `ADMIN` or `TREASURER` accounts for the first time. |
| `SQL_SSL` | Optional | Leave unset (SSL is enabled automatically for `DATABASE_URL`; set `false` only for local non-SSL Postgres). |

5. Deploy the service and copy your Render backend URL, e.g.:
   `https://society-fund-api.onrender.com`
6. Verify `/api/health` returns `{"ok":true,...}`. On first API request, the server automatically seeds the default housing societies, residents, income, expenses, and reports into PostgreSQL.

---

## Step 3: Deploy Frontend on Vercel

1. Open [Vercel Dashboard](https://vercel.com/new) and import the same Git repository.
2. Configure Project Settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npx vite build` (or `npm run build`)
   - **Output Directory**: `dist`
3. Add the **Environment Variable** in Vercel:

| Variable | Required | Value |
| :--- | :--- | :--- |
| `VITE_API_URL` | Yes | Your Render backend URL with **no trailing slash**, e.g. `https://society-fund-api.onrender.com` |

4. Deploy on Vercel and copy your production URL, e.g. `https://society-dashboard.vercel.app`.
5. If you left `CORS_ORIGIN` blank during Step 2, add `CORS_ORIGIN=https://society-dashboard.vercel.app` in Render (and redeploy Render) so only your Vercel site can access the API.

---

## Step 4: Authorize Vercel Domain in Firebase (For Google Sign-In)

1. Open [Firebase Console](https://console.firebase.google.com/) for project `canvas-figure-jcb1c` (from `firebase-applet-config.json`).
2. Go to **Authentication** -> **Settings** -> **Authorized domains**.
3. Click **Add domain** and add your Vercel domain (`society-dashboard.vercel.app` and any custom domain).
4. Test **Google Sign-In**, **Password Login**, **Role Switching**, **Income/Expense CRUD**, and **PDF Downloads** from your live Vercel URL.
