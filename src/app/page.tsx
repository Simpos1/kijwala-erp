"use client";
import { useState, useEffect } from "react";

const modules = [
  { name: "Dashboard", icon: "📊", subs: [] },
  { name: "Expense Management", icon: "💸", subs: ["Cash Requests", "Expenses", "Activity", "Pending Approvals"] },
  { name: "Income Management", icon: "💰", subs: ["Point Of Sales", "Sales", "Invoices", "Receipts"] },
  { name: "CRM", icon: "👥", subs: ["Accounts", "Tasks", "Task Configuration"] },
  { name: "HR & Payroll", icon: "🧑‍💼", subs: ["Employees", "Designations", "Payroll"] },
  { name: "Accounting", icon: "📒", subs: ["Journals", "Trial Balance", "Reports"] },
  { name: "Inventory", icon: "📦", subs: ["Store", "Product Category", "Products"] },
  { name: "Purchasing", icon: "🛒", subs: ["Suppliers", "Purchase Requests"] },
  { name: "Fixed Assets", icon: "🏢", subs: ["Asset Register", "Depreciation"] },
  { name: "Audit Trail", icon: "🔍", subs: ["Full Audit Trail"] },
  { name: "Users & Security", icon: "🔐", subs: ["Users", "Roles", "2FA"] },
  { name: "Company Settings", icon: "⚙️", subs: ["Profile", "Subscription"] },
];

type CashReq = {
  id: number; requester: string; department: string; purpose: string;
  amount: number; dateNeeded: string; method: string;
  receiptName: string; receiptUrl: string;
  accountant: string; date: string; status: string;
};

