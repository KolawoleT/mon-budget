import { useState, useEffect, useCallback } from "react";

const FIXED_CHARGES = [
  { id: "fc_athara",    label: "Athara (popote)", amount: 50500,  icon: "🍽️", category: "alimentation" },
  { id: "fc_loyer",     label: "Loyer",            amount: 60600,  icon: "🏠", category: "logement" },
  { id: "fc_fibre",     label: "Fibre optique",    amount: 14900,  icon: "📡", category: "abonnements" },
  { id: "fc_maman",     label: "Maman",            amount: 20000,  icon: "❤️", category: "autre_sortie" },
  { id: "fc_carburant", label: "Carburant",        amount: 12000,  icon: "⛽", category: "transport" },
  { id: "fc_vidange",   label: "Vidange moto",     amount: 5000,   icon: "🏍️", category: "transport" },
  { id: "fc_eau",       label: "Eau",              amount: 2000,   icon: "💧", category: "logement" },
  { id: "fc_elec",      label: "Électricité",      amount: 10000,  icon: "⚡", category: "logement" },
  { id: "fc_poche",     label: "Argent de poche",  amount: 40000,  icon: "👛", category: "loisirs" },
];
const TOTAL_FIXED = FIXED_CHARGES.reduce((s, c) => s + c.amount, 0);

const CATEGORIES = {
  income: [
    { id: "salaire",       label: "Salaire",       icon: "💼" },
    { id: "freelance",     label: "Freelance",     icon: "🖥️" },
    { id: "remboursement", label: "Remboursement", icon: "↩️" },
    { id: "autre_entree",  label: "Autre",         icon: "➕" },
  ],
  expense: [
    { id: "logement",     label: "Logement",     icon: "🏠" },
    { id: "alimentation", label: "Alimentation", icon: "🛒" },
    { id: "transport",    label: "Transport",    icon: "🚗" },
    { id: "sante",        label: "Santé",        icon: "🏥" },
    { id: "loisirs",      label: "Loisirs",      icon: "🎬" },
    { id: "abonnements",  label: "Abonnements",  icon: "📱" },
    { id: "vetements",    label: "Vêtements",    icon: "👗" },
    { id: "autre_sortie", label: "Autre",        icon: "➖" },
  ],
  saving: [
    { id: "epargne_urgence", label: "Urgences",      icon: "🛡️" },
    { id: "epargne_projet",  label: "Projet",        icon: "🎯" },
    { id: "investissement",  label: "Investissement",icon: "📈" },
    { id: "retraite",        label: "Retraite",      icon: "🏖️" },
  ],
};

const TYPE_CONFIG = {
  income:  { label: "Entrée",  color: "#4ade80", bg: "rgba(74,222,128,0.12)",  sign: "+" },
  expense: { label: "Charge",  color: "#f87171", bg: "rgba(248,113,113,0.12)", sign: "-" },
  saving:  { label: "Épargne", color: "#60a5fa", bg: "rgba(96,165,250,0.12)",  sign: "~" },
};

const fmt = (n) =>
  new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n) + " F";

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });

const todayISO = () => new Date().toISOString().slice(0, 10);
const currentMonthKey = () => new Date().toISOString().slice(0, 7);

function getCatMeta(type, catId) {
  const list = CATEGORIES[type] || [];
  return list.find((c) => c.id === catId) || { label: catId, icon: "•" };
}

// ─── Storage (localStorage) ───────────────────────────────────────────────────
const STORAGE_KEY = "monbudget_transactions_v1";

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveTransactions(txs) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(txs)); } catch {}
}

// ─── Components ───────────────────────────────────────────────────────────────

function Pill({ active, onClick, children, color }) {
  return (
    <button onClick={onClick} style={{
      padding: "7px 15px", borderRadius: 999,
      border: active ? `1.5px solid ${color}` : "1.5px solid rgba(255,255,255,0.1)",
      background: active ? "rgba(255,255,255,0.07)" : "transparent",
      color: active ? color : "rgba(255,255,255,0.4)",
      fontSize: 13, fontFamily: "inherit", cursor: "pointer",
      fontWeight: active ? 700 : 400, transition: "all .2s", whiteSpace: "nowrap",
    }}>
      {children}
    </button>
  );
}

