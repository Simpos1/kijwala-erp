"use client";
import { useState, useEffect } from "react";

const modules = [
  { name: "Dashboard", icon: "📊" },
  { name: "Expense Management", icon: "💸", subs: ["Cash Requests", "Expenses", "Activity", "Pending Approvals"] },
  { name: "Income Management", icon: "💰", subs: ["Point Of Sales", "Sales History", "Returns", "Deals", "Invoice", "Capture Receipts", "Quotation", "Payments", "Customer Balances"] },
  { name: "CRM", icon: "👥", subs: ["Accounts", "Tasks", "Task Configurations"] },
  { name: "HR & Payroll", icon: "👨‍💼", subs: ["Employees", "Designations", "Salary Components", "Salary Templates", "Pay Runs"] },
  { name: "Accounting", icon: "📚", subs: ["Journals", "Trial Balance", "Income Statement", "Balance Sheet", "Bank Accounts", "Chart Of Accounts", "Budgets", "Taxes", "Currency", "Approval Levels"] },
  { name: "Inventory", icon: "📦", subs: ["Store", "Product Category", "Goods & Services", "Stock Status", "Stock Count"] },
  { name: "Purchasing", icon: "🛒", subs: ["Suppliers", "Purchase Requests", "Purchase Orders", "Goods Received"] },
  { name: "Fixed Assets", icon: "🏢", subs: ["Asset Register", "Depreciation"] },
  { name: "Audit Trail", icon: "🔍", subs: ["Full Audit Trail"] },
  { name: "Users & Security", icon: "🔐", subs: ["Users", "Roles", "2FA"] },
  { name: "Company Settings", icon: "⚙️", subs: ["Profile", "Subscription"] },
];

