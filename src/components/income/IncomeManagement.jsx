import { useState, useMemo } from "react";
import { useSociety } from "../../context/SocietyContext";
import {
  Search,
  Plus,
  Receipt,
  Download,
  CheckCircle,
  ArrowUpDown,
  Edit2,
  Trash2
} from "lucide-react";
const IncomeManagement = ({
  onRecordIncome,
  onEditIncome,
  onViewReceipt
}) => {
  const { incomeRecords, incomeCategories, currentUser, deleteIncome, logExportAction, monthlyTrends } = useSociety();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSource, setSelectedSource] = useState("ALL");
  const [selectedMonth, setSelectedMonth] = useState("ALL");
  const [selectedTower, setSelectedTower] = useState("ALL");
  const [sortBy, setSortBy] = useState("date");
  const [summaryMode, setSummaryMode] = useState("MONTHLY");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const availableMonths = useMemo(() => {
    const set = new Set(incomeRecords.map((r) => r.financialMonth));
    set.add("2026-03");
    return Array.from(set).sort().reverse();
  }, [incomeRecords]);
  const filteredRecords = useMemo(() => {
    return incomeRecords.filter((r) => {
      if (selectedSource !== "ALL" && r.source !== selectedSource) return false;
      if (selectedMonth !== "ALL" && r.financialMonth !== selectedMonth) return false;
      if (selectedTower !== "ALL") {
        if (!r.flatNumber || !r.flatNumber.startsWith(selectedTower)) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchFlat = r.flatNumber?.toLowerCase().includes(q);
        const matchName = r.residentName?.toLowerCase().includes(q);
        const matchRef = r.transactionRef.toLowerCase().includes(q);
        const matchReceipt = r.receiptNumber.toLowerCase().includes(q);
        const matchSource = r.source.toLowerCase().includes(q);
        if (!matchFlat && !matchName && !matchRef && !matchReceipt && !matchSource) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === "date") return new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime();
      return b.amount - a.amount;
    });
  }, [incomeRecords, selectedSource, selectedMonth, selectedTower, searchQuery, sortBy]);
  const totalCollected = filteredRecords.reduce((acc, r) => acc + r.amount, 0);
  const totalLateFees = filteredRecords.reduce((acc, r) => acc + r.lateFee, 0);
  const annualTotalIncome = monthlyTrends.reduce((acc, m) => acc + m.income, 0);
  const exportCSV = async () => {
    const headers = [
      "Receipt No",
      "Date",
      "Source",
      "Flat",
      "Resident Name",
      "Amount (INR)",
      "Late Fee",
      "Mode",
      "Ref UTR",
      "Remarks"
    ];
    const rows = filteredRecords.map((r) => [
      r.receiptNumber,
      r.paymentDate,
      `"${r.source}"`,
      r.flatNumber || "N/A",
      `"${r.residentName || "N/A"}"`,
      r.amount,
      r.lateFee,
      r.paymentMode,
      r.transactionRef,
      `"${r.remarks || ""}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Income_Collections_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    await logExportAction("Income", "CSV", filteredRecords.length);
  };
  return <div className="space-y-6">
      {
    /* Top Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Income & Maintenance Collections
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Verified maintenance collections, late penalty reconciliation, and e-receipt repository.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
    onClick={exportCSV}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
  >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          {currentUser && currentUser.role !== "RESIDENT" && <button
    onClick={onRecordIncome}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors shadow-sm"
  >
              <Plus className="w-3.5 h-3.5" />
              <span>Record New Collection</span>
            </button>}
        </div>
      </div>

      {
    /* Summary Stat Strips */
  }
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>{summaryMode === "MONTHLY" ? "Filtered Ledger Income" : "Annual FY 2025-26 Total"}</span>
              <button
    onClick={() => setSummaryMode(summaryMode === "MONTHLY" ? "YEARLY" : "MONTHLY")}
    className="text-[10px] text-emerald-400 hover:underline font-medium"
  >
                ({summaryMode === "MONTHLY" ? "Show Yearly" : "Show Filtered"})
              </button>
            </div>
            <div className="text-lg font-bold font-mono text-emerald-400 mt-1 tabular-nums">
              ₹{(summaryMode === "MONTHLY" ? totalCollected : annualTotalIncome).toLocaleString("en-IN")}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-mono">
            ₹
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">Total Receipts Issued</div>
            <div className="text-lg font-bold font-mono text-white mt-1 tabular-nums">
              {filteredRecords.length} Vouchers
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Receipt className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">Late Payment Penalties Accrued</div>
            <div className="text-lg font-bold font-mono text-amber-400 mt-1 tabular-nums">
              ₹{totalLateFees.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {
    /* Filters Toolbar */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
    type="text"
    placeholder="Search Flat (e.g. A-402), Name, or UTR..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
  />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <select
    value={selectedSource}
    onChange={(e) => setSelectedSource(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
  >
              <option value="ALL">All Sources</option>
              {incomeCategories.map((cat) => <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>)}
            </select>

            <select
    value={selectedMonth}
    onChange={(e) => setSelectedMonth(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none font-mono"
  >
              <option value="ALL">All Months (FY 25-26)</option>
              {availableMonths.map((m) => <option key={m} value={m}>
                  {m}
                </option>)}
            </select>

            <select
    value={selectedTower}
    onChange={(e) => setSelectedTower(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none font-mono"
  >
              <option value="ALL">All Towers</option>
              <option value="A">Tower A</option>
              <option value="B">Tower B</option>
              <option value="C">Tower C</option>
              <option value="D">Tower D</option>
            </select>

            <button
    onClick={() => setSortBy(sortBy === "date" ? "amount" : "date")}
    className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
  >
              <ArrowUpDown className="w-3 h-3 text-slate-400" />
              <span>Sort: {sortBy === "date" ? "Latest Date" : "Highest Amount"}</span>
            </button>
          </div>
        </div>
      </div>

      {
    /* Income Records Table */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400 uppercase tracking-wider bg-slate-900/50">
                <th className="py-3 px-4">Receipt No.</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Unit / Member</th>
                <th className="py-3 px-4">Category Source</th>
                <th className="py-3 px-4">Payment Mode & UTR</th>
                <th className="py-3 px-4 text-right">Amount (₹)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredRecords.length === 0 ? <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No income records match the current filter criteria.
                  </td>
                </tr> : filteredRecords.map((record) => <tr key={record.id} className="hover:bg-slate-750/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-emerald-400 whitespace-nowrap">
                      {record.receiptNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{record.paymentDate}</td>
                    <td className="py-3 px-4">
                      {record.flatNumber ? <div>
                          <span className="font-mono font-bold text-slate-200">Unit {record.flatNumber}</span>
                          <span className="text-slate-400 block text-[11px]">{record.residentName}</span>
                        </div> : <span className="text-slate-400 italic">Society General Account</span>}
                    </td>
                    <td className="py-3 px-4 text-slate-300 font-medium whitespace-nowrap">
                      {record.source}
                      {record.lateFee > 0 && <span className="ml-1.5 text-[10px] text-amber-400 font-mono">
                          (+₹{record.lateFee} Late Fee)
                        </span>}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      <span className="text-slate-300 font-medium">{record.paymentMode}</span> · {record.transactionRef}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400 whitespace-nowrap tabular-nums">
                      ₹{record.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
    onClick={() => onViewReceipt(record)}
    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-700/60 hover:bg-slate-700 text-slate-200 border border-slate-600 text-[11px] font-medium transition-colors"
  >
                          <Receipt className="w-3 h-3 text-emerald-400" />
                          <span>E-Receipt</span>
                        </button>

                        {currentUser && currentUser.role !== "RESIDENT" && <>
                            <button
    onClick={() => onEditIncome(record)}
    className="p-1 text-slate-400 hover:text-emerald-400 transition-colors"
    title="Edit receipt"
  >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteId === record.id ? <div className="inline-flex items-center gap-1 ml-1">
                                <button
    onClick={async () => {
      await deleteIncome(record.id);
      setConfirmDeleteId(null);
    }}
    className="px-1.5 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-medium"
  >
                                  Confirm
                                </button>
                                <button
    onClick={() => setConfirmDeleteId(null)}
    className="px-1.5 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px]"
  >
                                  Cancel
                                </button>
                              </div> : <button
    onClick={() => setConfirmDeleteId(record.id)}
    className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
    title="Delete receipt"
  >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>}
                          </>}
                      </div>
                    </td>
                  </tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>;
};
export {
  IncomeManagement
};