function StatCard({ label, amount, color, icon }) {
  return (
    <div style={{
      flex: 1, background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16,
      padding: "14px 10px", display: "flex", flexDirection: "column", gap: 4,
    }}>
      <span style={{ fontSize: 18 }}>{icon}</span>
      <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: ".06em", textTransform: "uppercase" }}>{label}</span>
      <span style={{ color, fontSize: 14, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{fmt(amount)}</span>
    </div>
  );
}

function TransactionRow({ tx, onDelete }) {
  const type  = TYPE_CONFIG[tx.type];
  const fixed = FIXED_CHARGES.find((f) => f.label === tx.label);
  const cat   = getCatMeta(tx.type, tx.category);
  const icon  = fixed?.icon || cat.icon;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)",
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 12, background: type.bg,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18, flexShrink: 0,
      }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 14, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {tx.label || cat.label}
        </div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>
          {cat.label} · {fmtDate(tx.date)}
        </div>
      </div>
      <div style={{ color: type.color, fontWeight: 700, fontSize: 14, fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
        {type.sign}{fmt(tx.amount)}
      </div>
      <button onClick={() => onDelete(tx.id)} style={{
        background: "none", border: "none", color: "rgba(255,255,255,0.2)",
        fontSize: 20, cursor: "pointer", padding: "0 2px", flexShrink: 0,
      }}>×</button>
    </div>
  );
}

