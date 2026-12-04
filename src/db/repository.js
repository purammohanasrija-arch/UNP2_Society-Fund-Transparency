import { eq, desc, and } from "drizzle-orm";
import { db } from "./index.js";
import {
  users,
  societies,
  bankAccounts,
  budgetCategories,
  incomeCategories,
  residents,
  incomeRecords,
  expenseRecords,
  auditLogs,
  reportHistory,
  exportHistory,
  inquiries
} from "./schema.js";
import {
  INITIAL_SOCIETY_INFO,
  INITIAL_BANK_ACCOUNTS,
  INITIAL_BUDGET_CATEGORIES,
  INITIAL_INCOME_CATEGORIES,
  INITIAL_RESIDENTS,
  INITIAL_INCOME_RECORDS,
  INITIAL_EXPENSE_RECORDS,
  INITIAL_AUDIT_LOGS,
  INITIAL_REPORT_HISTORY,
  INITIAL_EXPORT_HISTORY,
  INITIAL_INQUIRIES,
  DEMO_USERS,
  HISTORICAL_MONTHLY_DATA,
  SECOND_SOCIETY_SEED
} from "../data/initialData.js";
function formatTimestamp(d = /* @__PURE__ */ new Date()) {
  const pad = (n) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}
let seedInFlight = null;
async function insertSocietyBundle(tx, socData) {
  const s = socData.societyInfo;
  await tx.insert(societies).values({
    id: s.id,
    name: s.name,
    registrationNumber: s.registrationNumber,
    address: s.address,
    city: s.city,
    pincode: s.pincode,
    totalUnits: s.totalUnits,
    financialYear: s.financialYear,
    establishedYear: s.establishedYear,
    presidentName: s.presidentName,
    secretaryName: s.secretaryName,
    treasurerName: s.treasurerName,
    internalAuditorName: s.internalAuditorName,
    maintenancePerSqFt: s.maintenancePerSqFt,
    defaultDueDayOfMonth: s.defaultDueDayOfMonth,
    lateFeePerMonth: s.lateFeePerMonth,
    monthlyTrendsJson: socData.monthlyTrends
  }).onConflictDoNothing();
  if (socData.bankAccounts.length) {
    await tx.insert(bankAccounts).values(
      socData.bankAccounts.map((b) => ({
        id: b.id,
        societyId: s.id,
        bankName: b.bankName,
        accountType: b.accountType,
        accountNumberMasked: b.accountNumberMasked,
        ifscCode: b.ifscCode,
        branch: b.branch,
        currentBalance: b.currentBalance,
        interestRate: b.interestRate ?? null
      }))
    ).onConflictDoNothing();
  }
  if (socData.budgetCategories.length) {
    await tx.insert(budgetCategories).values(
      socData.budgetCategories.map((c) => ({
        id: c.id,
        societyId: s.id,
        name: c.name,
        allocatedAnnualBudget: c.allocatedAnnualBudget,
        monthlyAverageBudget: c.monthlyAverageBudget,
        spentToDate: c.spentToDate,
        description: c.description
      }))
    ).onConflictDoNothing();
  }
  if (socData.incomeCategories.length) {
    await tx.insert(incomeCategories).values(
      socData.incomeCategories.map((c) => ({
        id: `${s.id}-${c.id}`,
        societyId: s.id,
        name: c.name,
        description: c.description
      }))
    ).onConflictDoNothing();
  }
  if (socData.residents.length) {
    await tx.insert(residents).values(
      socData.residents.map((r) => ({
        id: `${s.id}-${r.id}`,
        societyId: s.id,
        flatNumber: r.flatNumber,
        tower: r.tower,
        floor: r.floor,
        unitType: r.unitType,
        sqFt: r.sqFt,
        ownerName: r.ownerName,
        tenantName: r.tenantName ?? null,
        email: r.email,
        phone: r.phone,
        monthlyMaintenance: r.monthlyMaintenance,
        paymentStatus: r.paymentStatus,
        outstandingDues: r.outstandingDues,
        lastPaymentDate: r.lastPaymentDate ?? null,
        advanceBalance: r.advanceBalance
      }))
    ).onConflictDoNothing();
  }
  if (socData.incomeRecords.length) {
    await tx.insert(incomeRecords).values(
      socData.incomeRecords.map((r) => ({
        id: `${s.id}-${r.id}`,
        societyId: s.id,
        receiptNumber: r.receiptNumber,
        source: r.source,
        flatNumber: r.flatNumber ?? null,
        residentName: r.residentName ?? null,
        amount: r.amount,
        baseAmount: r.baseAmount,
        lateFee: r.lateFee,
        paymentMode: r.paymentMode,
        transactionRef: r.transactionRef,
        paymentDate: r.paymentDate,
        financialMonth: r.financialMonth,
        financialYear: r.financialYear,
        recordedBy: r.recordedBy,
        remarks: r.remarks ?? null
      }))
    ).onConflictDoNothing();
  }
  if (socData.expenseRecords.length) {
    await tx.insert(expenseRecords).values(
      socData.expenseRecords.map((e) => ({
        id: `${s.id}-${e.id}`,
        societyId: s.id,
        voucherNumber: e.voucherNumber,
        category: e.category,
        vendorName: e.vendorName,
        vendorContact: e.vendorContact,
        invoiceNumber: e.invoiceNumber,
        amount: e.amount,
        paymentDate: e.paymentDate,
        financialMonth: e.financialMonth,
        financialYear: e.financialYear,
        paymentMode: e.paymentMode,
        transactionRef: e.transactionRef,
        approvedBy: e.approvedBy,
        status: e.status,
        budgetAllocationCategory: e.budgetAllocationCategory,
        remarks: e.remarks,
        invoiceDetailsJson: e.invoiceDetails ?? null
      }))
    ).onConflictDoNothing();
  }
  if (socData.auditLogs.length) {
    await tx.insert(auditLogs).values(
      socData.auditLogs.map((a) => ({
        id: `${s.id}-${a.id}`,
        societyId: s.id,
        timestamp: a.timestamp,
        action: a.action,
        operatorName: a.operatorName,
        operatorRole: a.operatorRole,
        targetReference: a.targetReference,
        details: a.details
      }))
    ).onConflictDoNothing();
  }
  if (socData.reportHistory.length) {
    await tx.insert(reportHistory).values(
      socData.reportHistory.map((rep) => ({
        id: `${s.id}-${rep.id}`,
        societyId: s.id,
        generatedAt: rep.generatedAt,
        reportType: rep.reportType,
        periodLabel: rep.periodLabel,
        generatedBy: rep.generatedBy,
        format: rep.format
      }))
    ).onConflictDoNothing();
  }
  if (socData.exportHistory.length) {
    await tx.insert(exportHistory).values(
      socData.exportHistory.map((exp) => ({
        id: `${s.id}-${exp.id}`,
        societyId: s.id,
        exportedAt: exp.exportedAt,
        module: exp.module,
        format: exp.format,
        recordCount: exp.recordCount,
        exportedBy: exp.exportedBy
      }))
    ).onConflictDoNothing();
  }
  if (socData.inquiries.length) {
    await tx.insert(inquiries).values(
      socData.inquiries.map((inq) => ({
        id: `${s.id}-${inq.id}`,
        societyId: s.id,
        flatNumber: inq.flatNumber,
        residentName: inq.residentName,
        subject: inq.subject,
        category: inq.category,
        message: inq.message,
        createdAt: inq.createdAt,
        status: inq.status,
        response: inq.response ?? null,
        respondedBy: inq.respondedBy ?? null,
        respondedAt: inq.respondedAt ?? null
      }))
    ).onConflictDoNothing();
  }
}
async function ensureSeeded() {
  try {
    const existing = await db.select({ id: societies.id }).from(societies).limit(1);
    if (existing.length > 0) return;
    if (!seedInFlight) {
      seedInFlight = (async () => {
        await db.transaction(async (tx) => {
          const checkAgain = await tx.select({ id: societies.id }).from(societies).limit(1);
          if (checkAgain.length > 0) return;
          for (const u of DEMO_USERS) {
            await tx.insert(users).values({
              uid: u.id,
              email: u.email.toLowerCase(),
              name: u.name,
              role: u.role,
              societyId: u.societyId,
              flatNumber: u.flatNumber ?? null,
              phone: u.phone ?? null,
              passwordHash: null
            }).onConflictDoNothing();
          }
          await insertSocietyBundle(tx, {
            societyInfo: INITIAL_SOCIETY_INFO,
            bankAccounts: INITIAL_BANK_ACCOUNTS,
            budgetCategories: INITIAL_BUDGET_CATEGORIES,
            incomeCategories: INITIAL_INCOME_CATEGORIES,
            residents: INITIAL_RESIDENTS,
            incomeRecords: INITIAL_INCOME_RECORDS,
            expenseRecords: INITIAL_EXPENSE_RECORDS,
            auditLogs: INITIAL_AUDIT_LOGS,
            reportHistory: INITIAL_REPORT_HISTORY,
            exportHistory: INITIAL_EXPORT_HISTORY,
            inquiries: INITIAL_INQUIRIES,
            monthlyTrends: HISTORICAL_MONTHLY_DATA
          });
          await insertSocietyBundle(tx, {
            ...SECOND_SOCIETY_SEED,
            incomeCategories: INITIAL_INCOME_CATEGORIES,
            auditLogs: [
              {
                id: "so-aud-1",
                timestamp: "2026-03-06 10:30:00",
                action: "CREATE_EXPENSE",
                operatorName: "Suresh Bhosale",
                operatorRole: "TREASURER",
                targetReference: "SOR-EXP-2026-0041",
                details: "Approved March 2026 security deployment invoice (\u20B959,000) for Silver Oak Residency."
              }
            ],
            reportHistory: [],
            exportHistory: [],
            inquiries: [],
            monthlyTrends: HISTORICAL_MONTHLY_DATA.map((m) => ({
              ...m,
              income: Math.round(m.income * 0.4),
              expense: Math.round(m.expense * 0.4),
              surplus: Math.round(m.surplus * 0.4)
            }))
          });
        });
      })().finally(() => {
        seedInFlight = null;
      });
    }
    await seedInFlight;
  } catch (error) {
    console.error("Database seed failed:", error);
    throw new Error("Failed to initialize society database.", { cause: error });
  }
}
async function listUsers() {
  try {
    await ensureSeeded();
    const rows = await db.select().from(users);
    return rows.map((r) => ({
      id: r.id,
      uid: r.uid,
      email: r.email,
      name: r.name,
      role: r.role,
      societyId: r.societyId,
      flatNumber: r.flatNumber,
      phone: r.phone,
      passwordHash: r.passwordHash
    }));
  } catch (error) {
    console.error("listUsers query failed:", error);
    throw new Error("Unable to fetch user directory.", { cause: error });
  }
}
async function findUserByUid(uid) {
  try {
    await ensureSeeded();
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (!rows.length) return null;
    const r = rows[0];
    return {
      id: r.id,
      uid: r.uid,
      email: r.email,
      name: r.name,
      role: r.role,
      societyId: r.societyId,
      flatNumber: r.flatNumber,
      phone: r.phone,
      passwordHash: r.passwordHash
    };
  } catch (error) {
    console.error("findUserByUid failed:", error);
    throw new Error("Unable to verify account.", { cause: error });
  }
}
async function findUserByEmail(email) {
  try {
    await ensureSeeded();
    const rows = await db.select().from(users).where(eq(users.email, email.trim().toLowerCase())).limit(1);
    if (!rows.length) return null;
    const r = rows[0];
    return {
      id: r.id,
      uid: r.uid,
      email: r.email,
      name: r.name,
      role: r.role,
      societyId: r.societyId,
      flatNumber: r.flatNumber,
      phone: r.phone,
      passwordHash: r.passwordHash
    };
  } catch (error) {
    console.error("findUserByEmail failed:", error);
    throw new Error("Unable to verify email account.", { cause: error });
  }
}
async function setUserPasswordHash(uid, passwordHash) {
  try {
    await db.update(users).set({ passwordHash }).where(eq(users.uid, uid));
  } catch (error) {
    console.error("setUserPasswordHash failed:", error);
    throw new Error("Unable to update account credentials.", { cause: error });
  }
}
async function createLocalResidentUser(payload) {
  try {
    const inserted = await db.insert(users).values({
      uid: payload.uid,
      email: payload.email.toLowerCase(),
      name: payload.name,
      role: "RESIDENT",
      societyId: payload.societyId,
      flatNumber: payload.flatNumber,
      phone: payload.phone,
      passwordHash: payload.passwordHash
    }).returning();
    const r = inserted[0];
    return {
      id: r.id,
      uid: r.uid,
      email: r.email,
      name: r.name,
      role: r.role,
      societyId: r.societyId,
      flatNumber: r.flatNumber,
      phone: r.phone,
      passwordHash: r.passwordHash
    };
  } catch (error) {
    console.error("createLocalResidentUser failed:", error);
    throw new Error("Unable to register resident account.", { cause: error });
  }
}
async function listSocietySummaries() {
  try {
    await ensureSeeded();
    const rows = await db.select().from(societies);
    return rows.map((s) => ({
      id: s.id,
      name: s.name,
      registrationNumber: s.registrationNumber,
      city: s.city,
      totalUnits: s.totalUnits
    }));
  } catch (error) {
    console.error("listSocietySummaries failed:", error);
    throw new Error("Unable to load housing societies.", { cause: error });
  }
}
async function getSocietyFullState(societyId) {
  try {
    await ensureSeeded();
    const socRows = await db.select().from(societies).where(eq(societies.id, societyId)).limit(1);
    if (!socRows.length) return null;
    const s = socRows[0];
    const [
      bankRows,
      budgetRows,
      incCatRows,
      residentRows,
      incomeRows,
      expenseRows,
      auditRows,
      reportRows,
      exportRows,
      inquiryRows
    ] = await Promise.all([
      db.select().from(bankAccounts).where(eq(bankAccounts.societyId, societyId)),
      db.select().from(budgetCategories).where(eq(budgetCategories.societyId, societyId)),
      db.select().from(incomeCategories).where(eq(incomeCategories.societyId, societyId)),
      db.select().from(residents).where(eq(residents.societyId, societyId)),
      db.select().from(incomeRecords).where(eq(incomeRecords.societyId, societyId)).orderBy(desc(incomeRecords.paymentDate)),
      db.select().from(expenseRecords).where(eq(expenseRecords.societyId, societyId)).orderBy(desc(expenseRecords.paymentDate)),
      db.select().from(auditLogs).where(eq(auditLogs.societyId, societyId)).orderBy(desc(auditLogs.timestamp)),
      db.select().from(reportHistory).where(eq(reportHistory.societyId, societyId)).orderBy(desc(reportHistory.generatedAt)),
      db.select().from(exportHistory).where(eq(exportHistory.societyId, societyId)).orderBy(desc(exportHistory.exportedAt)),
      db.select().from(inquiries).where(eq(inquiries.societyId, societyId)).orderBy(desc(inquiries.createdAt))
    ]);
    return {
      societyInfo: {
        id: s.id,
        name: s.name,
        registrationNumber: s.registrationNumber,
        address: s.address,
        city: s.city,
        pincode: s.pincode,
        totalUnits: s.totalUnits,
        financialYear: s.financialYear,
        establishedYear: s.establishedYear,
        presidentName: s.presidentName,
        secretaryName: s.secretaryName,
        treasurerName: s.treasurerName,
        internalAuditorName: s.internalAuditorName,
        maintenancePerSqFt: s.maintenancePerSqFt,
        defaultDueDayOfMonth: s.defaultDueDayOfMonth,
        lateFeePerMonth: s.lateFeePerMonth
      },
      bankAccounts: bankRows.map((b) => ({
        id: b.id,
        bankName: b.bankName,
        accountType: b.accountType,
        accountNumberMasked: b.accountNumberMasked,
        ifscCode: b.ifscCode,
        branch: b.branch,
        currentBalance: b.currentBalance,
        interestRate: b.interestRate ?? void 0
      })),
      budgetCategories: budgetRows.map((c) => ({
        id: c.id,
        name: c.name,
        allocatedAnnualBudget: c.allocatedAnnualBudget,
        monthlyAverageBudget: c.monthlyAverageBudget,
        spentToDate: c.spentToDate,
        description: c.description
      })),
      incomeCategories: incCatRows.map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description
      })),
      residents: residentRows.map((r) => ({
        id: r.id,
        flatNumber: r.flatNumber,
        tower: r.tower,
        floor: r.floor,
        unitType: r.unitType,
        sqFt: r.sqFt,
        ownerName: r.ownerName,
        tenantName: r.tenantName ?? void 0,
        email: r.email,
        phone: r.phone,
        monthlyMaintenance: r.monthlyMaintenance,
        paymentStatus: r.paymentStatus,
        outstandingDues: r.outstandingDues,
        lastPaymentDate: r.lastPaymentDate ?? void 0,
        advanceBalance: r.advanceBalance
      })).sort((a, b) => a.flatNumber.localeCompare(b.flatNumber)),
      incomeRecords: incomeRows.map((r) => ({
        id: r.id,
        receiptNumber: r.receiptNumber,
        source: r.source,
        flatNumber: r.flatNumber ?? void 0,
        residentName: r.residentName ?? void 0,
        amount: r.amount,
        baseAmount: r.baseAmount,
        lateFee: r.lateFee,
        paymentMode: r.paymentMode,
        transactionRef: r.transactionRef,
        paymentDate: r.paymentDate,
        financialMonth: r.financialMonth,
        financialYear: r.financialYear,
        recordedBy: r.recordedBy,
        remarks: r.remarks ?? void 0
      })),
      expenseRecords: expenseRows.map((e) => ({
        id: e.id,
        voucherNumber: e.voucherNumber,
        category: e.category,
        vendorName: e.vendorName,
        vendorContact: e.vendorContact,
        invoiceNumber: e.invoiceNumber,
        amount: e.amount,
        paymentDate: e.paymentDate,
        financialMonth: e.financialMonth,
        financialYear: e.financialYear,
        paymentMode: e.paymentMode,
        transactionRef: e.transactionRef,
        approvedBy: e.approvedBy,
        status: e.status,
        budgetAllocationCategory: e.budgetAllocationCategory,
        remarks: e.remarks,
        invoiceDetails: e.invoiceDetailsJson ?? void 0
      })),
      auditLogs: auditRows.map((a) => ({
        id: a.id,
        timestamp: a.timestamp,
        action: a.action,
        operatorName: a.operatorName,
        operatorRole: a.operatorRole,
        targetReference: a.targetReference,
        details: a.details
      })),
      reportHistory: reportRows.map((r) => ({
        id: r.id,
        generatedAt: r.generatedAt,
        reportType: r.reportType,
        periodLabel: r.periodLabel,
        generatedBy: r.generatedBy,
        format: r.format
      })),
      exportHistory: exportRows.map((e) => ({
        id: e.id,
        exportedAt: e.exportedAt,
        module: e.module,
        format: e.format,
        recordCount: e.recordCount,
        exportedBy: e.exportedBy
      })),
      inquiries: inquiryRows.map((i) => ({
        id: i.id,
        flatNumber: i.flatNumber,
        residentName: i.residentName,
        subject: i.subject,
        category: i.category,
        message: i.message,
        createdAt: i.createdAt,
        status: i.status,
        response: i.response ?? void 0,
        respondedBy: i.respondedBy ?? void 0,
        respondedAt: i.respondedAt ?? void 0
      })),
      monthlyTrends: s.monthlyTrendsJson
    };
  } catch (error) {
    console.error("getSocietyFullState failed:", error);
    throw new Error("Unable to load society financial records.", { cause: error });
  }
}
async function createSocietyWorkspace(payload, operator) {
  try {
    await ensureSeeded();
    const id = `soc-${Date.now()}`;
    const units = Math.max(8, Math.min(500, Number(payload.totalUnits) || 24));
    const rate = Math.max(1, Number(payload.maintenancePerSqFt) || 3);
    const city = payload.city.trim();
    const regNo = payload.registrationNumber.trim().toUpperCase();
    const newResidents = INITIAL_RESIDENTS.slice(0, units).map((r, idx) => ({
      ...r,
      id: `${id}-res-${idx + 1}`,
      monthlyMaintenance: Math.round(r.sqFt * rate),
      outstandingDues: idx % 9 === 0 ? Math.round(r.sqFt * rate) : 0,
      paymentStatus: idx % 9 === 0 ? "PENDING" : "PAID"
    }));
    const newSocietyInfo = {
      id,
      name: payload.name.trim(),
      registrationNumber: regNo,
      address: payload.address?.trim() || "Main Residential Avenue",
      city,
      pincode: payload.pincode?.trim() || "560001",
      totalUnits: units,
      financialYear: "FY 2025-26",
      establishedYear: (/* @__PURE__ */ new Date()).getFullYear(),
      presidentName: operator.name,
      secretaryName: "Committee Secretary",
      treasurerName: operator.name,
      internalAuditorName: "Certified Statutory Auditor",
      maintenancePerSqFt: rate,
      defaultDueDayOfMonth: 10,
      lateFeePerMonth: 250
    };
    await db.transaction(async (tx) => {
      await insertSocietyBundle(tx, {
        societyInfo: newSocietyInfo,
        bankAccounts: [
          {
            id: `${id}-bank-op`,
            bankName: "Operating Current Account",
            accountType: "OPERATING",
            accountNumberMasked: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u20221001",
            ifscCode: "HDFC0001001",
            branch: city,
            currentBalance: 25e4,
            interestRate: "3.5% p.a."
          },
          {
            id: `${id}-bank-res`,
            bankName: "Reserve & Sinking FD Account",
            accountType: "RESERVE_FD",
            accountNumberMasked: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u20222002",
            ifscCode: "SBIN0002002",
            branch: city,
            currentBalance: 5e5,
            interestRate: "7.1% p.a."
          }
        ],
        budgetCategories: INITIAL_BUDGET_CATEGORIES.slice(0, 6).map((c, idx) => ({
          ...c,
          id: `${id}-cat-${idx + 1}`,
          allocatedAnnualBudget: Math.round(c.allocatedAnnualBudget * (units / 120)),
          monthlyAverageBudget: Math.round(c.allocatedAnnualBudget * (units / 120) / 12),
          spentToDate: 0
        })),
        incomeCategories: INITIAL_INCOME_CATEGORIES,
        residents: newResidents,
        incomeRecords: [],
        expenseRecords: [],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: formatTimestamp(),
            action: "MANAGE_CATEGORY",
            operatorName: operator.name,
            operatorRole: operator.role,
            targetReference: regNo,
            details: `Registered new housing society workspace "${newSocietyInfo.name}" with ${units} units.`
          }
        ],
        reportHistory: [],
        exportHistory: [],
        inquiries: [],
        monthlyTrends: HISTORICAL_MONTHLY_DATA.map((m) => ({
          ...m,
          income: Math.round(m.income * (units / 120)),
          expense: Math.round(m.expense * (units / 120)),
          surplus: Math.round(m.surplus * (units / 120))
        }))
      });
    });
    return {
      id: newSocietyInfo.id,
      name: newSocietyInfo.name,
      registrationNumber: newSocietyInfo.registrationNumber,
      city: newSocietyInfo.city,
      totalUnits: newSocietyInfo.totalUnits
    };
  } catch (error) {
    console.error("createSocietyWorkspace failed:", error);
    throw new Error("Unable to create housing society.", { cause: error });
  }
}
async function createIncomeRecord(societyId, payload, operator) {
  try {
    return await db.transaction(async (tx) => {
      const socRows = await tx.select().from(societies).where(eq(societies.id, societyId)).limit(1);
      if (!socRows.length) throw new Error("SOCIETY_NOT_FOUND");
      const soc = socRows[0];
      const existingCount = await tx.select({ id: incomeRecords.id }).from(incomeRecords).where(eq(incomeRecords.societyId, societyId));
      const totalAmount = payload.baseAmount + payload.lateFee;
      const prefix = soc.name.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase();
      const receiptNumber = `${prefix}-RCP-2026-${(existingCount.length + 322).toString().padStart(4, "0")}`;
      const recordId = `inc-${Date.now()}`;
      const newRecord = {
        id: recordId,
        receiptNumber,
        source: payload.source,
        flatNumber: payload.flatNumber,
        residentName: payload.residentName,
        amount: totalAmount,
        baseAmount: payload.baseAmount,
        lateFee: payload.lateFee,
        paymentMode: payload.paymentMode || "UPI",
        transactionRef: payload.transactionRef || `TXN-${Date.now().toString().slice(-6)}`,
        paymentDate: payload.paymentDate,
        financialMonth: payload.paymentDate.slice(0, 7),
        financialYear: soc.financialYear,
        recordedBy: `${operator.name} (${operator.role})`,
        remarks: payload.remarks || ""
      };
      await tx.insert(incomeRecords).values({
        id: newRecord.id,
        societyId,
        receiptNumber: newRecord.receiptNumber,
        source: newRecord.source,
        flatNumber: newRecord.flatNumber ?? null,
        residentName: newRecord.residentName ?? null,
        amount: newRecord.amount,
        baseAmount: newRecord.baseAmount,
        lateFee: newRecord.lateFee,
        paymentMode: newRecord.paymentMode,
        transactionRef: newRecord.transactionRef,
        paymentDate: newRecord.paymentDate,
        financialMonth: newRecord.financialMonth,
        financialYear: newRecord.financialYear,
        recordedBy: newRecord.recordedBy,
        remarks: newRecord.remarks ?? null
      });
      const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
      if (opBankRows.length) {
        await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance + totalAmount }).where(eq(bankAccounts.id, opBankRows[0].id));
      }
      if (newRecord.flatNumber) {
        const unitRows = await tx.select().from(residents).where(and(eq(residents.societyId, societyId), eq(residents.flatNumber, newRecord.flatNumber))).limit(1);
        if (unitRows.length) {
          const nextDues = Math.max(0, unitRows[0].outstandingDues - totalAmount);
          await tx.update(residents).set({
            outstandingDues: nextDues,
            paymentStatus: nextDues === 0 ? "PAID" : "PARTIAL",
            lastPaymentDate: newRecord.paymentDate
          }).where(eq(residents.id, unitRows[0].id));
        }
      }
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "CREATE_INCOME",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: receiptNumber,
        details: `Collected \u20B9${totalAmount.toLocaleString("en-IN")} (${newRecord.source}${newRecord.flatNumber ? ` - Flat ${newRecord.flatNumber}` : ""}) via ${newRecord.paymentMode}.`
      });
      return newRecord;
    });
  } catch (error) {
    if (error.message === "SOCIETY_NOT_FOUND") throw error;
    console.error("createIncomeRecord failed:", error);
    throw new Error("Unable to record income collection.", { cause: error });
  }
}
async function updateIncomeRecord(societyId, incomeId, payload, operator) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx.select().from(incomeRecords).where(and(eq(incomeRecords.societyId, societyId), eq(incomeRecords.id, incomeId))).limit(1);
      if (!rows.length) return null;
      const existing = rows[0];
      const nextBase = Number(payload.baseAmount ?? existing.baseAmount);
      const nextLate = Math.max(0, Number(payload.lateFee ?? existing.lateFee));
      const newAmount = nextBase + nextLate;
      const delta = newAmount - existing.amount;
      const nextDate = payload.paymentDate ? String(payload.paymentDate) : existing.paymentDate;
      const updated = await tx.update(incomeRecords).set({
        source: payload.source ? String(payload.source) : existing.source,
        baseAmount: nextBase,
        lateFee: nextLate,
        amount: newAmount,
        paymentMode: payload.paymentMode || existing.paymentMode,
        transactionRef: payload.transactionRef ? String(payload.transactionRef) : existing.transactionRef,
        paymentDate: nextDate,
        financialMonth: nextDate.slice(0, 7),
        remarks: payload.remarks !== void 0 ? String(payload.remarks) : existing.remarks
      }).where(eq(incomeRecords.id, existing.id)).returning();
      const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
      if (opBankRows.length) {
        await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance + delta }).where(eq(bankAccounts.id, opBankRows[0].id));
      }
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "UPDATE_INCOME",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: existing.receiptNumber,
        details: `Updated receipt ${existing.receiptNumber} amount to \u20B9${newAmount.toLocaleString("en-IN")} (${delta >= 0 ? "+" : ""}\u20B9${delta.toLocaleString("en-IN")}).`
      });
      const r = updated[0];
      return {
        id: r.id,
        receiptNumber: r.receiptNumber,
        source: r.source,
        flatNumber: r.flatNumber ?? void 0,
        residentName: r.residentName ?? void 0,
        amount: r.amount,
        baseAmount: r.baseAmount,
        lateFee: r.lateFee,
        paymentMode: r.paymentMode,
        transactionRef: r.transactionRef,
        paymentDate: r.paymentDate,
        financialMonth: r.financialMonth,
        financialYear: r.financialYear,
        recordedBy: r.recordedBy,
        remarks: r.remarks ?? void 0
      };
    });
  } catch (error) {
    console.error("updateIncomeRecord failed:", error);
    throw new Error("Unable to update income record.", { cause: error });
  }
}
async function deleteIncomeRecord(societyId, incomeId, operator) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx.select().from(incomeRecords).where(and(eq(incomeRecords.societyId, societyId), eq(incomeRecords.id, incomeId))).limit(1);
      if (!rows.length) return false;
      const removed = rows[0];
      await tx.delete(incomeRecords).where(eq(incomeRecords.id, removed.id));
      const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
      if (opBankRows.length) {
        await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance - removed.amount }).where(eq(bankAccounts.id, opBankRows[0].id));
      }
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "DELETE_INCOME",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: removed.receiptNumber,
        details: `Deleted income receipt \u20B9${removed.amount.toLocaleString("en-IN")} (${removed.source}) and reversed bank credit.`
      });
      return true;
    });
  } catch (error) {
    console.error("deleteIncomeRecord failed:", error);
    throw new Error("Unable to delete income record.", { cause: error });
  }
}
async function createExpenseRecord(societyId, body, uploadedFile, operator) {
  try {
    return await db.transaction(async (tx) => {
      const socRows = await tx.select().from(societies).where(eq(societies.id, societyId)).limit(1);
      if (!socRows.length) throw new Error("SOCIETY_NOT_FOUND");
      const soc = socRows[0];
      const existingCount = await tx.select({ id: expenseRecords.id }).from(expenseRecords).where(eq(expenseRecords.societyId, societyId));
      const amount = Number(body.amount);
      const status = body.status === "PENDING_APPROVAL" ? "PENDING_APPROVAL" : "APPROVED";
      const prefix = soc.name.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase();
      const voucherNumber = `${prefix}-EXP-2026-${(existingCount.length + 189).toString().padStart(4, "0")}`;
      const invoiceDetails = body.invoiceDetails ? { ...body.invoiceDetails, uploadedFile } : uploadedFile ? {
        invoiceNumber: String(body.invoiceNumber || voucherNumber),
        vendorName: String(body.vendorName),
        vendorGst: String(body.vendorGst || "N/A"),
        vendorAddress: "Registered Vendor Address",
        invoiceDate: String(body.paymentDate),
        dueDate: String(body.paymentDate),
        items: [{ description: String(body.remarks || body.category), quantity: 1, unitPrice: amount, total: amount }],
        subtotal: amount,
        taxAmount: 0,
        grandTotal: amount,
        verifiedBy: `Logged by ${operator.name}`,
        uploadedFile
      } : void 0;
      const newExpense = {
        id: `exp-${Date.now()}`,
        voucherNumber,
        category: String(body.category),
        vendorName: String(body.vendorName),
        vendorContact: String(body.vendorContact || ""),
        invoiceNumber: String(body.invoiceNumber || `INV-${Date.now().toString().slice(-4)}`),
        amount,
        paymentDate: String(body.paymentDate),
        financialMonth: String(body.paymentDate).slice(0, 7),
        financialYear: soc.financialYear,
        paymentMode: body.paymentMode || "NEFT",
        transactionRef: String(
          body.transactionRef || (status === "PENDING_APPROVAL" ? "PENDING-DISBURSAL" : `UTR-${Date.now().toString().slice(-8)}`)
        ),
        approvedBy: status === "APPROVED" ? `${operator.name} (${operator.role})` : "Awaiting Committee Approval",
        status,
        budgetAllocationCategory: String(body.category),
        remarks: String(body.remarks || ""),
        invoiceDetails
      };
      await tx.insert(expenseRecords).values({
        id: newExpense.id,
        societyId,
        voucherNumber: newExpense.voucherNumber,
        category: newExpense.category,
        vendorName: newExpense.vendorName,
        vendorContact: newExpense.vendorContact,
        invoiceNumber: newExpense.invoiceNumber,
        amount: newExpense.amount,
        paymentDate: newExpense.paymentDate,
        financialMonth: newExpense.financialMonth,
        financialYear: newExpense.financialYear,
        paymentMode: newExpense.paymentMode,
        transactionRef: newExpense.transactionRef,
        approvedBy: newExpense.approvedBy,
        status: newExpense.status,
        budgetAllocationCategory: newExpense.budgetAllocationCategory,
        remarks: newExpense.remarks,
        invoiceDetailsJson: newExpense.invoiceDetails ?? null
      });
      if (status === "APPROVED") {
        const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
        if (opBankRows.length) {
          await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance - amount }).where(eq(bankAccounts.id, opBankRows[0].id));
        }
        const catRows = await tx.select().from(budgetCategories).where(and(eq(budgetCategories.societyId, societyId), eq(budgetCategories.name, newExpense.category))).limit(1);
        if (catRows.length) {
          await tx.update(budgetCategories).set({ spentToDate: catRows[0].spentToDate + amount }).where(eq(budgetCategories.id, catRows[0].id));
        }
      }
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "CREATE_EXPENSE",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: voucherNumber,
        details: `Logged \u20B9${amount.toLocaleString("en-IN")} (${status}) for ${newExpense.category} to ${newExpense.vendorName}${uploadedFile ? ` [File: ${uploadedFile.fileName}]` : ""}.`
      });
      return newExpense;
    });
  } catch (error) {
    if (error.message === "SOCIETY_NOT_FOUND") throw error;
    console.error("createExpenseRecord failed:", error);
    throw new Error("Unable to save expense voucher.", { cause: error });
  }
}
async function updateExpenseRecord(societyId, expenseId, body, uploadedFile, operator) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx.select().from(expenseRecords).where(and(eq(expenseRecords.societyId, societyId), eq(expenseRecords.id, expenseId))).limit(1);
      if (!rows.length) return null;
      const existing = rows[0];
      const nextAmount = Number(body.amount ?? existing.amount);
      const oldAmount = existing.amount;
      const oldCategory = existing.category;
      const nextCategory = body.category ? String(body.category) : existing.category;
      const finalFile = uploadedFile ?? existing.invoiceDetailsJson?.uploadedFile;
      if (existing.status === "APPROVED") {
        const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
        if (opBankRows.length) {
          await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance + oldAmount - nextAmount }).where(eq(bankAccounts.id, opBankRows[0].id));
        }
        const oldCatRows = await tx.select().from(budgetCategories).where(and(eq(budgetCategories.societyId, societyId), eq(budgetCategories.name, oldCategory))).limit(1);
        if (oldCatRows.length) {
          await tx.update(budgetCategories).set({ spentToDate: Math.max(0, oldCatRows[0].spentToDate - oldAmount) }).where(eq(budgetCategories.id, oldCatRows[0].id));
        }
        const nextCatRows = await tx.select().from(budgetCategories).where(and(eq(budgetCategories.societyId, societyId), eq(budgetCategories.name, nextCategory))).limit(1);
        if (nextCatRows.length) {
          await tx.update(budgetCategories).set({ spentToDate: nextCatRows[0].spentToDate + nextAmount }).where(eq(budgetCategories.id, nextCatRows[0].id));
        }
      }
      const nextDate = body.paymentDate ? String(body.paymentDate) : existing.paymentDate;
      const nextInvNo = body.invoiceNumber ? String(body.invoiceNumber) : existing.invoiceNumber;
      const nextVendor = body.vendorName ? String(body.vendorName) : existing.vendorName;
      const nextInvoiceDetails = body.invoiceDetails ? { ...body.invoiceDetails, uploadedFile: finalFile } : existing.invoiceDetailsJson ? {
        ...existing.invoiceDetailsJson,
        invoiceNumber: nextInvNo,
        vendorName: nextVendor,
        grandTotal: nextAmount,
        uploadedFile: finalFile
      } : null;
      const updatedRows = await tx.update(expenseRecords).set({
        category: nextCategory,
        budgetAllocationCategory: nextCategory,
        vendorName: nextVendor,
        vendorContact: body.vendorContact !== void 0 ? String(body.vendorContact) : existing.vendorContact,
        invoiceNumber: nextInvNo,
        amount: nextAmount,
        paymentDate: nextDate,
        financialMonth: nextDate.slice(0, 7),
        paymentMode: body.paymentMode || existing.paymentMode,
        transactionRef: body.transactionRef ? String(body.transactionRef) : existing.transactionRef,
        remarks: body.remarks !== void 0 ? String(body.remarks) : existing.remarks,
        invoiceDetailsJson: nextInvoiceDetails
      }).where(eq(expenseRecords.id, existing.id)).returning();
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "UPDATE_EXPENSE",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: existing.voucherNumber,
        details: `Edited expense ${existing.voucherNumber}: \u20B9${oldAmount.toLocaleString("en-IN")} \u2192 \u20B9${nextAmount.toLocaleString("en-IN")} (${nextCategory}).`
      });
      const e = updatedRows[0];
      return {
        id: e.id,
        voucherNumber: e.voucherNumber,
        category: e.category,
        vendorName: e.vendorName,
        vendorContact: e.vendorContact,
        invoiceNumber: e.invoiceNumber,
        amount: e.amount,
        paymentDate: e.paymentDate,
        financialMonth: e.financialMonth,
        financialYear: e.financialYear,
        paymentMode: e.paymentMode,
        transactionRef: e.transactionRef,
        approvedBy: e.approvedBy,
        status: e.status,
        budgetAllocationCategory: e.budgetAllocationCategory,
        remarks: e.remarks,
        invoiceDetails: e.invoiceDetailsJson ?? void 0
      };
    });
  } catch (error) {
    console.error("updateExpenseRecord failed:", error);
    throw new Error("Unable to update expense voucher.", { cause: error });
  }
}
async function updateExpenseStatus(societyId, expenseId, nextStatus, operator) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx.select().from(expenseRecords).where(and(eq(expenseRecords.societyId, societyId), eq(expenseRecords.id, expenseId))).limit(1);
      if (!rows.length) return null;
      const existing = rows[0];
      const prevStatus = existing.status;
      if (prevStatus !== "APPROVED" && nextStatus === "APPROVED") {
        const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
        if (opBankRows.length) {
          await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance - existing.amount }).where(eq(bankAccounts.id, opBankRows[0].id));
        }
        const catRows = await tx.select().from(budgetCategories).where(and(eq(budgetCategories.societyId, societyId), eq(budgetCategories.name, existing.category))).limit(1);
        if (catRows.length) {
          await tx.update(budgetCategories).set({ spentToDate: catRows[0].spentToDate + existing.amount }).where(eq(budgetCategories.id, catRows[0].id));
        }
      } else if (prevStatus === "APPROVED" && nextStatus !== "APPROVED") {
        const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
        if (opBankRows.length) {
          await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance + existing.amount }).where(eq(bankAccounts.id, opBankRows[0].id));
        }
        const catRows = await tx.select().from(budgetCategories).where(and(eq(budgetCategories.societyId, societyId), eq(budgetCategories.name, existing.category))).limit(1);
        if (catRows.length) {
          await tx.update(budgetCategories).set({ spentToDate: Math.max(0, catRows[0].spentToDate - existing.amount) }).where(eq(budgetCategories.id, catRows[0].id));
        }
      }
      const nextTxn = nextStatus === "APPROVED" && existing.transactionRef === "PENDING-DISBURSAL" ? `NEFT/HDFC/${Date.now().toString().slice(-9)}` : existing.transactionRef;
      const nextApprovedBy = nextStatus === "APPROVED" ? `${operator.name} (${operator.role})` : nextStatus === "REJECTED" ? `Rejected by ${operator.name}` : "Awaiting Committee Approval";
      const updatedRows = await tx.update(expenseRecords).set({
        status: nextStatus,
        transactionRef: nextTxn,
        approvedBy: nextApprovedBy
      }).where(eq(expenseRecords.id, existing.id)).returning();
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "APPROVE_EXPENSE",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: existing.voucherNumber,
        details: `Changed voucher ${existing.voucherNumber} status from ${prevStatus} to ${nextStatus}.`
      });
      const e = updatedRows[0];
      return {
        id: e.id,
        voucherNumber: e.voucherNumber,
        category: e.category,
        vendorName: e.vendorName,
        vendorContact: e.vendorContact,
        invoiceNumber: e.invoiceNumber,
        amount: e.amount,
        paymentDate: e.paymentDate,
        financialMonth: e.financialMonth,
        financialYear: e.financialYear,
        paymentMode: e.paymentMode,
        transactionRef: e.transactionRef,
        approvedBy: e.approvedBy,
        status: e.status,
        budgetAllocationCategory: e.budgetAllocationCategory,
        remarks: e.remarks,
        invoiceDetails: e.invoiceDetailsJson ?? void 0
      };
    });
  } catch (error) {
    console.error("updateExpenseStatus failed:", error);
    throw new Error("Unable to update expense approval status.", { cause: error });
  }
}
async function deleteExpenseRecord(societyId, expenseId, reason, operator) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx.select().from(expenseRecords).where(and(eq(expenseRecords.societyId, societyId), eq(expenseRecords.id, expenseId))).limit(1);
      if (!rows.length) return false;
      const target = rows[0];
      await tx.delete(expenseRecords).where(eq(expenseRecords.id, target.id));
      if (target.status === "APPROVED") {
        const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
        if (opBankRows.length) {
          await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance + target.amount }).where(eq(bankAccounts.id, opBankRows[0].id));
        }
        const catRows = await tx.select().from(budgetCategories).where(and(eq(budgetCategories.societyId, societyId), eq(budgetCategories.name, target.category))).limit(1);
        if (catRows.length) {
          await tx.update(budgetCategories).set({ spentToDate: Math.max(0, catRows[0].spentToDate - target.amount) }).where(eq(budgetCategories.id, catRows[0].id));
        }
      }
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "DELETE_EXPENSE",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: target.voucherNumber,
        details: `Deleted expense voucher \u20B9${target.amount.toLocaleString("en-IN")} (${target.category}). Reason: ${reason}.`
      });
      return true;
    });
  } catch (error) {
    console.error("deleteExpenseRecord failed:", error);
    throw new Error("Unable to delete expense voucher.", { cause: error });
  }
}
async function addFinancialCategory(societyId, payload, operator) {
  try {
    const cleanName = payload.name.trim();
    if (payload.type === "INCOME") {
      const existing2 = await db.select().from(incomeCategories).where(eq(incomeCategories.societyId, societyId));
      if (existing2.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
        throw new Error("DUPLICATE_CATEGORY");
      }
      const cat2 = {
        id: `${societyId}-inc-cat-${Date.now()}`,
        name: cleanName,
        description: (payload.description || "Society income source").trim()
      };
      await db.insert(incomeCategories).values({ ...cat2, societyId });
      await db.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "MANAGE_CATEGORY",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: cleanName,
        details: `Created new income category "${cleanName}".`
      });
      return { category: cat2, type: "INCOME" };
    }
    const existing = await db.select().from(budgetCategories).where(eq(budgetCategories.societyId, societyId));
    if (existing.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
      throw new Error("DUPLICATE_CATEGORY");
    }
    const budget = Math.max(0, Number(payload.allocatedAnnualBudget) || 12e4);
    const cat = {
      id: `${societyId}-cat-${Date.now()}`,
      name: cleanName,
      allocatedAnnualBudget: budget,
      monthlyAverageBudget: Math.round(budget / 12),
      spentToDate: 0,
      description: (payload.description || "Society expenditure head").trim()
    };
    await db.insert(budgetCategories).values({ ...cat, societyId });
    await db.insert(auditLogs).values({
      id: `aud-${Date.now()}`,
      societyId,
      timestamp: formatTimestamp(),
      action: "MANAGE_CATEGORY",
      operatorName: operator.name,
      operatorRole: operator.role,
      targetReference: cleanName,
      details: `Added expense category "${cleanName}" with annual budget \u20B9${budget.toLocaleString("en-IN")}.`
    });
    return { category: cat, type: "EXPENSE" };
  } catch (error) {
    if (error.message === "DUPLICATE_CATEGORY") throw error;
    console.error("addFinancialCategory failed:", error);
    throw new Error("Unable to create category.", { cause: error });
  }
}
async function updateFinancialCategory(societyId, categoryId, payload, operator) {
  try {
    if (payload.type === "INCOME") {
      const rows2 = await db.select().from(incomeCategories).where(and(eq(incomeCategories.societyId, societyId), eq(incomeCategories.id, categoryId))).limit(1);
      if (!rows2.length) return null;
      const updated2 = await db.update(incomeCategories).set({
        name: payload.name ? payload.name.trim() : rows2[0].name,
        description: payload.description !== void 0 ? payload.description.trim() : rows2[0].description
      }).where(eq(incomeCategories.id, categoryId)).returning();
      return updated2[0];
    }
    const rows = await db.select().from(budgetCategories).where(and(eq(budgetCategories.societyId, societyId), eq(budgetCategories.id, categoryId))).limit(1);
    if (!rows.length) return null;
    const existing = rows[0];
    const nextBudget = Number(payload.allocatedAnnualBudget);
    const finalBudget = Number.isFinite(nextBudget) && nextBudget > 0 ? nextBudget : existing.allocatedAnnualBudget;
    const nextName = payload.name?.trim() || existing.name;
    const updated = await db.update(budgetCategories).set({
      name: nextName,
      description: payload.description !== void 0 ? payload.description.trim() : existing.description,
      allocatedAnnualBudget: finalBudget,
      monthlyAverageBudget: Math.round(finalBudget / 12)
    }).where(eq(budgetCategories.id, categoryId)).returning();
    await db.insert(auditLogs).values({
      id: `aud-${Date.now()}`,
      societyId,
      timestamp: formatTimestamp(),
      action: "UPDATE_BUDGET",
      operatorName: operator.name,
      operatorRole: operator.role,
      targetReference: nextName,
      details: `Updated "${nextName}" annual budget from \u20B9${existing.allocatedAnnualBudget.toLocaleString(
        "en-IN"
      )} to \u20B9${finalBudget.toLocaleString("en-IN")}.`
    });
    return updated[0];
  } catch (error) {
    console.error("updateFinancialCategory failed:", error);
    throw new Error("Unable to update category.", { cause: error });
  }
}
async function deleteFinancialCategory(societyId, categoryId, type, operator) {
  try {
    if (type === "INCOME") {
      const rows2 = await db.select().from(incomeCategories).where(and(eq(incomeCategories.societyId, societyId), eq(incomeCategories.id, categoryId))).limit(1);
      if (!rows2.length) return false;
      await db.delete(incomeCategories).where(eq(incomeCategories.id, categoryId));
      await db.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "MANAGE_CATEGORY",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: rows2[0].name,
        details: `Removed income category "${rows2[0].name}".`
      });
      return true;
    }
    const rows = await db.select().from(budgetCategories).where(and(eq(budgetCategories.societyId, societyId), eq(budgetCategories.id, categoryId))).limit(1);
    if (!rows.length) return false;
    await db.delete(budgetCategories).where(eq(budgetCategories.id, categoryId));
    await db.insert(auditLogs).values({
      id: `aud-${Date.now()}`,
      societyId,
      timestamp: formatTimestamp(),
      action: "MANAGE_CATEGORY",
      operatorName: operator.name,
      operatorRole: operator.role,
      targetReference: rows[0].name,
      details: `Removed expense category "${rows[0].name}".`
    });
    return true;
  } catch (error) {
    console.error("deleteFinancialCategory failed:", error);
    throw new Error("Unable to delete category.", { cause: error });
  }
}
async function recordResidentPayment(societyId, flatNumber, payload, operator) {
  try {
    return await db.transaction(async (tx) => {
      const socRows = await tx.select().from(societies).where(eq(societies.id, societyId)).limit(1);
      if (!socRows.length) return null;
      const soc = socRows[0];
      const unitRows = await tx.select().from(residents).where(and(eq(residents.societyId, societyId), eq(residents.flatNumber, flatNumber))).limit(1);
      if (!unitRows.length) return null;
      const resUnit = unitRows[0];
      const existingCount = await tx.select({ id: incomeRecords.id }).from(incomeRecords).where(eq(incomeRecords.societyId, societyId));
      const paymentDate = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      const prefix = soc.name.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase();
      const receiptNumber = `${prefix}-RCP-2026-${(existingCount.length + 322).toString().padStart(4, "0")}`;
      const newRecord = {
        id: `inc-${Date.now()}`,
        receiptNumber,
        source: "Maintenance Fee",
        flatNumber,
        residentName: resUnit.tenantName || resUnit.ownerName,
        amount: payload.amount,
        baseAmount: payload.amount,
        lateFee: 0,
        paymentMode: payload.paymentMode || "UPI",
        transactionRef: payload.transactionRef || `PAY/${Date.now().toString().slice(-8)}/HDFC`,
        paymentDate,
        financialMonth: "2026-03",
        financialYear: soc.financialYear,
        recordedBy: `${operator.name} (${operator.role})`,
        remarks: `Online payment for Unit ${flatNumber} maintenance dues`
      };
      await tx.insert(incomeRecords).values({
        id: newRecord.id,
        societyId,
        receiptNumber: newRecord.receiptNumber,
        source: newRecord.source,
        flatNumber: newRecord.flatNumber ?? null,
        residentName: newRecord.residentName ?? null,
        amount: newRecord.amount,
        baseAmount: newRecord.baseAmount,
        lateFee: newRecord.lateFee,
        paymentMode: newRecord.paymentMode,
        transactionRef: newRecord.transactionRef,
        paymentDate: newRecord.paymentDate,
        financialMonth: newRecord.financialMonth,
        financialYear: newRecord.financialYear,
        recordedBy: newRecord.recordedBy,
        remarks: newRecord.remarks ?? null
      });
      const opBankRows = await tx.select().from(bankAccounts).where(and(eq(bankAccounts.societyId, societyId), eq(bankAccounts.accountType, "OPERATING"))).limit(1);
      if (opBankRows.length) {
        await tx.update(bankAccounts).set({ currentBalance: opBankRows[0].currentBalance + payload.amount }).where(eq(bankAccounts.id, opBankRows[0].id));
      }
      const nextDues = Math.max(0, resUnit.outstandingDues - payload.amount);
      await tx.update(residents).set({
        outstandingDues: nextDues,
        paymentStatus: nextDues === 0 ? "PAID" : "PARTIAL",
        lastPaymentDate: paymentDate
      }).where(eq(residents.id, resUnit.id));
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: formatTimestamp(),
        action: "CREATE_INCOME",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: receiptNumber,
        details: `Received \u20B9${payload.amount.toLocaleString("en-IN")} online payment for Flat ${flatNumber} via ${newRecord.paymentMode}.`
      });
      return newRecord;
    });
  } catch (error) {
    console.error("recordResidentPayment failed:", error);
    throw new Error("Unable to process resident dues payment.", { cause: error });
  }
}
async function logDuesReminder(societyId, flatNumber, channel, operator) {
  try {
    await db.insert(auditLogs).values({
      id: `aud-${Date.now()}`,
      societyId,
      timestamp: formatTimestamp(),
      action: "SEND_REMINDER",
      operatorName: operator.name,
      operatorRole: operator.role,
      targetReference: `Flat ${flatNumber}`,
      details: `Dispatched payment demand notice via ${channel} to resident of Flat ${flatNumber}.`
    });
  } catch (error) {
    console.error("logDuesReminder failed:", error);
    throw new Error("Unable to record payment reminder.", { cause: error });
  }
}
async function createResidentInquiry(societyId, payload) {
  try {
    const newInquiry = {
      id: `inq-${Date.now()}`,
      flatNumber: payload.flatNumber,
      residentName: payload.residentName,
      subject: payload.subject,
      category: payload.category || "EXPENSE_CLARIFICATION",
      message: payload.message,
      createdAt: formatTimestamp(),
      status: "PENDING"
    };
    await db.insert(inquiries).values({ ...newInquiry, societyId });
    return newInquiry;
  } catch (error) {
    console.error("createResidentInquiry failed:", error);
    throw new Error("Unable to submit financial inquiry.", { cause: error });
  }
}
async function respondToResidentInquiry(societyId, inquiryId, responseText, operator) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx.select().from(inquiries).where(and(eq(inquiries.societyId, societyId), eq(inquiries.id, inquiryId))).limit(1);
      if (!rows.length) return null;
      const existing = rows[0];
      const respondedAt = formatTimestamp();
      const respondedBy = `${operator.name} (${operator.role})`;
      const updated = await tx.update(inquiries).set({
        response: responseText,
        status: "RESOLVED",
        respondedBy,
        respondedAt
      }).where(eq(inquiries.id, existing.id)).returning();
      await tx.insert(auditLogs).values({
        id: `aud-${Date.now()}`,
        societyId,
        timestamp: respondedAt,
        action: "INQUIRY_RESPONSE",
        operatorName: operator.name,
        operatorRole: operator.role,
        targetReference: `Flat ${existing.flatNumber}`,
        details: `Responded to resident inquiry "${existing.subject}" from Flat ${existing.flatNumber}.`
      });
      const i = updated[0];
      return {
        id: i.id,
        flatNumber: i.flatNumber,
        residentName: i.residentName,
        subject: i.subject,
        category: i.category,
        message: i.message,
        createdAt: i.createdAt,
        status: i.status,
        response: i.response ?? void 0,
        respondedBy: i.respondedBy ?? void 0,
        respondedAt: i.respondedAt ?? void 0
      };
    });
  } catch (error) {
    console.error("respondToResidentInquiry failed:", error);
    throw new Error("Unable to save inquiry response.", { cause: error });
  }
}
async function insertReportHistory(societyId, payload, operator) {
  try {
    const entry = {
      id: `rep-${Date.now()}`,
      generatedAt: formatTimestamp(),
      reportType: payload.reportType || "ANNUAL",
      periodLabel: payload.periodLabel || "FY 2025-26",
      generatedBy: `${operator.name} (${operator.role})`,
      format: payload.format || "PDF / Print"
    };
    await db.insert(reportHistory).values({ ...entry, societyId });
    await db.insert(auditLogs).values({
      id: `aud-${Date.now()}`,
      societyId,
      timestamp: formatTimestamp(),
      action: "GENERATE_REPORT",
      operatorName: operator.name,
      operatorRole: operator.role,
      targetReference: entry.periodLabel,
      details: `Generated ${entry.reportType} financial report (${entry.periodLabel}) in ${entry.format} format.`
    });
    return entry;
  } catch (error) {
    console.error("insertReportHistory failed:", error);
    throw new Error("Unable to log report generation.", { cause: error });
  }
}
async function insertExportHistory(societyId, payload, operator) {
  try {
    const entry = {
      id: `exp-hist-${Date.now()}`,
      exportedAt: formatTimestamp(),
      module: payload.module || "Income",
      format: payload.format || "CSV",
      recordCount: Number(payload.recordCount) || 0,
      exportedBy: operator.name
    };
    await db.insert(exportHistory).values({ ...entry, societyId });
    await db.insert(auditLogs).values({
      id: `aud-${Date.now()}`,
      societyId,
      timestamp: formatTimestamp(),
      action: "EXPORT_DATA",
      operatorName: operator.name,
      operatorRole: operator.role,
      targetReference: `${entry.module} (${entry.format})`,
      details: `Exported ${entry.recordCount} records from ${entry.module} module as ${entry.format}.`
    });
    return entry;
  } catch (error) {
    console.error("insertExportHistory failed:", error);
    throw new Error("Unable to log data export.", { cause: error });
  }
}
async function resetSocietyToSeed(societyId) {
  try {
    const isEmerald = societyId === INITIAL_SOCIETY_INFO.id;
    const isSilver = societyId === SECOND_SOCIETY_SEED.societyInfo.id;
    if (!isEmerald && !isSilver) return false;
    await db.transaction(async (tx) => {
      await tx.delete(societies).where(eq(societies.id, societyId));
      if (isEmerald) {
        await insertSocietyBundle(tx, {
          societyInfo: INITIAL_SOCIETY_INFO,
          bankAccounts: INITIAL_BANK_ACCOUNTS,
          budgetCategories: INITIAL_BUDGET_CATEGORIES,
          incomeCategories: INITIAL_INCOME_CATEGORIES,
          residents: INITIAL_RESIDENTS,
          incomeRecords: INITIAL_INCOME_RECORDS,
          expenseRecords: INITIAL_EXPENSE_RECORDS,
          auditLogs: INITIAL_AUDIT_LOGS,
          reportHistory: INITIAL_REPORT_HISTORY,
          exportHistory: INITIAL_EXPORT_HISTORY,
          inquiries: INITIAL_INQUIRIES,
          monthlyTrends: HISTORICAL_MONTHLY_DATA
        });
      } else {
        await insertSocietyBundle(tx, {
          ...SECOND_SOCIETY_SEED,
          incomeCategories: INITIAL_INCOME_CATEGORIES,
          auditLogs: [
            {
              id: "so-aud-1",
              timestamp: "2026-03-06 10:30:00",
              action: "CREATE_EXPENSE",
              operatorName: "Suresh Bhosale",
              operatorRole: "TREASURER",
              targetReference: "SOR-EXP-2026-0041",
              details: "Approved March 2026 security deployment invoice (\u20B959,000) for Silver Oak Residency."
            }
          ],
          reportHistory: [],
          exportHistory: [],
          inquiries: [],
          monthlyTrends: HISTORICAL_MONTHLY_DATA.map((m) => ({
            ...m,
            income: Math.round(m.income * 0.4),
            expense: Math.round(m.expense * 0.4),
            surplus: Math.round(m.surplus * 0.4)
          }))
        });
      }
    });
    return true;
  } catch (error) {
    console.error("resetSocietyToSeed failed:", error);
    throw new Error("Unable to reset society records.", { cause: error });
  }
}
export {
  addFinancialCategory,
  createExpenseRecord,
  createIncomeRecord,
  createLocalResidentUser,
  createResidentInquiry,
  createSocietyWorkspace,
  deleteExpenseRecord,
  deleteFinancialCategory,
  deleteIncomeRecord,
  ensureSeeded,
  findUserByEmail,
  findUserByUid,
  formatTimestamp,
  getSocietyFullState,
  insertExportHistory,
  insertReportHistory,
  listSocietySummaries,
  listUsers,
  logDuesReminder,
  recordResidentPayment,
  resetSocietyToSeed,
  respondToResidentInquiry,
  setUserPasswordHash,
  updateExpenseRecord,
  updateExpenseStatus,
  updateFinancialCategory,
  updateIncomeRecord
};
