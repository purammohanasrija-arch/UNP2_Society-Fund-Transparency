# Society Fund Transparency Dashboard

A full-stack financial transparency and accounting platform for cooperative housing societies and resident welfare associations (RWAs).

- **Live Web App (Vercel):** https://unp-2-society-fund-transparency.vercel.app
- **Live API Server (Render):** https://society-fund-api-e3de.onrender.com
- **Detailed Project Report (PDF):** [Society_Fund_Transparency_Project_Report.pdf](./Society_Fund_Transparency_Project_Report.pdf)
- **Technical Documentation:** [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md)
- **Deployment Guide:** [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## Technology Stack

- **Frontend:** React.js (React 19, Vite), HTML5, CSS3 (Tailwind CSS v4), Recharts (`ComposedChart`, `PieChart`, `BarChart`), Lucide Icons, Firebase Authentication Web SDK
- **Backend:** Node.js, Express.js (`server.js`), PDFKit (server-side binary PDF generation), Firebase Admin SDK & HS256 JWT RBAC
- **Database:** PostgreSQL (Neon) with Drizzle ORM across 12 normalized tables
- **Deployment:** Vercel (Frontend) + Render (Backend) + Neon (PostgreSQL)

---

## Key Features

- **Real-Time Financial Dashboard:** Total society funds, reserve FD balances, monthly collections vs. expenses, pending dues, verified bank accounts, and interactive Recharts visualizations.
- **Income & Expense Management:** Record, edit, approve, and delete collections and vendor disbursements, upload tax invoices (PDF/PNG/JPG/WebP), export CSVs, and download official PDF E-Receipts and Expense Vouchers.
- **Audit & Statutory Reporting:** Generate Annual, Quarterly (Q4), Monthly, and Custom Date Range financial statements, download binary Audit Report PDFs, and inspect Report/Export histories.
- **Resident Ledger & Clarification Desk:** Unit-level dues tracking, demand reminders, digital payments, and transparent resident inquiry threads with committee replies (with fellow residents' PII masked in Resident mode).
- **Admin Controls & Multi-Society Support:** Manage isolated society workspaces, customize income/expense budget categories, view immutable audit logs, and export JSON backups.

---

## Run Locally

**Prerequisites:** Node.js 18+ and a PostgreSQL database URL

1. Install dependencies:
   ```bash
   npm install --include=dev
   ```
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`.
3. Push the Drizzle schema to PostgreSQL:
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.js
   ```
4. Build the frontend and start the server:
   ```bash
   npm run build
   npm start
   ```
