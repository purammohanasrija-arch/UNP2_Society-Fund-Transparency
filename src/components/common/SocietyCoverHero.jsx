import { useState } from "react";
import { useSociety } from "../../context/SocietyContext";
import {
  ShieldCheck,
  Building2,
  FileText,
  Plus,
  CreditCard
} from "lucide-react";
import coverImg from "../../assets/images/society_community_cover_1791797263554.jpg";
const SocietyCoverHero = ({
  onRecordIncome,
  onRecordExpense,
  onNavigateTab
}) => {
  const { societyInfo, kpis, currentUser } = useSociety();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  return <div className="relative w-full rounded-2xl overflow-hidden border border-slate-750 shadow-2xl bg-slate-900 group">
      {
    /* Background Cover Image with Fallback Container */
  }
      <div className="relative w-full h-72 sm:h-80 md:h-96 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950">
        {!imageError && <img
    src={coverImg}
    alt="Emerald Greens Heights Housing Society High-Rise Towers and Landscaped Gardens at Sunset"
    referrerPolicy="no-referrer"
    onLoad={() => setImageLoaded(true)}
    onError={() => setImageError(true)}
    className={`w-full h-full object-cover object-center transform transition-transform duration-700 ease-out group-hover:scale-102 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
  />}

        {
    /* Multi-stage Scrim Gradients for Contrast & Legibility */
  }
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/75 to-slate-900/30" />
        <div className="absolute inset-0 bg-radial-at-t from-transparent via-slate-950/40 to-slate-950/80" />
      </div>

      {
    /* Floating Content Layer */
  }
      <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-7 md:p-8">
        {
    /* Top Badges / Metadata Strip */
  }
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-400 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-emerald-500/30 shadow-sm font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Class 'A' Statutory Audited Society</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="font-mono text-slate-300">{societyInfo.registrationNumber}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-slate-300 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 font-mono text-[11px]">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>{societyInfo.totalUnits} Enrolled Units · {societyInfo.city}</span>
          </div>
        </div>

        {
    /* Center / Bottom Title and Primary Actions */
  }
        <div className="space-y-4">
          <div className="max-w-3xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1 flex items-center gap-2">
              <span>{societyInfo.city}</span>
              <span aria-hidden="true">·</span>
              <span>Financial Year {societyInfo.financialYear}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white drop-shadow-md">
              {societyInfo.name}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed drop-shadow">
              Centralized fund transparency portal: real-time maintenance collections, verified vendor invoices, and statutory sinking reserves available to all residents.
            </p>
          </div>

          {
    /* Metrics Grid inside Cover */
  }
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="bg-slate-950/85 backdrop-blur-md border border-slate-800/90 rounded-xl p-2.5 text-xs">
              <span className="text-[11px] text-slate-400 block">Total Society Funds</span>
              <div className="font-mono font-bold text-sm sm:text-base text-emerald-400 mt-0.5 tabular-nums">
                ₹{(kpis.totalFundsAvailable / 1e5).toFixed(2)} Lakhs
              </div>
            </div>

            <div className="bg-slate-950/85 backdrop-blur-md border border-slate-800/90 rounded-xl p-2.5 text-xs">
              <span className="text-[11px] text-slate-400 block">Sinking Reserve FD</span>
              <div className="font-mono font-bold text-sm sm:text-base text-amber-400 mt-0.5 tabular-nums">
                ₹{(kpis.reserveFundBalance / 1e5).toFixed(2)} Lakhs
              </div>
            </div>

            <div className="bg-slate-950/85 backdrop-blur-md border border-slate-800/90 rounded-xl p-2.5 text-xs">
              <span className="text-[11px] text-slate-400 block">Collection Rate</span>
              <div className="font-mono font-bold text-sm sm:text-base text-slate-200 mt-0.5 tabular-nums">
                {kpis.collectionRatePercent}% Paid
              </div>
            </div>

            <div className="bg-slate-950/85 backdrop-blur-md border border-slate-800/90 rounded-xl p-2.5 text-xs">
              <span className="text-[11px] text-slate-400 block">Transparency Rating</span>
              <div className="font-mono font-bold text-sm sm:text-base text-emerald-300 mt-0.5 tabular-nums">
                {kpis.transparencyScore}/100 Verified
              </div>
            </div>
          </div>

          {
    /* Quick CTA Actions */
  }
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {currentUser && currentUser.role !== "RESIDENT" ? <>
                <button
    onClick={onRecordIncome}
    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-md active:scale-98"
  >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Record Collection</span>
                </button>
                <button
    onClick={onRecordExpense}
    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium transition-all backdrop-blur-sm"
  >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Vendor Expense</span>
                </button>
              </> : <button
    onClick={() => onNavigateTab("portal")}
    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-md active:scale-98"
  >
                <CreditCard className="w-3.5 h-3.5" />
                <span>My Unit ({currentUser?.flatNumber || "Portal"}) Billing & Dues</span>
              </button>}

            <button
    onClick={() => onNavigateTab("reports")}
    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-medium transition-all backdrop-blur-sm"
  >
              <FileText className="w-3.5 h-3.5" />
              <span>Audited Annual Report</span>
            </button>
          </div>
        </div>
      </div>
    </div>;
};
export {
  SocietyCoverHero
};
