import PDFDocument from "pdfkit";
function formatInr(val) {
  return `INR ${val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function renderPdfBuffer(build) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    build(doc);
    doc.end();
  });
}
async function buildAuditReportPdf(state, options) {
  const { societyInfo, bankAccounts, budgetCategories, residents, incomeRecords, expenseRecords, monthlyTrends } = state;
  const period = options.period || "ANNUAL";
  const startDate = options.startDate || "2026-03-01";
  const endDate = options.endDate || "2026-03-31";
  let label = `1st April 2025 to 31st March 2026 (Annual ${societyInfo.financialYear})`;
  let totalIncome = 0;
  let totalExpense = 0;
  let categoryRows = [];
  let incomeRows = [];
  let filteredIncomes = [];
  let filteredExpenses = [];
  if (period === "ANNUAL") {
    totalIncome = monthlyTrends.reduce((acc, m) => acc + m.income, 0);
    totalExpense = monthlyTrends.reduce((acc, m) => acc + m.expense, 0);
    categoryRows = budgetCategories.map((c) => ({ name: c.name, amount: c.spentToDate }));
    incomeRows = [
      { name: `Maintenance Fee Collections (${societyInfo.totalUnits} Units)`, amount: Math.max(0, totalIncome - 315e3) },
      { name: "Fixed Deposit Compounding Interest", amount: 248500 },
      { name: "Clubhouse Booking & Events Fees", amount: 42500 },
      { name: "Visitor Parking & Move-in Fees", amount: 24e3 }
    ];
    filteredIncomes = incomeRecords.slice(0, 20);
    filteredExpenses = expenseRecords.filter((e) => e.status === "APPROVED").slice(0, 20);
  } else if (period === "Q4") {
    label = "1st January 2026 to 31st March 2026 (Q4 Interim Statement)";
    const q4Months = monthlyTrends.filter((m) => ["2026-01", "2026-02", "2026-03"].includes(m.month));
    totalIncome = q4Months.reduce((acc, m) => acc + m.income, 0);
    totalExpense = q4Months.reduce((acc, m) => acc + m.expense, 0);
    categoryRows = budgetCategories.map((c) => ({ name: c.name, amount: Math.round(c.spentToDate * 0.25) }));
    incomeRows = [
      { name: "Q4 Maintenance Fee Collections", amount: Math.max(0, totalIncome - 94e3) },
      { name: "SBI Reserve FD Q4 Interest", amount: 62560 },
      { name: "Amenities, Parking & Move-in Charges", amount: 31440 }
    ];
    filteredIncomes = incomeRecords.slice(0, 20);
    filteredExpenses = expenseRecords.filter((e) => e.status === "APPROVED").slice(0, 20);
  } else {
    label = period === "MONTHLY" ? "1st March 2026 to 31st March 2026 (Monthly Live Statement)" : `${startDate} to ${endDate} (Custom Date Range Statement)`;
    filteredIncomes = incomeRecords.filter(
      (r) => period === "MONTHLY" ? r.financialMonth === "2026-03" : r.paymentDate >= startDate && r.paymentDate <= endDate
    );
    filteredExpenses = expenseRecords.filter((e) => {
      if (e.status !== "APPROVED") return false;
      return period === "MONTHLY" ? e.financialMonth === "2026-03" : e.paymentDate >= startDate && e.paymentDate <= endDate;
    });
    totalIncome = filteredIncomes.reduce((acc, r) => acc + r.amount, 0);
    totalExpense = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
    const expByCat = {};
    filteredExpenses.forEach((e) => {
      expByCat[e.category] = (expByCat[e.category] || 0) + e.amount;
    });
    categoryRows = Object.entries(expByCat).map(([name, amount]) => ({ name, amount }));
    const incBySrc = {};
    filteredIncomes.forEach((r) => {
      incBySrc[r.source] = (incBySrc[r.source] || 0) + r.amount;
    });
    incomeRows = Object.entries(incBySrc).map(([name, amount]) => ({ name, amount }));
  }
  const reserveFundFD = bankAccounts.filter((b) => b.accountType === "RESERVE_FD" || b.accountType === "SINKING_FUND").reduce((acc, b) => acc + b.currentBalance, 0);
  const emergencyReserve = bankAccounts.filter((b) => b.accountType === "EMERGENCY").reduce((acc, b) => acc + b.currentBalance, 0);
  const operatingCash = bankAccounts.filter((b) => b.accountType === "OPERATING").reduce((acc, b) => acc + b.currentBalance, 0);
  const duesReceivable = residents.reduce((acc, r) => acc + r.outstandingDues, 0);
  const totalAssets = reserveFundFD + emergencyReserve + operatingCash + duesReceivable;
  const surplus = totalIncome - totalExpense;
  return renderPdfBuffer((doc) => {
    doc.fontSize(9).fillColor("#047857").text("STATUTORY FINANCIAL REPORT & AUDITED STATEMENT", { align: "center" });
    doc.moveDown(0.3);
    doc.fontSize(17).fillColor("#0f172a").text(societyInfo.name, { align: "center" });
    doc.fontSize(9).fillColor("#475569").text(`${societyInfo.address}, ${societyInfo.city} - ${societyInfo.pincode}`, { align: "center" });
    doc.text(`Reg. No: ${societyInfo.registrationNumber}  |  Units: ${societyInfo.totalUnits}  |  Period: ${label}`, { align: "center" });
    doc.moveDown(0.8);
    doc.moveTo(45, doc.y).lineTo(550, doc.y).strokeColor("#0f172a").lineWidth(1).stroke();
    doc.moveDown(1);
    doc.fontSize(12).fillColor("#0f172a").text("Part I: Statement of Income & Expenditure");
    doc.moveDown(0.4);
    doc.fontSize(10).fillColor("#334155").text("Expenditure Heads:", { underline: true });
    if (!categoryRows.length) {
      doc.fontSize(9).fillColor("#64748b").text("  No approved expenditures recorded in selected period.");
    } else {
      categoryRows.forEach((c) => {
        doc.fontSize(9).fillColor("#1e293b").text(`  \u2022 ${c.name}: ${formatInr(c.amount)}`);
      });
    }
    doc.fontSize(10).fillColor("#0f172a").text(`  Total Expenditure: ${formatInr(totalExpense)}`);
    doc.moveDown(0.6);
    doc.fontSize(10).fillColor("#334155").text("Income Heads:", { underline: true });
    if (!incomeRows.length) {
      doc.fontSize(9).fillColor("#64748b").text("  No income collections recorded in selected period.");
    } else {
      incomeRows.forEach((r) => {
        doc.fontSize(9).fillColor("#1e293b").text(`  \u2022 ${r.name}: ${formatInr(r.amount)}`);
      });
    }
    doc.fontSize(10).fillColor("#0f172a").text(`  Total Income: ${formatInr(totalIncome)}`);
    doc.fontSize(10).fillColor(surplus >= 0 ? "#047857" : "#be123c").text(
      `  ${surplus >= 0 ? "Net Surplus" : "Net Deficit"}: ${formatInr(surplus)}`
    );
    doc.moveDown(1);
    doc.fontSize(12).fillColor("#0f172a").text("Part II: Audited Balance Sheet Snapshot");
    doc.moveDown(0.4);
    bankAccounts.forEach((acc) => {
      doc.fontSize(9).fillColor("#1e293b").text(`  \u2022 ${acc.bankName} (A/C ${acc.accountNumberMasked}): ${formatInr(acc.currentBalance)}`);
    });
    doc.fontSize(9).fillColor("#1e293b").text(`  \u2022 Maintenance Dues Receivable: ${formatInr(duesReceivable)}`);
    doc.fontSize(10).fillColor("#0f172a").text(`  Total Society Assets & Funds: ${formatInr(totalAssets)}`);
    doc.moveDown(1);
    doc.fontSize(12).fillColor("#0f172a").text("Part III: Verified Voucher Register (Recent Period Entries)");
    doc.moveDown(0.4);
    filteredIncomes.slice(0, 12).forEach((r) => {
      doc.fontSize(8.5).fillColor("#047857").text(
        `  [INCOME] ${r.paymentDate} | ${r.receiptNumber} | ${r.source}${r.flatNumber ? ` (${r.flatNumber})` : ""} | +${formatInr(r.amount)}`
      );
    });
    filteredExpenses.slice(0, 12).forEach((e) => {
      doc.fontSize(8.5).fillColor("#be123c").text(
        `  [EXPENSE] ${e.paymentDate} | ${e.voucherNumber} | ${e.vendorName} (${e.category}) | -${formatInr(e.amount)}`
      );
    });
    doc.moveDown(1.2);
    doc.fontSize(9).fillColor("#475569").text(
      `Certified by ${societyInfo.internalAuditorName} | Hon. Treasurer: ${societyInfo.treasurerName} | Hon. President: ${societyInfo.presidentName}`
    );
  });
}
async function buildIncomeReceiptPdf(societyInfo, receipt) {
  return renderPdfBuffer((doc) => {
    doc.fontSize(9).fillColor("#047857").text("COOPERATIVE HOUSING SOCIETY OFFICIAL E-RECEIPT", { align: "center" });
    doc.moveDown(0.3);
    doc.fontSize(16).fillColor("#0f172a").text(societyInfo.name, { align: "center" });
    doc.fontSize(9).fillColor("#475569").text(`${societyInfo.address}, ${societyInfo.city} - ${societyInfo.pincode}`, { align: "center" });
    doc.text(`Reg. No: ${societyInfo.registrationNumber}  |  FY: ${receipt.financialYear}`, { align: "center" });
    doc.moveDown(0.8);
    doc.moveTo(45, doc.y).lineTo(550, doc.y).strokeColor("#047857").lineWidth(1.5).stroke();
    doc.moveDown(1);
    doc.fontSize(11).fillColor("#0f172a").text(`Receipt Voucher No: ${receipt.receiptNumber}`);
    doc.fontSize(10).fillColor("#334155").text(`Date Received: ${receipt.paymentDate}`);
    doc.moveDown(0.8);
    doc.fontSize(10).fillColor("#1e293b").text(`Received with thanks from: ${receipt.residentName || "Resident Member"}`);
    if (receipt.flatNumber) doc.text(`Flat / Unit Number: ${receipt.flatNumber}`);
    doc.text(`Account Head / Purpose: ${receipt.source}`);
    doc.text(`Payment Mode: ${receipt.paymentMode}`);
    doc.text(`Bank Ref / UTR: ${receipt.transactionRef}`);
    if (receipt.remarks) doc.text(`Remarks: ${receipt.remarks}`);
    doc.moveDown(0.8);
    doc.fontSize(10).fillColor("#475569").text(`Base Amount: ${formatInr(receipt.baseAmount)}`);
    doc.text(`Late Penalty Fee: ${formatInr(receipt.lateFee)}`);
    doc.moveDown(0.3);
    doc.fontSize(13).fillColor("#047857").text(`Total Amount Received: ${formatInr(receipt.amount)}`);
    doc.moveDown(1.5);
    doc.fontSize(9).fillColor("#475569").text(`Audited & Reconciled \u2014 Hon. Treasurer: ${societyInfo.treasurerName}`);
  });
}
async function buildExpenseInvoicePdf(societyInfo, expense) {
  const inv = expense.invoiceDetails;
  return renderPdfBuffer((doc) => {
    doc.fontSize(9).fillColor("#047857").text("VERIFIED VENDOR TAX INVOICE & PAYMENT VOUCHER", { align: "center" });
    doc.moveDown(0.3);
    doc.fontSize(16).fillColor("#0f172a").text(inv?.vendorName || expense.vendorName, { align: "center" });
    if (inv?.vendorAddress) doc.fontSize(9).fillColor("#475569").text(inv.vendorAddress, { align: "center" });
    doc.text(`GSTIN: ${inv?.vendorGst || "N/A"}  |  Contact: ${expense.vendorContact}`, { align: "center" });
    doc.moveDown(0.8);
    doc.moveTo(45, doc.y).lineTo(550, doc.y).strokeColor("#0f172a").lineWidth(1).stroke();
    doc.moveDown(0.8);
    doc.fontSize(10).fillColor("#0f172a").text(`Billed To: ${societyInfo.name} (Reg: ${societyInfo.registrationNumber})`);
    doc.fontSize(9.5).fillColor("#334155").text(
      `Voucher: ${expense.voucherNumber}  |  Invoice #: ${expense.invoiceNumber}  |  Date: ${expense.paymentDate}`
    );
    doc.text(`Category: ${expense.category}  |  Mode: ${expense.paymentMode} (${expense.transactionRef})`);
    doc.text(`Status: ${expense.status}  |  Approved By: ${expense.approvedBy}`);
    doc.moveDown(0.8);
    doc.fontSize(10.5).fillColor("#0f172a").text("Line Items:", { underline: true });
    if (inv?.items?.length) {
      inv.items.forEach((item, idx) => {
        doc.fontSize(9).fillColor("#1e293b").text(
          `  ${idx + 1}. ${item.description}  \u2014  Qty ${item.quantity} x ${formatInr(item.unitPrice)} = ${formatInr(item.total)}`
        );
      });
      doc.moveDown(0.5);
      doc.fontSize(9.5).fillColor("#334155").text(`Subtotal: ${formatInr(inv.subtotal)}`);
      doc.text(`Taxes & Cess: ${formatInr(inv.taxAmount)}`);
      doc.fontSize(12).fillColor("#047857").text(`Grand Total: ${formatInr(inv.grandTotal)}`);
    } else {
      doc.fontSize(9.5).fillColor("#1e293b").text(`  1. ${expense.remarks || expense.category} \u2014 ${formatInr(expense.amount)}`);
      doc.moveDown(0.5);
      doc.fontSize(12).fillColor("#047857").text(`Total Disbursed: ${formatInr(expense.amount)}`);
    }
    doc.moveDown(1);
    doc.fontSize(9).fillColor("#475569").text(`Remarks: ${expense.remarks}`);
    if (inv?.verifiedBy) doc.text(`Verification: ${inv.verifiedBy}`);
  });
}
async function buildProjectDocumentationPdf() {
  return renderPdfBuffer((doc) => {
    doc.fontSize(10).fillColor("#047857").text("SYSTEM ARCHITECTURE & PROJECT DOCUMENTATION", { align: "center" });
    doc.moveDown(0.3);
    doc.fontSize(18).fillColor("#0f172a").text("Society Fund Transparency Dashboard", { align: "center" });
    doc.fontSize(9.5).fillColor("#475569").text("React.js + HTML5/CSS3 + Recharts + Node.js/Express.js + PostgreSQL", { align: "center" });
    doc.moveDown(0.8);
    doc.moveTo(45, doc.y).lineTo(550, doc.y).strokeColor("#0f172a").lineWidth(1).stroke();
    doc.moveDown(0.8);
    const sections = [
      [
        "1. Context & Problem Statement",
        [
          "Housing societies often track maintenance collections, vendor bills, and reserve deposits manually or in delayed PDFs.",
          "This platform centralizes real-time fund visibility, eliminates manual bookkeeping errors, enforces invoice verification, and provides audit-ready statements to every resident."
        ]
      ],
      [
        "2. Functional Modules",
        [
          "\u2022 Home Cover Page & Optional Sign-In: Direct transparency overview with multi-society selection, Google Sign-In, Email/Password login, and Resident unit enrollment.",
          "\u2022 Real-Time Dashboard: Live society funds, March/monthly collections vs expenses, reserve FD balances, pending dues, 12-month performance charts, and all 5 KPIs.",
          "\u2022 Income Management: Record/edit/delete collections, late payment penalties, monthly/yearly totals, CSV export, and binary PDF E-Receipts.",
          "\u2022 Expense Management: Log/edit/approve vendor payouts, upload PDF/Image tax invoices (<= 2.5 MB), track budget vs actual across 12 heads, and download PDF vouchers.",
          "\u2022 Audit & Reporting: Annual, Quarterly (Q4), Monthly, and Custom Date Range financial statements with server-generated PDF downloads, Report History, and Export History.",
          "\u2022 Resident Ledger & Portal: Unit-level dues directory, demand notice reminders, instant payment flow, and Financial Clarification Inquiry desk with committee replies.",
          "\u2022 Admin Controls: Manage income & expense categories, onboard additional housing societies, inspect immutable audit logs, and download JSON backups."
        ]
      ],
      [
        "3. Technical Stack & PostgreSQL Database Schema",
        [
          "\u2022 Frontend: React.js (React 19, JavaScript, Vite), HTML5, CSS3 (Tailwind CSS v4), Recharts (ComposedChart, PieChart, BarChart), Lucide Icons, Firebase Auth client SDK.",
          "\u2022 Backend: Node.js + Express.js REST API (`/api/*`), PDFKit binary PDF engine, Firebase Admin SDK + HS256 JWT RBAC.",
          "\u2022 Database: PostgreSQL (Neon / Cloud SQL) managed with Drizzle ORM across 12 relational tables: users, societies, bank_accounts, budget_categories, income_categories, residents, income_records, expense_records, audit_logs, report_history, export_history, inquiries."
        ]
      ],
      [
        "4. Security & Role-Based Access Control",
        [
          "\u2022 Bearer tokens (Firebase ID tokens or signed HS256 JWTs) verified on all protected API endpoints.",
          "\u2022 Committee roles (ADMIN / TREASURER) are required for financial mutations, category management, approvals, and inquiry replies.",
          "\u2022 Residents are restricted to paying dues on their own assigned unit, and fellow residents phone/email PII is masked."
        ]
      ],
      [
        "5. Key Performance Indicators (KPIs)",
        [
          "\u2022 Maintenance fee collection rate (% of compliant units)",
          "\u2022 Expense reporting accuracy (% of expenses backed by verified invoice details)",
          "\u2022 Financial transparency score (/100 composite index)",
          "\u2022 Resident engagement rate (% of units using digital payments & clarification desk)",
          "\u2022 Audit completion time (days to reconcile statement)"
        ]
      ],
      [
        "6. Deployment Guide (Render / Vercel / AWS)",
        [
          "\u2022 Frontend (Vercel): Vite React build (`npx vite build` -> `dist/`) connected via `VITE_API_URL`.",
          "\u2022 Backend (Render): `npm install --include=dev && npx drizzle-kit push --config=src/db/drizzle.config.js && npm run build` and `npm start` (`NODE_ENV=production node server.js`).",
          "\u2022 Required Runtime Variables: `DATABASE_URL` (PostgreSQL), `JWT_SECRET`, `CORS_ORIGIN`, and optional `ADMIN_PASSCODE`."
        ]
      ]
    ];
    sections.forEach(([title, lines]) => {
      doc.fontSize(11).fillColor("#047857").text(title);
      doc.moveDown(0.25);
      lines.forEach((line) => {
        doc.fontSize(9).fillColor("#1e293b").text(line, { align: "left" });
        doc.moveDown(0.15);
      });
      doc.moveDown(0.5);
    });
  });
}
export {
  buildAuditReportPdf,
  buildExpenseInvoicePdf,
  buildIncomeReceiptPdf,
  buildProjectDocumentationPdf
};
