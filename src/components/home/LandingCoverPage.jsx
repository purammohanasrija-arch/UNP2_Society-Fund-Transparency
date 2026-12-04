import { useSociety } from "../../context/SocietyContext";
import coverImg from "../../assets/images/society_community_cover_1791797263554.jpg";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  LogIn
} from "lucide-react";
const LandingCoverPage = ({ onEnterWorkspace }) => {
  const {
    societyInfo,
    societies,
    activeSocietyId,
    kpis,
    currentUser,
    authStatus,
    switchSociety,
    switchUserRole,
    setIsAuthModalOpen,
    downloadDocumentationPdf
  } = useSociety();
  const accounts = authStatus?.accountsPreview || [];
  const shortSocietyName = societyInfo.name.split(" ").slice(0, 3).join(" ");
  const handleSelectRoleAndEnter = async (userId, role) => {
    await switchUserRole(userId);
    onEnterWorkspace(role === "RESIDENT" ? "portal" : "dashboard");
  };
  const modules = [
    {
      index: "01",
      title: "Income & Maintenance Collections",
      description: "Track flat-wise monthly dues, late payment penalties, and issue official PDF e-receipts.",
      metric: `${kpis.collectionRatePercent}% Collected`,
      tab: "income"
    },
    {
      index: "02",
      title: "Vendor Expenses & Tax Invoices",
      description: "Verify vendor bills, inspect uploaded GST invoices, approve disbursements, and monitor budgets.",
      metric: `${kpis.expenseReportingAccuracy}% Verified`,
      tab: "expenses"
    },
    {
      index: "03",
      title: "Statutory Audit & PDF Statements",
      description: "Generate Annual, Quarterly, Monthly, or custom date-range balance sheets and PDF audit packs.",
      metric: `${kpis.auditCompletionDays} Days Cycle`,
      tab: "reports"
    },
    {
      index: "04",
      title: "Resident Unit Ledger & Helpdesk",
      description: "Review unit-level balances across all towers, settle dues online, and submit financial inquiries.",
      metric: `${societyInfo.totalUnits} Units Enrolled`,
      tab: "ledger"
    }
  ];
  return <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-400">
      {
    /* 3-Zone Top Header */
  }
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
    type="button"
    onClick={() => onEnterWorkspace("dashboard")}
    className="text-lg font-bold tracking-tight text-white hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 text-left"
  >
            {shortSocietyName}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
    type="button"
    onClick={() => onEnterWorkspace("dashboard")}
    className="hover:text-white transition-colors whitespace-nowrap shrink-0"
  >
              Dashboard
            </button>
            <button
    type="button"
    onClick={() => onEnterWorkspace("income")}
    className="hover:text-white transition-colors whitespace-nowrap shrink-0"
  >
              Income
            </button>
            <button
    type="button"
    onClick={() => onEnterWorkspace("expenses")}
    className="hover:text-white transition-colors whitespace-nowrap shrink-0"
  >
              Expenses
            </button>
            <button
    type="button"
    onClick={() => onEnterWorkspace("reports")}
    className="hover:text-white transition-colors whitespace-nowrap shrink-0"
  >
              Audit Reports
            </button>
            <button
    type="button"
    onClick={() => onEnterWorkspace("ledger")}
    className="hover:text-white transition-colors whitespace-nowrap shrink-0"
  >
              Resident Ledger
            </button>
          </nav>

          <button
    type="button"
    onClick={() => setIsAuthModalOpen(true)}
    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
  >
            <LogIn className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sign In</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
        {
    /* Asymmetric Split Hero */
  }
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {
    /* Left Editorial Proposition */
  }
          <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="text-emerald-400 font-medium">{societyInfo.financialYear}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{societyInfo.registrationNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{societyInfo.city}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-white leading-[1.12] text-balance max-w-xl">
                {societyInfo.name}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Open real-time visibility into monthly maintenance collections, verified vendor invoices, reserve deposits, and statutory audit statements for every resident and committee member.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <button
    type="button"
    onClick={() => onEnterWorkspace("dashboard")}
    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors shadow-sm whitespace-nowrap shrink-0"
  >
                  <span>Open Financial Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
    type="button"
    onClick={() => handleSelectRoleAndEnter("user-resident-1", "RESIDENT")}
    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
  >
                  <span>Resident Unit Portal</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-slate-400">
                <button
    type="button"
    onClick={() => setIsAuthModalOpen(true)}
    className="inline-flex items-center gap-1.5 hover:text-emerald-400 transition-colors underline underline-offset-4"
  >
                  <span>Sign in with Google or unit password</span>
                </button>
                <span aria-hidden="true" className="text-slate-700">·</span>
                <button
    type="button"
    onClick={() => downloadDocumentationPdf()}
    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
  >
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span>Project Documentation (PDF)</span>
                </button>
              </div>
            </div>
          </div>

          {
    /* Right Architectural Showcase Frame */
  }
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 min-h-[300px] lg:min-h-[400px]">
            <img
    src={coverImg}
    alt={`${societyInfo.name} residential campus`}
    referrerPolicy="no-referrer"
    className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
  />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs text-emerald-400 font-medium">Class 'A' Statutory Audited</div>
                <div className="text-sm font-semibold text-white mt-0.5">
                  {societyInfo.address}
                </div>
              </div>
              <div className="text-right font-mono text-xs text-slate-300 tabular-nums">
                {societyInfo.totalUnits} Residential Units
              </div>
            </div>
          </div>
        </section>

        {
    /* Full-Width 4-Column Live Ledger Strip */
  }
        <section className="rounded-xl bg-slate-900/70 border border-slate-800 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
          <div className="p-5">
            <div className="text-xs text-slate-400">Total Society Funds</div>
            <div className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums mt-1">
              ₹{(kpis.totalFundsAvailable / 1e5).toFixed(2)} Lakhs
            </div>
            <div className="text-[11px] text-emerald-400 mt-1">Operating + Reserve balances</div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-400">Sinking Reserve FD</div>
            <div className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums mt-1">
              ₹{(kpis.reserveFundBalance / 1e5).toFixed(2)} Lakhs
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Long-term capital deposit</div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-400">Collection Compliance</div>
            <div className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono tabular-nums mt-1">
              {kpis.collectionRatePercent}%
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Units cleared current cycle</div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-400">Transparency Index</div>
            <div className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums mt-1">
              {kpis.transparencyScore}/100
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Invoice & audit coverage</div>
          </div>
        </section>

        {
    /* Asymmetric Ledger Directory & Workspace Switcher */
  }
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
          {
    /* Editorial Numbered Capabilities List */
  }
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-baseline justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-semibold text-white">Financial Transparency Modules</h2>
              <span className="text-xs text-slate-400">Select a module to inspect</span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {modules.map((mod) => <button
    type="button"
    key={mod.index}
    onClick={() => onEnterWorkspace(mod.tab)}
    className="w-full py-4 text-left flex items-start justify-between gap-6 group hover:bg-slate-900/40 px-2 -mx-2 rounded-lg transition-colors"
  >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono text-xs text-emerald-400 shrink-0 tabular-nums">
                      {mod.index}.
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors">
                        {mod.title}
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {mod.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 pt-0.5">
                    <span className="text-xs font-mono text-slate-300 tabular-nums hidden sm:inline">
                      {mod.metric}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                  </div>
                </button>)}
            </div>
          </div>

          {
    /* Right Column: Enrolled Societies & Direct Role Switcher */
  }
          <div className="lg:col-span-5 space-y-8">
            {
    /* Multi-Society Switcher */
  }
            <div className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-semibold text-white">Housing Society Workspace</h2>
                <span className="text-xs font-mono text-slate-400 tabular-nums">{societies.length} Active</span>
              </div>

              <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-900/50 overflow-hidden">
                {societies.map((soc) => {
    const isActive = soc.id === activeSocietyId;
    return <button
      type="button"
      key={soc.id}
      onClick={() => switchSociety(soc.id)}
      className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${isActive ? "bg-slate-900 text-white" : "hover:bg-slate-900/60 text-slate-300"}`}
    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{soc.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">
                          {soc.registrationNumber} · {soc.city} · {soc.totalUnits} Units
                        </div>
                      </div>
                      {isActive ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <span className="text-[11px] text-slate-400 shrink-0">Switch</span>}
                    </button>;
  })}
              </div>
            </div>

            {
    /* Direct Role Access */
  }
            <div className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-semibold text-white">Quick Role Views</h2>
                <span className="text-xs text-slate-400">No password needed</span>
              </div>

              <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-900/50 overflow-hidden">
                {accounts.map((acc) => {
    const isActive = currentUser?.id === acc.id;
    return <button
      type="button"
      key={acc.id}
      onClick={() => handleSelectRoleAndEnter(acc.id, acc.role)}
      className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${isActive ? "bg-slate-900 text-white" : "hover:bg-slate-900/60 text-slate-300"}`}
    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{acc.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {acc.flatNumber ? `Unit ${acc.flatNumber} \xB7 Resident View` : "Managing Committee Access"}
                        </div>
                      </div>
                      <span
      className={`text-[11px] font-mono shrink-0 ${isActive ? "text-emerald-400 font-semibold" : "text-slate-400"}`}
    >
                        {acc.role}
                      </span>
                    </button>;
  })}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {societyInfo.name} · Reg. {societyInfo.registrationNumber}
          </span>
          <span>Cooperative Societies Act Compliant · {societyInfo.financialYear}</span>
        </div>
      </footer>
    </div>;
};
export {
  LandingCoverPage
};