export default function Home() {
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMsg, setAiMsg] = useState("");
  const [teaching, setTeaching] = useState("");
  const [memory, setMemory] = useState<any[]>([]);
  const [aiChat, setAiChat] = useState([{ role: "ai", text: "Hi Moses! I'm Kijwala AI v2. I now LEARN. Ask me anything — finance, business, or general knowledge. If I don't know, teach me and I'll remember forever." }]);

  // Load what AI learned before
  useEffect(() => {
    const saved = localStorage.getItem("kijwala_memory");
    if (saved) setMemory(JSON.parse(saved));
  }, []);

  const saveMemory = (q: string, a: string) => {
    const newMem = [...memory, { question: q.toLowerCase(), answer: a }];
    setMemory(newMem);
    localStorage.setItem("kijwala_memory", JSON.stringify(newMem));
  };

  async function askAI() {
    if (!aiMsg.trim()) return;
    const q = aiMsg.trim();
    const lowerQ = q.toLowerCase();
    setAiChat((prev) => [...prev, { role: "user", text: q }]);
    setAiMsg("");

    // 1. IF WE ARE IN TEACHING MODE - user is giving the answer
    if (teaching) {
      saveMemory(teaching, q);
      setAiChat((prev) => [...prev, { role: "ai", text: `✅ Learned! From now on, when someone asks "${teaching}", I'll answer: "${q}". I will remember this even after refresh.` }]);
      setTeaching("");
      return;
    }

    // 2. CHECK MEMORY - Did we learn this before?
    const learned = memory.find((m) => lowerQ.includes(m.question) || m.question.includes(lowerQ));
    if (learned) {
      setAiChat((prev) => [...prev, { role: "ai", text: `From my experience: ${learned.answer}` }]);
      return;
    }

    // 3. FINANCE BRAIN - Company stuff
    if (lowerQ.includes("expense") || lowerQ.includes("spend")) {
      setAiChat((prev) => [...prev, { role: "ai", text: "Total Expenses are still 0 UGX. No pending approvals. Want me to help you create a new expense request? Tell me amount + reason." }]);
      return;
    }
    if (lowerQ.includes("income") || lowerQ.includes("sales") || lowerQ.includes("revenue")) {
      setAiChat((prev) => [...prev, { role: "ai", text: "Total Income is 0 UGX so far. You can add a sale in Income Management > Point Of Sales. Want me to walk you through it?" }]);
      return;
    }
    if (lowerQ.includes("approval") || lowerQ.includes("pending")) {
      setAiChat((prev) => [...prev, { role: "ai", text: "You have 0 pending approvals. All clear. When a worker submits a cash request, I will alert you here and can auto-approve if you teach me the rule." }]);
      return;
    }

    // 4. WORLD BRAIN - Outside finance, search Wikipedia live
    try {
      setAiChat((prev) => [...prev, { role: "ai", text: "Searching world knowledge..." }]);
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data.extract) {
        setAiChat((prev) => {
          const withoutSearching = prev.filter((m) => m.text !== "Searching world knowledge...");
          return [...withoutSearching, { role: "ai", text: `${data.extract} (Source: Wikipedia)` }];
        });
        return;
      }
    } catch (e) {}

    // 5. DON'T KNOW - ASK TO TEACH
    setAiChat((prev) => {
      const withoutSearching = prev.filter((m) => m.text !== "Searching world knowledge...");
      return [...withoutSearching, { role: "ai", text: `I don't know that yet — but I can learn! What should I answer when someone asks "${q}"? Type the answer now and I'll remember it.` }];
    });
    setTeaching(q);
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif" }}>
      <div style={{ width: 280, background: "#0f172a", color: "white", padding: 20, overflowY: "auto" }}>
        <h2 style={{ marginBottom: 20 }}>🏛️ KIijwala ERP</h2>
        {modules.map((m) => (
          <div key={m.name} style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: "bold", fontSize: 14 }}>{m.icon} {m.name}</div>
            {m.subs?.map((s) => (
              <div key={s} style={{ fontSize: 13, color: "#cbd5e1", paddingLeft: 24, marginTop: 4, cursor: "pointer" }}>• {s}</div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ flex: 1, padding: 30, background: "#f1f5f9" }}>
        <h1>Welcome back, Moses 👋</h1>
        <p>Multi-Company ERP • Africa/Kampala • UGX / USD • AI Memory: {memory.length} things learned</p>
        <div style={{ display: "flex", gap: 15, marginTop: 20 }}>
          <div style={{ background: "white", padding: 20, borderRadius: 10, flex: 1 }}><b>💰 Total Income</b><h2>0 UGX</h2></div>
          <div style={{ background: "white", padding: 20, borderRadius: 10, flex: 1 }}><b>💸 Total Expenses</b><h2>0 UGX</h2></div>
          <div style={{ background: "white", padding: 20, borderRadius: 10, flex: 1 }}><b>⏳ Pending Approvals</b><h2>0</h2></div>
        </div>
        <p style={{ marginTop: 30, color: "#64748b" }}>Test the AI: Ask "Who is Nelson Mandela?" then ask "What is our rent?" and teach it.</p>
      </div>

      <div onClick={() => setAiOpen(!aiOpen)} style={{ position: "fixed", bottom: 20, right: 20, background: "#2563eb", color: "white", padding: "14px 20px", borderRadius: 50, fontWeight: "bold", cursor: "pointer", boxShadow: "0 4px 20px rgba(0,0,0,0.3)", zIndex: 100 }}>
        🤖 AI Assistant — Ask me anything
      </div>

      {aiOpen && (
        <div style={{ position: "fixed", bottom: 80, right: 20, width: 350, height: 500, background: "white", borderRadius: 15, boxShadow: "0 10px 40px rgba(0,0,0,0.3)", display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 100 }}>
          <div style={{ background: "#0f172a", color: "white", padding: 15, fontWeight: "bold" }}>🤖 Kijwala AI — Learning Mode <span style={{ float: "right", cursor: "pointer" }} onClick={() => setAiOpen(false)}>✕</span></div>
          <div style={{ flex: 1, padding: 15, overflowY: "auto" }}>
            {aiChat.map((c, i) => (
              <div key={i} style={{ background: c.role === "ai" ? "#f1f5f9" : "#dbeafe", padding: 10, borderRadius: 10, marginBottom: 10, fontSize: 14 }}>{c.text}</div>
            ))}
          </div>
          <div style={{ display: "flex", padding: 10, borderTop: "1px solid #e2e8f0" }}>
            <input value={aiMsg} onChange={(e) => setAiMsg(e.target.value)} placeholder={teaching ? "Type the answer to teach me..." : "Ask anything..."} style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }} onKeyDown={(e) => { if (e.key === "Enter") askAI(); }} />
            <button onClick={askAI} style={{ marginLeft: 8, background: "#2563eb", color: "white", border: "none", padding: "10px 15px", borderRadius: 8, cursor: "pointer" }}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
}