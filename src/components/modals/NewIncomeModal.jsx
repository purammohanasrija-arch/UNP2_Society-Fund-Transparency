import { useState, useEffect } from "react";
import { useSociety } from "../../context/SocietyContext";
import { X, DollarSign, Check, AlertCircle } from "lucide-react";
const NewIncomeModal = ({
  isOpen,
  onClose,
  prefillFlat,
  editingIncome
}) => {
  const { residents, incomeCategories, recordIncome, updateIncome } = useSociety();
  const [source, setSource] = useState("Maintenance Fee");
  const [flatNumber, setFlatNumber] = useState(prefillFlat || "");
  const [amount, setAmount] = useState(3584);
  const [lateFee, setLateFee] = useState(0);
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [transactionRef, setTransactionRef] = useState(`UPI/${Date.now().toString().slice(-8)}/BANK`);
  const [paymentDate, setPaymentDate] = useState((/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
  const [remarks, setRemarks] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (editingIncome) {
      setSource(editingIncome.source);
      setFlatNumber(editingIncome.flatNumber || "");
      setAmount(editingIncome.baseAmount);
      setLateFee(editingIncome.lateFee);
      setPaymentMode(editingIncome.paymentMode);
      setTransactionRef(editingIncome.transactionRef);
      setPaymentDate(editingIncome.paymentDate);
      setRemarks(editingIncome.remarks || "");
    } else {
      setSource(incomeCategories[0]?.name || "Maintenance Fee");
      setFlatNumber(prefillFlat || "");
      setAmount(3584);
      setLateFee(0);
      setPaymentMode("UPI");
      setTransactionRef(`UPI/${Date.now().toString().slice(-8)}/BANK`);
      setPaymentDate((/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
      setRemarks("");
    }
    setError(null);
  }, [editingIncome, prefillFlat, isOpen, incomeCategories]);
  if (!isOpen) return null;
  const handleFlatChange = (flat) => {
    setFlatNumber(flat);
    const found = residents.find((r) => r.flatNumber === flat);
    if (found) {
      setAmount(found.monthlyMaintenance);
      if (found.outstandingDues > found.monthlyMaintenance) {
        setLateFee(250);
      } else {
        setLateFee(0);
      }
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      const resident = residents.find((r) => r.flatNumber === flatNumber);
      const totalAmount = Number(amount) + Number(lateFee);
      if (editingIncome) {
        await updateIncome(editingIncome.id, {
          source,
          baseAmount: Number(amount),
          lateFee: Number(lateFee),
          amount: totalAmount,
          paymentMode,
          transactionRef,
          paymentDate,
          remarks
        });
      } else {
        await recordIncome({
          source,
          flatNumber: flatNumber || void 0,
          residentName: resident ? resident.tenantName || resident.ownerName : void 0,
          amount: totalAmount,
          baseAmount: Number(amount),
          lateFee: Number(lateFee),
          paymentMode,
          transactionRef: transactionRef || `TXN-${Date.now().toString().slice(-6)}`,
          paymentDate,
          financialMonth: paymentDate.slice(0, 7),
          financialYear: "FY 2025-26",
          recordedBy: "Committee Entry",
          remarks: remarks || `Collection recorded for ${source}`
        });
      }
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save income record.");
    } finally {
      setIsSaving(false);
    }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-6 text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-slate-100 text-base">
              {editingIncome ? `Edit Receipt ${editingIncome.receiptNumber}` : "Record Income Collection"}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && <div className="mt-3 p-2.5 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1">Income Category / Source</label>
            <select
    value={source}
    onChange={(e) => setSource(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
  >
              {incomeCategories.map((cat) => <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Flat / Unit (All {residents.length} Units)</label>
              <select
    value={flatNumber}
    onChange={(e) => handleFlatChange(e.target.value)}
    disabled={Boolean(editingIncome)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono disabled:opacity-60"
  >
                <option value="">-- None (Common/External) --</option>
                {residents.map((r) => <option key={r.flatNumber} value={r.flatNumber}>
                    {r.flatNumber} ({r.ownerName})
                  </option>)}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Payment Date</label>
              <input
    type="date"
    value={paymentDate}
    onChange={(e) => setPaymentDate(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
    required
  />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Base Amount (₹)</label>
              <input
    type="number"
    value={amount}
    onChange={(e) => setAmount(Number(e.target.value))}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 tabular-nums font-mono"
    required
    min={1}
  />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Late Penalty Fee (₹)</label>
              <input
    type="number"
    value={lateFee}
    onChange={(e) => setLateFee(Number(e.target.value))}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 tabular-nums font-mono"
    min={0}
  />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Payment Mode</label>
              <select
    value={paymentMode}
    onChange={(e) => setPaymentMode(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
  >
                <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                <option value="NEFT">NEFT / Bank Transfer</option>
                <option value="IMPS">IMPS Immediate Transfer</option>
                <option value="Cheque">Bank Cheque</option>
                <option value="Credit Card">Credit / Debit Card</option>
                <option value="Cash">Cash (Petty Account)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Bank UTR / Transaction Ref</label>
              <input
    type="text"
    value={transactionRef}
    onChange={(e) => setTransactionRef(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
    placeholder="e.g. UTR/607218942104"
    required
  />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Remarks / Note</label>
            <input
    type="text"
    value={remarks}
    onChange={(e) => setRemarks(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
    placeholder="e.g. Cleared March dues with late fee"
  />
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Total Amount:{" "}
              <span className="text-emerald-400 font-mono font-bold text-sm">
                ₹{(Number(amount) + Number(lateFee)).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex gap-2">
              <button
    type="button"
    onClick={onClose}
    className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
  >
                Cancel
              </button>
              <button
    type="submit"
    disabled={isSaving}
    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors shadow-sm disabled:opacity-50"
  >
                <Check className="w-4 h-4" />
                <span>{isSaving ? "Saving..." : editingIncome ? "Update Receipt" : "Save & Issue Receipt"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>;
};
export {
  NewIncomeModal
};
