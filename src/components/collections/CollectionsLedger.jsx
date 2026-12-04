import { useState, useMemo } from "react";
import { useSociety } from "../../context/SocietyContext";
import {
  Search,
  BellRing,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Download
} from "lucide-react";
const CollectionsLedger = ({ onSendReminder, onPayDues }) => {
  const { residents, currentUser, logExportAction } = useSociety();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTower, setSelectedTower] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const filteredResidents = useMemo(() => {
    return residents.filter((r) => {
      if (selectedTower !== "ALL" && r.tower !== selectedTower) return false;
      if (selectedStatus !== "ALL" && r.paymentStatus !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchFlat = r.flatNumber.toLowerCase().includes(q);
        const matchOwner = r.ownerName.toLowerCase().includes(q);
        const matchTenant = r.tenantName?.toLowerCase().includes(q);
        if (!matchFlat && !matchOwner && !matchTenant) return false;
      }
      return true;
    });
  }, [residents, selectedTower, selectedStatus, searchQuery]);
  const paidCount = residents.filter((r) => r.paymentStatus === "PAID").length;
  const pendingCount = residents.filter((r) => r.paymentStatus === "PENDING").length;
  const overdueCount = residents.filter((r) => r.paymentStatus === "OVERDUE").length;
  const totalPendingAmount = residents.reduce((acc, r) => acc + r.outstandingDues, 0);
  const exportCSV = async () => {
    const headers = ["Flat Number", "Tower", "Floor", "Type", "SqFt", "Resident Name", "Monthly Maint", "Status", "Dues (INR)", "Last Paid"];
    const rows = filteredResidents.map((r) => [
      r.flatNumber,
      r.tower,
      r.floor,
      r.unitType,
      r.sqFt,
      `"${r.tenantName || r.ownerName}"`,
      r.monthlyMaintenance,
      r.paymentStatus,
      r.outstandingDues,
      r.lastPaymentDate || "N/A"
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Society_Flats_Ledger_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    await logExportAction("Resident Ledger", "CSV", filteredResidents.length);
  };
  return <div className="space-y-6">
      {
    /* Top Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Resident Collection Ledger & Unit Directory
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Unit-by-unit tracking across {residents.length} flats, overdue dues recovery, and demand notice dispatch.
          </p>
        </div>

        <button
    onClick={exportCSV}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors self-start sm:self-auto"
  >
          <Download className="w-3.5 h-3.5" />
          <span>Export {residents.length}-Unit Ledger</span>
        </button>
      </div>

      {
    /* KPI Counters Strip */
  }
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
          <div className="text-xs text-slate-400">Total Units Enrolled</div>
          <div className="text-xl font-bold font-mono text-white mt-1 tabular-nums">
            {residents.length} Flats
          </div>
          <div className="text-[11px] text-slate-400 mt-1">4 Residential Towers</div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
          <div className="text-xs text-slate-400">Paid Up / Compliant</div>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-1 tabular-nums">
            {paidCount} Flats ({residents.length > 0 ? Math.round(paidCount / residents.length * 100) : 0}%)
          </div>
          <div className="text-[11px] text-emerald-400/90 mt-1">On-time clearance</div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
          <div className="text-xs text-slate-400">Pending Current Month</div>
          <div className="text-xl font-bold font-mono text-amber-400 mt-1 tabular-nums">
            {pendingCount} Flats
          </div>
          <div className="text-[11px] text-amber-400/90 mt-1">Due before 10th</div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
          <div className="text-xs text-slate-400">Overdue Defaulters</div>
          <div className="text-xl font-bold font-mono text-rose-400 mt-1 tabular-nums">
            {overdueCount} Flats (₹{totalPendingAmount.toLocaleString("en-IN")})
          </div>
          <div className="text-[11px] text-rose-400/90 mt-1">Late penalty levied</div>
        </div>
      </div>

      {
    /* Filter and Search Bar */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
    type="text"
    placeholder="Search Flat # (e.g. A-402, B-105) or Resident..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
  />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {
    /* Tower Buttons */
  }
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-0.5 flex text-xs font-mono">
              {["ALL", "A", "B", "C", "D"].map((t) => <button
    key={t}
    onClick={() => setSelectedTower(t)}
    className={`px-2.5 py-1 rounded transition-colors ${selectedTower === t ? "bg-emerald-600 text-white font-bold" : "text-slate-400 hover:text-slate-200"}`}
  >
                  {t === "ALL" ? "All Towers" : `Tower ${t}`}
                </button>)}
            </div>

            {
    /* Status Dropdown */
  }
            <select
    value={selectedStatus}
    onChange={(e) => setSelectedStatus(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
  >
              <option value="ALL">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending (Current Month)</option>
              <option value="OVERDUE">Overdue Defaulters</option>
            </select>
          </div>
        </div>
      </div>

      {
    /* Directory Table */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400 uppercase tracking-wider bg-slate-900/50">
                <th className="py-3 px-4">Flat #</th>
                <th className="py-3 px-4">Type & Area</th>
                <th className="py-3 px-4">Resident Member</th>
                <th className="py-3 px-4 text-right">Monthly Maint. (₹)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Outstanding Dues (₹)</th>
                <th className="py-3 px-4">Last Payment</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredResidents.slice(0, 50).map((r) => <tr key={r.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-100 whitespace-nowrap">
                    {r.flatNumber}
                  </td>
                  <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                    <span className="font-semibold text-slate-300">{r.unitType}</span>
                    <span className="text-[10px] text-slate-500 block font-mono">{r.sqFt} sq.ft</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-200">{r.tenantName || r.ownerName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{r.phone}</div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-300 tabular-nums">
                    ₹{r.monthlyMaintenance.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {r.paymentStatus === "PAID" && <span className="text-emerald-400 font-medium flex items-center gap-1 text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Paid Up
                      </span>}
                    {r.paymentStatus === "PENDING" && <span className="text-amber-400 font-medium flex items-center gap-1 text-[11px]">
                        <AlertCircle className="w-3.5 h-3.5" /> Due Soon
                      </span>}
                    {r.paymentStatus === "OVERDUE" && <span className="text-rose-400 font-medium flex items-center gap-1 text-[11px]">
                        <AlertCircle className="w-3.5 h-3.5" /> Overdue + Penalty
                      </span>}
                    {r.paymentStatus === "PARTIAL" && <span className="text-blue-400 font-medium flex items-center gap-1 text-[11px]">
                        Partial Clearance
                      </span>}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                    {r.outstandingDues > 0 ? <span className="text-rose-400">₹{r.outstandingDues.toLocaleString("en-IN")}</span> : <span className="text-slate-500">₹0.00</span>}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                    {r.lastPaymentDate || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {r.outstandingDues > 0 ? <>
                          {currentUser && currentUser.role !== "RESIDENT" && <button
    onClick={() => onSendReminder(r)}
    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-medium transition-colors"
    title="Send WhatsApp/Email reminder"
  >
                              <BellRing className="w-3 h-3" />
                              <span>Remind</span>
                            </button>}
                          {(currentUser?.role !== "RESIDENT" || currentUser?.flatNumber === r.flatNumber) && <button
    onClick={() => onPayDues(r)}
    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-medium transition-colors"
  >
                              <CreditCard className="w-3 h-3" />
                              <span>Pay</span>
                            </button>}
                        </> : (currentUser?.role !== "RESIDENT" || currentUser?.flatNumber === r.flatNumber) && <button
    onClick={() => onPayDues(r)}
    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 text-[11px] transition-colors"
  >
                            Advance Pay
                          </button>}
                    </div>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>

        {filteredResidents.length > 50 && <div className="p-3 bg-slate-900/40 text-center text-xs text-slate-400 border-t border-slate-800">
            Showing first 50 of {filteredResidents.length} units. Use Search to filter specific flats.
          </div>}
      </div>
    </div>;
};
export {
  CollectionsLedger
};