function FixedChargesModal({ onClose, onAddAll, alreadyAdded }) {
  const [selected, setSelected] = useState(
    FIXED_CHARGES.filter((f) => !alreadyAdded.has(f.id + "_" + currentMonthKey())).map((f) => f.id)
  );
  const toggle = (id) =>
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  const total = FIXED_CHARGES.filter((f) => selected.includes(f.id)).reduce((s, f) => s + f.amount, 0);

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 200,
      display: "flex", alignItems: "flex-end", backdropFilter: "blur(6px)",
    }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{
        width: "100%", background: "#161820", borderRadius: "24px 24px 0 0",
        padding: "24px 20px 48px", maxHeight: "88vh", overflowY: "auto",
        display: "flex", flexDirection: "column", gap: 14,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: "#fff", fontWeight: 700 }}>Charges fixes du mois</h2>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Total mensuel · {fmt(TOTAL_FIXED)}</p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", fontSize: 24, cursor: "pointer" }}>×</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {FIXED_CHARGES.map((f) => {
            const done = alreadyAdded.has(f.id + "_" + currentMonthKey());
            const sel  = selected.includes(f.id);
            return (
              <button key={f.id} onClick={() => !done && toggle(f.id)} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 14,
                border: sel && !done ? "1.5px solid rgba(248,113,113,0.5)" : "1.5px solid rgba(255,255,255,0.06)",
                background: sel && !done ? "rgba(248,113,113,0.07)" : done ? "rgba(74,222,128,0.05)" : "rgba(255,255,255,0.03)",
                cursor: done ? "default" : "pointer", textAlign: "left", width: "100%", fontFamily: "inherit",
              }}>
                <span style={{ fontSize: 22 }}>{f.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ color: done ? "rgba(255,255,255,0.35)" : "#fff", fontSize: 14, fontWeight: 600 }}>{f.label}</div>
                  <div style={{ color: done ? "#4ade80" : "rgba(255,255,255,0.4)", fontSize: 12 }}>
                    {done ? "✓ Déjà enregistré" : fmt(f.amount)}
                  </div>
                </div>
                {!done && (
                  <div style={{
                    width: 22, height: 22, borderRadius: 6,
                    border: sel ? "2px solid #f87171" : "2px solid rgba(255,255,255,0.2)",
                    background: sel ? "#f87171" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    {sel && <span style={{ color: "#fff", fontSize: 14, fontWeight: 900 }}>✓</span>}
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <div style={{
          background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.2)",
          borderRadius: 12, padding: "12px 16px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Sélectionné ({selected.length})</span>
          <span style={{ color: "#f87171", fontWeight: 800, fontSize: 16 }}>{fmt(total)}</span>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setSelected(FIXED_CHARGES.filter((f) => !alreadyAdded.has(f.id + "_" + currentMonthKey())).map((f) => f.id))}
            style={{ flex: 1, padding: 14, borderRadius: 12, border: "1.5px solid rgba(255,255,255,0.12)", background: "transparent", color: "rgba(255,255,255,0.5)", fontFamily: "inherit", fontSize: 13, cursor: "pointer" }}>
            Tout sélectionner
          </button>
          <button onClick={() => { onAddAll(selected); onClose(); }} disabled={selected.length === 0}
            style={{
              flex: 2, padding: 14, borderRadius: 12, border: "none",
              background: selected.length > 0 ? "#f87171" : "rgba(255,255,255,0.08)",
              color: selected.length > 0 ? "#fff" : "rgba(255,255,255,0.25)",
              fontFamily: "inherit", fontSize: 15, fontWeight: 800,
              cursor: selected.length > 0 ? "pointer" : "default",
            }}>
            Enregistrer {selected.length > 0 ? `(${selected.length})` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

function AddModal({ onClose, onAdd }) {
  const [type, setType]         = useState("expense");
  const [amount, setAmount]     = useState("");
  const [label, setLabel]       = useState("");
  const [category, setCategory] = useState(CATEGORIES.expense[0].id);
  const [date, setDate]         = useState(todayISO());

  const handleTypeChange = (t) => { setType(t); setCategory(CATEGORIES[t][0].id); };

  const handleSubmit = () => {
    const n = parseFloat(amount.replace(",", ".").replace(/\s/g, ""));
    if (!n || n <= 0) return;
    onAdd({ id: Date.now(), type, amount: n, label: label.trim(), category, date, fixedId: null });
    onClose();
  };

  const inputStyle = {
    width: "100%", padding: "12px 14px", borderRadius: 12,
    border: "1.5px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)",
    color: "#fff", fontSize: 15, fontFamily: "inherit", outline: "none", boxSizing: "border-box",
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100,
      display: "flex", alignItems: "flex-end", backdropFilter: "blur(4px)",
    }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{
        width: "100%", background: "#161820", borderRadius: "24px 24px 0 0",
        padding: "28px 20px 48px", display: "flex", flexDirection: "column", gap: 16,
        maxHeight: "85vh", overflowY: "auto",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontSize: 20, color: "#fff", fontWeight: 700 }}>Ajouter</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", fontSize: 24, cursor: "pointer" }}>×</button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {Object.entries(TYPE_CONFIG).map(([k, v]) => (
            <button key={k} onClick={() => handleTypeChange(k)} style={{
              flex: 1, padding: "10px 0", borderRadius: 12,
              border: type === k ? `2px solid ${v.color}` : "2px solid transparent",
              background: type === k ? v.bg : "rgba(255,255,255,0.04)",
              color: type === k ? v.color : "rgba(255,255,255,0.4)",
              fontSize: 13, fontWeight: 700, fontFamily: "inherit", cursor: "pointer",
            }}>{v.label}</button>
          ))}
        </div>
        <div>
          <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6, letterSpacing: ".07em" }}>MONTANT (F CFA)</label>
          <input type="number" inputMode="numeric" placeholder="0" value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ ...inputStyle, fontSize: 26, fontWeight: 800, textAlign: "center" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6, letterSpacing: ".07em" }}>DESCRIPTION (optionnel)</label>
          <input type="text" placeholder="ex. Courses du marché" value={label}
            onChange={(e) => setLabel(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 8, letterSpacing: ".07em" }}>CATÉGORIE</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {CATEGORIES[type].map((c) => (
              <button key={c.id} onClick={() => setCategory(c.id)} style={{
                padding: "8px 12px", borderRadius: 10,
                border: category === c.id ? `1.5px solid ${TYPE_CONFIG[type].color}` : "1.5px solid rgba(255,255,255,0.08)",
                background: category === c.id ? TYPE_CONFIG[type].bg : "rgba(255,255,255,0.03)",
                color: category === c.id ? TYPE_CONFIG[type].color : "rgba(255,255,255,0.5)",
                fontSize: 13, fontFamily: "inherit", cursor: "pointer",
              }}>{c.icon} {c.label}</button>
            ))}
          </div>
        </div>
        <div>
          <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6, letterSpacing: ".07em" }}>DATE</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
        </div>
        <button onClick={handleSubmit} style={{
          width: "100%", padding: 16, borderRadius: 14, border: "none",
          background: TYPE_CONFIG[type].color, color: "#0a0b10",
          fontSize: 16, fontWeight: 800, fontFamily: "inherit", cursor: "pointer",
        }}>Enregistrer</button>
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [transactions, setTransactions] = useState(() => loadTransactions());
  const [showAdd,   setShowAdd]   = useState(false);
  const [showFixed, setShowFixed] = useState(false);
  const [filter,    setFilter]    = useState("all");

  // Persist on every change
  useEffect(() => { saveTransactions(transactions); }, [transactions]);

  const alreadyAdded = new Set(
    transactions.filter((t) => t.fixedId).map((t) => t.fixedId + "_" + t.date.slice(0, 7))
  );

  const addTransaction = useCallback((tx) => setTransactions((p) => [tx, ...p]), []);

  const addFixedCharges = useCallback((selectedIds) => {
    const date = todayISO();
    const newTxs = FIXED_CHARGES.filter((f) => selectedIds.includes(f.id)).map((f) => ({
      id: Date.now() + Math.random(),
      type: "expense", amount: f.amount, label: f.label,
      category: f.category, date, fixedId: f.id,
    }));
    setTransactions((p) => [...newTxs, ...p]);
  }, []);

  const deleteTransaction = useCallback((id) => setTransactions((p) => p.filter((t) => t.id !== id)), []);

  const totals = transactions.reduce(
    (acc, tx) => { acc[tx.type] = (acc[tx.type] || 0) + tx.amount; return acc; },
    { income: 0, expense: 0, saving: 0 }
  );
  const balance = totals.income - totals.expense - totals.saving;

  const visible   = filter === "all" ? transactions : transactions.filter((t) => t.type === filter);
  const grouped   = visible.reduce((acc, tx) => {
    const k = tx.date.slice(0, 7);
    if (!acc[k]) acc[k] = [];
    acc[k].push(tx);
    return acc;
  }, {});
  const monthKeys = Object.keys(grouped).sort().reverse();

  const fmtMonth = (key) => {
    const [y, m] = key.split("-");
    return new Date(y, m - 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  };

  const pendingFixed = FIXED_CHARGES.filter((f) => !alreadyAdded.has(f.id + "_" + currentMonthKey())).length;

  return (
    <div style={{
      minHeight: "100dvh", background: "#0d0e14",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      color: "#fff", maxWidth: 430, margin: "0 auto",
      position: "relative", paddingBottom: 120,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;600;700;800&display=swap');
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; margin: 0; padding: 0; }
        body { background: #0d0e14; }
        input[type=date]::-webkit-calendar-picker-indicator { filter: invert(0.6); }
        ::-webkit-scrollbar { width: 0; }
        input:focus { outline: none; border-color: rgba(255,255,255,0.25) !important; }
        button:active { opacity: 0.8; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "env(safe-area-inset-top, 52px) 20px 20px", paddingTop: "max(52px, env(safe-area-inset-top))", background: "linear-gradient(180deg,rgba(255,255,255,0.03) 0%,transparent 100%)" }}>
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: ".12em", textTransform: "uppercase" }}>Solde disponible</p>
        <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-.02em", color: balance >= 0 ? "#fff" : "#f87171", fontVariantNumeric: "tabular-nums", display: "block", marginTop: 4 }}>
          {fmt(balance)}
        </span>

        {pendingFixed > 0 ? (
          <button onClick={() => setShowFixed(true)} style={{
            marginTop: 14, width: "100%", padding: "10px 14px", borderRadius: 12,
            border: "1.5px solid rgba(251,191,36,0.35)", background: "rgba(251,191,36,0.07)",
            color: "#fbbf24", display: "flex", alignItems: "center", gap: 10,
            fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer", textAlign: "left",
          }}>
            <span style={{ fontSize: 18 }}>📋</span>
            <span style={{ flex: 1 }}>{pendingFixed} charge{pendingFixed > 1 ? "s fixe" : " fixe"}{pendingFixed > 1 ? "s" : ""} à enregistrer ce mois</span>
            <span style={{ opacity: 0.6 }}>›</span>
          </button>
        ) : (
          <div style={{
            marginTop: 12, padding: "8px 12px", borderRadius: 10,
            border: "1px solid rgba(74,222,128,0.2)", background: "rgba(74,222,128,0.05)",
            color: "#4ade80", fontSize: 12, display: "flex", alignItems: "center", gap: 8,
          }}>✓ Toutes les charges fixes du mois enregistrées</div>
        )}
      </div>

      {/* Stats */}
      <div style={{ padding: "0 20px 16px", display: "flex", gap: 10 }}>
        <StatCard label="Entrées"  amount={totals.income}  color="#4ade80" icon="↑" />
        <StatCard label="Charges"  amount={totals.expense} color="#f87171" icon="↓" />
        <StatCard label="Épargne"  amount={totals.saving}  color="#60a5fa" icon="◎" />
      </div>

      {/* Quick actions */}
      <div style={{ padding: "0 20px 16px", display: "flex", gap: 8 }}>
        <button onClick={() => setShowFixed(true)} style={{
          flex: 1, padding: "10px", borderRadius: 12,
          border: "1.5px solid rgba(248,113,113,0.3)", background: "rgba(248,113,113,0.06)",
          color: "#f87171", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer",
        }}>📋 Charges fixes</button>
        <button onClick={() => setShowAdd(true)} style={{
          flex: 1, padding: "10px", borderRadius: 12,
          border: "1.5px solid rgba(99,102,241,0.3)", background: "rgba(99,102,241,0.06)",
          color: "#818cf8", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer",
        }}>✏️ Manuel</button>
      </div>

      {/* Filters */}
      <div style={{ padding: "0 20px 14px", display: "flex", gap: 8, overflowX: "auto" }}>
        {[{ key:"all",label:"Tout",color:"#fff"},{key:"income",label:"Entrées",color:"#4ade80"},{key:"expense",label:"Charges",color:"#f87171"},{key:"saving",label:"Épargne",color:"#60a5fa"}]
          .map(({ key, label, color }) => (
            <Pill key={key} active={filter === key} onClick={() => setFilter(key)} color={color}>{label}</Pill>
          ))}
      </div>

      {/* Transactions */}
      <div style={{ padding: "0 20px" }}>
        {monthKeys.length === 0 && (
          <div style={{ textAlign: "center", paddingTop: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💸</div>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14, lineHeight: 1.7 }}>
              Aucune transaction encore.<br />
              Appuyez sur <strong style={{ color: "#fbbf24" }}>Charges fixes</strong><br />pour démarrer le mois.
            </p>
          </div>
        )}
        {monthKeys.map((month) => (
          <div key={month} style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.3)", letterSpacing: ".08em", textTransform: "uppercase" }}>
                {fmtMonth(month)}
              </span>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>
                {grouped[month].length} opération{grouped[month].length > 1 ? "s" : ""}
              </span>
            </div>
            {grouped[month].map((tx) => (
              <TransactionRow key={tx.id} tx={tx} onDelete={deleteTransaction} />
            ))}
          </div>
        ))}
      </div>

      {/* FAB */}
      <button onClick={() => setShowAdd(true)} style={{
        position: "fixed", bottom: "max(28px, env(safe-area-inset-bottom))", right: "50%", transform: "translateX(50%)",
        maxWidth: 430, width: "calc(100% - 40px)", padding: "15px", borderRadius: 16, border: "none",
        background: "linear-gradient(135deg,#818cf8 0%,#6366f1 100%)",
        color: "#fff", fontSize: 15, fontWeight: 800, fontFamily: "inherit",
        cursor: "pointer", boxShadow: "0 8px 32px rgba(99,102,241,0.35)",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
      }}>
        <span style={{ fontSize: 20 }}>+</span> Nouvelle opération
      </button>

      {showAdd   && <AddModal          onClose={() => setShowAdd(false)}   onAdd={addTransaction} />}
      {showFixed && <FixedChargesModal onClose={() => setShowFixed(false)} onAddAll={addFixedCharges} alreadyAdded={alreadyAdded} />}
    </div>
  );
}
