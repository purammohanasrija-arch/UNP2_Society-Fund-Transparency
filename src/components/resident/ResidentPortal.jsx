import { useState } from "react";
import { useSociety } from "../../context/SocietyContext";
import {
  CreditCard,
  Receipt,
  CheckCircle2,
  Send,
  HelpCircle
} from "lucide-react";
const ResidentPortal = ({ onPayDues, onViewReceipt }) => {
  const { currentUser, residents, incomeRecords, inquiries, createInquiry } = useSociety();
  const [inquirySubject, setInquirySubject] = useState("");
  const [inquiryCategory, setInquiryCategory] = useState("EXPENSE_CLARIFICATION");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [submittedInquiry, setSubmittedInquiry] = useState(false);
  const [inquiryError, setInquiryError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const resident = residents.find((r) => r.flatNumber === currentUser?.flatNumber) || residents[0];
  if (!resident) {
    return <div className="p-8 text-center text-xs text-slate-400 bg-slate-800/50 border border-slate-700 rounded-xl">
        No resident unit records available in this society workspace yet.
      </div>;
  }
  const myReceipts = incomeRecords.filter((r) => r.flatNumber === resident.flatNumber);
  const myInquiries = inquiries.filter(
    (inq) => inq.flatNumber === resident.flatNumber || inq.residentName === currentUser?.name
  );
  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!inquirySubject.trim() || !inquiryMessage.trim()) return;
    setInquiryError(null);
    setIsSubmitting(true);
    try {
      await createInquiry(inquirySubject.trim(), inquiryCategory, inquiryMessage.trim());
      setInquirySubject("");
      setInquiryMessage("");
      setSubmittedInquiry(true);
      setTimeout(() => setSubmittedInquiry(false), 3e3);
    } catch (err) {
      setInquiryError(err.message || "Unable to submit inquiry.");
    } finally {
      setIsSubmitting(false);
    }
  };
  return <div className="space-y-6">
      {
    /* Top Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Resident Portal · Unit {resident.flatNumber}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Personal maintenance billing, instant payment gateway, and direct committee inquiry desk.
          </p>
        </div>

        {resident.outstandingDues > 0 ? <button
    onClick={() => onPayDues(resident)}
    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-sm self-start sm:self-auto"
  >
            <CreditCard className="w-4 h-4" />
            <span>Pay Due Balance (₹{resident.outstandingDues.toLocaleString("en-IN")})</span>
          </button> : <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>All Dues Cleared</span>
          </div>}
      </div>

      {
    /* Unit Overview Cards */
  }
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {
    /* Unit Profile */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 text-xs space-y-2">
          <div className="text-slate-400 font-medium">Unit & Membership Details</div>
          <div className="text-lg font-bold font-mono text-white">
            Flat {resident.flatNumber} ({resident.unitType})
          </div>
          <div className="text-slate-400 font-mono">
            {resident.sqFt} sq.ft · Floor {resident.floor} · Tower {resident.tower}
          </div>
          <div className="pt-2 border-t border-slate-700/80 text-slate-300">
            Registered Owner: <strong className="text-white">{resident.ownerName}</strong>
          </div>
        </div>

        {
    /* Monthly Billing */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 text-xs space-y-2">
          <div className="text-slate-400 font-medium">Monthly Assessment Rate</div>
          <div className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
            ₹{resident.monthlyMaintenance.toLocaleString("en-IN")}/month
          </div>
          <div className="text-slate-400">
            Calculated @ ₹3.20/sq.ft (includes Sinking Fund contribution)
          </div>
          <div className="pt-2 border-t border-slate-700/80 text-slate-300">
            Due by the <strong>10th</strong> of each calendar month
          </div>
        </div>

        {
    /* Outstanding Status */
  }
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 text-xs space-y-2">
          <div className="text-slate-400 font-medium">Current Account Balance</div>
          <div
    className={`text-lg font-bold font-mono tabular-nums ${resident.outstandingDues > 0 ? "text-rose-400" : "text-emerald-400"}`}
  >
            {resident.outstandingDues > 0 ? `\u20B9${resident.outstandingDues.toLocaleString("en-IN")} Due` : "\u20B90.00 (Zero Dues)"}
          </div>
          <div className="text-slate-400">
            Last Payment: <span className="font-mono text-slate-300">{resident.lastPaymentDate || "Recent"}</span>
          </div>
          <div className="pt-2 border-t border-slate-700/80">
            {resident.outstandingDues > 0 ? <span className="text-rose-300 font-medium">Late fee of ₹250 applies after due date</span> : <span className="text-emerald-400 font-medium">Eligible for Annual AGM voting quorum</span>}
          </div>
        </div>
      </div>

      {
    /* Payment History & E-Receipts */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-200">
              Payment History & Downloadable E-Receipts
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Official society vouchers issued for Unit {resident.flatNumber}
            </p>
          </div>
        </div>

        {myReceipts.length === 0 ? <div className="p-6 text-center text-xs text-slate-500 bg-slate-900/40 rounded-lg">
            No payments recorded yet for this unit in the active session. Click "Pay Due Balance" above to test instant receipt generation!
          </div> : <div className="divide-y divide-slate-800 overflow-x-auto text-xs">
            {myReceipts.map((rcp) => <div key={rcp.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-mono">
                    <Receipt className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200">
                      {rcp.source} · {rcp.financialMonth}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      Receipt #{rcp.receiptNumber} · Paid on {rcp.paymentDate} via {rcp.paymentMode}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right font-mono font-bold text-emerald-400 tabular-nums">
                    ₹{rcp.amount.toLocaleString("en-IN")}
                  </div>

                  <button
    onClick={() => onViewReceipt(rcp)}
    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-750 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium transition-colors"
  >
                    <Receipt className="w-3.5 h-3.5 text-emerald-400" />
                    <span>View / Print E-Receipt</span>
                  </button>
                </div>
              </div>)}
          </div>}
      </div>

      {
    /* Financial Clarification Desk (Ask the Managing Committee) */
  }
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>Financial Clarification Desk</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Ask questions regarding any society expense, vendor bill, or ledger item for 100% transparency.
            </p>
          </div>
        </div>

        {
    /* New Inquiry Form */
  }
        <form onSubmit={handleInquirySubmit} className="bg-slate-900/60 p-4 rounded-lg border border-slate-800 space-y-3 text-xs mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Inquiry Subject</label>
              <input
    type="text"
    placeholder="e.g. Query regarding March Lift AMC invoice line item"
    value={inquirySubject}
    onChange={(e) => setInquirySubject(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
    required
  />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Category</label>
              <select
    value={inquiryCategory}
    onChange={(e) => setInquiryCategory(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
  >
                <option value="EXPENSE_CLARIFICATION">Expense & Vendor Clarification</option>
                <option value="DUES_DISCREPANCY">Maintenance Dues Discrepancy</option>
                <option value="AUDIT_QUESTION">Audit & Reserve Fund Question</option>
                <option value="RECEIPT_REQUEST">Official Receipt / Statement Request</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Your Question / Message</label>
            <textarea
    rows={3}
    placeholder="State your question for the Managing Committee / Treasurer..."
    value={inquiryMessage}
    onChange={(e) => setInquiryMessage(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-emerald-500 resize-none"
    required
  />
          </div>

          {inquiryError && <div className="p-2 rounded bg-rose-950/50 border border-rose-800 text-rose-300 text-[11px]">
              {inquiryError}
            </div>}

          <div className="flex justify-between items-center pt-2">
            {submittedInquiry && <span className="text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Question submitted to Treasurer!
              </span>}
            <button
    type="submit"
    disabled={isSubmitting}
    className="ml-auto flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors disabled:opacity-50"
  >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Submitting..." : "Submit Clarification Request"}</span>
            </button>
          </div>
        </form>

        {
    /* Existing Inquiries Thread */
  }
        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Previous Inquiries & Committee Responses ({myInquiries.length})
          </div>

          {myInquiries.map((inq) => <div key={inq.id} className="p-3.5 bg-slate-900/50 rounded-lg border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold text-slate-200">{inq.subject}</div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">{inq.createdAt}</div>
                </div>
                <span
    className={`px-2 py-0.5 rounded text-[10px] font-medium ${inq.status === "RESOLVED" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border border-amber-500/30"}`}
  >
                  {inq.status === "RESOLVED" ? "Answered by Committee" : "Pending Review"}
                </span>
              </div>

              <p className="text-slate-300 text-[11px]">{inq.message}</p>

              {inq.response && <div className="mt-2 p-2.5 bg-slate-800/80 rounded border border-emerald-500/30 text-[11px] text-slate-200 space-y-1">
                  <div className="font-semibold text-emerald-400 text-[10px]">
                    Response from {inq.respondedBy}:
                  </div>
                  <p>{inq.response}</p>
                </div>}
            </div>)}
        </div>
      </div>
    </div>;
};
export {
  ResidentPortal
};
