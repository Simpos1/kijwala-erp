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

type Item = { id: number; title: string; amount: number; date: string };

export default function Home() {
  const [openModule, setOpenModule] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState("Dashboard");
  const [activeSub, setActiveSub] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("kijwala-items");
    if (saved) setItems(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("kijwala-items", JSON.stringify(items));
  }, [items]);

  const totalExpenses = items.filter(i => activeModule === "Expense Management" || activeModule === "Dashboard").reduce((s, i) => s + i.amount, 0);

  function handleModuleClick(name: string) {
    if (name === "Dashboard") {
      setActiveModule("Dashboard"); setActiveSub(null); setOpenModule(null); return;
    }
    // Toggle open / close
    setOpenModule(openModule === name ? null : name);
    setActiveModule(name);
    setActiveSub(null);
  }

  function handleSubClick(moduleName: string, sub: string) {
    setActiveModule(moduleName);
    setActiveSub(sub);
    setShowForm(false);
  }

  function addItem() {
    if (!title || !amount) return alert("Fill title and amount");
    const newItem = { id: Date.now(), title, amount: Number(amount), date: new Date().toLocaleDateString() };
    setItems([...items, newItem]);
    setTitle(""); setAmount(""); setShowForm(false);
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif", background: "#f6f7fb" }}>
      {/* SIDEBAR */}
      <div style={{ width: 280, background: "#111827", color: "white", padding: 16 }}>
        <h2 style={{ fontSize: 20, marginBottom: 20 }}>🏢 Kijwala ERP</h2>
        {modules.map((m) => (
          <div key={m.name} style={{ marginBottom: 4 }}>
            <div
              onClick={() => handleModuleClick(m.name)}
              style={{
                padding: "10px 12px", cursor: "pointer", borderRadius: 8,
                background: activeModule === m.name ? "#2563eb" : "transparent",
                display: "flex", justifyContent: "space-between"
              }}
            >
              <span>{m.icon} {m.name}</span>
              {m.subs.length > 0 && <span>{openModule === m.name ? "▼" : "▶"}</span>}
            </div>
            {/* SUB ITEMS - ONLY SHOW WHEN OPEN */}
            {openModule === m.name && m.subs.map((sub) => (
              <div
                key={sub}
                onClick={() => handleSubClick(m.name, sub)}
                style={{
                  padding: "8px 12px 8px 36px", cursor: "pointer", borderRadius: 6, fontSize: 14,
                  background: activeSub === sub ? "#374151" : "transparent", color: "#d1d5db"
                }}
              >
                • {sub}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, padding: 24 }}>
        {!activeSub && activeModule === "Dashboard" && (
          <div>
            <h1>Welcome back, Moses 👋</h1>
            <p>Here is what is happening in your business today.</p>
            <div style={{ display: "flex", gap: 16, marginTop: 20, flexWrap: "wrap" }}>
              <div style={card}>Total Income<br /><b>0 UGX</b></div>
              <div style={card}>Total Expenses<br /><b>{totalExpenses.toLocaleString()} UGX</b></div>
              <div style={card}>Items Saved<br /><b>{items.length}</b></div>
            </div>
            <p style={{ marginTop: 20, color: "#666" }}>👈 Click a module on the left to open it. Then click a sub-item to see its page.</p>
          </div>
        )}

        {!activeSub && activeModule !== "Dashboard" && (
          <div>
            <h1>{activeModule}</h1>
            <p>Tap the ▶ arrow to open this module and see its items, then tap an item to open its page.</p>
            <button onClick={() => setOpenModule(activeModule)} style={btn}>▶ Open {activeModule}</button>
          </div>
        )}

        {activeSub && (
          <div>
            <h1>{activeSub}</h1>
            <p>{activeModule} → {activeSub}</p>
            <button onClick={() => setShowForm(!showForm)} style={btn}>
              {showForm ? "Close" : "+ Add New"}
            </button>
            {showForm && (
              <div style={{ background: "white", padding: 16, borderRadius: 10, marginTop: 16, maxWidth: 400 }}>
                <input placeholder="Title e.g. Office Supplies" value={title} onChange={e => setTitle(e.target.value)} style={input} />
                <input placeholder="Amount e.g. 50000" type="number" value={amount} onChange={e => setAmount(e.target.value)} style={input} />
                <button onClick={addItem} style={btn}>Save</button>
              </div>
            )}
            <div style={{ marginTop: 20 }}>
              {items.length === 0 ? <p>No records yet. Click + Add New to add your first test expense.</p> :
                items.map(it => (
                  <div key={it.id} style={{ background: "white", padding: 12, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
                    <span>{it.title} — {it.date}</span><b>{it.amount.toLocaleString()} UGX</b>
                  </div>
                ))
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const card: any = { background: "white", padding: 20, borderRadius: 12, minWidth: 180, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" };
const btn: any = { background: "#111827", color: "white", padding: "10px 16px", borderRadius: 8, border: "none", cursor: "pointer", marginTop: 10 };
const input: any = { width: "100%", padding: 10, marginBottom: 10, borderRadius: 8, border: "1px solid #ddd", boxSizing: "border-box" };