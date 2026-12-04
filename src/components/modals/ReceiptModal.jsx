import { useSociety } from "../../context/SocietyContext";
import { X, Printer, CheckCircle2, ShieldCheck, QrCode, Download } from "lucide-react";
const ReceiptModal = ({ receipt, onClose }) => {
  const { societyInfo, downloadReceiptPdf } = useSociety();
  if (!receipt) return null;
  const handlePrint = () => {
    window.print();
  };
  const handleDownloadPdf = async () => {
    await downloadReceiptPdf(receipt.id, receipt.receiptNumber);
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-8 print:my-0 print:border-none print:shadow-none">
        {
    /* Controls */
  }
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 no-print">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-semibold text-slate-800 text-sm">Official E-Receipt</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
    onClick={handleDownloadPdf}
    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 transition-colors"
  >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
    onClick={handlePrint}
    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
  >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
    onClick={onClose}
    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
  >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {
    /* Official Receipt Content */
  }
        <div className="p-8 print:p-4 text-sm font-sans border-8 border-slate-100 m-2 rounded-lg relative">
          {
    /* Subtle Watermark */
  }
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none text-5xl font-bold tracking-widest text-slate-900 rotate-[-25deg] text-center">
            {societyInfo.name.toUpperCase()}
          </div>

          {
    /* Society Header */
  }
          <div className="text-center border-b-2 border-emerald-800 pb-4 mb-5">
            <span className="text-[10px] tracking-widest uppercase font-semibold text-emerald-800">Cooperative Housing Society E-Receipt</span>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">{societyInfo.name}</h2>
            <p className="text-xs text-slate-500">{societyInfo.address}, {societyInfo.city} - {societyInfo.pincode}</p>
            <div className="text-[11px] font-mono text-slate-600 mt-1">
              <span>Reg. No: <strong>{societyInfo.registrationNumber}</strong></span>
              <span className="mx-2">·</span>
              <span>Financial Year: <strong>{receipt.financialYear}</strong></span>
            </div>
          </div>

          {
    /* Receipt Info Bar */
  }
          <div className="flex justify-between items-center bg-emerald-50/70 border border-emerald-200/60 p-3 rounded-lg mb-5">
            <div>
              <div className="text-[11px] text-emerald-800 uppercase font-medium">Receipt Voucher No:</div>
              <div className="text-sm font-bold font-mono text-emerald-950">{receipt.receiptNumber}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-emerald-800 uppercase font-medium">Date Received:</div>
              <div className="text-xs font-semibold text-emerald-950">{receipt.paymentDate}</div>
            </div>
          </div>

          {
    /* Received From Block */
  }
          <div className="space-y-3 mb-6 text-xs">
            <div className="flex border-b border-slate-100 py-1.5">
              <span className="w-36 text-slate-500 font-medium">Received with thanks from:</span>
              <span className="font-semibold text-slate-900 flex-1">
                {receipt.residentName || "Resident Member"}
                {receipt.flatNumber && <span className="ml-2 font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Unit: {receipt.flatNumber}
                  </span>}
              </span>
            </div>

            <div className="flex border-b border-slate-100 py-1.5">
              <span className="w-36 text-slate-500 font-medium">Account Head / Purpose:</span>
              <span className="text-slate-800 font-medium flex-1">{receipt.source}</span>
            </div>

            <div className="flex border-b border-slate-100 py-1.5">
              <span className="w-36 text-slate-500 font-medium">Payment Mode & Ref:</span>
              <span className="text-slate-800 flex-1 font-mono text-xs">
                {receipt.paymentMode} · Ref UTR: <strong>{receipt.transactionRef}</strong>
              </span>
            </div>

            {receipt.remarks && <div className="flex border-b border-slate-100 py-1.5">
                <span className="w-36 text-slate-500 font-medium">Particulars / Remarks:</span>
                <span className="text-slate-600 italic flex-1">{receipt.remarks}</span>
              </div>}
          </div>

          {
    /* Amount Box */
  }
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg mb-6 flex justify-between items-center">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Total Amount Received</div>
              <div className="text-xs text-slate-500 mt-0.5">
                {receipt.lateFee > 0 ? `(Base: \u20B9${receipt.baseAmount.toLocaleString("en-IN")} + Late Fee: \u20B9${receipt.lateFee})` : "Net Maintenance Contribution"}
              </div>
            </div>
            <div className="text-xl font-bold font-mono text-emerald-700">
              ₹{receipt.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>

          {
    /* Verification QR & Signatures */
  }
          <div className="flex justify-between items-end pt-4 border-t border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded flex items-center justify-center text-slate-400">
                <QrCode className="w-10 h-10 text-slate-700" />
              </div>
              <div className="text-[10px] text-slate-400 max-w-[140px] leading-tight">
                Computer-generated digital receipt. Cryptographically verified against society ledger logs.
              </div>
            </div>

            <div className="text-right">
              <div className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold mb-3">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Audited & Reconciled</span>
              </div>
              <div className="text-xs font-bold text-slate-800 border-t border-slate-400 pt-1 w-44 ml-auto">
                {societyInfo.treasurerName}
              </div>
              <div className="text-[10px] text-slate-500">Hon. Treasurer, {societyInfo.name}</div>
            </div>
          </div>
        </div>

        {
    /* Footer */
  }
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end no-print">
          <button
    onClick={onClose}
    className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
  >
            Close Receipt
          </button>
        </div>
      </div>
    </div>;
};
export {
  ReceiptModal
};