export default function Home() {
  const [openModule, setOpenModule] = useState<string | null>("Expense Management");
  const [activeModule, setActiveModule] = useState("Dashboard");
  const [activeSub, setActiveSub] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [cashReqs, setCashReqs] = useState<CashReq[]>([]);
  const [accountant, setAccountant] = useState("Moses");

  // Form fields
  const [requester, setRequester] = useState("");
  const [department, setDepartment] = useState("Operations");
  const [purpose, setPurpose] = useState("");
  const [amount, setAmount] = useState("");
  const [dateNeeded, setDateNeeded] = useState("");
  const [method, setMethod] = useState("Cash");
  const [receiptName, setReceiptName] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");

  useEffect(() => {
    const s = localStorage.getItem("kijwala-cash");
    if (s) setCashReqs(JSON.parse(s));
    const a = localStorage.getItem("kijwala-accountant");
    if (a) setAccountant(a);
  }, []);
  useEffect(() => { localStorage.setItem("kijwala-cash", JSON.stringify(cashReqs)); }, [cashReqs]);
  useEffect(() => { localStorage.setItem("kijwala-accountant", accountant); }, [accountant]);

  function handleModuleClick(name: string) {
    if (name === "Dashboard") { setActiveModule("Dashboard"); setActiveSub(null); setOpenModule(null); return; }
    setOpenModule(openModule === name ? null : name);
    setActiveModule(name); setActiveSub(null);
  }
  function handleSubClick(m: string, sub: string) { setActiveModule(m); setActiveSub(sub); setShowForm(false); }

  function handleReceipt(e: any) {
    const f = e.target.files[0];
    if (!f) return;
    setReceiptName(f.name);
    setReceiptUrl(URL.createObjectURL(f));
  }

  function saveCashReq() {
    if (!requester || !purpose || !amount) return alert("Fill Requester, Purpose and Amount");
    const n: CashReq = {
      id: Date.now(), requester, department, purpose, amount: Number(amount),
      dateNeeded, method, receiptName, receiptUrl,
      accountant, date: new Date().toLocaleString(), status: "Pending Approval"
    };
    setCashReqs([n, ...cashReqs]);
    setRequester(""); setPurpose(""); setAmount(""); setReceiptName(""); setReceiptUrl(""); setShowForm(false);
    alert("Cash Request saved!");
  }

  const totalCash = cashReqs.reduce((s, x) => s + x.amount, 0);

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif", background: "#f1f5f9" }}>
      {/* SIDEBAR - WIDE & BEAUTIFUL */}
      <div style={{ width: 300, background: "#0f172a", color: "white", padding: 18, flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 24 }}>
          <div style={{ background: "#2563eb", width: 42, height: 42, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🏢</div>
          <div><div style={{ fontWeight: 800, fontSize: 18 }}>Kijwala ERP</div><div style={{ fontSize: 12, color: "#94a3b8" }}>Kampala • Uganda</div></div>
        </div>
        {modules.map(m => (
          <div key={m.name} style={{ marginBottom: 2 }}>
            <div onClick={() => handleModuleClick(m.name)} style={{ padding: "11px 12px", cursor: "pointer", borderRadius: 10, background: activeModule === m.name ? "#2563eb" : "transparent", display: "flex", justifyContent: "space-between", fontWeight: 600 }}>
              <span>{m.icon} &nbsp;{m.name}</span>{m.subs.length > 0 && <span>{openModule === m.name ? "▼" : "▶"}</span>}
            </div>
            {openModule === m.name && m.subs.map(sub => (
              <div key={sub} onClick={() => handleSubClick(m.name, sub)} style={{ padding: "9px 12px 9px 38px", cursor: "pointer", borderRadius: 8, fontSize: 14, background: activeSub === sub ? "#1e293b" : "transparent", color: activeSub === sub ? "white" : "#cbd5e1", borderLeft: activeSub === sub ? "3px solid #2563eb" : "3px solid transparent" }}>
                {sub}
              </div>
            ))}
          </div>
        ))}
        <div style={{ marginTop: 24, background: "#1e293b", padding: 12, borderRadius: 10 }}>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>Logged in as Accountant</div>
          <input value={accountant} onChange={e => setAccountant(e.target.value)} style={{ background: "transparent", border: "none", color: "white", fontWeight: 700, fontSize: 15, width: "100%", outline: "none" }} />
          <div style={{ fontSize: 11, color: "#94a3b8" }}>This name will appear at bottom of every entry</div>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, padding: 28 }}>
        {!activeSub && activeModule === "Dashboard" && (
          <div>
            <h1 style={{ margin: 0 }}>Welcome back, {accountant} 👋</h1>
            <p style={{ color: "#64748b" }}>Here is what is happening in your business today.</p>
            <div style={{ display: "flex", gap: 16, marginTop: 20, flexWrap: "wrap" }}>
              <div style={card}><span style={{ fontSize: 28 }}>💰</span><div style={{ color: "#64748b", fontSize: 13 }}>Total Income</div><b style={{ fontSize: 22 }}>0 UGX</b></div>
              <div style={card}><span style={{ fontSize: 28 }}>💸</span><div style={{ color: "#64748b", fontSize: 13 }}>Total Cash Requests</div><b style={{ fontSize: 22, color: "#dc2626" }}>{totalCash.toLocaleString()} UGX</b></div>
              <div style={card}><span style={{ fontSize: 28 }}>📝</span><div style={{ color: "#64748b", fontSize: 13 }}>Cash Requests</div><b style={{ fontSize: 22 }}>{cashReqs.length}</b></div>
            </div>
            <div style={{ background: "white", padding: 20, borderRadius: 14, marginTop: 20 }}>
              <h3>Quick Start</h3><p style={{ color: "#64748b" }}>Click <b>Expense Management ▶ Cash Requests</b> to create your first real cash request with receipt.</p>
            </div>
          </div>
        )}

        {activeSub === "Cash Requests" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><h1 style={{ margin: 0 }}>Cash Requests</h1><p style={{ color: "#64748b" }}>Expense Management → Cash Requests</p></div>
              <button onClick={() => setShowForm(!showForm)} style={btn}>{showForm ? "✕ Close" : "+ New Cash Request"}</button>
            </div>

            {showForm && (
              <div style={{ background: "white", padding: 22, borderRadius: 14, marginTop: 16, maxWidth: 650 }}>
                <h3 style={{ marginTop: 0 }}>New Cash Request Form</h3>
                <label style={lbl}>Who is requesting? *</label><input style={inp} placeholder="e.g. John Kato - Driver" value={requester} onChange={e => setRequester(e.target.value)} />
                <div style={{ display: "flex", gap: 12 }}>
                  <div style={{ flex: 1 }}><label style={lbl}>Department</label><select style={inp} value={department} onChange={e => setDepartment(e.target.value)}><option>Operations</option><option>Sales</option><option>Admin</option><option>Finance</option><option>HR</option></select></div>
                  <div style={{ flex: 1 }}><label style={lbl}>Payment Method</label><select style={inp} value={method} onChange={e => setMethod(e.target.value)}><option>Cash</option><option>Mobile Money</option><option>Bank Transfer</option></select></div>
                </div>
                <label style={lbl}>Purpose / What is money for? *</label><textarea style={{ ...inp, height: 70 }} placeholder="e.g. Fuel for delivery to Entebbe, Office supplies..." value={purpose} onChange={e => setPurpose(e.target.value)} />
                <div style={{ display: "flex", gap: 12 }}>
                  <div style={{ flex: 1 }}><label style={lbl}>Amount (UGX) *</label><input style={inp} type="number" placeholder="50000" value={amount} onChange={e => setAmount(e.target.value)} /></div>
                  <div style={{ flex: 1 }}><label style={lbl}>Date Needed</label><input style={inp} type="date" value={dateNeeded} onChange={e => setDateNeeded(e.target.value)} /></div>
                </div>
                <label style={lbl}>Upload Receipt / Quotation / Proof (Photo or PDF)</label>
                <input type="file" accept="image/*,.pdf" onChange={handleReceipt} style={{ marginBottom: 6 }} />
                {receiptName && <div style={{ fontSize: 13, color: "#16a34a" }}>📎 Attached: {receiptName} {receiptUrl && <a href={receiptUrl} target="_blank" style={{ marginLeft: 8 }}>View</a>}</div>}
                <div style={{ background: "#f8fafc", padding: 12, borderRadius: 8, marginTop: 14, fontSize: 13, color: "#475569", borderTop: "1px solid #e2e8f0" }}>
                  <b>Entered by (Accountant):</b> {accountant} &nbsp;|&nbsp; <b>Date:</b> {new Date().toLocaleString()}<br />
                  <span style={{ fontSize: 12 }}>This name will be printed at the bottom of this request.</span>
                </div>
                <button onClick={saveCashReq} style={{ ...btn, width: "100%", marginTop: 14, padding: 12 }}>✓ Submit Cash Request</button>
              </div>
            )}

            <div style={{ marginTop: 20 }}>
              {cashReqs.length === 0 ? <div style={{ background: "white", padding: 30, borderRadius: 14, textAlign: "center", color: "#64748b" }}>No cash requests yet. Click + New Cash Request to create one.</div> :
                cashReqs.map(r => (
                  <div key={r.id} style={{ background: "white", padding: 18, borderRadius: 14, marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><b>{r.purpose}</b><span style={{ background: "#fef3c7", padding: "4px 10px", borderRadius: 20, fontSize: 12 }}>{r.status}</span></div>
                    <div style={{ color: "#475569", fontSize: 14, marginTop: 6 }}>Requester: <b>{r.requester}</b> • Dept: {r.department} • Method: {r.method} • Needed: {r.dateNeeded || "—"}</div>
                    <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>{r.amount.toLocaleString()} UGX</div>
                    {r.receiptName && <div style={{ fontSize: 13, marginTop: 6 }}>📎 Receipt: {r.receiptName} {r.receiptUrl && <a href={r.receiptUrl} target="_blank">View Receipt</a>}</div>}
                    <div style={{ borderTop: "1px solid #e2e8f0", marginTop: 12, paddingTop: 10, fontSize: 13, color: "#64748b" }}>
                      Entered by Accountant: <b style={{ color: "#0f172a" }}>{r.accountant}</b> &nbsp;|&nbsp; On: {r.date}
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {activeSub && activeSub !== "Cash Requests" && (
          <div><h1>{activeSub}</h1><p>{activeModule} → {activeSub}</p><div style={{ background: "white", padding: 30, borderRadius: 14, textAlign: "center", color: "#64748b" }}>This module is next. We are doing one-by-one.<br />Tell me to do <b>{activeSub}</b> next after Cash Requests is approved.</div></div>
        )}
        {!activeSub && activeModule !== "Dashboard" && <div><h1>{activeModule}</h1><p>Click ▶ to open, then choose a sub-item.</p></div>}
      </div>
    </div>
  );
}

const card: any = { background: "white", padding: 20, borderRadius: 14, minWidth: 200, flex: 1, boxShadow: "0 1px 3px rgba(0,0,0,0.08)" };
const btn: any = { background: "#0f172a", color: "white", padding: "11px 18px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700 };
const inp: any = { width: "100%", padding: 11, marginBottom: 12, borderRadius: 9, border: "1px solid #cbd5e1", boxSizing: "border-box", fontSize: 14 };
const lbl: any = { fontSize: 13, fontWeight: 700, display: "block", marginBottom: 5, color: "#334155" };