import { useState, useEffect } from "react";
import { useSociety } from "../../context/SocietyContext";
import { X, TrendingDown, Check, Plus, Trash2, Upload, FileText, AlertCircle } from "lucide-react";
const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const MAX_FILE_SIZE = 2.5 * 1024 * 1024;
const NewExpenseModal = ({ isOpen, onClose, editingExpense }) => {
  const { budgetCategories, currentUser, recordExpense, updateExpense } = useSociety();
  const [category, setCategory] = useState("Repairs & Civil Works");
  const [vendorName, setVendorName] = useState("Swift Plumbing & Sanitary Solutions");
  const [vendorContact, setVendorContact] = useState("+91 98451 22910 \xB7 billing@swiftplumb.in");
  const [vendorGst, setVendorGst] = useState("29AALFS8190K1Z9");
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-2026-${Date.now().toString().slice(-4)}`);
  const [paymentDate, setPaymentDate] = useState((/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
  const [paymentMode, setPaymentMode] = useState("NEFT");
  const [transactionRef, setTransactionRef] = useState(`NEFT/HDFC/${Date.now().toString().slice(-9)}`);
  const [status, setStatus] = useState("APPROVED");
  const [remarks, setRemarks] = useState("Quarterly plumbing repair & overhead tank valve overhaul");
  const [uploadedFile, setUploadedFile] = useState(void 0);
  const [items, setItems] = useState([
    { description: "Pressure relief valve replacement (Tower B)", quantity: 2, unitPrice: 3500, total: 7e3 },
    { description: "High-pressure seal gaskets and labor charges", quantity: 1, unitPrice: 2800, total: 2800 }
  ]);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  useEffect(() => {
    if (editingExpense) {
      setCategory(editingExpense.category);
      setVendorName(editingExpense.vendorName);
      setVendorContact(editingExpense.vendorContact);
      setVendorGst(editingExpense.invoiceDetails?.vendorGst || "29AABCS0000A1Z5");
      setInvoiceNumber(editingExpense.invoiceNumber);
      setPaymentDate(editingExpense.paymentDate);
      setPaymentMode(editingExpense.paymentMode);
      setTransactionRef(editingExpense.transactionRef);
      setStatus(editingExpense.status === "PENDING_APPROVAL" ? "PENDING_APPROVAL" : "APPROVED");
      setRemarks(editingExpense.remarks);
      setUploadedFile(editingExpense.invoiceDetails?.uploadedFile);
      setItems(
        editingExpense.invoiceDetails?.items?.length ? editingExpense.invoiceDetails.items : [{ description: editingExpense.remarks || editingExpense.category, quantity: 1, unitPrice: editingExpense.amount, total: editingExpense.amount }]
      );
    } else {
      setCategory(budgetCategories[0]?.name || "Repairs & Civil Works");
      setVendorName("Swift Plumbing & Sanitary Solutions");
      setVendorContact("+91 98451 22910 \xB7 billing@swiftplumb.in");
      setVendorGst("29AALFS8190K1Z9");
      setInvoiceNumber(`INV-2026-${Date.now().toString().slice(-4)}`);
      setPaymentDate((/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
      setPaymentMode("NEFT");
      setTransactionRef(`NEFT/HDFC/${Date.now().toString().slice(-9)}`);
      setStatus("APPROVED");
      setRemarks("Quarterly plumbing repair & overhead tank valve overhaul");
      setUploadedFile(void 0);
      setItems([
        { description: "Pressure relief valve replacement (Tower B)", quantity: 2, unitPrice: 3500, total: 7e3 },
        { description: "High-pressure seal gaskets and labor charges", quantity: 1, unitPrice: 2800, total: 2800 }
      ]);
    }
    setError(null);
  }, [editingExpense, isOpen, budgetCategories]);
  if (!isOpen) return null;
  const handleItemChange = (index, field, value) => {
    const next = [...items];
    const current = { ...next[index], [field]: value };
    if (field === "quantity" || field === "unitPrice") {
      current.total = Number(current.quantity) * Number(current.unitPrice);
    }
    next[index] = current;
    setItems(next);
  };
  const addItem = () => {
    setItems((prev) => [...prev, { description: "", quantity: 1, unitPrice: 1e3, total: 1e3 }]);
  };
  const removeItem = (index) => {
    if (items.length > 1) {
      setItems((prev) => prev.filter((_, i) => i !== index));
    }
  };
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setError(null);
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Unsupported file format. Please upload a PDF, PNG, JPG, or WebP invoice.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("Invoice document exceeds 2.5 MB limit.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedFile({
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          dataUrl: reader.result,
          uploadedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
    };
    reader.readAsDataURL(file);
  };
  const subtotal = items.reduce((acc, i) => acc + (Number(i.total) || 0), 0);
  const tax = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + tax;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      const invoiceDetails = {
        invoiceNumber,
        vendorName,
        vendorGst,
        vendorAddress: "Vendor Registered Address, India",
        invoiceDate: paymentDate,
        dueDate: paymentDate,
        items,
        subtotal,
        taxAmount: tax,
        grandTotal,
        verifiedBy: `Verified by ${currentUser?.name || "Committee"}: Work completion certificate signed.`,
        notes: remarks,
        uploadedFile
      };
      if (editingExpense) {
        await updateExpense(editingExpense.id, {
          category,
          vendorName,
          vendorContact,
          invoiceNumber,
          amount: grandTotal,
          paymentDate,
          paymentMode,
          transactionRef,
          remarks,
          invoiceDetails,
          uploadedFile
        });
      } else {
        await recordExpense({
          category,
          vendorName,
          vendorContact,
          invoiceNumber,
          amount: grandTotal,
          paymentDate,
          financialMonth: paymentDate.slice(0, 7),
          financialYear: "FY 2025-26",
          paymentMode,
          transactionRef,
          approvedBy: `${currentUser?.name || "Committee"} (${currentUser?.role || "TREASURER"})`,
          status,
          budgetAllocationCategory: category,
          remarks,
          invoiceDetails,
          uploadedFile
        });
      }
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save expense voucher.");
    } finally {
      setIsSaving(false);
    }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-6 text-slate-100 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-rose-400" />
            <h3 className="font-semibold text-slate-100 text-base">
              {editingExpense ? `Edit Expense ${editingExpense.voucherNumber}` : "Log Vendor Expense & Upload Invoice"}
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Expense Category</label>
              <select
    value={category}
    onChange={(e) => setCategory(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
  >
                {budgetCategories.map((cat) => <option key={cat.id} value={cat.name}>
                    {cat.name}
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
            {!editingExpense && <div>
                <label className="block text-slate-300 font-medium mb-1">Approval Status</label>
                <select
    value={status}
    onChange={(e) => setStatus(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
  >
                  <option value="APPROVED">Approved & Disbursed</option>
                  <option value="PENDING_APPROVAL">Pending Committee Sign-off</option>
                </select>
              </div>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Vendor Name</label>
              <input
    type="text"
    value={vendorName}
    onChange={(e) => setVendorName(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
    required
  />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Vendor GSTIN</label>
              <input
    type="text"
    value={vendorGst}
    onChange={(e) => setVendorGst(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
    required
  />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Invoice Number</label>
              <input
    type="text"
    value={invoiceNumber}
    onChange={(e) => setInvoiceNumber(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
    required
  />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Vendor Contact</label>
              <input
    type="text"
    value={vendorContact}
    onChange={(e) => setVendorContact(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
  />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Payment Mode</label>
              <select
    value={paymentMode}
    onChange={(e) => setPaymentMode(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
  >
                <option value="NEFT">NEFT Direct Bank Transfer</option>
                <option value="IMPS">IMPS Immediate Transfer</option>
                <option value="UPI">UPI Merchant Payment</option>
                <option value="Cheque">Account Payee Cheque</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Transaction Ref / UTR</label>
              <input
    type="text"
    value={transactionRef}
    onChange={(e) => setTransactionRef(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
    required
  />
            </div>
          </div>

          {
    /* Invoice Document Upload (PDF / Image) */
  }
          <div className="border border-dashed border-slate-700 bg-slate-800/40 p-3.5 rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  <span>Attach Vendor Invoice Document (PDF or Image)</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Accepted: PDF, PNG, JPG, WebP up to 2.5 MB. Stored securely for resident audit inspection.
                </div>
              </div>

              <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-medium text-xs shrink-0 text-center">
                <span>{uploadedFile ? "Replace File" : "Upload File"}</span>
                <input
    type="file"
    accept="application/pdf,image/png,image/jpeg,image/webp"
    onChange={handleFileChange}
    className="hidden"
  />
              </label>
            </div>

            {uploadedFile && <div className="mt-2.5 flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-700 text-[11px]">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate font-mono text-slate-200">{uploadedFile.fileName}</span>
                  <span className="text-slate-500 shrink-0">
                    ({Math.round(uploadedFile.sizeBytes / 1024)} KB)
                  </span>
                </div>
                <button
    type="button"
    onClick={() => setUploadedFile(void 0)}
    className="text-rose-400 hover:text-rose-300 ml-2 shrink-0"
  >
                  Remove
                </button>
              </div>}
          </div>

          {
    /* Itemized Line Items */
  }
          <div className="border border-slate-800 bg-slate-800/40 p-3 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-slate-300">Invoice Line Items Breakdown</span>
              <button
    type="button"
    onClick={addItem}
    className="flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300"
  >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => <div key={idx} className="flex gap-2 items-center">
                  <input
    type="text"
    placeholder="Item description"
    value={item.description}
    onChange={(e) => handleItemChange(idx, "description", e.target.value)}
    className="flex-1 bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100"
    required
  />
                  <input
    type="number"
    placeholder="Qty"
    value={item.quantity}
    onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
    className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-slate-100 tabular-nums font-mono text-center"
    min={1}
    required
  />
                  <input
    type="number"
    placeholder="Rate"
    value={item.unitPrice}
    onChange={(e) => handleItemChange(idx, "unitPrice", e.target.value)}
    className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-slate-100 tabular-nums font-mono text-right"
    min={0}
    required
  />
                  <span className="w-24 text-right font-mono font-semibold text-slate-200 tabular-nums">
                    ₹{item.total.toLocaleString("en-IN")}
                  </span>
                  <button
    type="button"
    onClick={() => removeItem(idx)}
    disabled={items.length <= 1}
    className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-30"
  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>)}
            </div>

            <div className="flex justify-end pt-3 mt-3 border-t border-slate-700/60 text-xs gap-6">
              <span className="text-slate-400">
                Subtotal: <strong className="text-slate-200 font-mono">₹{subtotal.toLocaleString("en-IN")}</strong>
              </span>
              <span className="text-slate-400">
                GST (18%): <strong className="text-slate-200 font-mono">₹{tax.toLocaleString("en-IN")}</strong>
              </span>
              <span className="text-emerald-400 font-bold">
                Total: <strong className="font-mono text-sm">₹{grandTotal.toLocaleString("en-IN")}</strong>
              </span>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Remarks & Purpose</label>
            <input
    type="text"
    value={remarks}
    onChange={(e) => setRemarks(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
    required
  />
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Total Voucher:{" "}
              <span className="text-rose-400 font-mono font-bold text-sm">
                ₹{grandTotal.toLocaleString("en-IN")}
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
                <span>{isSaving ? "Saving..." : editingExpense ? "Update Expense" : "Save Expense & Voucher"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>;
};
export {
  NewExpenseModal
};
