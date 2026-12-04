import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import {
  ensureSeeded,
  listUsers,
  findUserByUid,
  findUserByEmail,
  setUserPasswordHash,
  createLocalResidentUser,
  listSocietySummaries,
  getSocietyFullState,
  createSocietyWorkspace,
  createIncomeRecord,
  updateIncomeRecord,
  deleteIncomeRecord,
  createExpenseRecord,
  updateExpenseRecord,
  updateExpenseStatus,
  deleteExpenseRecord,
  addFinancialCategory,
  updateFinancialCategory,
  deleteFinancialCategory,
  recordResidentPayment,
  logDuesReminder,
  createResidentInquiry,
  respondToResidentInquiry,
  insertReportHistory,
  insertExportHistory,
  resetSocietyToSeed
} from "./src/db/repository.js";
import {
  signJwt,
  hashPassword,
  verifyPassword,
  requireCommitteeRole
} from "./server/auth.js";
import { requireUnifiedAuth } from "./src/middleware/auth.js";
import {
  buildAuditReportPdf,
  buildIncomeReceiptPdf,
  buildExpenseInvoicePdf,
  buildProjectDocumentationPdf
} from "./server/pdfGenerator.js";
dotenv.config();
const PORT = Number(process.env.PORT) || 3e3;
const ALLOWED_INVOICE_MIMES = /* @__PURE__ */ new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
const MAX_INVOICE_BYTES = 2.5 * 1024 * 1024;
function formatTimestamp(d = /* @__PURE__ */ new Date()) {
  const pad = (n) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}
