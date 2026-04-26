import { useState, useEffect, createContext, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Context ───────────────────────────────────────────────────────────────
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

// ─── API Base ──────────────────────────────────────────────────────────────
const API = import.meta.env.VITE_API_URL || "/api";

async function apiFetch(path, options = {}, token = null) {
  const headers = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...headers, ...options.headers } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

// ─── Toast ─────────────────────────────────────────────────────────────────
function Toast({ toasts, remove }) {
  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id} initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 80, opacity: 0 }}
            className={`px-5 py-3 rounded-xl shadow-xl text-sm font-medium cursor-pointer flex items-center gap-3 ${t.type === "error" ? "bg-red-600 text-white" : t.type === "success" ? "bg-emerald-500 text-white" : "bg-amber-400 text-gray-900"}`}
            onClick={() => remove(t.id)}>
            <span>{t.type === "error" ? "✗" : t.type === "success" ? "✓" : "i"}</span>
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = (msg, type = "info") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  };
  const remove = (id) => setToasts(p => p.filter(t => t.id !== id));
  return { toasts, add, remove };
}

// ─── Loading Skeleton ──────────────────────────────────────────────────────
function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-white/10 rounded-lg ${className}`} />;
}

// ─── Navbar ────────────────────────────────────────────────────────────────
const NAV_ITEMS = ["Home", "Student Admission", "Teacher Assignment", "School Data", "Family Data", "Education Management", "Admin Panel"];

function Navbar({ page, setPage }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0f1e]/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <motion.div className="flex items-center gap-3 cursor-pointer" onClick={() => setPage("Home")} whileHover={{ scale: 1.02 }}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-lg">🌱</div>
          <div>
            <div className="text-white font-bold text-sm leading-tight">बाल श्रम उन्मूलन</div>
            <div className="text-amber-400/80 text-[10px] uppercase tracking-widest">Child Labour Eradication</div>
          </div>
        </motion.div>

        <div className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(item => (
            <button key={item} onClick={() => setPage(item)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${page === item ? "bg-amber-400/20 text-amber-300 border border-amber-400/30" : "text-white/60 hover:text-white hover:bg-white/5"}`}>
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/60 hidden sm:block">{user.name} <span className="text-amber-400">({user.role})</span></span>
              <button onClick={logout} className="px-3 py-1.5 text-xs bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-all">Logout</button>
            </div>
          ) : (
            <button onClick={() => setPage("Admin Panel")} className="px-3 py-1.5 text-xs bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded-lg hover:bg-amber-400/30 transition-all">Admin Login</button>
          )}
          <button className="lg:hidden text-white" onClick={() => setOpen(!open)}>☰</button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden bg-[#0a0f1e]/95 border-t border-white/10 px-4 py-3 flex flex-col gap-1">
          {NAV_ITEMS.map(item => (
            <button key={item} onClick={() => { setPage(item); setOpen(false); }}
              className={`px-4 py-2.5 rounded-lg text-sm text-left transition-all ${page === item ? "bg-amber-400/20 text-amber-300" : "text-white/60 hover:text-white hover:bg-white/5"}`}>
              {item}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-[#060a14] border-t border-white/10 mt-20 py-10 px-6">
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
        <div>
          <div className="text-amber-400 font-bold text-lg mb-2">बाल श्रम उन्मूलन</div>
          <p className="text-white/40 text-sm leading-relaxed">A system approach to eradicate child labour through education, family support, and community engagement.</p>
        </div>
        <div>
          <div className="text-white/60 font-semibold mb-3">Quick Links</div>
          <div className="flex flex-col gap-1">
            {["Home", "Student Admission", "School Data", "Family Data"].map(l => (
              <span key={l} className="text-white/30 text-sm hover:text-amber-400 cursor-pointer transition-colors">{l}</span>
            ))}
          </div>
        </div>
        <div>
          <div className="text-white/60 font-semibold mb-3">Connect</div>
          <div className="flex gap-3">
            {["𝕏", "in", "📧", "🌐"].map((s, i) => (
              <div key={i} className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-sm cursor-pointer hover:bg-amber-400/20 hover:border-amber-400/30 transition-all text-white/50 hover:text-amber-400">{s}</div>
            ))}
          </div>
          <p className="text-white/20 text-xs mt-4">© 2025 Child Labour Eradication System. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── HOME PAGE ─────────────────────────────────────────────────────────────
function HomePage({ setPage }) {
  const stats = [
    { label: "Children Enrolled", value: "12,847", icon: "🧑‍🎓", color: "from-amber-400 to-orange-500" },
    { label: "Schools Covered", value: "346", icon: "🏫", color: "from-emerald-400 to-teal-500" },
    { label: "Families Supported", value: "8,293", icon: "👨‍👩‍👧", color: "from-sky-400 to-blue-500" },
    { label: "Teachers Assigned", value: "1,204", icon: "👨‍🏫", color: "from-violet-400 to-purple-500" },
  ];

  const steps = [
    { icon: "🔍", title: "Identify", desc: "Locate at-risk children and families using community data collection and field surveys." },
    { icon: "📋", title: "Register", desc: "Enroll children in the system with family verification and income-based fee structure." },
    { icon: "🏫", title: "Educate", desc: "Assign to nearest school with qualified teachers and track academic progress." },
    { icon: "🎁", title: "Reward", desc: "Incentivise attendance and performance with scholarships and family support." },
  ];

  return (
    <div className="pt-16">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#060a14] via-[#0d1428] to-[#0a1520]" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #f59e0b33 0%, transparent 50%), radial-gradient(circle at 80% 20%, #3b82f633 0%, transparent 40%)" }} />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "linear-gradient(#ffffff11 1px,transparent 1px),linear-gradient(90deg,#ffffff11 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

        <div className="relative max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              National Child Welfare Initiative 2025
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-white leading-[0.95] mb-6">
              <span className="block">Every Child</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Deserves a</span>
              <span className="block">Classroom</span>
            </h1>
            <p className="text-white/50 text-lg leading-relaxed mb-8 max-w-lg">
              A comprehensive system to identify, enroll, and educate children at risk of child labour — using data-driven approaches and community support.
            </p>
            <div className="flex flex-wrap gap-4">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} onClick={() => setPage("Student Admission")}
                className="px-7 py-3.5 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl text-sm shadow-xl shadow-amber-500/30 hover:shadow-amber-500/50 transition-all">
                Enroll a Child →
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} onClick={() => setPage("Family Data")}
                className="px-7 py-3.5 bg-white/5 text-white font-medium rounded-xl text-sm border border-white/10 hover:bg-white/10 transition-all">
                View Family Data
              </motion.button>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden lg:block">
            <div className="relative bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 shadow-2xl">
              <div className="text-center mb-6">
                <div className="text-6xl mb-3">👧🧒</div>
                <div className="text-white font-bold text-xl">Children Need Your Help</div>
                <div className="text-white/40 text-sm mt-1">Every enrollment changes a life</div>
              </div>
              {stats.slice(0, 2).map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 mb-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg`}>{s.icon}</div>
                  <div>
                    <div className="text-white font-bold text-xl">{s.value}</div>
                    <div className="text-white/40 text-xs">{s.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
              className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 hover:border-amber-400/20 transition-all group">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}>{s.icon}</div>
              <div className="text-3xl font-black text-white">{s.value}</div>
              <div className="text-white/40 text-sm mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-amber-400 text-sm font-medium uppercase tracking-widest mb-3">Our Process</div>
            <h2 className="text-4xl font-black text-white">How the System Works</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }} viewport={{ once: true }}
                className="relative bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 hover:border-amber-400/20 transition-all text-center">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-amber-400 text-gray-900 text-xs font-black flex items-center justify-center">{i + 1}</div>
                <div className="text-4xl mb-4 mt-2">{s.icon}</div>
                <div className="text-white font-bold mb-2">{s.title}</div>
                <div className="text-white/40 text-sm leading-relaxed">{s.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto text-center bg-gradient-to-br from-amber-400/10 to-orange-500/10 rounded-3xl border border-amber-400/20 p-12">
          <h2 className="text-4xl font-black text-white mb-4">Join the Movement</h2>
          <p className="text-white/50 text-lg mb-8">Together we can ensure every child gets the education they deserve</p>
          <div className="flex flex-wrap justify-center gap-4">
            <motion.button whileHover={{ scale: 1.05 }} onClick={() => setPage("Student Admission")}
              className="px-8 py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl shadow-xl shadow-amber-500/30">
              Admit a Student
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} onClick={() => setPage("Teacher Assignment")}
              className="px-8 py-4 bg-white/10 text-white font-medium rounded-xl border border-white/20 hover:bg-white/15 transition-all">
              Assign a Teacher
            </motion.button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── FORM COMPONENTS ───────────────────────────────────────────────────────
function FormField({ label, type = "text", value, onChange, required, placeholder, options, min, max, step }) {
  return (
    <div>
      <label className="block text-white/60 text-xs font-medium mb-1.5 uppercase tracking-wider">{label}{required && <span className="text-amber-400 ml-1">*</span>}</label>
      {options ? (
        <select value={value} onChange={e => onChange(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-400/50 focus:bg-white/8 transition-all appearance-none">
          <option value="" className="bg-gray-900">Select {label}</option>
          {options.map(o => <option key={o} value={o} className="bg-gray-900">{o}</option>)}
        </select>
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          min={min} max={max} step={step}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-amber-400/50 focus:bg-white/8 transition-all" />
      )}
    </div>
  );
}

// ─── STUDENT ADMISSION ─────────────────────────────────────────────────────
function StudentAdmission({ toast }) {
  const STATES = ["Uttar Pradesh", "Punjab", "Haryana", "Bihar", "Rajasthan", "Madhya Pradesh", "Gujarat", "Maharashtra"];
  const CLASSES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

  const [form, setForm] = useState({
    name: "", class: "", identityCard: "", familyIncome: "", bankAccount: "",
    schoolId: "", state: "", district: "", tehsil: "", village: ""
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const f = (key) => (val) => setForm(p => ({ ...p, [key]: val }));

  const calcFees = (income) => {
    const inc = parseFloat(income);
    if (inc < 150000) return { category: "Poor", fees: 0, pct: 0 };
    if (inc <= 500000) {
      const pct = 30 + ((inc - 150000) / 350000) * 40;
      return { category: "Middle Class", fees: Math.round((pct / 100) * 12000), pct: Math.round(pct) };
    }
    return { category: "Rich", fees: 12000, pct: 100 };
  };

  const feeInfo = form.familyIncome ? calcFees(form.familyIncome) : null;

  const handleSubmit = async () => {
    if (!form.name || !form.identityCard || !form.familyIncome) {
      return toast("Please fill all required fields", "error");
    }
    setLoading(true);
    try {
      await apiFetch("/students", { method: "POST", body: JSON.stringify(form) });
      toast("Student admitted successfully!", "success");
      setResult({ ...form, ...calcFees(form.familyIncome) });
      setForm({ name: "", class: "", identityCard: "", familyIncome: "", bankAccount: "", schoolId: "", state: "", district: "", tehsil: "", village: "" });
    } catch (e) {
      toast(e.message, "error");
    }
    setLoading(false);
  };

  return (
    <PageWrapper title="Student Admission" subtitle="Enroll children from at-risk families into the education system" icon="🧑‍🎓">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
          <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><span className="text-amber-400">▸</span> Personal Information</h3>
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <FormField label="Full Name" value={form.name} onChange={f("name")} required placeholder="Student's full name" />
            <FormField label="Class" value={form.class} onChange={f("class")} options={CLASSES} />
            <FormField label="Identity Card No." value={form.identityCard} onChange={f("identityCard")} required placeholder="Aadhar / ID number" />
            <FormField label="Bank Account No." value={form.bankAccount} onChange={f("bankAccount")} placeholder="For scholarship transfers" />
          </div>
          <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><span className="text-amber-400">▸</span> Financial Information</h3>
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <FormField label="Annual Family Income (₹)" type="number" value={form.familyIncome} onChange={f("familyIncome")} required placeholder="e.g. 120000" />
            <FormField label="School ID" value={form.schoolId} onChange={f("schoolId")} placeholder="e.g. SCH-001" />
          </div>
          <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><span className="text-amber-400">▸</span> Location</h3>
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <FormField label="State" value={form.state} onChange={f("state")} options={STATES} />
            <FormField label="District" value={form.district} onChange={f("district")} placeholder="e.g. Amritsar" />
            <FormField label="Tehsil" value={form.tehsil} onChange={f("tehsil")} placeholder="e.g. Ajnala" />
            <FormField label="City / Village" value={form.village} onChange={f("village")} placeholder="e.g. Rayya" />
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSubmit} disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 transition-all disabled:opacity-50">
            {loading ? "Processing..." : "Submit Admission"}
          </motion.button>
        </div>

        <div className="flex flex-col gap-4">
          {feeInfo && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5">
              <div className="text-white/60 text-xs uppercase tracking-wider mb-3">Fee Preview</div>
              <div className={`text-2xl font-black mb-1 ${feeInfo.category === "Poor" ? "text-emerald-400" : feeInfo.category === "Middle Class" ? "text-amber-400" : "text-red-400"}`}>
                ₹{feeInfo.fees.toLocaleString()}/yr
              </div>
              <div className={`text-xs px-2 py-1 rounded-full inline-block font-medium ${feeInfo.category === "Poor" ? "bg-emerald-400/15 text-emerald-400" : feeInfo.category === "Middle Class" ? "bg-amber-400/15 text-amber-400" : "bg-red-400/15 text-red-400"}`}>
                {feeInfo.category} — {feeInfo.pct}% of ₹12,000
              </div>
              {feeInfo.category === "Poor" && (
                <div className="mt-3 text-xs text-emerald-400/70">✓ Eligible for scholarships & exam rewards</div>
              )}
            </motion.div>
          )}

          {result && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-emerald-400/10 border border-emerald-400/20 rounded-2xl p-5">
              <div className="text-emerald-400 font-semibold mb-2">✓ Admission Successful</div>
              <div className="text-white/60 text-sm">{result.name} has been enrolled.</div>
              <div className="text-white/40 text-xs mt-2">Category: {result.category} | Fees: ₹{result.fees}/yr</div>
            </motion.div>
          )}

          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5">
            <div className="text-white/60 text-xs uppercase tracking-wider mb-3">Fee Structure</div>
            {[
              { label: "Below ₹1.5L", badge: "Poor", color: "emerald", fee: "Free" },
              { label: "₹1.5L – ₹5L", badge: "Middle", color: "amber", fee: "30–70%" },
              { label: "Above ₹5L", badge: "Rich", color: "red", fee: "100%" },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <span className={`text-xs px-2 py-0.5 rounded-full bg-${r.color}-400/15 text-${r.color}-400 font-medium`}>{r.badge}</span>
                  <div className="text-white/40 text-xs mt-1">{r.label}</div>
                </div>
                <div className="text-white font-semibold">{r.fee}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

// ─── TEACHER ASSIGNMENT ────────────────────────────────────────────────────
function TeacherAssignment({ toast }) {
  const SUBJECTS = ["Mathematics", "Science", "English", "Hindi", "Social Studies", "Computer Science", "Physical Education"];
  const STATES = ["Uttar Pradesh", "Punjab", "Haryana", "Bihar", "Rajasthan", "Madhya Pradesh", "Gujarat", "Maharashtra"];

  const [form, setForm] = useState({
    name: "", subject: "", identityCard: "", income: "", schoolId: "",
    state: "", district: "", tehsil: "", village: ""
  });
  const [loading, setLoading] = useState(false);
  const f = (key) => (val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async () => {
    if (!form.name || !form.identityCard || !form.subject) return toast("Fill all required fields", "error");
    setLoading(true);
    try {
      await apiFetch("/teachers", { method: "POST", body: JSON.stringify(form) });
      toast("Teacher assigned successfully!", "success");
      setForm({ name: "", subject: "", identityCard: "", income: "", schoolId: "", state: "", district: "", tehsil: "", village: "" });
    } catch (e) { toast(e.message, "error"); }
    setLoading(false);
  };

  return (
    <PageWrapper title="Teacher Assignment" subtitle="Register and assign qualified teachers to schools" icon="👨‍🏫">
      <div className="max-w-3xl">
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <FormField label="Full Name" value={form.name} onChange={f("name")} required placeholder="Teacher's name" />
            <FormField label="Subject" value={form.subject} onChange={f("subject")} options={SUBJECTS} required />
            <FormField label="Identity Card No." value={form.identityCard} onChange={f("identityCard")} required placeholder="Aadhar / ID" />
            <FormField label="Monthly Income (₹)" type="number" value={form.income} onChange={f("income")} placeholder="e.g. 35000" />
            <FormField label="School ID" value={form.schoolId} onChange={f("schoolId")} placeholder="e.g. SCH-001" />
            <FormField label="State" value={form.state} onChange={f("state")} options={STATES} />
            <FormField label="District" value={form.district} onChange={f("district")} placeholder="e.g. Ludhiana" />
            <FormField label="Tehsil" value={form.tehsil} onChange={f("tehsil")} placeholder="e.g. Jagraon" />
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSubmit} disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50">
            {loading ? "Assigning..." : "Assign Teacher"}
          </motion.button>
        </div>
      </div>
    </PageWrapper>
  );
}

// ─── SCHOOL DATA ───────────────────────────────────────────────────────────
function SchoolData({ toast }) {
  const [search, setSearch] = useState({ schoolId: "", state: "", dataType: "students" });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!search.schoolId) return toast("Enter School ID", "error");
    setLoading(true);
    try {
      const res = await apiFetch(`/schools/${search.schoolId}?dataType=${search.dataType}&state=${search.state}`);
      setData(res);
    } catch (e) { toast(e.message, "error"); setData(null); }
    setLoading(false);
  };

  return (
    <PageWrapper title="School Data" subtitle="View student and teacher records by school" icon="🏫">
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5 mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-48">
          <FormField label="School ID" value={search.schoolId} onChange={v => setSearch(p => ({ ...p, schoolId: v }))} placeholder="e.g. SCH-001" />
        </div>
        <div className="flex-1 min-w-40">
          <FormField label="State" value={search.state} onChange={v => setSearch(p => ({ ...p, state: v }))} placeholder="Optional" />
        </div>
        <div className="flex-1 min-w-40">
          <FormField label="Data Type" value={search.dataType} onChange={v => setSearch(p => ({ ...p, dataType: v }))} options={["students", "teachers"]} />
        </div>
        <motion.button whileHover={{ scale: 1.02 }} onClick={handleSearch} disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl text-sm disabled:opacity-50">
          {loading ? "Searching..." : "Search"}
        </motion.button>
      </div>

      {loading && <div className="grid gap-3">{[1,2,3].map(i => <Skeleton key={i} className="h-14" />)}</div>}

      {data && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="text-white/60 text-sm mb-3">
            Found <span className="text-amber-400 font-semibold">{data.count}</span> {search.dataType} in <span className="text-white">{search.schoolId}</span>
          </div>
          {search.dataType === "students" ? (
            <DataTable
              headers={["Name", "Class", "Income", "Fees", "Category", "Math", "Science", "English"]}
              rows={(data.students || []).map(s => [
                s.name, s.class, `₹${parseInt(s.familyIncome || 0).toLocaleString()}`,
                `₹${s.calculatedFees || 0}`, s.incomeCategory || "–",
                s.exams?.math || "–", s.exams?.science || "–", s.exams?.english || "–"
              ])}
            />
          ) : (
            <DataTable
              headers={["Name", "Subject", "Identity Card", "School", "Status"]}
              rows={(data.teachers || []).map(t => [t.name, t.subject, t.identityCard, t.schoolId, "Active"])}
            />
          )}
        </motion.div>
      )}
    </PageWrapper>
  );
}

// ─── FAMILY DATA ───────────────────────────────────────────────────────────
function FamilyData({ toast }) {
  const [location, setLocation] = useState({ state: "", district: "" });
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/families?state=${location.state}&district=${location.district}`);
      setFamilies(res.families || []);
      if (!res.families?.length) toast("No families found for this location", "info");
    } catch (e) { toast(e.message, "error"); }
    setLoading(false);
  };

  return (
    <PageWrapper title="Family Data" subtitle="Browse family records and income information by location" icon="👨‍👩‍👧">
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5 mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-48">
          <FormField label="State" value={location.state} onChange={v => setLocation(p => ({ ...p, state: v }))} placeholder="e.g. Punjab" />
        </div>
        <div className="flex-1 min-w-48">
          <FormField label="District" value={location.district} onChange={v => setLocation(p => ({ ...p, district: v }))} placeholder="e.g. Amritsar" />
        </div>
        <motion.button whileHover={{ scale: 1.02 }} onClick={handleSearch} disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl text-sm disabled:opacity-50">
          {loading ? "Loading..." : "Search Families"}
        </motion.button>
      </div>

      {loading && <div className="grid gap-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-14" />)}</div>}

      {families.length > 0 && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="text-white/60 text-sm mb-3">Showing <span className="text-amber-400 font-semibold">{families.length}</span> families</div>
          <DataTable
            headers={["Family Head", "Identity Card", "Members", "Annual Income", "Category", "District", "State"]}
            rows={families.map(f => [
              f.headName, f.identityCard, f.memberCount, `₹${parseInt(f.annualIncome || 0).toLocaleString()}`,
              f.incomeCategory || "–", f.district, f.state
            ])}
          />
        </motion.div>
      )}
    </PageWrapper>
  );
}

