import { useState } from "react";
import { SocietyProvider, useSociety } from "./context/SocietyContext";
import { Navbar } from "./components/layout/Navbar";
import { LandingCoverPage } from "./components/home/LandingCoverPage";
import { OverviewDashboard } from "./components/dashboard/OverviewDashboard";
import { IncomeManagement } from "./components/income/IncomeManagement";
import { ExpenseManagement } from "./components/expenses/ExpenseManagement";
import { AuditReports } from "./components/reports/AuditReports";
import { CollectionsLedger } from "./components/collections/CollectionsLedger";
import { AdminControls } from "./components/admin/AdminControls";
import { ResidentPortal } from "./components/resident/ResidentPortal";
import { InvoiceModal } from "./components/modals/InvoiceModal";
import { ReceiptModal } from "./components/modals/ReceiptModal";
import { NewIncomeModal } from "./components/modals/NewIncomeModal";
import { NewExpenseModal } from "./components/modals/NewExpenseModal";
import { PaymentModal } from "./components/modals/PaymentModal";
import { ReminderModal } from "./components/modals/ReminderModal";
import { AuthModal } from "./components/modals/AuthModal";
import { AlertCircle } from "lucide-react";
const MainContent = () => {
  const {
    societyInfo,
    currentUser,
    apiError,
    isLoadingState,
    switchUserRole,
    isAuthModalOpen,
    setIsAuthModalOpen
  } = useSociety();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showCoverPage, setShowCoverPage] = useState(true);
  const [selectedInvoiceExpense, setSelectedInvoiceExpense] = useState(null);
  const [selectedReceiptIncome, setSelectedReceiptIncome] = useState(null);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [payingResident, setPayingResident] = useState(null);
  const [remindingResident, setRemindingResident] = useState(null);
  if (!currentUser) {
    return <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center justify-center p-6 text-xs gap-3">
        {apiError ? <>
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-200 flex items-center gap-2 max-w-md">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{apiError}</span>
            </div>
            <button
      onClick={() => switchUserRole("user-treasurer")}
      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
    >
              Retry Loading Dashboard
            </button>
          </> : <div className="text-slate-400">Loading Society Fund Transparency Dashboard...</div>}
      </div>;
  }
  if (showCoverPage) {
    return <>
        <LandingCoverPage
      onEnterWorkspace={(tab) => {
        if (tab) setActiveTab(tab);
        setShowCoverPage(false);
      }}
    />
        <AuthModal
      isOpen={isAuthModalOpen}
      onClose={() => setIsAuthModalOpen(false)}
      onAuthenticated={() => setShowCoverPage(false)}
    />
      </>;
  }
  const effectiveTab = currentUser.role === "RESIDENT" && activeTab === "admin" ? "portal" : activeTab;
  return <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-400">
      {
    /* Top Navbar adhering to 3-zone Top Bar Contract */
  }
      <Navbar
    activeTab={effectiveTab}
    setActiveTab={setActiveTab}
    onGoHome={() => setShowCoverPage(true)}
  />

      {
    /* Subtle Loading Bar */
  }
      {isLoadingState && <div className="h-0.5 w-full bg-slate-800 overflow-hidden no-print">
          <div className="h-full bg-emerald-500 w-1/3 animate-pulse" />
        </div>}

      {
    /* Main Viewport Container */
  }
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {apiError && <div className="mb-4 p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center gap-2 no-print">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{apiError}</span>
          </div>}

        {effectiveTab === "dashboard" && <OverviewDashboard
    onRecordIncome={() => {
      setEditingIncome(null);
      setIsIncomeModalOpen(true);
    }}
    onRecordExpense={() => {
      setEditingExpense(null);
      setIsExpenseModalOpen(true);
    }}
    onViewInvoice={(exp) => setSelectedInvoiceExpense(exp)}
    onViewReceipt={(inc) => setSelectedReceiptIncome(inc)}
    onNavigateTab={(tab) => setActiveTab(tab)}
  />}

        {effectiveTab === "income" && <IncomeManagement
    onRecordIncome={() => {
      setEditingIncome(null);
      setIsIncomeModalOpen(true);
    }}
    onEditIncome={(inc) => {
      setEditingIncome(inc);
      setIsIncomeModalOpen(true);
    }}
    onViewReceipt={(inc) => setSelectedReceiptIncome(inc)}
  />}

        {effectiveTab === "expenses" && <ExpenseManagement
    onLogExpense={() => {
      setEditingExpense(null);
      setIsExpenseModalOpen(true);
    }}
    onEditExpense={(exp) => {
      setEditingExpense(exp);
      setIsExpenseModalOpen(true);
    }}
    onViewInvoice={(exp) => setSelectedInvoiceExpense(exp)}
  />}

        {effectiveTab === "reports" && <AuditReports />}

        {effectiveTab === "ledger" && <CollectionsLedger
    onSendReminder={(res) => setRemindingResident(res)}
    onPayDues={(res) => setPayingResident(res)}
  />}

        {effectiveTab === "admin" && currentUser.role !== "RESIDENT" && <AdminControls />}

        {effectiveTab === "portal" && <ResidentPortal
    onPayDues={(res) => setPayingResident(res)}
    onViewReceipt={(rcp) => setSelectedReceiptIncome(rcp)}
  />}
      </main>

      {
    /* Quiet, Human-Crafted Footer */
  }
      <footer className="border-t border-slate-800 bg-slate-950/80 py-6 text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-slate-400">{societyInfo.name}</span>
            <span className="mx-2">·</span>
            <span>Reg. No: {societyInfo.registrationNumber}</span>
          </div>
          <div>
            <span>Statutory Financial Year {societyInfo.financialYear}</span>
            <span className="mx-2">·</span>
            <span>Audited & Verified under Cooperative Societies Act</span>
          </div>
        </div>
      </footer>

      {
    /* Interactive Modals */
  }
      <InvoiceModal
    expense={selectedInvoiceExpense}
    onClose={() => setSelectedInvoiceExpense(null)}
  />

      <ReceiptModal
    receipt={selectedReceiptIncome}
    onClose={() => setSelectedReceiptIncome(null)}
  />

      <NewIncomeModal
    isOpen={isIncomeModalOpen}
    editingIncome={editingIncome}
    onClose={() => {
      setIsIncomeModalOpen(false);
      setEditingIncome(null);
    }}
  />

      <NewExpenseModal
    isOpen={isExpenseModalOpen}
    editingExpense={editingExpense}
    onClose={() => {
      setIsExpenseModalOpen(false);
      setEditingExpense(null);
    }}
  />

      <PaymentModal
    isOpen={!!payingResident}
    resident={payingResident}
    onClose={() => setPayingResident(null)}
    onSuccess={(receipt) => {
      setPayingResident(null);
      setSelectedReceiptIncome(receipt);
    }}
  />

      <ReminderModal
    isOpen={!!remindingResident}
    resident={remindingResident}
    onClose={() => setRemindingResident(null)}
  />

      <AuthModal
    isOpen={isAuthModalOpen}
    onClose={() => setIsAuthModalOpen(false)}
  />
    </div>;
};
function App() {
  return <SocietyProvider>
      <MainContent />
    </SocietyProvider>;
}
export {
  App as default
};
