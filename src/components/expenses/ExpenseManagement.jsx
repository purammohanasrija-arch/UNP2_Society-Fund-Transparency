import { useState, useMemo } from "react";
import { useSociety } from "../../context/SocietyContext";
import {
  Search,
  Plus,
  FileText,
  Download,
  Trash2,
  Edit2,
  Check,
  X,
  CheckCircle2,
  Clock,
  XCircle
} from "lucide-react";
const ExpenseManagement = ({
  onLogExpense,
  onEditExpense,
  onViewInvoice
}) => {
  const {
    expenseRecords,
    budgetCategories,
    currentUser,
    deleteExpense,
    updateExpenseStatus,
    logExportAction
  } = useSociety();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const filteredExpenses = useMemo(() => {
    return expenseRecords.filter((exp) => {
      if (selectedCategory !== "ALL" && exp.category !== selectedCategory) return false;
      if (selectedStatus !== "ALL" && exp.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchVendor = exp.vendorName.toLowerCase().includes(q);
        const matchVoucher = exp.voucherNumber.toLowerCase().includes(q);
        const matchInv = exp.invoiceNumber.toLowerCase().includes(q);
        const matchCat = exp.category.toLowerCase().includes(q);
        if (!matchVendor && !matchVoucher && !matchInv && !matchCat) return false;
      }
      return true;
    });
  }, [expenseRecords, selectedCategory, selectedStatus, searchQuery]);
  const exportCSV = async () => {
    const headers = [
      "Voucher No",
      "Date",
      "Category",
      "Vendor Name",
      "Invoice No",
      "Amount (INR)",
      "Payment Mode",
      "Approved By",
      "Status",
      "Remarks"
    ];
    const rows = filteredExpenses.map((e) => [
      e.voucherNumber,
      e.paymentDate,
      `"${e.category}"`,
      `"${e.vendorName}"`,
      e.invoiceNumber,
      e.amount,
      e.paymentMode,
      `"${e.approvedBy}"`,
      e.status,
      `"${e.remarks}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Expense_Disbursements_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    await logExportAction("Expenses", "CSV", filteredExpenses.length);
  };
  const displayedCategories = showAllCategories ? budgetCategories : budgetCategories.slice(0, 6);
  return <div className="space-y-6">
      {
    /* Top Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Expense & Vendor Management
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Transparent vendor disbursements, uploaded tax invoices, committee approvals, and budget variance tracking.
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
    onClick={onLogExpense}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors shadow-sm"
  >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Vendor Expense</span>
            </button>}
        </div>
      </div>

      {
    /* Budget vs Actual Variance Section */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-200">
              FY 2025-26 Budget vs Actual Variance
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live consumption against approved Annual General Meeting (AGM) allocations ({budgetCategories.length} categories)
            </p>
          </div>
          {budgetCategories.length > 6 && <button
    onClick={() => setShowAllCategories(!showAllCategories)}
    className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
  >
              {showAllCategories ? "Show Top 6" : `Show All ${budgetCategories.length} Categories`}
            </button>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
          {displayedCategories.map((cat) => {
    const utilPct = cat.allocatedAnnualBudget > 0 ? Math.round(cat.spentToDate / cat.allocatedAnnualBudget * 100) : 0;
    const isOver = utilPct > 95;
    const isNear = utilPct > 85 && !isOver;
    return <div key={cat.id} className="bg-slate-900/70 border border-slate-800 p-3.5 rounded-lg">
                <div className="flex justify-between items-start text-xs mb-1">
                  <span className="font-semibold text-slate-200">{cat.name}</span>
                  <span
      className={`font-mono font-bold tabular-nums ${isOver ? "text-rose-400" : isNear ? "text-amber-400" : "text-emerald-400"}`}
    >
                    {utilPct}% Utilized
                  </span>
                </div>

                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden my-2">
                  <div
      className={`h-full rounded-full transition-all ${isOver ? "bg-rose-500" : isNear ? "bg-amber-500" : "bg-emerald-500"}`}
      style={{ width: `${Math.min(100, utilPct)}%` }}
    />
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
                  <span>Spent: ₹{(cat.spentToDate / 1e5).toFixed(2)}L</span>
                  <span>Budget: ₹{(cat.allocatedAnnualBudget / 1e5).toFixed(2)}L</span>
                </div>
              </div>;
  })}
        </div>
      </div>

      {
    /* Filter Toolbar */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
    type="text"
    placeholder="Search Vendor, Voucher, or Invoice #..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
  />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <select
    value={selectedCategory}
    onChange={(e) => setSelectedCategory(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
  >
              <option value="ALL">All Categories</option>
              {budgetCategories.map((cat) => <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>)}
            </select>

            <select
    value={selectedStatus}
    onChange={(e) => setSelectedStatus(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
  >
              <option value="ALL">All Statuses</option>
              <option value="APPROVED">Committee Approved</option>
              <option value="PENDING_APPROVAL">Pending Verification</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {
    /* Expenses Table */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400 uppercase tracking-wider bg-slate-900/50">
                <th className="py-3 px-4">Voucher Ref</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Vendor & Particulars</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Disbursed (₹)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredExpenses.length === 0 ? <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No expense records match the selected filters.
                  </td>
                </tr> : filteredExpenses.map((exp) => <tr key={exp.id} className="hover:bg-slate-750/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-200 whitespace-nowrap">
                      {exp.voucherNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{exp.paymentDate}</td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-semibold text-slate-200">{exp.vendorName}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{exp.remarks}</div>
                      <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                        Inv #{exp.invoiceNumber}
                        {exp.invoiceDetails?.uploadedFile && " \xB7 Document Attached"}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-300 font-medium whitespace-nowrap">{exp.category}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {exp.status === "APPROVED" && <span className="text-emerald-400 font-medium flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                        </span>}
                      {exp.status === "PENDING_APPROVAL" && <span className="text-amber-400 font-medium flex items-center gap-1 text-[11px]">
                          <Clock className="w-3.5 h-3.5" /> Pending Sign-Off
                        </span>}
                      {exp.status === "REJECTED" && <span className="text-rose-400 font-medium flex items-center gap-1 text-[11px]">
                          <XCircle className="w-3.5 h-3.5" /> Rejected
                        </span>}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-rose-400 whitespace-nowrap tabular-nums">
                      ₹{exp.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {exp.invoiceDetails && <button
    onClick={() => onViewInvoice(exp)}
    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-700/60 hover:bg-slate-700 text-slate-200 border border-slate-600 text-[11px] font-medium transition-colors"
  >
                            <FileText className="w-3 h-3 text-emerald-400" />
                            <span>View Bill</span>
                          </button>}

                        {currentUser && currentUser.role !== "RESIDENT" && <>
                            {exp.status === "PENDING_APPROVAL" && <>
                                <button
    onClick={() => updateExpenseStatus(exp.id, "APPROVED")}
    className="p-1 rounded bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30"
    title="Approve voucher"
  >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
    onClick={() => updateExpenseStatus(exp.id, "REJECTED")}
    className="p-1 rounded bg-rose-600/20 text-rose-400 hover:bg-rose-600/30"
    title="Reject voucher"
  >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>}

                            <button
    onClick={() => onEditExpense(exp)}
    className="p-1 text-slate-400 hover:text-emerald-400 transition-colors"
    title="Edit voucher"
  >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {confirmDeleteId === exp.id ? <div className="inline-flex items-center gap-1 ml-1">
                                <button
    onClick={async () => {
      await deleteExpense(exp.id, "Committee ledger adjustment");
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
    onClick={() => setConfirmDeleteId(exp.id)}
    className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
    title="Delete and refund"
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
  ExpenseManagement
};