// ─── EDUCATION MANAGEMENT ──────────────────────────────────────────────────
function EducationManagement({ toast }) {
  const [filter, setFilter] = useState({ schoolId: "", state: "" });
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchStudents = async () => {
    if (!filter.schoolId) return toast("Enter School ID", "error");
    setLoading(true);
    try {
      const res = await apiFetch(`/schools/${filter.schoolId}?dataType=students`);
      setStudents(res.students || []);
    } catch (e) { toast(e.message, "error"); }
    setLoading(false);
  };

  const setMark = (studentId, subject, val) => {
    setMarks(p => ({ ...p, [studentId]: { ...(p[studentId] || {}), [subject]: val } }));
  };

  const saveResults = async () => {
    setSaving(true);
    try {
      await apiFetch("/education/results", { method: "POST", body: JSON.stringify({ marks }) });
      toast("Results saved and rewards processed!", "success");
    } catch (e) { toast(e.message, "error"); }
    setSaving(false);
  };

  return (
    <PageWrapper title="Education Management" subtitle="Enter exam results and process student rewards" icon="🎓">
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5 mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-48">
          <FormField label="School ID" value={filter.schoolId} onChange={v => setFilter(p => ({ ...p, schoolId: v }))} placeholder="e.g. SCH-001" />
        </div>
        <motion.button whileHover={{ scale: 1.02 }} onClick={fetchStudents} disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl text-sm">
          {loading ? "Loading..." : "Load Students"}
        </motion.button>
      </div>

      {students.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-white/10">
                  <tr>
                    {["Student", "Class", "Category", "Math (T1)", "Sci (T1)", "Eng (T1)", "Math (T2)", "Sci (T2)", "Eng (T2)"].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-white/40 text-xs uppercase tracking-wider font-medium whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s._id || i} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-white text-sm font-medium">{s.name}</td>
                      <td className="px-4 py-3 text-white/60 text-sm">{s.class}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.incomeCategory === "Poor" ? "bg-emerald-400/15 text-emerald-400" : s.incomeCategory === "Middle Class" ? "bg-amber-400/15 text-amber-400" : "bg-red-400/15 text-red-400"}`}>
                          {s.incomeCategory || "–"}
                        </span>
                      </td>
                      {["math1", "science1", "english1", "math2", "science2", "english2"].map(sub => (
                        <td key={sub} className="px-2 py-2">
                          <input type="number" min="0" max="100" placeholder="–"
                            value={marks[s._id]?.[sub] || ""}
                            onChange={e => setMark(s._id, sub, e.target.value)}
                            className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs text-center focus:outline-none focus:border-amber-400/50 transition-all" />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} onClick={saveResults} disabled={saving}
            className="px-8 py-3.5 bg-gradient-to-r from-emerald-400 to-teal-500 text-gray-900 font-bold rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-50">
            {saving ? "Processing..." : "Save Results & Process Rewards"}
          </motion.button>
        </motion.div>
      )}
    </PageWrapper>
  );
}

// ─── ADMIN PANEL ───────────────────────────────────────────────────────────
function AdminPanel({ toast }) {
  const { user, login } = useAuth();
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginLoading, setLoginLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [rules, setRules] = useState({ poorThreshold: 150000, richThreshold: 500000, annualBaseFees: 12000 });

  useEffect(() => {
    if (user?.role === "admin") {
      fetchStats();
      fetchRules();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await apiFetch("/admin/stats", {}, user?.token);
      setStats(res);
    } catch (e) { /* skip */ }
  };

  const fetchRules = async () => {
    try {
      const res = await apiFetch("/admin/rules", {}, user?.token);
      setRules(p => ({ ...p, ...res }));
    } catch (e) { /* skip */ }
  };

  const handleLogin = async () => {
    setLoginLoading(true);
    try {
      const res = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify(loginForm) });
      login(res);
      toast("Welcome, Admin!", "success");
    } catch (e) { toast(e.message, "error"); }
    setLoginLoading(false);
  };

  const saveRules = async () => {
    try {
      await apiFetch("/admin/rules", { method: "PUT", body: JSON.stringify(rules) }, user?.token);
      toast("Rules updated!", "success");
    } catch (e) { toast(e.message, "error"); }
  };

  if (!user || user.role !== "admin") {
    return (
      <PageWrapper title="Admin Panel" subtitle="Secure access for system administrators" icon="👑">
        <div className="max-w-md mx-auto">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-3xl mx-auto mb-4">🔐</div>
              <h3 className="text-white font-bold text-xl">Admin Login</h3>
              <p className="text-white/40 text-sm mt-1">Enter credentials to access the dashboard</p>
            </div>
            <div className="flex flex-col gap-4">
              <FormField label="Username" value={loginForm.username} onChange={v => setLoginForm(p => ({ ...p, username: v }))} placeholder="admin" />
              <FormField label="Password" type="password" value={loginForm.password} onChange={v => setLoginForm(p => ({ ...p, password: v }))} placeholder="••••••••" />
              <motion.button whileHover={{ scale: 1.02 }} onClick={handleLogin} disabled={loginLoading}
                className="py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl mt-2 disabled:opacity-50">
                {loginLoading ? "Authenticating..." : "Login"}
              </motion.button>
            </div>
            <p className="text-white/20 text-xs text-center mt-4">Default: admin / admin123</p>
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Admin Dashboard" subtitle="System overview and configuration" icon="👑">
      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats ? [
          { label: "Total Students", value: stats.totalStudents, icon: "🧑‍🎓", color: "amber" },
          { label: "Total Teachers", value: stats.totalTeachers, icon: "👨‍🏫", color: "sky" },
          { label: "Poor Students", value: stats.poorStudents, icon: "🌱", color: "emerald" },
          { label: "Families", value: stats.totalFamilies, icon: "👨‍👩‍👧", color: "violet" },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5">
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className="text-3xl font-black text-white">{s.value ?? "–"}</div>
            <div className="text-white/40 text-sm">{s.label}</div>
          </motion.div>
        )) : [1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}
      </div>

      {/* Charts placeholder */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {stats?.distribution && (
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 lg:col-span-2">
            <div className="text-white font-semibold mb-4">Student Distribution</div>
            <div className="flex gap-4">
              {[
                { label: "Poor", val: stats.distribution.poor, color: "bg-emerald-400" },
                { label: "Middle", val: stats.distribution.middle, color: "bg-amber-400" },
                { label: "Rich", val: stats.distribution.rich, color: "bg-red-400" },
              ].map(d => (
                <div key={d.label} className="flex-1">
                  <div className="text-white/40 text-xs mb-2">{d.label}</div>
                  <div className="h-32 bg-white/5 rounded-xl relative overflow-hidden">
                    <motion.div initial={{ height: 0 }} animate={{ height: `${Math.min(100, ((d.val || 0) / (stats.totalStudents || 1)) * 100)}%` }}
                      transition={{ delay: 0.3, duration: 0.8 }}
                      className={`absolute bottom-0 left-0 right-0 ${d.color} opacity-60 rounded-xl`} />
                  </div>
                  <div className="text-white font-bold text-sm mt-2">{d.val || 0}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
          <div className="text-white font-semibold mb-4">Configure Rules</div>
          <div className="flex flex-col gap-3">
            <FormField label="Poor Threshold (₹)" type="number" value={rules.poorThreshold} onChange={v => setRules(p => ({ ...p, poorThreshold: v }))} />
            <FormField label="Rich Threshold (₹)" type="number" value={rules.richThreshold} onChange={v => setRules(p => ({ ...p, richThreshold: v }))} />
            <FormField label="Base Annual Fees (₹)" type="number" value={rules.annualBaseFees} onChange={v => setRules(p => ({ ...p, annualBaseFees: v }))} />
            <motion.button whileHover={{ scale: 1.02 }} onClick={saveRules}
              className="py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold rounded-xl text-sm">
              Save Rules
            </motion.button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

// ─── DataTable ─────────────────────────────────────────────────────────────
function DataTable({ headers, rows }) {
  const [search, setSearch] = useState("");
  const filtered = rows.filter(r => r.some(cell => String(cell).toLowerCase().includes(search.toLowerCase())));
  return (
    <div>
      <div className="mb-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search..."
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-amber-400/50 w-full sm:w-80" />
      </div>
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-white/10">
              <tr>{headers.map(h => <th key={h} className="px-4 py-3 text-left text-white/40 text-xs uppercase tracking-wider font-medium whitespace-nowrap">{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                  {row.map((cell, j) => <td key={j} className="px-4 py-3 text-white/70 text-sm whitespace-nowrap">{cell}</td>)}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={headers.length} className="px-4 py-8 text-center text-white/30 text-sm">No records found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="text-white/30 text-xs mt-2">Showing {filtered.length} of {rows.length} records</div>
    </div>
  );
}

// ─── Page Wrapper ──────────────────────────────────────────────────────────
function PageWrapper({ title, subtitle, icon, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pt-24 pb-10 px-6 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-400/20 flex items-center justify-center text-2xl">{icon}</div>
            <div>
              <h1 className="text-3xl font-black text-white">{title}</h1>
              <p className="text-white/40 text-sm">{subtitle}</p>
            </div>
          </div>
        </div>
        {children}
      </div>
    </motion.div>
  );
}

// ─── APP ROOT ──────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("Home");
  const [user, setUser] = useState(null);
  const { toasts, add: toast, remove } = useToast();

  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);

  const pages = {
    "Home": <HomePage setPage={setPage} />,
    "Student Admission": <StudentAdmission toast={toast} />,
    "Teacher Assignment": <TeacherAssignment toast={toast} />,
    "School Data": <SchoolData toast={toast} />,
    "Family Data": <FamilyData toast={toast} />,
    "Education Management": <EducationManagement toast={toast} />,
    "Admin Panel": <AdminPanel toast={toast} />,
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <div className="min-h-screen bg-[#080d1a] font-['Outfit',sans-serif]">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
          * { box-sizing: border-box; }
          ::-webkit-scrollbar { width: 6px; } 
          ::-webkit-scrollbar-track { background: #080d1a; }
          ::-webkit-scrollbar-thumb { background: #ffffff20; border-radius: 3px; }
          input[type=number]::-webkit-inner-spin-button { opacity: 0; }
        `}</style>
        <Navbar page={page} setPage={setPage} />
        <AnimatePresence mode="wait">
          <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {pages[page] || pages["Home"]}
          </motion.div>
        </AnimatePresence>
        <Footer />
        <Toast toasts={toasts} remove={remove} />
      </div>
    </AuthContext.Provider>
  );
}
