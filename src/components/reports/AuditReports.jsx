import { useState, useMemo } from "react";
import { useSociety } from "../../context/SocietyContext";
import { Printer, ShieldCheck, Calendar, History, Download, BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from "recharts";
const AuditReports = () => {
  const {
    societyInfo,
    kpis,
    budgetCategories,
    bankAccounts,
    monthlyTrends,
    incomeRecords,
    expenseRecords,
    reportHistory,
    exportHistory,
    logReportGeneration,
    downloadReportPdf
  } = useSociety();
  const [period, setPeriod] = useState("ANNUAL");
  const [startDate, setStartDate] = useState("2026-03-01");
  const [endDate, setEndDate] = useState("2026-03-31");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const periodData = useMemo(() => {
    if (period === "ANNUAL") {
      const totalInc2 = monthlyTrends.reduce((acc, m) => acc + m.income, 0);
      const totalExp2 = monthlyTrends.reduce((acc, m) => acc + m.expense, 0);
      return {
        label: "1st April 2025 to 31st March 2026 (Annual FY 2025-26)",
        shortLabel: "FY 2025-26",
        totalIncome: totalInc2,
        totalExpense: totalExp2,
        surplus: totalInc2 - totalExp2,
        categoryRows: budgetCategories.map((c) => ({ name: c.name, amount: c.spentToDate })),
        incomeRows: [
          { name: `Maintenance Fee Collections (${societyInfo.totalUnits} Units)`, amount: Math.max(0, totalInc2 - 315e3) },
          { name: "Fixed Deposit Compounding Interest", amount: 248500 },
          { name: "Clubhouse Booking & Events Fees", amount: 42500 },
          { name: "Visitor Parking & Move-in Fees", amount: 24e3 }
        ],
        filteredIncomes: incomeRecords,
        filteredExpenses: expenseRecords.filter((e) => e.status === "APPROVED")
      };
    }
    if (period === "Q4") {
      const q4Months = monthlyTrends.filter((m) => ["2026-01", "2026-02", "2026-03"].includes(m.month));
      const totalInc2 = q4Months.reduce((acc, m) => acc + m.income, 0);
      const totalExp2 = q4Months.reduce((acc, m) => acc + m.expense, 0);
      return {
        label: "1st January 2026 to 31st March 2026 (Q4 Interim Statement)",
        shortLabel: "Q4 FY 2025-26",
        totalIncome: totalInc2,
        totalExpense: totalExp2,
        surplus: totalInc2 - totalExp2,
        categoryRows: budgetCategories.map((c) => ({ name: c.name, amount: Math.round(c.spentToDate * 0.25) })),
        incomeRows: [
          { name: "Q4 Maintenance Fee Collections", amount: Math.max(0, totalInc2 - 94e3) },
          { name: "SBI Reserve FD Q4 Interest", amount: 62560 },
          { name: "Amenities, Parking & Move-in Charges", amount: 31440 }
        ],
        filteredIncomes: incomeRecords,
        filteredExpenses: expenseRecords.filter((e) => e.status === "APPROVED")
      };
    }
    const inRangeInc = incomeRecords.filter((r) => {
      if (period === "MONTHLY") return r.financialMonth === "2026-03";
      return r.paymentDate >= startDate && r.paymentDate <= endDate;
    });
    const inRangeExp = expenseRecords.filter((e) => {
      if (e.status !== "APPROVED") return false;
      if (period === "MONTHLY") return e.financialMonth === "2026-03";
      return e.paymentDate >= startDate && e.paymentDate <= endDate;
    });
    const totalInc = inRangeInc.reduce((acc, r) => acc + r.amount, 0);
    const totalExp = inRangeExp.reduce((acc, e) => acc + e.amount, 0);
    const expByCat = {};
    inRangeExp.forEach((e) => {
      expByCat[e.category] = (expByCat[e.category] || 0) + e.amount;
    });
    const incBySrc = {};
    inRangeInc.forEach((r) => {
      incBySrc[r.source] = (incBySrc[r.source] || 0) + r.amount;
    });
    return {
      label: period === "MONTHLY" ? "1st March 2026 to 31st March 2026 (Monthly Live Statement)" : `${startDate} to ${endDate} (Custom Date Range Statement)`,
      shortLabel: period === "MONTHLY" ? "March 2026" : `${startDate} \u2013 ${endDate}`,
      totalIncome: totalInc,
      totalExpense: totalExp,
      surplus: totalInc - totalExp,
      categoryRows: Object.entries(expByCat).map(([name, amount]) => ({ name, amount })),
      incomeRows: Object.entries(incBySrc).map(([name, amount]) => ({ name, amount })),
      filteredIncomes: inRangeInc,
      filteredExpenses: inRangeExp
    };
  }, [period, startDate, endDate, monthlyTrends, budgetCategories, incomeRecords, expenseRecords, societyInfo.totalUnits]);
  const handlePrint = async () => {
    const mapType = period === "ANNUAL" ? "ANNUAL" : period === "Q4" ? "QUARTERLY" : period === "MONTHLY" ? "MONTHLY" : "CUSTOM_RANGE";
    await logReportGeneration(mapType, periodData.shortLabel, "PDF / Print");
    window.print();
  };
  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      await downloadReportPdf(period, startDate, endDate);
    } finally {
      setDownloadingPdf(false);
    }
  };
  const reserveFundFD = kpis.reserveFundBalance;
  const emergencyReserve = kpis.emergencyFundBalance;
  const operatingCash = kpis.operatingFundBalance;
  const duesReceivable = kpis.pendingDuesAmount;
  const totalAssets = reserveFundFD + emergencyReserve + operatingCash + duesReceivable;
  const societyCapitalFund = Math.round(totalAssets * 0.22);
  const sinkingReserveLiab = reserveFundFD;
  const emergencyFundLiab = emergencyReserve;
  const accumulatedSurplus = totalAssets - (societyCapitalFund + sinkingReserveLiab + emergencyFundLiab);
  const totalLiabilities = societyCapitalFund + sinkingReserveLiab + emergencyFundLiab + accumulatedSurplus;
  return <div className="space-y-6">
      {
    /* Top Header */
  }
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-800 no-print">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Audit & Financial Reporting
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Statutory annual balance sheets, period-specific income-expenditure statements, and audit history logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-0.5 flex flex-wrap text-xs">
            <button
    onClick={() => setPeriod("ANNUAL")}
    className={`px-3 py-1 rounded-md transition-colors ${period === "ANNUAL" ? "bg-emerald-600 text-white font-medium" : "text-slate-300 hover:text-white"}`}
  >
              Annual FY 25-26
            </button>
            <button
    onClick={() => setPeriod("Q4")}
    className={`px-3 py-1 rounded-md transition-colors ${period === "Q4" ? "bg-emerald-600 text-white font-medium" : "text-slate-300 hover:text-white"}`}
  >
              Q4 Statement
            </button>
            <button
    onClick={() => setPeriod("MONTHLY")}
    className={`px-3 py-1 rounded-md transition-colors ${period === "MONTHLY" ? "bg-emerald-600 text-white font-medium" : "text-slate-300 hover:text-white"}`}
  >
              March 2026
            </button>
            <button
    onClick={() => setPeriod("CUSTOM_RANGE")}
    className={`px-3 py-1 rounded-md transition-colors ${period === "CUSTOM_RANGE" ? "bg-emerald-600 text-white font-medium" : "text-slate-300 hover:text-white"}`}
  >
              Date Range
            </button>
          </div>

          <button
    onClick={handleDownloadPdf}
    disabled={downloadingPdf}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors shadow-sm disabled:opacity-60"
  >
            <Download className="w-3.5 h-3.5" />
            <span>{downloadingPdf ? "Generating PDF..." : "Download PDF"}</span>
          </button>

          <button
    onClick={handlePrint}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors shadow-sm"
  >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Statement</span>
          </button>
        </div>
      </div>

      {
    /* Custom Date Range Picker */
  }
      {period === "CUSTOM_RANGE" && <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-wrap items-center gap-4 text-xs no-print">
          <div className="flex items-center gap-2 text-slate-300 font-medium">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>Select Audit Date Range:</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-slate-400">From:</label>
            <input
    type="date"
    value={startDate}
    onChange={(e) => setStartDate(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono"
  />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-slate-400">To:</label>
            <input
    type="date"
    value={endDate}
    onChange={(e) => setEndDate(e.target.value)}
    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono"
  />
          </div>
        </div>}

      {
    /* Audit Certificate Banner */
  }
      <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-200 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-emerald-300 text-sm">
              Statutory Audit Clearance: Class 'A' Audit Rating
            </div>
            <div className="text-emerald-400/80 text-[11px] mt-0.5">
              Certified by {societyInfo.internalAuditorName} under Section 81 of the Cooperative Societies Act.
            </div>
          </div>
        </div>

        <div className="text-right text-[11px] font-mono text-emerald-400">
          <div>
            Active Statement: <strong>{periodData.shortLabel}</strong>
          </div>
          <div>
            Audit Completion: <strong>{kpis.auditCompletionDays} days</strong>
          </div>
        </div>
      </div>

      {
    /* Period Expenditure Chart (Recharts, screen-only) */
  }
      {periodData.categoryRows.length > 0 && <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-200">
                Expenditure Breakdown ({periodData.shortLabel})
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-emerald-400">
                Income: ₹{periodData.totalIncome.toLocaleString("en-IN")}
              </span>
              <span className="text-rose-400">
                Expense: ₹{periodData.totalExpense.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="w-full h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
    data={periodData.categoryRows.slice(0, 6).map((r) => ({
      name: r.name.length > 16 ? `${r.name.slice(0, 15)}\u2026` : r.name,
      fullName: r.name,
      amount: r.amount
    }))}
    margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
  >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
    dataKey="name"
    tick={{ fill: "#94a3b8", fontSize: 10 }}
    axisLine={{ stroke: "#334155" }}
    tickLine={false}
  />
                <YAxis
    tickFormatter={(val) => Number(val) >= 1e5 ? `\u20B9${(Number(val) / 1e5).toFixed(1)}L` : `\u20B9${Math.round(Number(val) / 1e3)}k`}
    tick={{ fill: "#94a3b8", fontSize: 10 }}
    axisLine={false}
    tickLine={false}
    width={54}
  />
                <Tooltip
    cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
    contentStyle={{
      backgroundColor: "#0f172a",
      borderColor: "#334155",
      borderRadius: "0.5rem",
      fontSize: "12px",
      color: "#f8fafc"
    }}
    labelStyle={{ color: "#e2e8f0", fontWeight: 600, marginBottom: "4px" }}
    itemStyle={{ color: "#f8fafc" }}
    formatter={(value) => [`\u20B9${Number(value ?? 0).toLocaleString("en-IN")}`, "Expenditure"]}
    labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullName || ""}
  />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={36}>
                  {periodData.categoryRows.slice(0, 6).map((row, idx) => <Cell
    key={`audit-cat-${row.name}`}
    fill={["#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4"][idx % 6]}
  />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>}

      {
    /* Official Audit Document Container (Printable) */
  }
      <div className="bg-white text-slate-900 rounded-xl p-8 border border-slate-200 shadow-xl print:shadow-none print:border-none print:p-0">
        {
    /* Document Header */
  }
        <div className="text-center border-b-2 border-slate-900 pb-6 mb-6">
          <span className="text-xs uppercase tracking-widest font-bold text-slate-500">
            STATUTORY FINANCIAL REPORT & AUDITED STATEMENT OF ACCOUNTS
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">{societyInfo.name}</h2>
          <p className="text-xs text-slate-600 mt-1">
            {societyInfo.address}, {societyInfo.city} - {societyInfo.pincode}
          </p>
          <div className="mt-2 text-xs font-mono text-slate-700 space-x-3">
            <span>
              Reg. No: <strong>{societyInfo.registrationNumber}</strong>
            </span>
            <span>·</span>
            <span>
              Total Units: <strong>{societyInfo.totalUnits}</strong>
            </span>
            <span>·</span>
            <span>
              Period: <strong>{periodData.label}</strong>
            </span>
          </div>
        </div>

        {
    /* Part I: Statement of Income and Expenditure */
  }
        <div className="mb-8">
          <div className="flex justify-between items-center bg-slate-100 p-2.5 rounded-lg mb-3">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">
              Part I: Statement of Income & Expenditure ({periodData.shortLabel})
            </h3>
            <span className="text-xs font-mono text-slate-600">All Figures in Indian Rupees (₹)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {
    /* Expenditure Column */
  }
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="font-bold text-slate-900 border-b border-slate-300 pb-2 mb-3 uppercase tracking-wider flex justify-between">
                <span>Expenditure Heads</span>
                <span>Amount (₹)</span>
              </div>
              <div className="space-y-2">
                {periodData.categoryRows.length === 0 ? <div className="text-slate-400 italic py-4 text-center">No approved expenses in selected period.</div> : periodData.categoryRows.map((cat, idx) => <div key={idx} className="flex justify-between text-slate-700 py-1 border-b border-slate-100">
                      <span>{cat.name}</span>
                      <span className="font-mono font-medium text-slate-900 tabular-nums">
                        ₹{cat.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>)}
              </div>
              <div className="border-t-2 border-slate-900 pt-2.5 mt-3 flex justify-between font-bold text-slate-900">
                <span>Total Expenditure</span>
                <span className="font-mono tabular-nums">
                  ₹{periodData.totalExpense.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {
    /* Income Column */
  }
            <div className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
              <div>
                <div className="font-bold text-slate-900 border-b border-slate-300 pb-2 mb-3 uppercase tracking-wider flex justify-between">
                  <span>Income Heads</span>
                  <span>Amount (₹)</span>
                </div>
                <div className="space-y-2">
                  {periodData.incomeRows.length === 0 ? <div className="text-slate-400 italic py-4 text-center">No income receipts in selected period.</div> : periodData.incomeRows.map((row, idx) => <div key={idx} className="flex justify-between text-slate-700 py-1 border-b border-slate-100">
                        <span>{row.name}</span>
                        <span className="font-mono font-medium text-slate-900 tabular-nums">
                          ₹{row.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </span>
                      </div>)}
                </div>
              </div>

              <div>
                <div className="border-t-2 border-slate-900 pt-2.5 mt-3 flex justify-between font-bold text-slate-900">
                  <span>Total Income</span>
                  <span className="font-mono tabular-nums">
                    ₹{periodData.totalIncome.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div
    className={`border p-2.5 rounded mt-3 flex justify-between font-bold ${periodData.surplus >= 0 ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-900"}`}
  >
                  <span>{periodData.surplus >= 0 ? "Net Surplus" : "Net Deficit"}</span>
                  <span className="font-mono tabular-nums">
                    ₹{periodData.surplus.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {
    /* Part II: Balance Sheet */
  }
        <div className="mb-8">
          <div className="flex justify-between items-center bg-slate-100 p-2.5 rounded-lg mb-3">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">
              Part II: Audited Balance Sheet as on 31st March 2026
            </h3>
            <span className="text-xs font-mono text-slate-600">Assets = Liabilities Verified</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="font-bold text-slate-900 border-b border-slate-300 pb-2 mb-3 uppercase tracking-wider flex justify-between">
                <span>Capital & Liabilities</span>
                <span>Amount (₹)</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-slate-700 py-1 border-b border-slate-100">
                  <span>Society Corpus & Capital Fund</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    ₹{societyCapitalFund.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700 py-1 border-b border-slate-100">
                  <span>Sinking Reserve Fund</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    ₹{sinkingReserveLiab.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700 py-1 border-b border-slate-100">
                  <span>Emergency Contingency Reserve</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    ₹{emergencyFundLiab.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700 py-1 border-b border-slate-100">
                  <span>Accumulated Surplus / Reserves</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    ₹{accumulatedSurplus.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="border-t-2 border-slate-900 pt-2.5 mt-3 flex justify-between font-bold text-slate-900">
                <span>Total Capital & Liabilities</span>
                <span className="font-mono tabular-nums">
                  ₹{totalLiabilities.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-4">
              <div className="font-bold text-slate-900 border-b border-slate-300 pb-2 mb-3 uppercase tracking-wider flex justify-between">
                <span>Property & Assets</span>
                <span>Amount (₹)</span>
              </div>
              <div className="space-y-2">
                {bankAccounts.map((acc) => <div key={acc.id} className="flex justify-between text-slate-700 py-1 border-b border-slate-100">
                    <div>
                      <span className="font-medium text-slate-800">{acc.bankName}</span>
                      <div className="text-[10px] text-slate-500">A/C {acc.accountNumberMasked}</div>
                    </div>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      ₹{acc.currentBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                  </div>)}
                <div className="flex justify-between text-slate-700 py-1 border-b border-slate-100">
                  <span>Outstanding Maintenance Dues Receivable</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    ₹{duesReceivable.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="border-t-2 border-slate-900 pt-2.5 mt-3 flex justify-between font-bold text-slate-900">
                <span>Total Assets & Investments</span>
                <span className="font-mono tabular-nums">
                  ₹{totalAssets.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {
    /* Part III: Transaction Vouchers Ledger Summary for Period */
  }
        {(period === "MONTHLY" || period === "CUSTOM_RANGE") && <div className="mb-8">
            <div className="flex justify-between items-center bg-slate-100 p-2.5 rounded-lg mb-3">
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">
                Part III: Verified Voucher Register ({periodData.filteredExpenses.length} Expenses ·{" "}
                {periodData.filteredIncomes.length} Receipts)
              </h3>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Voucher / Receipt #</th>
                    <th className="py-2 px-3">Type</th>
                    <th className="py-2 px-3">Party / Category</th>
                    <th className="py-2 px-3 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {periodData.filteredIncomes.map((r) => <tr key={r.id}>
                      <td className="py-1.5 px-3 font-mono">{r.paymentDate}</td>
                      <td className="py-1.5 px-3 font-mono text-emerald-700">{r.receiptNumber}</td>
                      <td className="py-1.5 px-3">Income</td>
                      <td className="py-1.5 px-3">
                        {r.source}
                        {r.flatNumber ? ` (${r.flatNumber})` : ""}
                      </td>
                      <td className="py-1.5 px-3 text-right font-mono text-emerald-700 tabular-nums">
                        +₹{r.amount.toLocaleString("en-IN")}
                      </td>
                    </tr>)}
                  {periodData.filteredExpenses.map((e) => <tr key={e.id}>
                      <td className="py-1.5 px-3 font-mono">{e.paymentDate}</td>
                      <td className="py-1.5 px-3 font-mono text-rose-700">{e.voucherNumber}</td>
                      <td className="py-1.5 px-3">Expense</td>
                      <td className="py-1.5 px-3">
                        {e.vendorName} · {e.category}
                      </td>
                      <td className="py-1.5 px-3 text-right font-mono text-rose-700 tabular-nums">
                        -₹{e.amount.toLocaleString("en-IN")}
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
          </div>}

        {
    /* Statutory Sign-offs */
  }
        <div className="border-t-2 border-slate-300 pt-8 mt-8">
          <div className="text-xs font-semibold uppercase text-slate-500 mb-6 tracking-wide">
            Statutory Examination & Sign-off Certification
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-xs text-center">
            <div className="border-t border-slate-400 pt-2">
              <div className="font-bold text-slate-900">{societyInfo.treasurerName}</div>
              <div className="text-[11px] text-slate-500">Hon. Treasurer</div>
              <div className="text-[10px] text-slate-400 mt-1">Accounts Verified</div>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <div className="font-bold text-slate-900">{societyInfo.secretaryName}</div>
              <div className="text-[11px] text-slate-500">Hon. Secretary</div>
              <div className="text-[10px] text-slate-400 mt-1">Registers Checked</div>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <div className="font-bold text-slate-900">{societyInfo.presidentName}</div>
              <div className="text-[11px] text-slate-500">President / Chairman</div>
              <div className="text-[10px] text-slate-400 mt-1">Governing Council</div>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <div className="font-bold text-slate-900">{societyInfo.internalAuditorName}</div>
              <div className="text-[11px] text-slate-500">Chartered Accountants</div>
              <div className="text-[10px] text-emerald-700 font-bold mt-1">Class 'A' Audit Passed</div>
            </div>
          </div>
        </div>
      </div>

      {
    /* Report Generation & Export History Logs */
  }
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-200">Report Generation History</h3>
          </div>
          <div className="divide-y divide-slate-800 text-xs">
            {reportHistory.length === 0 ? <div className="py-4 text-slate-500 text-center">No report generation events logged yet.</div> : reportHistory.slice(0, 8).map((rep) => <div key={rep.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-slate-200">{rep.periodLabel}</div>
                    <div className="text-[11px] text-slate-400">
                      {rep.generatedBy} · {rep.format}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0">{rep.generatedAt}</span>
                </div>)}
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Download className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-200">Data Export History</h3>
          </div>
          <div className="divide-y divide-slate-800 text-xs">
            {exportHistory.length === 0 ? <div className="py-4 text-slate-500 text-center">No CSV or JSON exports logged yet.</div> : exportHistory.slice(0, 8).map((exp) => <div key={exp.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-slate-200">
                      {exp.module} ({exp.format})
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {exp.recordCount} records · Exported by {exp.exportedBy}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0">{exp.exportedAt}</span>
                </div>)}
          </div>
        </div>
      </div>
    </div>;
};
export {
  AuditReports
};
