import { useState } from "react";
import { useSociety } from "../../context/SocietyContext";
import { X, CreditCard, ShieldCheck, QrCode } from "lucide-react";
const PaymentModal = ({ isOpen, onClose, resident, onSuccess }) => {
  const { payResidentDues } = useSociety();
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [isProcessing, setIsProcessing] = useState(false);
  const [upiVpa, setUpiVpa] = useState("resident@okhdfcbank");
  if (!isOpen || !resident) return null;
  const duesAmount = resident.outstandingDues > 0 ? resident.outstandingDues : resident.monthlyMaintenance;
  const handlePay = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const txnRef = `PAY/${Date.now().toString().slice(-8)}/HDFC`;
      const receipt = await payResidentDues(resident.flatNumber, duesAmount, paymentMode, txnRef);
      onSuccess(receipt);
    } catch (err) {
      console.error("Payment failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-6 text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-slate-100 text-base">Pay Maintenance Dues</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-4 p-3 bg-slate-800/80 border border-slate-700/60 rounded-lg text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-400">Unit / Flat:</span>
            <span className="font-bold text-slate-200 font-mono">{resident.flatNumber} ({resident.unitType})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Resident:</span>
            <span className="font-medium text-slate-200">{resident.tenantName || resident.ownerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Total Dues Payable:</span>
            <span className="font-bold font-mono text-emerald-400 text-sm">₹{duesAmount.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <form onSubmit={handlePay} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1">Select Payment Gateway / Method</label>
            <div className="grid grid-cols-3 gap-2">
              <button
    type="button"
    onClick={() => setPaymentMode("UPI")}
    className={`py-2 px-3 rounded-lg border text-center transition-colors ${paymentMode === "UPI" ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-medium" : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-750"}`}
  >
                UPI QR / App
              </button>
              <button
    type="button"
    onClick={() => setPaymentMode("Credit Card")}
    className={`py-2 px-3 rounded-lg border text-center transition-colors ${paymentMode === "Credit Card" ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-medium" : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-750"}`}
  >
                Card / NetBank
              </button>
              <button
    type="button"
    onClick={() => setPaymentMode("NEFT")}
    className={`py-2 px-3 rounded-lg border text-center transition-colors ${paymentMode === "NEFT" ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-medium" : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-750"}`}
  >
                Direct NEFT
              </button>
            </div>
          </div>

          {paymentMode === "UPI" && <div className="p-3 bg-slate-800 rounded-lg border border-slate-700/60 text-center space-y-2">
              <div className="w-24 h-24 mx-auto bg-white p-2 rounded-lg flex items-center justify-center">
                <QrCode className="w-20 h-20 text-slate-900" />
              </div>
              <div className="text-[11px] text-slate-400">
                Scan using any UPI App (GPay, PhonePe, Paytm, BHIM)
              </div>
              <input
    type="text"
    value={upiVpa}
    onChange={(e) => setUpiVpa(e.target.value)}
    placeholder="Or enter UPI ID / VPA"
    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-center text-slate-200 text-xs font-mono"
  />
            </div>}

          {paymentMode === "Credit Card" && <div className="space-y-2">
              <input
    type="text"
    placeholder="Card Number (4111 •••• •••• 4242)"
    defaultValue="4111 2049 8192 4810"
    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100 font-mono text-xs"
  />
              <div className="grid grid-cols-2 gap-2">
                <input
    type="text"
    placeholder="MM/YY"
    defaultValue="08/28"
    className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100 font-mono text-xs text-center"
  />
                <input
    type="password"
    placeholder="CVV"
    defaultValue="882"
    className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-slate-100 font-mono text-xs text-center"
  />
              </div>
            </div>}

          {paymentMode === "NEFT" && <div className="p-3 bg-slate-800/80 border border-slate-700 rounded text-[11px] text-slate-300 space-y-1">
              <div>Beneficiary: <strong>Emerald Greens Heights CHS</strong></div>
              <div>A/C Number: <strong className="font-mono">50200084921049</strong> (HDFC Bank)</div>
              <div>IFSC Code: <strong className="font-mono">HDFC0001824</strong></div>
            </div>}

          <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 128-bit Bank Escrow
            </span>
            <div className="flex gap-2">
              <button
    type="button"
    onClick={onClose}
    className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
  >
                Cancel
              </button>
              <button
    type="submit"
    disabled={isProcessing}
    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors disabled:opacity-50"
  >
                {isProcessing ? "Confirming..." : `Pay \u20B9${duesAmount.toLocaleString("en-IN")}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>;
};
export {
  PaymentModal
};
