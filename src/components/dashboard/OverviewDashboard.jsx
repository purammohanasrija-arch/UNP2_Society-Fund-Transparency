import { useState } from "react";
import { useSociety } from "../../context/SocietyContext";
import { SocietyCoverHero } from "../common/SocietyCoverHero";
import {
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Building2,
  AlertCircle,
  FileText,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  PieChart as PieChartIcon,
  Calendar,
  Landmark,
  CheckCircle2
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie
} from "recharts";
const OverviewDashboard = ({
  onRecordIncome,
  onRecordExpense,
  onViewInvoice,
  onViewReceipt,
  onNavigateTab
}) => {
  const { kpis, bankAccounts, monthlyTrends, budgetCategories, incomeRecords, expenseRecords, currentUser } = useSociety();
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(monthlyTrends.length - 1);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const safeMonthIdx = Math.min(selectedMonthIdx, Math.max(0, monthlyTrends.length - 1));
  const selectedTrend = monthlyTrends[safeMonthIdx] || {
    month: "2026-03",
    shortMonth: "Mar 26",
    income: 0,
    expense: 0,
    surplus: 0,
    collectionRate: 0
  };
  const topCategories = [...budgetCategories].sort((a, b) => b.spentToDate - a.spentToDate).slice(0, 5);
  const totalCategorySpend = budgetCategories.reduce((acc, c) => acc + c.spentToDate, 0);
  const chartData = monthlyTrends.map((m) => ({
    ...m,
    shortLabel: m.shortMonth.split(" ")[0]
  }));
  const donutColors = ["#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6", "#64748b"];
  return <div className="space-y-6">
      {
    /* Webpage Cover Hero Banner */
  }
      <SocietyCoverHero
    onRecordIncome={onRecordIncome}
    onRecordExpense={onRecordExpense}
    onNavigateTab={onNavigateTab}
  />

      {
    /* Primary KPI Grid (6 Cards) */
  }
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {
    /* 1. Total Available Funds */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Society Funds</span>
            <Building2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-white tabular-nums">
              ₹{(kpis.totalFundsAvailable / 1e5).toFixed(2)}L
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              ₹{kpis.totalFundsAvailable.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
            <ShieldCheck className="w-3 h-3" />
            <span>Escrow Protected</span>
          </div>
        </div>

        {
    /* 2. Monthly Collections */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>March Collections</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-white tabular-nums">
              ₹{(kpis.monthlyIncomeTotal / 1e5).toFixed(2)}L
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              ₹{kpis.monthlyIncomeTotal.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" />
            <span>+3.7% vs Feb</span>
          </div>
        </div>

        {
    /* 3. Monthly Expenses */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>March Expenses</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-white tabular-nums">
              ₹{(kpis.monthlyExpenseTotal / 1e5).toFixed(2)}L
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              ₹{kpis.monthlyExpenseTotal.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1">
            <span>Surplus: </span>
            <strong className="text-emerald-400 font-mono">
              +₹{(kpis.monthlySurplus / 1e3).toFixed(1)}k
            </strong>
          </div>
        </div>

        {
    /* 4. Sinking Reserve Fund */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Sinking Reserve FD</span>
            <Landmark className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-amber-400 tabular-nums">
              ₹{(kpis.reserveFundBalance / 1e5).toFixed(2)}L
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              ₹{kpis.reserveFundBalance.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="mt-2 text-[11px] text-amber-400/90 font-medium">
            7.15% p.a. Compounding
          </div>
        </div>

        {
    /* 5. Pending Dues & Collection Rate */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pending Dues</span>
            <AlertCircle className="w-4 h-4 text-orange-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-white tabular-nums">
              ₹{(kpis.pendingDuesAmount / 1e5).toFixed(2)}L
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              ₹{kpis.pendingDuesAmount.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-300">
            Collection Rate: <strong className="text-emerald-400 font-mono">{kpis.collectionRatePercent}%</strong>
          </div>
        </div>

        {
    /* 6. Transparency & Governance Score */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Transparency Score</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums">
              {kpis.transparencyScore}/100
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Accuracy: {kpis.expenseReportingAccuracy}%
            </div>
          </div>
          <div className="mt-2 text-[11px] text-emerald-400 font-medium">
            Engagement: {kpis.residentEngagementRate}% · Audit {kpis.auditCompletionDays}d
          </div>
        </div>
      </div>

      {
    /* Bank Accounts Strip */
  }
      <div className="bg-slate-800/50 border border-slate-700/70 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Verified Society Bank Accounts
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Account numbers masked for resident privacy as per CHS Act
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {bankAccounts.map((b) => <div
    key={b.id}
    className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-lg flex justify-between items-center"
  >
              <div>
                <div className="text-xs font-semibold text-slate-200">{b.bankName}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                  A/C {b.accountNumberMasked} · IFSC: {b.ifscCode}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{b.branch}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold font-mono text-emerald-400 tabular-nums">
                  ₹{b.currentBalance.toLocaleString("en-IN")}
                </div>
                {b.interestRate && <div className="text-[10px] text-slate-400 font-mono mt-0.5">{b.interestRate}</div>}
              </div>
            </div>)}
        </div>
      </div>

      {
    /* Main Charts Row */
  }
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {
    /* Left 2 cols: 12-Month Financial Trajectory Chart */
  }
        <div className="lg:col-span-2 bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-200">
                12-Month Financial Performance (FY 2025-26)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Monthly Collections vs Disbursements with Net Surplus Tracker
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-3 rounded-xs bg-emerald-500 inline-block" /> Collections
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-3 rounded-xs bg-rose-500 inline-block" /> Expenses
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-0.5 bg-sky-400 inline-block" /> Net Surplus
              </span>
            </div>
          </div>

          {
    /* Responsive Recharts Bar + Line Chart */
  }
          <div className="w-full h-64 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
    data={chartData}
    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
    onClick={(state) => {
      if (typeof state?.activeTooltipIndex === "number") {
        setSelectedMonthIdx(state.activeTooltipIndex);
      }
    }}
  >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
    dataKey="shortLabel"
    tick={{ fill: "#94a3b8", fontSize: 11 }}
    axisLine={{ stroke: "#334155" }}
    tickLine={false}
  />
                <YAxis
    tickFormatter={(val) => `\u20B9${(Number(val) / 1e5).toFixed(1)}L`}
    tick={{ fill: "#94a3b8", fontSize: 10 }}
    axisLine={false}
    tickLine={false}
    width={52}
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
    formatter={(value, name) => [`\u20B9${Number(value ?? 0).toLocaleString("en-IN")}`, String(name)]}
    labelFormatter={(_label, payload) => payload?.[0]?.payload?.shortMonth || ""}
  />
                <Bar
    dataKey="income"
    name="Collections"
    fill="#10b981"
    radius={[4, 4, 0, 0]}
    maxBarSize={18}
    className="cursor-pointer"
    onClick={(_data, idx) => setSelectedMonthIdx(idx)}
  >
                  {chartData.map((entry, idx) => <Cell
    key={`inc-${entry.month}`}
    fill={safeMonthIdx === idx ? "#10b981" : "#059669"}
    fillOpacity={safeMonthIdx === idx ? 1 : 0.85}
  />)}
                </Bar>
                <Bar
    dataKey="expense"
    name="Expenses"
    fill="#f43f5e"
    radius={[4, 4, 0, 0]}
    maxBarSize={18}
    className="cursor-pointer"
    onClick={(_data, idx) => setSelectedMonthIdx(idx)}
  >
                  {chartData.map((entry, idx) => <Cell
    key={`exp-${entry.month}`}
    fill={safeMonthIdx === idx ? "#f43f5e" : "#e11d48"}
    fillOpacity={safeMonthIdx === idx ? 1 : 0.8}
  />)}
                </Bar>
                <Line
    type="monotone"
    dataKey="surplus"
    name="Net Surplus"
    stroke="#38bdf8"
    strokeWidth={2}
    dot={{ r: 3, fill: "#38bdf8", strokeWidth: 0 }}
    activeDot={{ r: 5 }}
  />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {
    /* Interactive Selected Month Summary Pill */
  }
          <div className="mt-4 p-3 bg-slate-900/90 rounded-lg border border-slate-700/80 flex flex-wrap items-center justify-between text-xs gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-slate-200">
                {selectedTrend.shortMonth} Breakdown:
              </span>
            </div>
            <div className="flex items-center gap-6 font-mono">
              <div>
                <span className="text-slate-400">Income: </span>
                <span className="text-emerald-400 font-bold">
                  ₹{selectedTrend.income.toLocaleString("en-IN")}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Expense: </span>
                <span className="text-rose-400 font-bold">
                  ₹{selectedTrend.expense.toLocaleString("en-IN")}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Surplus: </span>
                <span className="text-emerald-300 font-bold">
                  +₹{selectedTrend.surplus.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="hidden sm:block">
                <span className="text-slate-400">Collection: </span>
                <span className="text-slate-200 font-bold">
                  {selectedTrend.collectionRate}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {
    /* Right 1 col: Category Breakdown Donut */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-semibold text-slate-200">Expense Allocation</h2>
              <PieChartIcon className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs text-slate-400 mb-3">Top 5 Heads of Society Expenditure</p>

            {
    /* Recharts Donut Chart */
  }
            {topCategories.length > 0 && <div className="w-full h-44 mb-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
    data={topCategories}
    dataKey="spentToDate"
    nameKey="name"
    cx="50%"
    cy="50%"
    innerRadius={40}
    outerRadius={66}
    paddingAngle={3}
    stroke="none"
    onMouseEnter={(_data, idx) => setHoveredCategory(topCategories[idx]?.name || null)}
    onMouseLeave={() => setHoveredCategory(null)}
  >
                      {topCategories.map((cat, idx) => <Cell
    key={cat.id}
    fill={donutColors[idx % donutColors.length]}
    fillOpacity={hoveredCategory && hoveredCategory !== cat.name ? 0.45 : 1}
  />)}
                    </Pie>
                    <Tooltip
    contentStyle={{
      backgroundColor: "#0f172a",
      borderColor: "#334155",
      borderRadius: "0.5rem",
      fontSize: "12px",
      color: "#f8fafc"
    }}
    itemStyle={{ color: "#f8fafc" }}
    formatter={(value, name) => [
      `\u20B9${Number(value ?? 0).toLocaleString("en-IN")}`,
      String(name)
    ]}
  />
                  </PieChart>
                </ResponsiveContainer>
              </div>}

            <div className="space-y-2.5">
              {topCategories.map((cat, idx) => {
    const pct = totalCategorySpend > 0 ? Math.round(cat.spentToDate / totalCategorySpend * 100) : 0;
    const color = donutColors[idx % donutColors.length];
    const isHovered = hoveredCategory === cat.name;
    return <div
      key={cat.id}
      onMouseEnter={() => setHoveredCategory(cat.name)}
      onMouseLeave={() => setHoveredCategory(null)}
      className={`p-2 rounded-lg bg-slate-900/50 border transition-colors ${isHovered ? "border-emerald-500/60 bg-slate-900/90" : "border-slate-800 hover:border-slate-700"}`}
    >
                    <div className="flex justify-between items-center text-xs mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                        <span className="font-medium text-slate-200">{cat.name}</span>
                      </div>
                      <span className="font-mono font-bold text-slate-300 tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
      className="h-full rounded-full transition-all"
      style={{ width: `${pct}%`, backgroundColor: color }}
    />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
                      <span>Spent: ₹{(cat.spentToDate / 1e5).toFixed(2)}L</span>
                      <span>Budget: ₹{(cat.allocatedAnnualBudget / 1e5).toFixed(2)}L</span>
                    </div>
                  </div>;
  })}
            </div>
          </div>

          <button
    onClick={() => onNavigateTab("expenses")}
    className="mt-4 w-full py-2 text-center text-xs text-emerald-400 hover:text-emerald-300 font-medium border border-slate-700 hover:border-emerald-500/50 rounded-lg transition-colors"
  >
            View All {budgetCategories.length} Budget Categories →
          </button>
        </div>
      </div>

      {
    /* Recent Real-Time Transactions (Audit Stream) */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-200">
              Recent Audited Transactions
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live ledger entries with direct proof-of-payment receipts and vendor bills
            </p>
          </div>
          <div className="flex gap-2">
            <button
    onClick={() => onNavigateTab("income")}
    className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
  >
              All Income
            </button>
            <span className="text-slate-600">·</span>
            <button
    onClick={() => onNavigateTab("expenses")}
    className="text-xs text-rose-400 hover:text-rose-300 font-medium"
  >
              All Expenses
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-800 overflow-x-auto">
          {
    /* Blend of recent income and expenses */
  }
          {expenseRecords.slice(0, 4).map((exp) => <div
    key={exp.id}
    className="py-3 flex items-center justify-between gap-4 text-xs hover:bg-slate-750/30 px-2 rounded-lg transition-colors"
  >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-slate-200 flex items-center gap-2">
                    <span>{exp.vendorName}</span>
                    <span className="text-[10px] text-slate-400 font-normal">· {exp.category}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                    Voucher: {exp.voucherNumber} · Inv #{exp.invoiceNumber} · {exp.paymentDate}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <div className="font-mono font-bold text-rose-400 tabular-nums">
                    -₹{exp.amount.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">{exp.paymentMode}</div>
                </div>

                {exp.invoiceDetails && <button
    onClick={() => onViewInvoice(exp)}
    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-750 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-medium transition-colors"
  >
                    <FileText className="w-3 h-3 text-emerald-400" />
                    <span>View Bill</span>
                  </button>}
              </div>
            </div>)}

          {incomeRecords.slice(0, 3).map((inc) => <div
    key={inc.id}
    className="py-3 flex items-center justify-between gap-4 text-xs hover:bg-slate-750/30 px-2 rounded-lg transition-colors"
  >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-slate-200 flex items-center gap-2">
                    <span>{inc.source}</span>
                    {inc.flatNumber && <span className="text-emerald-400 font-mono font-medium">Flat {inc.flatNumber}</span>}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                    Receipt: {inc.receiptNumber} · {inc.paymentDate}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <div className="font-mono font-bold text-emerald-400 tabular-nums">
                    +₹{inc.amount.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">{inc.paymentMode}</div>
                </div>

                <button
    onClick={() => onViewReceipt(inc)}
    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-750 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-medium transition-colors"
  >
                  <Receipt className="w-3 h-3 text-emerald-400" />
                  <span>E-Receipt</span>
                </button>
              </div>
            </div>)}
        </div>
      </div>
    </div>;
};
export {
  OverviewDashboard
};
