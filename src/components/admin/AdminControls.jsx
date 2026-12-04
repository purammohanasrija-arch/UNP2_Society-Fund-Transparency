import { useState } from "react";
import { useSociety } from "../../context/SocietyContext";
import {
  ShieldCheck,
  Landmark,
  Download,
  RefreshCw,
  Search,
  Edit2,
  Check,
  X,
  History,
  Plus,
  Trash2,
  Building2,
  MessageSquare,
  Send
} from "lucide-react";
const AdminControls = () => {
  const {
    societyInfo,
    societies,
    activeSocietyId,
    bankAccounts,
    budgetCategories,
    incomeCategories,
    auditLogs,
    inquiries,
    kpis,
    switchSociety,
    createSociety,
    addCategory,
    updateCategory,
    deleteCategory,
    respondToInquiry,
    logExportAction,
    downloadDocumentationPdf,
    resetAllData
  } = useSociety();
  const [catTab, setCatTab] = useState("EXPENSE");
  const [editingCatId, setEditingCatId] = useState(null);
  const [editedBudgetAmount, setEditedBudgetAmount] = useState(0);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatBudget, setNewCatBudget] = useState(18e4);
  const [showAddCat, setShowAddCat] = useState(false);
  const [showNewSociety, setShowNewSociety] = useState(false);
  const [socName, setSocName] = useState("");
  const [socReg, setSocReg] = useState("");
  const [socAddress, setSocAddress] = useState("");
  const [socCity, setSocCity] = useState("");
  const [socUnits, setSocUnits] = useState(32);
  const [socRate, setSocRate] = useState(3);
  const [replyTexts, setReplyTexts] = useState({});
  const [auditSearch, setAuditSearch] = useState("");
  const [auditActionFilter, setAuditActionFilter] = useState("ALL");
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState(null);
  const startEdit = (cat) => {
    setEditingCatId(cat.id);
    setEditedBudgetAmount(cat.allocatedAnnualBudget);
  };
  const saveEdit = async (id) => {
    if (editedBudgetAmount > 0) {
      await updateCategory(id, { type: "EXPENSE", allocatedAnnualBudget: editedBudgetAmount });
    }
    setEditingCatId(null);
  };
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await addCategory({
      type: catTab,
      name: newCatName.trim(),
      description: newCatDesc.trim() || "Society financial category",
      allocatedAnnualBudget: catTab === "EXPENSE" ? newCatBudget : void 0
    });
    setNewCatName("");
    setNewCatDesc("");
    setShowAddCat(false);
  };
  const handleCreateSociety = async (e) => {
    e.preventDefault();
    if (!socName.trim() || !socReg.trim() || !socCity.trim()) return;
    await createSociety({
      name: socName.trim(),
      registrationNumber: socReg.trim(),
      address: socAddress.trim() || "Residential Layout",
      city: socCity.trim(),
      pincode: "560001",
      totalUnits: socUnits,
      maintenancePerSqFt: socRate
    });
    setSocName("");
    setSocReg("");
    setSocAddress("");
    setSocCity("");
    setShowNewSociety(false);
  };
  const filteredAuditLogs = auditLogs.filter((log) => {
    if (auditActionFilter !== "ALL" && log.action !== auditActionFilter) return false;
    if (auditSearch.trim()) {
      const q = auditSearch.toLowerCase();
      const matchOp = log.operatorName.toLowerCase().includes(q);
      const matchRef = log.targetReference.toLowerCase().includes(q);
      const matchDetails = log.details.toLowerCase().includes(q);
      if (!matchOp && !matchRef && !matchDetails) return false;
    }
    return true;
  });
  const exportBackupJSON = async () => {
    const backupData = {
      societyInfo,
      bankAccounts,
      budgetCategories,
      incomeCategories,
      auditLogs,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Society_Financial_Backup_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    await logExportAction("Audit Backup", "JSON", auditLogs.length);
  };
  return <div className="space-y-6">
      {
    /* Top Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Administrative Controls & Audit Trail
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Multi-society management, financial categories, resident inquiry replies, and immutable audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
    onClick={() => downloadDocumentationPdf()}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
  >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Project Docs (PDF)</span>
          </button>

          <button
    onClick={exportBackupJSON}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
  >
            <Download className="w-3.5 h-3.5" />
            <span>Backup Data (JSON)</span>
          </button>

          {confirmReset ? <div className="flex items-center gap-1.5 bg-rose-950/70 border border-rose-800 rounded-lg px-2.5 py-1 text-xs">
              <span className="text-rose-200">Reset seed data?</span>
              <button
    onClick={async () => {
      await resetAllData();
      setConfirmReset(false);
    }}
    className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-medium"
  >
                Confirm
              </button>
              <button
    onClick={() => setConfirmReset(false)}
    className="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200"
  >
                Cancel
              </button>
            </div> : <button
    onClick={() => setConfirmReset(true)}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-800/80 text-xs font-medium transition-colors"
  >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Seed</span>
            </button>}
        </div>
      </div>

      {
    /* Key Performance Indicators Strip (All 5 KPIs from Specification) */
  }
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5">
          <div className="text-[11px] text-slate-400">Collection Rate</div>
          <div className="text-lg font-bold font-mono text-emerald-400 mt-1 tabular-nums">
            {kpis.collectionRatePercent}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Target: ≥ 92%</div>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5">
          <div className="text-[11px] text-slate-400">Expense Reporting Accuracy</div>
          <div className="text-lg font-bold font-mono text-emerald-300 mt-1 tabular-nums">
            {kpis.expenseReportingAccuracy}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Invoices Verified</div>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5">
          <div className="text-[11px] text-slate-400">Transparency Score</div>
          <div className="text-lg font-bold font-mono text-white mt-1 tabular-nums">
            {kpis.transparencyScore}/100
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Audit & Invoice Index</div>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5">
          <div className="text-[11px] text-slate-400">Resident Engagement Rate</div>
          <div className="text-lg font-bold font-mono text-blue-400 mt-1 tabular-nums">
            {kpis.residentEngagementRate}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Digital & Portal Active</div>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5">
          <div className="text-[11px] text-slate-400">Audit Completion Time</div>
          <div className="text-lg font-bold font-mono text-amber-400 mt-1 tabular-nums">
            {kpis.auditCompletionDays} Days
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Automated Ledger Trial</div>
        </div>
      </div>

      {
    /* Multi-Society Workspace Manager */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>Multi-Society Management ({societies.length} Enrolled)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Switch active society workspace or onboard a new housing society.
            </p>
          </div>
          <button
    onClick={() => setShowNewSociety(!showNewSociety)}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors self-start"
  >
            <Plus className="w-3.5 h-3.5" />
            <span>Onboard Society</span>
          </button>
        </div>

        {showNewSociety && <form onSubmit={handleCreateSociety} className="mb-4 p-4 bg-slate-900/70 border border-slate-700 rounded-lg space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
    type="text"
    placeholder="Society Name (e.g. Crestwood Towers CHS)"
    value={socName}
    onChange={(e) => setSocName(e.target.value)}
    className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100"
    required
  />
              <input
    type="text"
    placeholder="Reg. No (e.g. CHS/BLR/2026/091)"
    value={socReg}
    onChange={(e) => setSocReg(e.target.value)}
    className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100 font-mono"
    required
  />
              <input
    type="text"
    placeholder="City (e.g. Bengaluru)"
    value={socCity}
    onChange={(e) => setSocCity(e.target.value)}
    className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100"
    required
  />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
    type="text"
    placeholder="Street Address"
    value={socAddress}
    onChange={(e) => setSocAddress(e.target.value)}
    className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100"
  />
              <input
    type="number"
    placeholder="Units"
    value={socUnits}
    onChange={(e) => setSocUnits(Number(e.target.value))}
    min={8}
    max={500}
    className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100 font-mono"
  />
              <input
    type="number"
    step="0.1"
    placeholder="Rate / SqFt"
    value={socRate}
    onChange={(e) => setSocRate(Number(e.target.value))}
    min={1}
    className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100 font-mono"
  />
            </div>
            <div className="flex justify-end gap-2">
              <button
    type="button"
    onClick={() => setShowNewSociety(false)}
    className="px-3 py-1.5 rounded border border-slate-700 text-slate-300"
  >
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium">
                Create Society Workspace
              </button>
            </div>
          </form>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {societies.map((s) => {
    const isActive = s.id === activeSocietyId;
    return <button
      key={s.id}
      onClick={() => switchSociety(s.id)}
      className={`p-3.5 rounded-lg border text-left transition-colors ${isActive ? "bg-emerald-950/30 border-emerald-500/60 text-white" : "bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700"}`}
    >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs truncate">{s.name}</span>
                  {isActive && <span className="text-[10px] font-mono text-emerald-400 shrink-0">Active</span>}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-1">{s.registrationNumber}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {s.city} · {s.totalUnits} Units
                </div>
              </button>;
  })}
        </div>
      </div>

      {
    /* Society Profile & Statutory Rules */
  }
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 text-xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-700/80">
            <Landmark className="w-4 h-4 text-emerald-400" />
            <h2 className="font-semibold text-slate-200 text-sm">Society Legal Registration</h2>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Society Name:</span>
              <span className="font-semibold text-slate-200">{societyInfo.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Registration Number:</span>
              <span className="font-mono text-emerald-400 font-bold">{societyInfo.registrationNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Enrolled Units:</span>
              <span className="font-mono text-slate-200">{societyInfo.totalUnits} Units</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">President:</span>
              <span className="text-slate-200">{societyInfo.presidentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Hon. Treasurer:</span>
              <span className="text-slate-200">{societyInfo.treasurerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Statutory Auditor:</span>
              <span className="text-slate-200">{societyInfo.internalAuditorName}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 text-xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-700/80">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h2 className="font-semibold text-slate-200 text-sm">Statutory Financial Bye-Laws</h2>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Base Maintenance Rate:</span>
              <span className="font-mono text-slate-200 font-semibold">₹{societyInfo.maintenancePerSqFt} per sq.ft / month</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Due Date Every Month:</span>
              <span className="font-mono text-slate-200 font-semibold">{societyInfo.defaultDueDayOfMonth}th of each month</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Default Late Penalty:</span>
              <span className="font-mono text-amber-400 font-semibold">₹{societyInfo.lateFeePerMonth} / month post due date</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Sinking Reserve Mandate:</span>
              <span className="font-mono text-emerald-400 font-semibold">Minimum 15% to Bank FD</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Bank Interest Policy:</span>
              <span className="text-slate-300">100% Compounded in Reserve FD</span>
            </div>
          </div>
        </div>
      </div>

      {
    /* Financial Categories & Budget Allocation Controls */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-200">
              Manage Financial Categories & Annual Budgets
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Add, delete, or adjust budget allocations for expense and income heads.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-0.5 flex text-xs">
              <button
    onClick={() => setCatTab("EXPENSE")}
    className={`px-3 py-1 rounded-md transition-colors ${catTab === "EXPENSE" ? "bg-emerald-600 text-white font-medium" : "text-slate-400 hover:text-white"}`}
  >
                Expense ({budgetCategories.length})
              </button>
              <button
    onClick={() => setCatTab("INCOME")}
    className={`px-3 py-1 rounded-md transition-colors ${catTab === "INCOME" ? "bg-emerald-600 text-white font-medium" : "text-slate-400 hover:text-white"}`}
  >
                Income ({incomeCategories.length})
              </button>
            </div>

            <button
    onClick={() => setShowAddCat(!showAddCat)}
    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
  >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        {showAddCat && <form onSubmit={handleAddCategory} className="mb-4 p-3.5 bg-slate-900/70 border border-slate-700 rounded-lg grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input
    type="text"
    placeholder={catTab === "EXPENSE" ? "Expense Category Name" : "Income Category Name"}
    value={newCatName}
    onChange={(e) => setNewCatName(e.target.value)}
    className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100"
    required
  />
            <input
    type="text"
    placeholder="Description"
    value={newCatDesc}
    onChange={(e) => setNewCatDesc(e.target.value)}
    className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100"
  />
            {catTab === "EXPENSE" && <input
    type="number"
    placeholder="Annual Budget (₹)"
    value={newCatBudget}
    onChange={(e) => setNewCatBudget(Number(e.target.value))}
    min={1e3}
    className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono"
    required
  />}
            <div className="flex gap-2 justify-end">
              <button
    type="button"
    onClick={() => setShowAddCat(false)}
    className="px-3 py-1.5 rounded border border-slate-700 text-slate-300"
  >
                Cancel
              </button>
              <button type="submit" className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium">
                Save
              </button>
            </div>
          </form>}

        {catTab === "EXPENSE" ? <div className="divide-y divide-slate-800 text-xs">
            {budgetCategories.map((cat) => {
    const isEditing = editingCatId === cat.id;
    return <div key={cat.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="max-w-md">
                    <div className="font-semibold text-slate-200">{cat.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{cat.description}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    {isEditing ? <div className="flex items-center gap-2">
                        <input
      type="number"
      value={editedBudgetAmount}
      onChange={(e) => setEditedBudgetAmount(Number(e.target.value))}
      className="bg-slate-900 border border-slate-600 rounded px-2.5 py-1 text-slate-100 font-mono text-xs w-36"
    />
                        <button onClick={() => saveEdit(cat.id)} className="p-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => setEditingCatId(null)} className="p-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-300">
                          <X className="w-4 h-4" />
                        </button>
                      </div> : <div className="text-right">
                        <div className="font-mono font-bold text-slate-200 tabular-nums">
                          ₹{cat.allocatedAnnualBudget.toLocaleString("en-IN")}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Avg: ₹{cat.monthlyAverageBudget.toLocaleString("en-IN")}/mo
                        </div>
                      </div>}

                    {!isEditing && <>
                        <button
      onClick={() => startEdit(cat)}
      className="p-1.5 text-slate-400 hover:text-emerald-400 rounded-lg hover:bg-slate-700/50 transition-colors"
      title="Edit annual budget allocation"
    >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {confirmDeleteCatId === cat.id ? <div className="inline-flex items-center gap-1">
                            <button
      onClick={async () => {
        await deleteCategory(cat.id, "EXPENSE");
        setConfirmDeleteCatId(null);
      }}
      className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-medium"
    >
                              Delete
                            </button>
                            <button
      onClick={() => setConfirmDeleteCatId(null)}
      className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-[10px]"
    >
                              Cancel
                            </button>
                          </div> : <button
      onClick={() => setConfirmDeleteCatId(cat.id)}
      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-700/50 transition-colors"
      title="Delete category"
    >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>}
                      </>}
                  </div>
                </div>;
  })}
          </div> : <div className="divide-y divide-slate-800 text-xs">
            {incomeCategories.map((cat) => <div key={cat.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-200">{cat.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{cat.description}</div>
                </div>
                {confirmDeleteCatId === cat.id ? <div className="inline-flex items-center gap-1">
                    <button
    onClick={async () => {
      await deleteCategory(cat.id, "INCOME");
      setConfirmDeleteCatId(null);
    }}
    className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-medium"
  >
                      Delete
                    </button>
                    <button
    onClick={() => setConfirmDeleteCatId(null)}
    className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-[10px]"
  >
                      Cancel
                    </button>
                  </div> : <button
    onClick={() => setConfirmDeleteCatId(cat.id)}
    className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-700/50 transition-colors"
    title="Delete income category"
  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>}
              </div>)}
          </div>}
      </div>

      {
    /* Resident Inquiries & Committee Response Desk */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Resident Financial Inquiries ({inquiries.filter((i) => i.status === "PENDING").length} Pending)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Respond directly to resident questions about bills, late fees, and audit items.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          {inquiries.length === 0 ? <div className="p-4 text-center text-slate-500">No resident inquiries logged yet.</div> : inquiries.map((inq) => <div key={inq.id} className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-semibold text-slate-200">
                      {inq.subject}{" "}
                      <span className="font-mono text-emerald-400">· Unit {inq.flatNumber}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {inq.residentName} · {inq.category} · {inq.createdAt}
                    </div>
                  </div>
                  <span
    className={`text-[11px] font-medium ${inq.status === "RESOLVED" ? "text-emerald-400" : "text-amber-400"}`}
  >
                    {inq.status === "RESOLVED" ? "Resolved" : "Pending Reply"}
                  </span>
                </div>

                <p className="text-slate-300">{inq.message}</p>

                {inq.response ? <div className="p-2.5 bg-slate-800/80 rounded border border-slate-700 text-slate-200">
                    <div className="text-[10px] font-semibold text-emerald-400 mb-0.5">
                      Replied by {inq.respondedBy} ({inq.respondedAt}):
                    </div>
                    <p>{inq.response}</p>
                  </div> : <div className="flex gap-2 pt-1">
                    <input
    type="text"
    placeholder="Write official committee response..."
    value={replyTexts[inq.id] || ""}
    onChange={(e) => setReplyTexts((prev) => ({ ...prev, [inq.id]: e.target.value }))}
    className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100"
  />
                    <button
    onClick={async () => {
      const txt = replyTexts[inq.id]?.trim();
      if (!txt) return;
      await respondToInquiry(inq.id, txt);
      setReplyTexts((prev) => ({ ...prev, [inq.id]: "" }));
    }}
    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
  >
                      <Send className="w-3.5 h-3.5" />
                      <span>Reply</span>
                    </button>
                  </div>}
              </div>)}
        </div>
      </div>

      {
    /* Immutable Audit Log */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-400" />
              <span>Immutable System Audit Trail</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Chronological server-recorded log of all additions, approvals, edits, exports, and reminders
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
    type="text"
    placeholder="Search logs..."
    value={auditSearch}
    onChange={(e) => setAuditSearch(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
  />
            </div>

            <select
    value={auditActionFilter}
    onChange={(e) => setAuditActionFilter(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
  >
              <option value="ALL">All Actions</option>
              <option value="CREATE_INCOME">Income Recorded</option>
              <option value="UPDATE_INCOME">Income Updated</option>
              <option value="DELETE_INCOME">Income Deleted</option>
              <option value="CREATE_EXPENSE">Expense Logged</option>
              <option value="UPDATE_EXPENSE">Expense Updated</option>
              <option value="APPROVE_EXPENSE">Expense Approved</option>
              <option value="DELETE_EXPENSE">Expense Deleted</option>
              <option value="UPDATE_BUDGET">Budget Modified</option>
              <option value="MANAGE_CATEGORY">Category Managed</option>
              <option value="GENERATE_REPORT">Report Generated</option>
              <option value="EXPORT_DATA">Data Exported</option>
              <option value="SEND_REMINDER">Reminder Sent</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-slate-800 overflow-x-auto text-xs">
          {filteredAuditLogs.map((log) => <div key={log.id} className="py-3 px-2 hover:bg-slate-700/30 rounded-lg transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-400 font-mono mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-300">{log.operatorName}</span>
                  <span className="text-slate-500">({log.operatorRole})</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-emerald-400">{log.action}</span>
                </div>
                <span>{log.timestamp}</span>
              </div>
              <div className="text-slate-200 mt-1">{log.details}</div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">Target: {log.targetReference}</div>
            </div>)}
        </div>
      </div>
    </div>;
};
export {
  AdminControls
};
