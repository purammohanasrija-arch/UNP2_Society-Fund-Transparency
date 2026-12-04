import { useSociety } from "../../context/SocietyContext";
import { X, Printer, CheckCircle, FileText, Download } from "lucide-react";
const InvoiceModal = ({ expense, onClose }) => {
  const { societyInfo, downloadInvoicePdf } = useSociety();
  if (!expense || !expense.invoiceDetails) return null;
  const inv = expense.invoiceDetails;
  const handlePrint = () => {
    window.print();
  };
  const handleDownloadPdf = async () => {
    await downloadInvoicePdf(expense.id, expense.voucherNumber);
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-8 print:my-0 print:border-none print:shadow-none">
        {
    /* Top Header Controls (Hidden on print) */
  }
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 no-print">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            <h3 className="font-semibold text-slate-800 text-sm">Verified Vendor Tax Invoice</h3>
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
    /* Invoice Printable Sheet */
  }
        <div className="p-8 print:p-4 text-sm font-sans">
          {
    /* Header */
  }
          <div className="flex justify-between items-start border-b border-slate-300 pb-6 mb-6">
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-emerald-700">Tax Invoice & Bill of Supply</span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">{inv.vendorName}</h2>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">{inv.vendorAddress}</p>
              <div className="mt-2 text-xs font-mono text-slate-600">
                <span className="font-medium text-slate-700">GSTIN:</span> {inv.vendorGst}
              </div>
            </div>

            <div className="text-right">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium mb-3">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Committee Verified</span>
              </div>
              <div className="text-xs text-slate-500">Invoice No:</div>
              <div className="text-base font-bold font-mono text-slate-900">{inv.invoiceNumber}</div>
              <div className="text-xs text-slate-500 mt-1">Invoice Date: <span className="font-medium text-slate-700">{inv.invoiceDate}</span></div>
              <div className="text-xs text-slate-500">Voucher Ref: <span className="font-mono text-slate-700">{expense.voucherNumber}</span></div>
            </div>
          </div>

          {
    /* Billed To */
  }
          <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-lg mb-6 border border-slate-100">
            <div>
              <div className="text-xs font-semibold uppercase text-slate-400 mb-1">Billed To</div>
              <div className="font-bold text-slate-800">{societyInfo.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{societyInfo.address}</div>
              <div className="text-xs text-slate-500">
                {societyInfo.city} - {societyInfo.pincode}
              </div>
              <div className="text-xs text-slate-500 font-mono mt-1">Reg: {societyInfo.registrationNumber}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase text-slate-400 mb-1">Payment & Approval Details</div>
              <div className="text-xs text-slate-600"><span className="text-slate-400">Category:</span> {expense.category}</div>
              <div className="text-xs text-slate-600 mt-0.5"><span className="text-slate-400">Payment Mode:</span> {expense.paymentMode}</div>
              <div className="text-xs text-slate-600 mt-0.5 font-mono"><span className="text-slate-400 font-sans">UTR / Txn Ref:</span> {expense.transactionRef}</div>
              <div className="text-xs text-slate-600 mt-0.5"><span className="text-slate-400">Approved By:</span> {expense.approvedBy}</div>
            </div>
          </div>

          {
    /* Itemized Table */
  }
          <div className="mb-6 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-300 text-xs font-semibold text-slate-500 uppercase bg-slate-100/70">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Rate (₹)</th>
                  <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {inv.items.map((item, idx) => <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">{item.description}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-600">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-600">{item.unitPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-900">{item.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  </tr>)}
              </tbody>
            </table>
          </div>

          {
    /* Totals */
  }
          <div className="flex justify-between items-start border-t border-slate-200 pt-4 mb-6">
            <div className="text-xs text-slate-500 max-w-xs">
              <span className="font-semibold text-slate-700">Remarks / Purpose:</span>
              <p className="mt-1 text-slate-600">{expense.remarks}</p>
              {inv.verifiedBy && <div className="mt-2 text-emerald-700 font-medium">
                  {inv.verifiedBy}
                </div>}
            </div>

            <div className="w-56 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="tabular-nums font-medium">₹{inv.subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxes & Cess:</span>
                <span className="tabular-nums font-medium">₹{inv.taxAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="border-t border-slate-300 pt-1.5 flex justify-between text-sm font-bold text-slate-900">
                <span>Grand Total:</span>
                <span className="tabular-nums text-emerald-700">₹{inv.grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {
    /* Uploaded Original Document Attachment */
  }
          {inv.uploadedFile && (inv.uploadedFile.dataUrl.startsWith("data:image/") || inv.uploadedFile.dataUrl.startsWith("data:application/pdf;base64,")) && <div className="mt-6 p-4 rounded-lg border border-slate-200 bg-slate-50 no-print">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Attached Vendor Document: <span className="font-mono">{inv.uploadedFile.fileName}</span>
                  </div>
                  <a
    href={inv.uploadedFile.dataUrl}
    download={inv.uploadedFile.fileName}
    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-medium"
  >
                    Download Original
                  </a>
                </div>
                {inv.uploadedFile.mimeType.startsWith("image/") ? <img
    src={inv.uploadedFile.dataUrl}
    alt={inv.uploadedFile.fileName}
    className="max-h-64 rounded border border-slate-200 object-contain bg-white"
  /> : <div className="text-xs text-slate-600 font-mono">
                    PDF Invoice Document Attached ({Math.round(inv.uploadedFile.sizeBytes / 1024)} KB) — click "Download Original" to open.
                  </div>}
              </div>}

          {
    /* Signatures */
  }
          <div className="grid grid-cols-2 gap-8 border-t border-dashed border-slate-300 pt-8 mt-6">
            <div>
              <div className="text-xs text-slate-400">Vendor Authorized Signatory:</div>
              <div className="mt-6 text-xs font-semibold text-slate-700 border-t border-slate-400 w-48 pt-1">
                For {inv.vendorName}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Society Audit & Payment Sign-off:</div>
              <div className="mt-6 text-xs font-semibold text-slate-700 border-t border-slate-400 w-48 ml-auto pt-1">
                Treasurer / Hon. Secretary
              </div>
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
            Close Viewer
          </button>
        </div>
      </div>
    </div>;
};
export {
  InvoiceModal
};
