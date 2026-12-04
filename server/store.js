import fs from "fs";
import path from "path";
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
} from "../src/data/initialData.js";
const DATA_DIR = path.resolve(process.cwd(), "data");
const STORE_PATH = path.resolve(DATA_DIR, "society-store.json");
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error("Invalid store path configuration");
}
function createInitialStore() {
  const emeraldData = {
    societyInfo: structuredClone(INITIAL_SOCIETY_INFO),
    bankAccounts: structuredClone(INITIAL_BANK_ACCOUNTS),
    budgetCategories: structuredClone(INITIAL_BUDGET_CATEGORIES),
    incomeCategories: structuredClone(INITIAL_INCOME_CATEGORIES),
    residents: structuredClone(INITIAL_RESIDENTS),
    incomeRecords: structuredClone(INITIAL_INCOME_RECORDS),
    expenseRecords: structuredClone(INITIAL_EXPENSE_RECORDS),
    auditLogs: structuredClone(INITIAL_AUDIT_LOGS),
    reportHistory: structuredClone(INITIAL_REPORT_HISTORY),
    exportHistory: structuredClone(INITIAL_EXPORT_HISTORY),
    inquiries: structuredClone(INITIAL_INQUIRIES),
    monthlyTrends: structuredClone(HISTORICAL_MONTHLY_DATA)
  };
  const silverOakData = {
    societyInfo: structuredClone(SECOND_SOCIETY_SEED.societyInfo),
    bankAccounts: structuredClone(SECOND_SOCIETY_SEED.bankAccounts),
    budgetCategories: structuredClone(SECOND_SOCIETY_SEED.budgetCategories),
    incomeCategories: structuredClone(INITIAL_INCOME_CATEGORIES),
    residents: structuredClone(SECOND_SOCIETY_SEED.residents),
    incomeRecords: structuredClone(SECOND_SOCIETY_SEED.incomeRecords),
    expenseRecords: structuredClone(SECOND_SOCIETY_SEED.expenseRecords),
    auditLogs: [
      {
        id: "so-aud-1",
        timestamp: "2026-03-15 10:15:00",
        action: "CREATE_INCOME",
        operatorName: "Suresh Bhosale",
        operatorRole: "TREASURER",
        targetReference: "SOR-RCP-2026-0102",
        details: "Credited quarterly Bank of Maharashtra Reserve FD interest \u20B928,875."
      }
    ],
    reportHistory: [],
    exportHistory: [],
    inquiries: [],
    monthlyTrends: HISTORICAL_MONTHLY_DATA.map((m) => ({
      ...m,
      income: Math.round(m.income * 0.42),
      expense: Math.round(m.expense * 0.41),
      surplus: Math.round(m.income * 0.42) - Math.round(m.expense * 0.41)
    }))
  };
  const users = [
    ...DEMO_USERS.map((u) => ({ ...u })),
    {
      id: "user-silveroak-treasurer",
      name: "Suresh Bhosale",
      role: "TREASURER",
      societyId: "soc-silver-oak",
      email: "treasurer@silveroakrwa.org",
      phone: "+91 98220 33190"
    }
  ];
  return {
    users,
    societies: {
      [emeraldData.societyInfo.id]: emeraldData,
      [silverOakData.societyInfo.id]: silverOakData
    }
  };
}
let cachedStore = null;
function getStore() {
  if (cachedStore) return cachedStore;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && parsed.societies && Array.isArray(parsed.users)) {
        cachedStore = parsed;
        return cachedStore;
      }
    }
  } catch (err) {
    console.error("Failed to read store from disk, initializing fresh store:", err);
  }
  cachedStore = createInitialStore();
  saveStore(cachedStore);
  return cachedStore;
}
function saveStore(store) {
  cachedStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = path.resolve(DATA_DIR, `society-store.${Date.now()}.tmp`);
    if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
      throw new Error("Invalid temp store path");
    }
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), "utf8");
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error("Failed to persist store to disk:", err);
  }
}
function formatTimestamp(date = /* @__PURE__ */ new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}:${pad(date.getSeconds())}`;
}
export {
  createInitialStore,
  formatTimestamp,
  getStore,
  saveStore
};
