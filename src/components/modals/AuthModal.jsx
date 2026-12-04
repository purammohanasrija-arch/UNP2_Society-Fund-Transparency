import { useState, useEffect } from "react";
import { useSociety } from "../../context/SocietyContext";
import coverImg from "../../assets/images/society_community_cover_1791797263554.jpg";
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Building2,
  ArrowRight
} from "lucide-react";
const AuthModal = ({ isOpen, onClose, onAuthenticated }) => {
  const {
    currentUser,
    societyInfo,
    kpis,
    authStatus,
    societies,
    isFirebaseSession,
    loginWithGoogle,
    loginWithPassword,
    claimAccountSetup,
    registerResident,
    refreshAuthStatus
  } = useSociety();
  const [tab, setTab] = useState("LOGIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState("");
  const [name, setName] = useState("");
  const [societyId, setSocietyId] = useState(societies[0]?.id || "soc-emerald-greens");
  const [flatNumber, setFlatNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setSuccessMsg(null);
      setShowPassword(false);
      refreshAuthStatus();
    }
  }, [isOpen, refreshAuthStatus]);
  useEffect(() => {
    if (societies.length > 0 && !societies.some((s) => s.id === societyId)) {
      setSocietyId(societies[0].id);
    }
  }, [societies, societyId]);
  if (!isOpen) return null;
  const accounts = authStatus?.accountsPreview || [];
  const unactivatedAccounts = accounts.filter((a) => !a.isActivated);
  const selectedActivateAccount = accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
  const needsPasscode = Boolean(authStatus?.envPasscodeConfigured) && selectedActivateAccount && (selectedActivateAccount.role === "ADMIN" || selectedActivateAccount.role === "TREASURER");
  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      setSuccessMsg("Signed in with your Google account.");
      if (onAuthenticated) onAuthenticated();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || "Google Sign-In could not be completed.");
    } finally {
      setSubmitting(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      if (tab === "LOGIN") {
        await loginWithPassword(email, password);
      } else if (tab === "ACTIVATE") {
        await claimAccountSetup(email, password, adminPasscode || void 0);
      } else {
        await registerResident({
          name,
          email,
          password,
          societyId,
          flatNumber,
          phone: phone || void 0
        });
      }
      if (onAuthenticated) onAuthenticated();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };
  const tabHeading = tab === "LOGIN" ? "Sign in to society portal" : tab === "ACTIVATE" ? "Activate directory credentials" : "Enroll resident apartment unit";
  const tabSubtitle = tab === "LOGIN" ? "Access your personal dues ledger, payment receipts, or committee controls." : tab === "ACTIVATE" ? "Claim a password for an existing committee or resident directory profile." : "Verify your flat unit number to create personal resident portal credentials.";
  return <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto no-print"
    role="dialog"
    aria-modal="true"
    aria-labelledby="auth-modal-title"
  >
      <div className="relative w-full max-w-4xl bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden my-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {
    /* Left Panel: Architectural Society Identity */
  }
        <div className="relative lg:col-span-5 bg-slate-900 text-slate-100 flex flex-col justify-between p-7 sm:p-8 min-h-[240px] lg:min-h-[560px]">
          <img
    src={coverImg}
    alt={`${societyInfo.name} architecture`}
    referrerPolicy="no-referrer"
    className="absolute inset-0 w-full h-full object-cover object-center"
  />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-slate-900/55" />

          {
    /* Top Unboxed Metadata */
  }
          <div className="relative z-10 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="font-mono text-emerald-400 font-medium">{societyInfo.registrationNumber}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>{societyInfo.financialYear}</span>
          </div>

          {
    /* Center / Bottom Identity & Live Ledger Summary */
  }
          <div className="relative z-10 space-y-6 pt-8">
            <div className="space-y-2.5">
              <h2 className="text-2xl font-bold tracking-tight text-white leading-snug text-balance">
                {societyInfo.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Verified access to unit maintenance ledgers, vendor invoice audits, and statutory financial statements.
              </p>
            </div>

            <div className="pt-5 border-t border-white/15 grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] text-slate-400">Verified Society Funds</div>
                <div className="text-base font-bold text-white font-mono tabular-nums mt-0.5">
                  ₹{(kpis.totalFundsAvailable / 1e5).toFixed(2)} Lakhs
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Enrolled Residences</div>
                <div className="text-base font-bold text-white font-mono tabular-nums mt-0.5">
                  {societyInfo.totalUnits} Units
                </div>
              </div>
            </div>

            {currentUser && <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="text-slate-400 block text-[11px]">
                    Active {isFirebaseSession ? "Google Session" : "Workspace View"}
                  </span>
                  <span className="text-slate-100 font-medium truncate block">
                    {currentUser.name} · {currentUser.role}
                  </span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>}
          </div>
        </div>

        {
    /* Right Panel: Crisp Credential & Enrollment Canvas */
  }
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-white">
          <div className="space-y-6">
            {
    /* Header & Close Action */
  }
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="auth-modal-title" className="text-xl font-bold tracking-tight text-slate-900">
                  {tabHeading}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                  {tabSubtitle}
                </p>
              </div>
              <button
    type="button"
    onClick={onClose}
    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 transition-colors shrink-0"
    aria-label="Close sign in dialog"
  >
                <X className="w-5 h-5" />
              </button>
            </div>

            {
    /* Clean Underline Navigation Tabs */
  }
            <div className="flex items-center gap-6 border-b border-slate-200 text-xs sm:text-sm">
              <button
    type="button"
    onClick={() => {
      setTab("LOGIN");
      setErrorMsg(null);
    }}
    className={`pb-2.5 whitespace-nowrap shrink-0 transition-colors border-b-2 -mb-px focus-visible:outline-none focus-visible:text-emerald-700 ${tab === "LOGIN" ? "border-emerald-600 text-emerald-700 font-semibold" : "border-transparent text-slate-500 hover:text-slate-900 font-medium"}`}
  >
                Sign In
              </button>
              <button
    type="button"
    onClick={() => {
      setTab("ACTIVATE");
      setErrorMsg(null);
    }}
    className={`pb-2.5 whitespace-nowrap shrink-0 transition-colors border-b-2 -mb-px focus-visible:outline-none focus-visible:text-emerald-700 ${tab === "ACTIVATE" ? "border-emerald-600 text-emerald-700 font-semibold" : "border-transparent text-slate-500 hover:text-slate-900 font-medium"}`}
  >
                Activate Role
              </button>
              <button
    type="button"
    onClick={() => {
      setTab("REGISTER");
      setErrorMsg(null);
    }}
    className={`pb-2.5 whitespace-nowrap shrink-0 transition-colors border-b-2 -mb-px focus-visible:outline-none focus-visible:text-emerald-700 ${tab === "REGISTER" ? "border-emerald-600 text-emerald-700 font-semibold" : "border-transparent text-slate-500 hover:text-slate-900 font-medium"}`}
  >
                Register Unit
              </button>
            </div>

            {
    /* Google Single Sign-On */
  }
            <button
    type="button"
    onClick={handleGoogleSignIn}
    disabled={submitting}
    className="w-full min-h-[42px] flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold border border-slate-300 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 transition-colors disabled:opacity-60"
  >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
    fill="#4285F4"
    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
  />
                <path
    fill="#34A853"
    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
  />
                <path
    fill="#FBBC05"
    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
  />
                <path
    fill="#EA4335"
    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
  />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>or use society email</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {errorMsg && <div
    role="alert"
    className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2"
  >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>}

            {successMsg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              {tab === "REGISTER" && <>
                  <div>
                    <label htmlFor="auth-fullname" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
    id="auth-fullname"
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="e.g. Rohan Kulkarni"
    className="w-full min-h-[42px] bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
  />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="auth-society" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Housing Society
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                        <select
    id="auth-society"
    value={societyId}
    onChange={(e) => setSocietyId(e.target.value)}
    className="w-full min-h-[42px] bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
  >
                          {societies.map((s) => <option key={s.id} value={s.id}>
                              {s.name}
                            </option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="auth-flat" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Flat / Unit Number
                      </label>
                      <input
    id="auth-flat"
    type="text"
    required
    value={flatNumber}
    onChange={(e) => setFlatNumber(e.target.value)}
    placeholder="e.g. A-101"
    className="w-full min-h-[42px] bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 font-mono uppercase placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
  />
                    </div>
                  </div>
                </>}

              {tab === "ACTIVATE" && unactivatedAccounts.length > 0 && <div>
                  <div className="text-xs font-medium text-slate-700 mb-1.5">
                    Select Unclaimed Directory Profile
                  </div>
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-36 overflow-y-auto">
                    {unactivatedAccounts.map((acc) => {
    const isSelected = email.toLowerCase() === acc.email.toLowerCase();
    return <button
      type="button"
      key={acc.id}
      onClick={() => setEmail(acc.email)}
      className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors ${isSelected ? "bg-emerald-50 text-emerald-950 font-medium" : "bg-white hover:bg-slate-50 text-slate-700"}`}
    >
                          <span className="truncate">
                            {acc.name} · <span className="text-slate-500">{acc.email}</span>
                          </span>
                          <span className="font-mono text-[11px] text-emerald-700 shrink-0">{acc.role}</span>
                        </button>;
  })}
                  </div>
                </div>}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
    id="auth-email"
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="resident@emeraldgreens.org"
    className="w-full min-h-[42px] bg-white border border-slate-300 rounded-lg pl-9 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 mb-1.5">
                  {tab === "ACTIVATE" ? "Create Account Password (min. 6 characters)" : "Password"}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
    id="auth-password"
    type={showPassword ? "text" : "password"}
    required
    minLength={6}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="Enter password"
    className="w-full min-h-[42px] bg-white border border-slate-300 rounded-lg pl-9 pr-11 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
  />
                  <button
    type="button"
    onClick={() => setShowPassword((prev) => !prev)}
    className="absolute right-2 top-1.5 w-8 h-8 flex items-center justify-center rounded text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
    aria-label={showPassword ? "Hide password" : "Show password"}
  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {tab === "ACTIVATE" && needsPasscode && <div>
                  <label htmlFor="auth-passcode" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Committee Setup Passcode
                  </label>
                  <input
    id="auth-passcode"
    type="password"
    required
    value={adminPasscode}
    onChange={(e) => setAdminPasscode(e.target.value)}
    placeholder="Required for Admin / Treasurer activation"
    className="w-full min-h-[42px] bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
  />
                </div>}

              {tab === "REGISTER" && <div>
                  <label htmlFor="auth-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Contact Phone (Optional)
                  </label>
                  <input
    id="auth-phone"
    type="tel"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+91 98XXXXXX10"
    className="w-full min-h-[42px] bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 font-mono placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
  />
                </div>}

              <button
    type="submit"
    disabled={submitting}
    className="w-full min-h-[42px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 transition-colors disabled:opacity-60"
  >
                <span>
                  {submitting ? "Verifying..." : tab === "LOGIN" ? "Sign In" : tab === "ACTIVATE" ? "Activate & Sign In" : "Register & Open Portal"}
                </span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>

          {
    /* Quiet Footer Escape Hatch */
  }
          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Want to inspect live society books first?</span>
            <button
    type="button"
    onClick={onClose}
    className="font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-4 whitespace-nowrap"
  >
              Continue without signing in
            </button>
          </div>
        </div>
      </div>
    </div>;
};
export {
  AuthModal
};
