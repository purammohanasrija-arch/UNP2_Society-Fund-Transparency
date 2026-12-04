import { useState } from "react";
import { useSociety } from "../../context/SocietyContext";
import { X, Send, BellRing, Check } from "lucide-react";
const ReminderModal = ({ isOpen, onClose, resident }) => {
  const { societyInfo, sendDuesReminder } = useSociety();
  const [channel, setChannel] = useState("WHATSAPP");
  const [isSent, setIsSent] = useState(false);
  if (!isOpen || !resident) return null;
  const residentName = resident.tenantName || resident.ownerName;
  const messageTemplate = `Dear ${residentName},
This is a friendly reminder from ${societyInfo.name} Management Committee. Your maintenance dues of \u20B9${resident.outstandingDues.toLocaleString(
    "en-IN"
  )} for Unit ${resident.flatNumber} are currently outstanding. Kindly clear the dues before the ${societyInfo.defaultDueDayOfMonth}th to avoid statutory late fees.
- ${societyInfo.treasurerName}, Hon. Treasurer`;
  const handleSend = async () => {
    await sendDuesReminder(resident.flatNumber, channel);
    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      onClose();
    }, 1e3);
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-6 text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold text-slate-100 text-base">Send Maintenance Demand Notice</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-4 space-y-3 text-xs">
          <div className="flex justify-between p-3 bg-slate-800 rounded-lg border border-slate-700">
            <div>
              <div className="font-bold text-slate-200">Flat {resident.flatNumber} · {residentName}</div>
              <div className="text-slate-400 mt-0.5">{resident.phone} · {resident.email}</div>
            </div>
            <div className="text-right">
              <div className="text-slate-400">Overdue:</div>
              <div className="font-mono font-bold text-rose-400 text-sm">₹{resident.outstandingDues.toLocaleString("en-IN")}</div>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Dispatch Channel</label>
            <div className="grid grid-cols-3 gap-2">
              <button
    type="button"
    onClick={() => setChannel("WHATSAPP")}
    className={`py-1.5 px-3 rounded-lg border text-center transition-colors ${channel === "WHATSAPP" ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-medium" : "border-slate-700 bg-slate-800 text-slate-300"}`}
  >
                WhatsApp
              </button>
              <button
    type="button"
    onClick={() => setChannel("EMAIL")}
    className={`py-1.5 px-3 rounded-lg border text-center transition-colors ${channel === "EMAIL" ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-medium" : "border-slate-700 bg-slate-800 text-slate-300"}`}
  >
                Email
              </button>
              <button
    type="button"
    onClick={() => setChannel("SMS")}
    className={`py-1.5 px-3 rounded-lg border text-center transition-colors ${channel === "SMS" ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-medium" : "border-slate-700 bg-slate-800 text-slate-300"}`}
  >
                SMS
              </button>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Notice Content Preview</label>
            <textarea
    readOnly
    rows={6}
    value={messageTemplate}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 text-xs font-mono resize-none focus:outline-none"
  />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex justify-end gap-2 text-xs">
          <button
    type="button"
    onClick={onClose}
    className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
  >
            Cancel
          </button>
          <button
    type="button"
    onClick={handleSend}
    disabled={isSent}
    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
  >
            {isSent ? <>
                <Check className="w-4 h-4" />
                <span>Notice Dispatched!</span>
              </> : <>
                <Send className="w-3.5 h-3.5" />
                <span>Send Notice</span>
              </>}
          </button>
        </div>
      </div>
    </div>;
};
export {
  ReminderModal
};