function validateUploadedFile(file) {
  if (!file) return void 0;
  if (typeof file.fileName !== "string" || typeof file.mimeType !== "string" || typeof file.dataUrl !== "string" || typeof file.sizeBytes !== "number") {
    throw new Error("Invalid invoice attachment format.");
  }
  if (!ALLOWED_INVOICE_MIMES.has(file.mimeType)) {
    throw new Error("Unsupported invoice file type. Allowed: PDF, PNG, JPG, WebP.");
  }
  if (file.sizeBytes <= 0 || file.sizeBytes > MAX_INVOICE_BYTES) {
    throw new Error("Invoice file size must be between 1 byte and 2.5 MB.");
  }
  if (!file.dataUrl.startsWith(`data:${file.mimeType};base64,`)) {
    throw new Error("Invalid encoded invoice payload.");
  }
  return {
    fileName: file.fileName.replace(/[^\w.\- ()]/g, "_").slice(0, 120),
    mimeType: file.mimeType,
    sizeBytes: file.sizeBytes,
    dataUrl: file.dataUrl,
    uploadedAt: formatTimestamp()
  };
}
function sanitizeUser(u) {
  return {
    id: u.uid,
    name: u.name,
    role: u.role,
    societyId: u.societyId,
    flatNumber: u.flatNumber ?? void 0,
    email: u.email,
    phone: u.phone ?? void 0
  };
}
async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  const allowedOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "").split(",").map((origin) => origin.trim().replace(/\/+$/, "")).filter(Boolean);
  app.use((req, res, next) => {
    const requestOrigin = typeof req.headers.origin === "string" ? req.headers.origin.replace(/\/+$/, "") : "";
    if (requestOrigin) {
      const isAllowed = allowedOrigins.length === 0 || allowedOrigins.includes("*") || allowedOrigins.includes(requestOrigin);
      if (isAllowed) {
        res.setHeader("Access-Control-Allow-Origin", requestOrigin);
        res.setHeader("Vary", "Origin");
      }
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  });
  app.use(express.json({ limit: "4mb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  });
  app.get("/api/auth/status", async (_req, res) => {
    try {
      const [allUsers, societies] = await Promise.all([listUsers(), listSocietySummaries()]);
      const envPasscode = (process.env.ADMIN_PASSCODE || "").trim();
      const claimedCommittee = allUsers.some(
        (u) => (u.role === "ADMIN" || u.role === "TREASURER") && Boolean(u.passwordHash)
      );
      const accountsPreview = allUsers.map((u) => ({
        id: u.uid,
        name: u.name,
        role: u.role,
        societyId: u.societyId,
        flatNumber: u.flatNumber ?? void 0,
        email: u.email,
        isActivated: Boolean(u.passwordHash)
      }));
      res.json({
        envPasscodeConfigured: envPasscode.length > 0,
        hasAdminPasswordClaimed: claimedCommittee,
        societies,
        accountsPreview
      });
    } catch (err) {
      res.status(500).json({ error: err.message || "Failed to load workspace status." });
    }
  });
  app.post("/api/auth/session", async (req, res) => {
    try {
      const [allUsers, societies] = await Promise.all([listUsers(), listSocietySummaries()]);
      const requestedId = typeof req.body?.userId === "string" ? req.body.userId.trim() : "user-treasurer";
      const target = allUsers.find((u) => u.uid === requestedId) || allUsers[0];
      if (!target) {
        res.status(404).json({ error: "No workspace profile found." });
        return;
      }
      const user = sanitizeUser(target);
      const token = signJwt(user);
      const accountsPreview = allUsers.map((u) => ({
        id: u.uid,
        name: u.name,
        role: u.role,
        societyId: u.societyId,
        flatNumber: u.flatNumber ?? void 0,
        email: u.email,
        isActivated: Boolean(u.passwordHash)
      }));
      res.json({ token, user, societies, accountsPreview });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to initialize workspace session." });
    }
  });
  app.post("/api/auth/firebase", requireUnifiedAuth, async (req, res) => {
    try {
      await ensureSeeded();
      const [found, societies, allUsers] = await Promise.all([
        findUserByUid(req.user.sub),
        listSocietySummaries(),
        listUsers()
      ]);
      const user = found ? sanitizeUser(found) : {
        id: req.user.sub,
        name: req.user.name,
        role: req.user.role,
        societyId: req.user.societyId,
        flatNumber: req.user.flatNumber,
        email: req.user.email
      };
      const accountsPreview = allUsers.map((u) => ({
        id: u.uid,
        name: u.name,
        role: u.role,
        societyId: u.societyId,
        flatNumber: u.flatNumber ?? void 0,
        email: u.email,
        isActivated: Boolean(u.passwordHash)
      }));
      res.json({ user, societies, accountsPreview });
    } catch (err) {
      res.status(500).json({ error: err.message || "Failed to synchronize Google Sign-In profile." });
    }
  });
  app.post("/api/auth/claim-setup", async (req, res) => {
    try {
      const { email, password, adminPasscode } = req.body || {};
      if (typeof email !== "string" || typeof password !== "string") {
        res.status(400).json({ error: "Email and password are required." });
        return;
      }
      if (password.trim().length < 6) {
        res.status(400).json({ error: "Password must be at least 6 characters long." });
        return;
      }
      const target = await findUserByEmail(email);
      if (!target) {
        res.status(404).json({ error: "Account not found in society directory." });
        return;
      }
      if (target.passwordHash) {
        res.status(409).json({ error: "Account already activated. Please sign in with your password." });
        return;
      }
      const envPasscode = (process.env.ADMIN_PASSCODE || "").trim();
      if ((target.role === "ADMIN" || target.role === "TREASURER") && envPasscode.length > 0) {
        const provided = typeof adminPasscode === "string" ? adminPasscode.trim() : "";
        const a = Buffer.from(provided);
        const b = Buffer.from(envPasscode);
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
          res.status(403).json({ error: "Invalid committee setup passcode." });
          return;
        }
      }
      const nextHash = hashPassword(password.trim());
      await setUserPasswordHash(target.uid, nextHash);
      const user = sanitizeUser(target);
      const token = signJwt(user);
      res.json({ token, user });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to activate account." });
    }
  });
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (typeof email !== "string" || typeof password !== "string") {
        res.status(400).json({ error: "Email and password are required." });
        return;
      }
      const userRecord = await findUserByEmail(email);
      if (!userRecord || !userRecord.passwordHash) {
        res.status(401).json({
          error: userRecord && !userRecord.passwordHash ? 'This account has not been activated yet. Use "Activate Role" first.' : "Invalid email or password."
        });
        return;
      }
      if (!verifyPassword(password.trim(), userRecord.passwordHash)) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }
      const user = sanitizeUser(userRecord);
      const token = signJwt(user);
      res.json({ token, user });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to sign in." });
    }
  });
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password, societyId, flatNumber, phone } = req.body || {};
      if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string" || typeof societyId !== "string" || typeof flatNumber !== "string") {
        res.status(400).json({ error: "Name, email, password, society, and flat number are required." });
        return;
      }
      if (password.trim().length < 6) {
        res.status(400).json({ error: "Password must be at least 6 characters." });
        return;
      }
      const soc = await getSocietyFullState(societyId);
      if (!soc) {
        res.status(404).json({ error: "Selected society does not exist." });
        return;
      }
      const existingEmail = await findUserByEmail(email);
      if (existingEmail) {
        res.status(409).json({ error: "An account with this email already exists." });
        return;
      }
      const normalizedFlat = flatNumber.trim().toUpperCase();
      const residentMatch = soc.residents.find((r) => r.flatNumber.toUpperCase() === normalizedFlat);
      if (!residentMatch) {
        res.status(400).json({ error: `Flat ${normalizedFlat} was not found in ${soc.societyInfo.name}.` });
        return;
      }
      const created = await createLocalResidentUser({
        uid: `user-${Date.now()}`,
        email: email.trim().toLowerCase(),
        name: name.trim().slice(0, 80),
        societyId,
        flatNumber: residentMatch.flatNumber,
        phone: typeof phone === "string" && phone.trim() ? phone.trim().slice(0, 20) : residentMatch.phone,
        passwordHash: hashPassword(password.trim())
      });
      const user = sanitizeUser(created);
      const token = signJwt(user);
      res.status(201).json({ token, user });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to register resident account." });
    }
  });
  app.get("/api/auth/me", requireUnifiedAuth, async (req, res) => {
    try {
      const found = await findUserByUid(req.user.sub);
      if (!found) {
        res.status(401).json({ error: "Session user no longer exists." });
        return;
      }
      res.json({ user: sanitizeUser(found) });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to verify session." });
    }
  });
  app.get("/api/documentation/pdf", async (_req, res) => {
    try {
      const pdfBuffer = await buildProjectDocumentationPdf();
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'attachment; filename="Society_Fund_Transparency_Documentation.pdf"');
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ error: err.message || "Failed to generate documentation PDF." });
    }
  });
  app.get("/api/societies", requireUnifiedAuth, async (_req, res) => {
    try {
      const list = await listSocietySummaries();
      res.json({ societies: list });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to list societies." });
    }
  });
  app.post("/api/societies", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const { name, registrationNumber, address, city, pincode, totalUnits, maintenancePerSqFt } = req.body || {};
      if (typeof name !== "string" || typeof registrationNumber !== "string" || typeof city !== "string") {
        res.status(400).json({ error: "Society name, registration number, and city are required." });
        return;
      }
      const society = await createSocietyWorkspace(
        {
          name,
          registrationNumber,
          address,
          city,
          pincode,
          totalUnits,
          maintenancePerSqFt
        },
        { name: req.user.name, role: req.user.role }
      );
      res.status(201).json({ society });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to create housing society." });
    }
  });
  app.get("/api/societies/:societyId/state", requireUnifiedAuth, async (req, res) => {
    try {
      const soc = await getSocietyFullState(req.params.societyId);
      if (!soc) {
        res.status(404).json({ error: "Housing society not found." });
        return;
      }
      const isResident = req.user.role === "RESIDENT";
      const residents = isResident ? soc.residents.map((r) => ({
        ...r,
        phone: r.flatNumber === req.user.flatNumber ? r.phone : "\u2022\u2022\u2022\u2022\u2022\u2022" + r.phone.slice(-4),
        email: r.flatNumber === req.user.flatNumber ? r.email : "protected@society.in"
      })) : soc.residents;
      res.json({
        societyInfo: soc.societyInfo,
        bankAccounts: soc.bankAccounts,
        budgetCategories: soc.budgetCategories,
        incomeCategories: soc.incomeCategories,
        residents,
        incomeRecords: soc.incomeRecords,
        expenseRecords: soc.expenseRecords,
        auditLogs: soc.auditLogs,
        reportHistory: soc.reportHistory,
        exportHistory: soc.exportHistory,
        inquiries: soc.inquiries,
        monthlyTrends: soc.monthlyTrends
      });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to load society state." });
    }
  });
  app.post("/api/societies/:societyId/income", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const { source, flatNumber, residentName, baseAmount, lateFee, paymentMode, transactionRef, paymentDate, remarks } = req.body || {};
      const parsedBase = Number(baseAmount);
      const parsedLate = Math.max(0, Number(lateFee) || 0);
      if (!source || !Number.isFinite(parsedBase) || parsedBase <= 0 || !paymentDate) {
        res.status(400).json({ error: "Valid income source, positive amount, and payment date are required." });
        return;
      }
      const record = await createIncomeRecord(
        req.params.societyId,
        {
          source: String(source),
          flatNumber: flatNumber ? String(flatNumber) : void 0,
          residentName: residentName ? String(residentName) : void 0,
          baseAmount: parsedBase,
          lateFee: parsedLate,
          paymentMode: paymentMode || "UPI",
          transactionRef: transactionRef ? String(transactionRef) : void 0,
          paymentDate: String(paymentDate),
          remarks: remarks ? String(remarks) : ""
        },
        { name: req.user.name, role: req.user.role }
      );
      res.status(201).json({ record });
    } catch (err) {
      if (err.message === "SOCIETY_NOT_FOUND") {
        res.status(404).json({ error: "Housing society not found." });
        return;
      }
      res.status(500).json({ error: err.message || "Unable to record income collection." });
    }
  });
  app.put("/api/societies/:societyId/income/:incomeId", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const { source, baseAmount, lateFee, paymentMode, transactionRef, paymentDate, remarks } = req.body || {};
      if (baseAmount !== void 0 && (!Number.isFinite(Number(baseAmount)) || Number(baseAmount) <= 0)) {
        res.status(400).json({ error: "Valid positive base amount required." });
        return;
      }
      const record = await updateIncomeRecord(
        req.params.societyId,
        req.params.incomeId,
        {
          source,
          baseAmount: baseAmount !== void 0 ? Number(baseAmount) : void 0,
          lateFee: lateFee !== void 0 ? Math.max(0, Number(lateFee)) : void 0,
          paymentMode,
          transactionRef,
          paymentDate,
          remarks
        },
        { name: req.user.name, role: req.user.role }
      );
      if (!record) {
        res.status(404).json({ error: "Income record not found." });
        return;
      }
      res.json({ record });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to update income record." });
    }
  });
  app.delete("/api/societies/:societyId/income/:incomeId", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const deleted = await deleteIncomeRecord(req.params.societyId, req.params.incomeId, {
        name: req.user.name,
        role: req.user.role
      });
      if (!deleted) {
        res.status(404).json({ error: "Income record not found." });
        return;
      }
      res.json({ deletedId: req.params.incomeId });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to delete income record." });
    }
  });
  app.get("/api/societies/:societyId/income/:incomeId/pdf", requireUnifiedAuth, async (req, res) => {
    try {
      const state = await getSocietyFullState(req.params.societyId);
      if (!state) {
        res.status(404).json({ error: "Housing society not found." });
        return;
      }
      const receipt = state.incomeRecords.find((r) => r.id === req.params.incomeId);
      if (!receipt) {
        res.status(404).json({ error: "Income receipt not found." });
        return;
      }
      const pdfBuffer = await buildIncomeReceiptPdf(state.societyInfo, receipt);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${receipt.receiptNumber}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ error: err.message || "Failed to generate receipt PDF." });
    }
  });
  app.post("/api/societies/:societyId/expenses", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const body = req.body || {};
      const amount = Number(body.amount);
      if (!body.category || !body.vendorName || !Number.isFinite(amount) || amount <= 0 || !body.paymentDate) {
        res.status(400).json({ error: "Category, vendor name, positive amount, and payment date are required." });
        return;
      }
      const uploadedFile = validateUploadedFile(body.uploadedFile);
      const record = await createExpenseRecord(req.params.societyId, body, uploadedFile, {
        name: req.user.name,
        role: req.user.role
      });
      res.status(201).json({ record });
    } catch (err) {
      if (err.message === "SOCIETY_NOT_FOUND") {
        res.status(404).json({ error: "Housing society not found." });
        return;
      }
      res.status(400).json({ error: err.message || "Invalid expense payload." });
    }
  });
  app.put("/api/societies/:societyId/expenses/:expenseId", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const body = req.body || {};
      if (body.amount !== void 0 && (!Number.isFinite(Number(body.amount)) || Number(body.amount) <= 0)) {
        res.status(400).json({ error: "Positive expense amount is required." });
        return;
      }
      const uploadedFile = body.uploadedFile ? validateUploadedFile(body.uploadedFile) : void 0;
      const record = await updateExpenseRecord(req.params.societyId, req.params.expenseId, body, uploadedFile, {
        name: req.user.name,
        role: req.user.role
      });
      if (!record) {
        res.status(404).json({ error: "Expense voucher not found." });
        return;
      }
      res.json({ record });
    } catch (err) {
      res.status(400).json({ error: err.message || "Invalid expense update." });
    }
  });
  app.patch("/api/societies/:societyId/expenses/:expenseId/status", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const nextStatus = req.body?.status;
      if (!["APPROVED", "PENDING_APPROVAL", "REJECTED"].includes(nextStatus)) {
        res.status(400).json({ error: "Invalid status." });
        return;
      }
      const record = await updateExpenseStatus(req.params.societyId, req.params.expenseId, nextStatus, {
        name: req.user.name,
        role: req.user.role
      });
      if (!record) {
        res.status(404).json({ error: "Expense voucher not found." });
        return;
      }
      res.json({ record });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to update expense status." });
    }
  });
  app.delete("/api/societies/:societyId/expenses/:expenseId", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const reason = typeof req.body?.reason === "string" && req.body.reason.trim() ? req.body.reason.trim() : "Committee adjustment";
      const deleted = await deleteExpenseRecord(req.params.societyId, req.params.expenseId, reason, {
        name: req.user.name,
        role: req.user.role
      });
      if (!deleted) {
        res.status(404).json({ error: "Expense voucher not found." });
        return;
      }
      res.json({ deletedId: req.params.expenseId });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to delete expense voucher." });
    }
  });
  app.get("/api/societies/:societyId/expenses/:expenseId/pdf", requireUnifiedAuth, async (req, res) => {
    try {
      const state = await getSocietyFullState(req.params.societyId);
      if (!state) {
        res.status(404).json({ error: "Housing society not found." });
        return;
      }
      const expense = state.expenseRecords.find((e) => e.id === req.params.expenseId);
      if (!expense) {
        res.status(404).json({ error: "Expense voucher not found." });
        return;
      }
      const pdfBuffer = await buildExpenseInvoicePdf(state.societyInfo, expense);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${expense.voucherNumber}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ error: err.message || "Failed to generate expense invoice PDF." });
    }
  });
  app.post("/api/societies/:societyId/categories", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const { type, name, description, allocatedAnnualBudget } = req.body || {};
      if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({ error: "Category name is required." });
        return;
      }
      const result = await addFinancialCategory(
        req.params.societyId,
        {
          type: type === "INCOME" ? "INCOME" : "EXPENSE",
          name,
          description,
          allocatedAnnualBudget
        },
        { name: req.user.name, role: req.user.role }
      );
      res.status(201).json(result);
    } catch (err) {
      if (err.message === "DUPLICATE_CATEGORY") {
        res.status(409).json({ error: "Category already exists." });
        return;
      }
      res.status(500).json({ error: err.message || "Unable to create category." });
    }
  });
  app.put("/api/societies/:societyId/categories/:categoryId", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const { type, allocatedAnnualBudget, name, description } = req.body || {};
      const updated = await updateFinancialCategory(
        req.params.societyId,
        req.params.categoryId,
        {
          type: type === "INCOME" ? "INCOME" : "EXPENSE",
          allocatedAnnualBudget,
          name,
          description
        },
        { name: req.user.name, role: req.user.role }
      );
      if (!updated) {
        res.status(404).json({ error: "Category not found." });
        return;
      }
      res.json({ category: updated });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to update category." });
    }
  });
  app.delete("/api/societies/:societyId/categories/:categoryId", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const type = req.query.type === "INCOME" ? "INCOME" : "EXPENSE";
      const deleted = await deleteFinancialCategory(req.params.societyId, req.params.categoryId, type, {
        name: req.user.name,
        role: req.user.role
      });
      if (!deleted) {
        res.status(404).json({ error: "Category not found." });
        return;
      }
      res.json({ deletedId: req.params.categoryId });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to delete category." });
    }
  });
  app.post("/api/societies/:societyId/residents/:flatNumber/pay", requireUnifiedAuth, async (req, res) => {
    try {
      const flatNumber = req.params.flatNumber;
      if (req.user.role === "RESIDENT" && req.user.flatNumber !== flatNumber) {
        res.status(403).json({ error: "Forbidden: Residents can only submit payments for their own assigned unit." });
        return;
      }
      const amount = Number(req.body?.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        res.status(400).json({ error: "Valid positive payment amount required." });
        return;
      }
      const record = await recordResidentPayment(
        req.params.societyId,
        flatNumber,
        {
          amount,
          paymentMode: req.body?.paymentMode,
          transactionRef: req.body?.transactionRef
        },
        { name: req.user.name, role: req.user.role }
      );
      if (!record) {
        res.status(404).json({ error: "Society or flat unit not found." });
        return;
      }
      res.status(201).json({ record });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to process dues payment." });
    }
  });
  app.post("/api/societies/:societyId/residents/:flatNumber/remind", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      await logDuesReminder(req.params.societyId, req.params.flatNumber, req.body?.channel || "WHATSAPP", {
        name: req.user.name,
        role: req.user.role
      });
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to log payment reminder." });
    }
  });
  app.post("/api/societies/:societyId/inquiries", requireUnifiedAuth, async (req, res) => {
    try {
      const { subject, category, message } = req.body || {};
      if (typeof subject !== "string" || !subject.trim() || typeof message !== "string" || !message.trim()) {
        res.status(400).json({ error: "Subject and message are required." });
        return;
      }
      const inquiry = await createResidentInquiry(req.params.societyId, {
        flatNumber: req.user.flatNumber || "Committee",
        residentName: req.user.name,
        subject: subject.trim().slice(0, 160),
        category: category || "EXPENSE_CLARIFICATION",
        message: message.trim().slice(0, 2e3)
      });
      res.status(201).json({ inquiry });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to submit inquiry." });
    }
  });
  app.patch("/api/societies/:societyId/inquiries/:inquiryId/respond", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const responseText = req.body?.response;
      if (typeof responseText !== "string" || !responseText.trim()) {
        res.status(400).json({ error: "Response text is required." });
        return;
      }
      const inquiry = await respondToResidentInquiry(
        req.params.societyId,
        req.params.inquiryId,
        responseText.trim(),
        { name: req.user.name, role: req.user.role }
      );
      if (!inquiry) {
        res.status(404).json({ error: "Inquiry not found." });
        return;
      }
      res.json({ inquiry });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to submit inquiry reply." });
    }
  });
  app.get("/api/societies/:societyId/reports/pdf", requireUnifiedAuth, async (req, res) => {
    try {
      const state = await getSocietyFullState(req.params.societyId);
      if (!state) {
        res.status(404).json({ error: "Housing society not found." });
        return;
      }
      const period = typeof req.query.period === "string" ? req.query.period : "ANNUAL";
      const startDate = typeof req.query.startDate === "string" ? req.query.startDate : void 0;
      const endDate = typeof req.query.endDate === "string" ? req.query.endDate : void 0;
      const reportType = period === "Q4" ? "QUARTERLY" : period === "MONTHLY" ? "MONTHLY" : period === "CUSTOM_RANGE" ? "CUSTOM_RANGE" : "ANNUAL";
      const periodLabel = period === "Q4" ? "Q4 FY 2025-26" : period === "MONTHLY" ? "March 2026" : period === "CUSTOM_RANGE" ? `${startDate || "2026-03-01"} \u2013 ${endDate || "2026-03-31"}` : state.societyInfo.financialYear;
      await insertReportHistory(
        req.params.societyId,
        { reportType, periodLabel, format: "PDF / Print" },
        { name: req.user.name, role: req.user.role }
      );
      const pdfBuffer = await buildAuditReportPdf(state, { period, startDate, endDate });
      const safeFile = `${state.societyInfo.name.replace(/[^\w]+/g, "_")}_${period}_Statement.pdf`;
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${safeFile}"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ error: err.message || "Failed to generate audit report PDF." });
    }
  });
  app.post("/api/societies/:societyId/reports/log", requireUnifiedAuth, async (req, res) => {
    try {
      const { reportType, periodLabel, format } = req.body || {};
      const entry = await insertReportHistory(
        req.params.societyId,
        {
          reportType: reportType || "ANNUAL",
          periodLabel: String(periodLabel || "FY 2025-26"),
          format: format || "PDF / Print"
        },
        { name: req.user.name, role: req.user.role }
      );
      res.status(201).json({ entry });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to log report generation." });
    }
  });
  app.post("/api/societies/:societyId/exports/log", requireUnifiedAuth, async (req, res) => {
    try {
      const { module, format, recordCount } = req.body || {};
      const entry = await insertExportHistory(
        req.params.societyId,
        {
          module: module || "Income",
          format: format || "CSV",
          recordCount: Number(recordCount) || 0
        },
        { name: req.user.name, role: req.user.role }
      );
      res.status(201).json({ entry });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to log export." });
    }
  });
  app.post("/api/societies/:societyId/reset", requireUnifiedAuth, requireCommitteeRole, async (req, res) => {
    try {
      const ok = await resetSocietyToSeed(req.params.societyId);
      if (!ok) {
        res.status(404).json({ error: "Cannot reset custom society." });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message || "Unable to reset society records." });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(path.resolve(distPath, "index.html"))) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.resolve(distPath, "index.html"));
      });
    } else {
      app.get("/", (_req, res) => {
        res.json({
          service: "Society Fund Transparency API",
          status: "running",
          health: "/api/health"
        });
      });
    }
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Society Fund Transparency Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Server startup failed:", err);
  process.exit(1);
});
