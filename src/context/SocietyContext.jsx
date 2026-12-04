import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from "react";
import { signInWithPopup, signOut } from "firebase/auth";
import { auth, googleAuthProvider } from "../lib/firebase";
import { INITIAL_SOCIETY_INFO, HISTORICAL_MONTHLY_DATA } from "../data/initialData";
const SocietyContext = createContext(void 0);
const API_BASE_URL = (import.meta.env?.VITE_API_URL || "").trim().replace(/\/+$/, "");
function resolveApiUrl(path) {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${API_BASE_URL}${path}`;
}
function parseFilenameFromHeader(disposition, fallback) {
  if (!disposition) return fallback;
  const match = disposition.match(/filename="?([^"]+)"?/i);
  return match?.[1] || fallback;
}
function triggerBrowserBlobDownload(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1e3);
}
const SocietyProvider = ({ children }) => {
  const [authToken, setAuthToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isFirebaseSession, setIsFirebaseSession] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const tokenRef = useRef(null);
  const userRef = useRef(null);
  const isFirebaseAuthRef = useRef(false);
  tokenRef.current = authToken;
  userRef.current = currentUser;
  isFirebaseAuthRef.current = isFirebaseSession;
  const [authStatus, setAuthStatus] = useState(null);
  const [societies, setSocieties] = useState([]);
  const [activeSocietyId, setActiveSocietyId] = useState("soc-emerald-greens");
  const [isLoadingState, setIsLoadingState] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [societyInfo, setSocietyInfo] = useState(INITIAL_SOCIETY_INFO);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [budgetCategories, setBudgetCategories] = useState([]);
  const [incomeCategories, setIncomeCategories] = useState([]);
  const [residents, setResidents] = useState([]);
  const [incomeRecords, setIncomeRecords] = useState([]);
  const [expenseRecords, setExpenseRecords] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [reportHistory, setReportHistory] = useState([]);
  const [exportHistory, setExportHistory] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [baseMonthlyTrends, setBaseMonthlyTrends] = useState(HISTORICAL_MONTHLY_DATA);
  const refreshExpiredToken = useCallback(async () => {
    if (isFirebaseAuthRef.current && auth.currentUser) {
      try {
        const freshIdToken = await auth.currentUser.getIdToken(true);
        tokenRef.current = freshIdToken;
        setAuthToken(freshIdToken);
        return freshIdToken;
      } catch {
      }
    }
    const sessionRes = await fetch(resolveApiUrl("/api/auth/session"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: userRef.current?.id || "user-treasurer" })
    });
    if (sessionRes.ok) {
      const sessionData = await sessionRes.json();
      if (sessionData.token) {
        isFirebaseAuthRef.current = false;
        setIsFirebaseSession(false);
        tokenRef.current = sessionData.token;
        userRef.current = sessionData.user;
        setAuthToken(sessionData.token);
        setCurrentUser(sessionData.user);
        return sessionData.token;
      }
    }
    return null;
  }, []);
  const apiFetch = useCallback(
    async (url, options = {}, tokenOverride) => {
      const makeRequest = async (tok) => {
        const headers = {
          "Content-Type": "application/json",
          ...options.headers
        };
        if (tok) {
          headers["Authorization"] = `Bearer ${tok}`;
        }
        return fetch(resolveApiUrl(url), { ...options, headers });
      };
      const initialToken = tokenOverride !== void 0 ? tokenOverride : tokenRef.current;
      let res = await makeRequest(initialToken);
      if (res.status === 401 && !url.startsWith("/api/auth/")) {
        const refreshed = await refreshExpiredToken();
        if (refreshed) {
          res = await makeRequest(refreshed);
        }
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      return data;
    },
    [refreshExpiredToken]
  );
  const downloadBinaryPdf = useCallback(
    async (url, fallbackFilename, requireToken = true) => {
      const makeRequest = (tok) => {
        const headers = {};
        if (requireToken && tok) {
          headers["Authorization"] = `Bearer ${tok}`;
        }
        return fetch(resolveApiUrl(url), { headers });
      };
      let res = await makeRequest(tokenRef.current);
      if (res.status === 401 && requireToken) {
        const refreshed = await refreshExpiredToken();
        if (refreshed) {
          res = await makeRequest(refreshed);
        }
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `PDF download failed (${res.status})`);
      }
      const blob = await res.blob();
      const filename = parseFilenameFromHeader(res.headers.get("Content-Disposition"), fallbackFilename);
      triggerBrowserBlobDownload(blob, filename);
    },
    [refreshExpiredToken]
  );
  const refreshAuthStatus = useCallback(async () => {
    try {
      const status = await apiFetch("/api/auth/status", {}, null);
      setAuthStatus(status);
      setSocieties(status.societies);
    } catch (err) {
      setApiError(err.message);
    }
  }, [apiFetch]);
  const loadSocietyState = useCallback(
    async (societyId, tokenOverride) => {
      setIsLoadingState(true);
      setApiError(null);
      try {
        const state = await apiFetch(`/api/societies/${societyId}/state`, {}, tokenOverride);
        setSocietyInfo(state.societyInfo);
        setBankAccounts(state.bankAccounts);
        setBudgetCategories(state.budgetCategories);
        setIncomeCategories(state.incomeCategories);
        setResidents(state.residents);
        setIncomeRecords(state.incomeRecords);
        setExpenseRecords(state.expenseRecords);
        setAuditLogs(state.auditLogs);
        setReportHistory(state.reportHistory || []);
        setExportHistory(state.exportHistory || []);
        setInquiries(state.inquiries || []);
        setBaseMonthlyTrends(state.monthlyTrends || HISTORICAL_MONTHLY_DATA);
        setActiveSocietyId(societyId);
      } catch (err) {
        setApiError(err.message);
        throw err;
      } finally {
        setIsLoadingState(false);
      }
    },
    [apiFetch]
  );
  const switchUserRole = useCallback(
    async (userId) => {
      setIsLoadingState(true);
      setApiError(null);
      try {
        if (isFirebaseAuthRef.current) {
          await signOut(auth).catch(() => {
          });
          isFirebaseAuthRef.current = false;
          setIsFirebaseSession(false);
        }
        const [res, status] = await Promise.all([
          apiFetch(
            "/api/auth/session",
            {
              method: "POST",
              body: JSON.stringify({ userId })
            },
            null
          ),
          apiFetch("/api/auth/status", {}, null).catch(() => null)
        ]);
        setAuthToken(res.token);
        setCurrentUser(res.user);
        setSocieties(res.societies);
        setAuthStatus(
          status || {
            envPasscodeConfigured: false,
            hasAdminPasswordClaimed: false,
            societies: res.societies,
            accountsPreview: res.accountsPreview
          }
        );
        const targetSoc = res.user.role === "RESIDENT" ? res.user.societyId : activeSocietyId || res.user.societyId;
        await loadSocietyState(targetSoc, res.token);
      } catch (err) {
        setApiError(err.message || "Unable to initialize workspace session.");
      } finally {
        setIsLoadingState(false);
      }
    },
    [apiFetch, activeSocietyId, loadSocietyState]
  );
  useEffect(() => {
    switchUserRole("user-treasurer");
  }, []);
  const loginWithGoogle = async () => {
    const credential = await signInWithPopup(auth, googleAuthProvider);
    const idToken = await credential.user.getIdToken();
    const res = await apiFetch("/api/auth/firebase", { method: "POST" }, idToken);
    isFirebaseAuthRef.current = true;
    setIsFirebaseSession(true);
    tokenRef.current = idToken;
    userRef.current = res.user;
    setAuthToken(idToken);
    setCurrentUser(res.user);
    setSocieties(res.societies);
    setAuthStatus((prev) => ({
      envPasscodeConfigured: prev?.envPasscodeConfigured ?? false,
      hasAdminPasswordClaimed: prev?.hasAdminPasswordClaimed ?? false,
      societies: res.societies,
      accountsPreview: res.accountsPreview
    }));
    await loadSocietyState(res.user.societyId, idToken);
  };
  const loginWithPassword = async (email, password) => {
    if (isFirebaseAuthRef.current) {
      await signOut(auth).catch(() => {
      });
      isFirebaseAuthRef.current = false;
      setIsFirebaseSession(false);
    }
    const res = await apiFetch(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password })
      },
      null
    );
    setAuthToken(res.token);
    setCurrentUser(res.user);
    await loadSocietyState(res.user.societyId, res.token);
    const listRes = await apiFetch("/api/societies", {}, res.token);
    setSocieties(listRes.societies);
  };
  const claimAccountSetup = async (email, password, adminPasscode) => {
    if (isFirebaseAuthRef.current) {
      await signOut(auth).catch(() => {
      });
      isFirebaseAuthRef.current = false;
      setIsFirebaseSession(false);
    }
    const res = await apiFetch(
      "/api/auth/claim-setup",
      {
        method: "POST",
        body: JSON.stringify({ email, password, adminPasscode })
      },
      null
    );
    setAuthToken(res.token);
    setCurrentUser(res.user);
    await refreshAuthStatus();
    await loadSocietyState(res.user.societyId, res.token);
  };
  const registerResident = async (payload) => {
    if (isFirebaseAuthRef.current) {
      await signOut(auth).catch(() => {
      });
      isFirebaseAuthRef.current = false;
      setIsFirebaseSession(false);
    }
    const res = await apiFetch(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      null
    );
    setAuthToken(res.token);
    setCurrentUser(res.user);
    await refreshAuthStatus();
    await loadSocietyState(res.user.societyId, res.token);
  };
  const logout = async () => {
    if (isFirebaseAuthRef.current) {
      await signOut(auth).catch(() => {
      });
    }
    isFirebaseAuthRef.current = false;
    setIsFirebaseSession(false);
    await switchUserRole("user-treasurer");
  };
  const switchSociety = async (societyId) => {
    try {
      await loadSocietyState(societyId);
    } catch {
    }
  };
  const createSociety = async (payload) => {
    const res = await apiFetch("/api/societies", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    const listRes = await apiFetch("/api/societies");
    setSocieties(listRes.societies);
    await loadSocietyState(res.society.id);
  };
  const monthlyTrends = useMemo(() => {
    return baseMonthlyTrends.map((item) => {
      if (item.month === "2026-03") {
        const liveIncome = incomeRecords.filter((r) => r.financialMonth === "2026-03").reduce((acc, r) => acc + r.amount, 0);
        const liveExpense = expenseRecords.filter((e) => e.financialMonth === "2026-03" && e.status === "APPROVED").reduce((acc, e) => acc + e.amount, 0);
        const paidUnits = residents.filter((r) => r.paymentStatus === "PAID").length;
        const rate = residents.length > 0 ? Math.round(paidUnits / residents.length * 1e3) / 10 : item.collectionRate;
        const effectiveIncome = Math.max(liveIncome, item.income + (liveIncome - 113450));
        const effectiveExpense = Math.max(liveExpense, item.expense + (liveExpense - 436750));
        return {
          ...item,
          income: societyInfo.id === "soc-emerald-greens" ? effectiveIncome : liveIncome,
          expense: societyInfo.id === "soc-emerald-greens" ? effectiveExpense : liveExpense,
          surplus: (societyInfo.id === "soc-emerald-greens" ? effectiveIncome : liveIncome) - (societyInfo.id === "soc-emerald-greens" ? effectiveExpense : liveExpense),
          collectionRate: rate
        };
      }
      return item;
    });
  }, [baseMonthlyTrends, incomeRecords, expenseRecords, residents, societyInfo.id]);
  const kpis = useMemo(() => {
    const totalFundsAvailable = bankAccounts.reduce((acc, b) => acc + b.currentBalance, 0);
    const reserveFundBalance = bankAccounts.filter((b) => b.accountType === "RESERVE_FD" || b.accountType === "SINKING_FUND").reduce((acc, b) => acc + b.currentBalance, 0);
    const emergencyFundBalance = bankAccounts.filter((b) => b.accountType === "EMERGENCY").reduce((acc, b) => acc + b.currentBalance, 0);
    const operatingFundBalance = bankAccounts.filter((b) => b.accountType === "OPERATING").reduce((acc, b) => acc + b.currentBalance, 0);
    const currentMonthIncome = incomeRecords.filter((r) => r.financialMonth === "2026-03").reduce((acc, r) => acc + r.amount, 0);
    const currentMonthExpenses = expenseRecords.filter((e) => e.financialMonth === "2026-03" && e.status === "APPROVED").reduce((acc, e) => acc + e.amount, 0);
    const pendingDuesAmount = residents.reduce((acc, r) => acc + r.outstandingDues, 0);
    const paidFlats = residents.filter((r) => r.paymentStatus === "PAID").length;
    const collectionRatePercent = residents.length > 0 ? Math.round(paidFlats / residents.length * 1e3) / 10 : 0;
    const annualBudgetTotal = budgetCategories.reduce((acc, b) => acc + b.allocatedAnnualBudget, 0);
    const annualExpenseTotal = budgetCategories.reduce((acc, b) => acc + b.spentToDate, 0);
    const expensesWithInvoices = expenseRecords.filter((e) => e.invoiceDetails).length;
    const expenseReportingAccuracy = expenseRecords.length > 0 ? Math.round(expensesWithInvoices / expenseRecords.length * 1e3) / 10 : 100;
    const onlineFlats = new Set(
      incomeRecords.filter((r) => r.flatNumber && r.paymentMode !== "Cash").map((r) => r.flatNumber)
    );
    inquiries.forEach((i) => {
      if (i.flatNumber) onlineFlats.add(i.flatNumber);
    });
    const residentEngagementRate = residents.length > 0 ? Math.min(100, Math.round((paidFlats * 0.85 + onlineFlats.size * 0.15) / residents.length * 1e3) / 10) : 0;
    const auditCompletionDays = reportHistory.length > 0 ? 3.5 : 5;
    const invoiceCoverage = expenseReportingAccuracy / 100 * 40;
    const auditScore = auditLogs.length > 0 ? 30 : 15;
    const collectionHealth = Math.min(30, collectionRatePercent / 100 * 30);
    const transparencyScore = Math.min(99, Math.round(invoiceCoverage + auditScore + collectionHealth));
    return {
      totalFundsAvailable,
      monthlyIncomeTotal: currentMonthIncome,
      monthlyExpenseTotal: currentMonthExpenses,
      monthlySurplus: currentMonthIncome - currentMonthExpenses,
      reserveFundBalance,
      emergencyFundBalance,
      operatingFundBalance,
      pendingDuesAmount,
      collectionRatePercent,
      transparencyScore,
      expenseReportingAccuracy,
      residentEngagementRate,
      auditCompletionDays,
      annualBudgetTotal,
      annualExpenseTotal
    };
  }, [bankAccounts, incomeRecords, expenseRecords, residents, budgetCategories, inquiries, reportHistory.length, auditLogs.length]);
  const recordIncome = async (data) => {
    const res = await apiFetch(`/api/societies/${activeSocietyId}/income`, {
      method: "POST",
      body: JSON.stringify(data)
    });
    await loadSocietyState(activeSocietyId);
    return res.record;
  };
  const updateIncome = async (id, data) => {
    const res = await apiFetch(`/api/societies/${activeSocietyId}/income/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    });
    await loadSocietyState(activeSocietyId);
    return res.record;
  };
  const deleteIncome = async (id) => {
    await apiFetch(`/api/societies/${activeSocietyId}/income/${id}`, {
      method: "DELETE"
    });
    await loadSocietyState(activeSocietyId);
  };
  const recordExpense = async (data) => {
    const res = await apiFetch(`/api/societies/${activeSocietyId}/expenses`, {
      method: "POST",
      body: JSON.stringify(data)
    });
    await loadSocietyState(activeSocietyId);
    return res.record;
  };
  const updateExpense = async (id, data) => {
    const res = await apiFetch(`/api/societies/${activeSocietyId}/expenses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    });
    await loadSocietyState(activeSocietyId);
    return res.record;
  };
  const updateExpenseStatus = async (id, status) => {
    await apiFetch(`/api/societies/${activeSocietyId}/expenses/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    await loadSocietyState(activeSocietyId);
  };
  const deleteExpense = async (id, reason) => {
    await apiFetch(`/api/societies/${activeSocietyId}/expenses/${id}`, {
      method: "DELETE",
      body: JSON.stringify({ reason })
    });
    await loadSocietyState(activeSocietyId);
  };
  const addCategory = async (payload) => {
    await apiFetch(`/api/societies/${activeSocietyId}/categories`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    await loadSocietyState(activeSocietyId);
  };
  const updateCategory = async (id, payload) => {
    await apiFetch(`/api/societies/${activeSocietyId}/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    await loadSocietyState(activeSocietyId);
  };
  const deleteCategory = async (id, type) => {
    await apiFetch(`/api/societies/${activeSocietyId}/categories/${id}?type=${type}`, {
      method: "DELETE"
    });
    await loadSocietyState(activeSocietyId);
  };
  const payResidentDues = async (flatNumber, amount, paymentMode, transactionRef) => {
    const res = await apiFetch(
      `/api/societies/${activeSocietyId}/residents/${encodeURIComponent(flatNumber)}/pay`,
      {
        method: "POST",
        body: JSON.stringify({ amount, paymentMode, transactionRef })
      }
    );
    await loadSocietyState(activeSocietyId);
    return res.record;
  };
  const sendDuesReminder = async (flatNumber, channel = "WHATSAPP") => {
    await apiFetch(`/api/societies/${activeSocietyId}/residents/${encodeURIComponent(flatNumber)}/remind`, {
      method: "POST",
      body: JSON.stringify({ channel })
    });
    await loadSocietyState(activeSocietyId);
  };
  const createInquiry = async (subject, category, message) => {
    await apiFetch(`/api/societies/${activeSocietyId}/inquiries`, {
      method: "POST",
      body: JSON.stringify({ subject, category, message })
    });
    await loadSocietyState(activeSocietyId);
  };
  const respondToInquiry = async (id, response) => {
    await apiFetch(`/api/societies/${activeSocietyId}/inquiries/${id}/respond`, {
      method: "PATCH",
      body: JSON.stringify({ response })
    });
    await loadSocietyState(activeSocietyId);
  };
  const logReportGeneration = async (reportType, periodLabel, format) => {
    await apiFetch(`/api/societies/${activeSocietyId}/reports/log`, {
      method: "POST",
      body: JSON.stringify({ reportType, periodLabel, format })
    });
    await loadSocietyState(activeSocietyId);
  };
  const logExportAction = async (module, format, recordCount) => {
    await apiFetch(`/api/societies/${activeSocietyId}/exports/log`, {
      method: "POST",
      body: JSON.stringify({ module, format, recordCount })
    });
    await loadSocietyState(activeSocietyId);
  };
  const downloadReportPdf = async (period, startDate, endDate) => {
    const params = new URLSearchParams({ period });
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    await downloadBinaryPdf(
      `/api/societies/${activeSocietyId}/reports/pdf?${params.toString()}`,
      `Society_Audit_Report_${period}.pdf`
    );
    await loadSocietyState(activeSocietyId);
  };
  const downloadReceiptPdf = async (incomeId, receiptNumber) => {
    await downloadBinaryPdf(
      `/api/societies/${activeSocietyId}/income/${incomeId}/pdf`,
      `${receiptNumber || "Income_Receipt"}.pdf`
    );
  };
  const downloadInvoicePdf = async (expenseId, voucherNumber) => {
    await downloadBinaryPdf(
      `/api/societies/${activeSocietyId}/expenses/${expenseId}/pdf`,
      `${voucherNumber || "Expense_Invoice"}.pdf`
    );
  };
  const downloadDocumentationPdf = async () => {
    await downloadBinaryPdf(
      "/api/documentation/pdf",
      "Society_Fund_Transparency_Documentation.pdf",
      false
    );
  };
  const resetAllData = async () => {
    await apiFetch(`/api/societies/${activeSocietyId}/reset`, { method: "POST" });
    await loadSocietyState(activeSocietyId);
  };
  return <SocietyContext.Provider
    value={{
      authToken,
      currentUser,
      authStatus,
      isFirebaseSession,
      isAuthModalOpen,
      setIsAuthModalOpen,
      societies,
      activeSocietyId,
      isLoadingState,
      apiError,
      societyInfo,
      bankAccounts,
      budgetCategories,
      incomeCategories,
      residents,
      incomeRecords,
      expenseRecords,
      auditLogs,
      reportHistory,
      exportHistory,
      inquiries,
      monthlyTrends,
      kpis,
      refreshAuthStatus,
      switchUserRole,
      loginWithGoogle,
      loginWithPassword,
      claimAccountSetup,
      registerResident,
      logout,
      switchSociety,
      createSociety,
      recordIncome,
      updateIncome,
      deleteIncome,
      recordExpense,
      updateExpense,
      updateExpenseStatus,
      deleteExpense,
      addCategory,
      updateCategory,
      deleteCategory,
      payResidentDues,
      sendDuesReminder,
      createInquiry,
      respondToInquiry,
      logReportGeneration,
      logExportAction,
      downloadReportPdf,
      downloadReceiptPdf,
      downloadInvoicePdf,
      downloadDocumentationPdf,
      resetAllData
    }}
  >
      {children}
    </SocietyContext.Provider>;
};
const useSociety = () => {
  const context = useContext(SocietyContext);
  if (!context) {
    throw new Error("useSociety must be used within a SocietyProvider");
  }
  return context;
};
export {
  SocietyProvider,
  useSociety
};
