# Society Fund Transparency Dashboard — Project Documentation

## 1. Context & Problem Statement
In many housing societies, financial records—maintenance fee collections, vendor disbursements, sinking reserves, and audit statements—are handled manually in spreadsheets or shared as delayed periodic documents. This creates:
- Limited real-time visibility into society funds and bank balances
- Delayed or unclear financial reporting across residents
- Manual bookkeeping errors and missing invoice verification
- Difficulty tracking overdue payments and communicating fund usage

The **Society Fund Transparency Dashboard** solves these problems with a centralized full-stack web platform backed by PostgreSQL (Cloud SQL), real-time financial ledgers, role-based access control, and server-generated audit PDF statements.

---

## 2. Architecture & Technology Stack
- **Frontend**: React.js (React 19 + JavaScript + Vite), HTML5, CSS3 (Tailwind CSS v4), Recharts (interactive bar/line trajectory, donut allocation, and audit breakdown charts), Lucide Icons, Firebase Authentication Web SDK
- **Backend**: Node.js + Express.js (`server.js`) with unified Firebase ID Token & HS256 JWT authentication middleware (`src/middleware/auth.js`)
- **Database**: PostgreSQL (Neon / Cloud SQL) via Drizzle ORM (`src/db/schema.js`, `src/db/repository.js`) across 12 normalized tables:
  1. `users`
  2. `societies`
  3. `bank_accounts`
  4. `budget_categories`
  5. `income_categories`
  6. `residents`
  7. `income_records`
  8. `expense_records`
  9. `audit_logs`
  10. `report_history`
  11. `export_history`
  12. `inquiries`
- **PDF Engine**: Server-side binary `.pdf` generation powered by `pdfkit` (`server/pdfGenerator.ts`)

---

## 3. Implemented Modules
1. **Home Cover Page & Optional Sign-In**:
   - Opens directly on the architectural cover page (`LandingCoverPage.jsx`) with live society snapshots, multi-society workspace selection, and direct role switching.
   - Includes an optional **Sign In / Register** modal (`AuthModal.jsx`) supporting **Google Sign-In (Firebase)**, **Email/Password login**, **First-Time Role Activation**, and **Resident Unit Registration**.
2. **Real-Time Dashboard**:
   - Total funds available, operating vs. reserve FD vs. emergency balances, monthly income vs. expenditure, pending dues, 12-month performance visualization, and all 5 Key Performance Indicators (KPIs).
3. **Income Management Module**:
   - Create, edit, and delete maintenance and ancillary collections, track late penalties, export CSVs, and download official `.pdf` E-Receipts (`GET /api/societies/:societyId/income/:incomeId/pdf`).
4. **Expense Management Module**:
   - Log, edit, approve/reject, and delete vendor payouts across budget categories; attach vendor tax invoices (PDF, PNG, JPG, WebP up to 2.5 MB); track budget vs. actual utilization; download official `.pdf` tax invoice vouchers (`GET /api/societies/:societyId/expenses/:expenseId/pdf`).
5. **Audit & Reporting Module**:
   - Generate Annual, Quarterly (Q4), Monthly, and Custom Date Range financial statements, download binary `.pdf` audit reports (`GET /api/societies/:societyId/reports/pdf`), print formatted statements, and review persisted Report Generation & Data Export histories.
6. **Resident Collection Ledger & Unit Portal**:
   - Unit-level tracking of paid, pending, and overdue flats; demand notice reminders; digital dues payment; and a Resident Financial Inquiry desk with Managing Committee responses.
7. **Admin Controls & Multi-Society Support**:
   - Onboard additional housing societies with isolated ledgers, add/edit/remove income & expense categories, adjust annual budgets, inspect immutable audit logs, download JSON backups, and download this documentation as a PDF (`GET /api/documentation/pdf`).

---

## 4. Security & Role-Based Access Control
- Every `/api/societies/*` route requires a verified Bearer token (either a Firebase Auth ID token verified via `firebase-admin` or a signed HS256 JWT).
- Committee privileges (`ADMIN` or `TREASURER`) are enforced server-side on financial mutations, category updates, approvals, society onboarding, and inquiry responses.
- Residents can submit payments only for their assigned flat number, and fellow residents' phone/email PII is masked in `RESIDENT` mode.
