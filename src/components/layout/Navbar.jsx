import { useState } from "react";
import { useSociety } from "../../context/SocietyContext";
import { ChevronDown, Check, UserCog, Building2, RefreshCw, LogIn, LogOut, FileDown } from "lucide-react";
const Navbar = ({ activeTab, setActiveTab, onGoHome }) => {
  const {
    currentUser,
    authStatus,
    isFirebaseSession,
    societyInfo,
    societies,
    activeSocietyId,
    switchSociety,
    switchUserRole,
    setIsAuthModalOpen,
    logout,
    downloadDocumentationPdf,
    resetAllData
  } = useSociety();
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  if (!currentUser) return null;
  const accounts = authStatus?.accountsPreview || [];
  const shortSocietyName = societyInfo.name.split(" ").slice(0, 3).join(" ");
  return <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {
    /* Zone 1: Single text element wordmark */
  }
          <button
    onClick={() => onGoHome ? onGoHome() : setActiveTab("dashboard")}
    className="text-lg font-bold tracking-tight text-white hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 text-left"
  >
            {shortSocietyName}
          </button>

          {
    /* Zone 2: Clean single-line text navigation links */
  }
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            {onGoHome && <button
    onClick={onGoHome}
    className="hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1"
  >
                Home
              </button>}
            <button
    onClick={() => setActiveTab("dashboard")}
    className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === "dashboard" ? "text-emerald-400 border-b-2 border-emerald-400 font-semibold" : ""}`}
  >
              Dashboard
            </button>
            <button
    onClick={() => setActiveTab("income")}
    className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === "income" ? "text-emerald-400 border-b-2 border-emerald-400 font-semibold" : ""}`}
  >
              Income
            </button>
            <button
    onClick={() => setActiveTab("expenses")}
    className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === "expenses" ? "text-emerald-400 border-b-2 border-emerald-400 font-semibold" : ""}`}
  >
              Expenses
            </button>
            <button
    onClick={() => setActiveTab("reports")}
    className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === "reports" ? "text-emerald-400 border-b-2 border-emerald-400 font-semibold" : ""}`}
  >
              Audit Reports
            </button>
            <button
    onClick={() => setActiveTab("ledger")}
    className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === "ledger" ? "text-emerald-400 border-b-2 border-emerald-400 font-semibold" : ""}`}
  >
              Resident Ledger
            </button>
            {currentUser.role === "RESIDENT" ? <button
    onClick={() => setActiveTab("portal")}
    className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === "portal" ? "text-emerald-400 border-b-2 border-emerald-400 font-semibold" : ""}`}
  >
                My Unit
              </button> : <button
    onClick={() => setActiveTab("admin")}
    className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === "admin" ? "text-emerald-400 border-b-2 border-emerald-400 font-semibold" : ""}`}
  >
                Admin Panel
              </button>}
          </nav>

          {
    /* Zone 3: 1 primary action (Authenticated Account & Society Menu) */
  }
          <div className="relative shrink-0">
            <button
    onClick={() => setShowAccountMenu(!showAccountMenu)}
    className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
  >
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                {currentUser.name.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-slate-200 font-semibold leading-tight">{currentUser.name}</div>
                <div className="text-[10px] text-slate-400">
                  {currentUser.role === "RESIDENT" ? `Resident \xB7 ${currentUser.flatNumber}` : `${currentUser.role} \xB7 Verified`}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
            </button>

            {showAccountMenu && <div className="absolute right-0 mt-2 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-2 z-50 text-xs">
                <div className="px-3 py-2 border-b border-slate-700/80">
                  <div className="font-semibold text-slate-100">{currentUser.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{currentUser.email}</div>
                  <div className="text-[10px] font-mono text-emerald-400 mt-0.5">
                    Role: {currentUser.role}
                    {currentUser.flatNumber ? ` \xB7 Unit ${currentUser.flatNumber}` : ""}
                  </div>
                </div>

                {currentUser.role !== "RESIDENT" && societies.length > 0 && <div className="py-1.5 border-b border-slate-700/80">
                    <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="w-3 h-3" />
                      <span>Switch Society Workspace</span>
                    </div>
                    {societies.map((soc) => {
    const isActive = soc.id === activeSocietyId;
    return <button
      key={soc.id}
      onClick={async () => {
        await switchSociety(soc.id);
        setShowAccountMenu(false);
      }}
      className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-slate-700/60 transition-colors ${isActive ? "bg-slate-700/40 text-emerald-400" : "text-slate-300"}`}
    >
                          <div className="min-w-0 pr-2">
                            <div className="font-medium truncate">{soc.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {soc.city} · {soc.totalUnits} Units
                            </div>
                          </div>
                          {isActive && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                        </button>;
  })}
                  </div>}

                {accounts.length > 0 && <div className="py-1.5 border-b border-slate-700/80">
                    <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <UserCog className="w-3 h-3" />
                      <span>Switch View Role</span>
                    </div>
                    {accounts.map((acc) => {
    const isActive = acc.id === currentUser.id;
    return <button
      key={acc.id}
      onClick={async () => {
        await switchUserRole(acc.id);
        if (acc.role === "RESIDENT" && activeTab === "admin") {
          setActiveTab("portal");
        } else if (acc.role !== "RESIDENT" && activeTab === "portal") {
          setActiveTab("dashboard");
        }
        setShowAccountMenu(false);
      }}
      className={`w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-slate-700/60 transition-colors ${isActive ? "bg-slate-700/40 text-emerald-400" : "text-slate-300"}`}
    >
                          <div className="min-w-0 pr-2">
                            <div className="font-medium truncate">{acc.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {acc.role}
                              {acc.flatNumber ? ` \xB7 Unit ${acc.flatNumber}` : ""}
                            </div>
                          </div>
                          {isActive && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                        </button>;
  })}
                  </div>}

                <div className="pt-1.5 px-2 space-y-1">
                  <button
    onClick={() => {
      setShowAccountMenu(false);
      setIsAuthModalOpen(true);
    }}
    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-emerald-400 hover:bg-slate-700/50 transition-colors text-[11px] font-medium"
  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In with Google / Password</span>
                  </button>

                  {isFirebaseSession && <button
    onClick={async () => {
      await logout();
      setShowAccountMenu(false);
    }}
    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-slate-300 hover:text-rose-300 hover:bg-slate-700/50 transition-colors text-[11px]"
  >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out of Google Account</span>
                    </button>}

                  <button
    onClick={async () => {
      await downloadDocumentationPdf();
      setShowAccountMenu(false);
    }}
    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors text-[11px]"
  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Project Documentation (PDF)</span>
                  </button>

                  {currentUser.role !== "RESIDENT" && (confirmReset ? <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-amber-950/50 border border-amber-800/60 text-[11px]">
                        <span className="text-amber-300">Confirm reset?</span>
                        <div className="flex gap-1.5">
                          <button
    onClick={async () => {
      await resetAllData();
      setConfirmReset(false);
      setShowAccountMenu(false);
    }}
    className="px-2 py-0.5 rounded bg-rose-600 text-white font-medium"
  >
                            Yes
                          </button>
                          <button
    onClick={() => setConfirmReset(false)}
    className="px-2 py-0.5 rounded bg-slate-700 text-slate-200"
  >
                            No
                          </button>
                        </div>
                      </div> : <button
    onClick={() => setConfirmReset(true)}
    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-700/50 transition-colors text-[11px]"
  >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Reset Society Data</span>
                      </button>)}
                </div>
              </div>}
          </div>
        </div>

        {
    /* Mobile Navigation bar */
  }
        <div className="flex md:hidden overflow-x-auto gap-4 py-2 border-t border-slate-800/80 text-xs font-medium text-slate-300 scrollbar-none">
          <button
    onClick={() => setActiveTab("dashboard")}
    className={`whitespace-nowrap ${activeTab === "dashboard" ? "text-emerald-400 font-bold" : ""}`}
  >
            Dashboard
          </button>
          <button
    onClick={() => setActiveTab("income")}
    className={`whitespace-nowrap ${activeTab === "income" ? "text-emerald-400 font-bold" : ""}`}
  >
            Income
          </button>
          <button
    onClick={() => setActiveTab("expenses")}
    className={`whitespace-nowrap ${activeTab === "expenses" ? "text-emerald-400 font-bold" : ""}`}
  >
            Expenses
          </button>
          <button
    onClick={() => setActiveTab("reports")}
    className={`whitespace-nowrap ${activeTab === "reports" ? "text-emerald-400 font-bold" : ""}`}
  >
            Reports
          </button>
          <button
    onClick={() => setActiveTab("ledger")}
    className={`whitespace-nowrap ${activeTab === "ledger" ? "text-emerald-400 font-bold" : ""}`}
  >
            Ledger
          </button>
          {currentUser.role === "RESIDENT" ? <button
    onClick={() => setActiveTab("portal")}
    className={`whitespace-nowrap ${activeTab === "portal" ? "text-emerald-400 font-bold" : ""}`}
  >
              My Unit
            </button> : <button
    onClick={() => setActiveTab("admin")}
    className={`whitespace-nowrap ${activeTab === "admin" ? "text-emerald-400 font-bold" : ""}`}
  >
              Admin
            </button>}
        </div>
      </div>
    </header>;
};
export {
  Navbar
};
