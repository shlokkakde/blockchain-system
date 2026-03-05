import { useState, useCallback } from "react";

// ─── Blockchain Engine (simplified) ───
function makeHash(data) {
  let h = 0;
  const s = JSON.stringify(data) + Math.random();
  for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h &= h; }
  return Math.abs(h).toString(16).padStart(12, "0").slice(0, 12);
}
function wallet() {
  let a = "0x";
  for (let i = 0; i < 16; i++) a += "0123456789abcdef"[Math.floor(Math.random() * 16)];
  return a;
}

const SCHEMES = [
  { id: "SCH001", name: "Education Grant", budget: 500000, emoji: "\u{1F393}", color: "#3b82f6" },
  { id: "SCH002", name: "Healthcare Aid", budget: 750000, emoji: "\u{1F3E5}", color: "#10b981" },
  { id: "SCH003", name: "Housing Subsidy", budget: 600000, emoji: "\u{1F3E0}", color: "#f59e0b" },
  { id: "SCH004", name: "Food Security", budget: 400000, emoji: "\u{1F35A}", color: "#ef4444" },
];

const INIT_BEN = [
  { id: "BEN001", name: "Aarav Sharma", aadhaar: "XXXX-3421", scheme: "SCH001", status: "verified", wallet: wallet(), disbursed: 25000 },
  { id: "BEN002", name: "Priya Patel", aadhaar: "XXXX-7892", scheme: "SCH002", status: "verified", wallet: wallet(), disbursed: 18000 },
  { id: "BEN003", name: "Rahul Kumar", aadhaar: "XXXX-5643", scheme: "SCH003", status: "pending", wallet: wallet(), disbursed: 0 },
  { id: "BEN004", name: "Sneha Reddy", aadhaar: "XXXX-9087", scheme: "SCH001", status: "verified", wallet: wallet(), disbursed: 25000 },
  { id: "BEN005", name: "Amit Singh", aadhaar: "XXXX-1234", scheme: "SCH004", status: "verified", wallet: wallet(), disbursed: 12000 },
  { id: "BEN006", name: "Kavita Joshi", aadhaar: "XXXX-5678", scheme: "SCH002", status: "rejected", wallet: wallet(), disbursed: 0 },
];

function buildChain() {
  const genesis = { index: 0, time: "2026-01-01T00:00:00Z", data: { type: "GENESIS", message: "Chain initialized" }, prevHash: "000000000000", hash: makeHash("genesis"), nonce: 0 };
  const txns = [
    { type: "REGISTER", beneficiary: "BEN001", scheme: "SCH001", time: "2026-01-10T10:00:00Z" },
    { type: "DISBURSEMENT", beneficiary: "BEN001", scheme: "SCH001", amount: 25000, time: "2026-01-15T10:30:00Z" },
    { type: "REGISTER", beneficiary: "BEN002", scheme: "SCH002", time: "2026-01-18T09:00:00Z" },
    { type: "DISBURSEMENT", beneficiary: "BEN002", scheme: "SCH002", amount: 18000, time: "2026-01-20T14:15:00Z" },
    { type: "DISBURSEMENT", beneficiary: "BEN004", scheme: "SCH001", amount: 25000, time: "2026-02-05T11:45:00Z" },
    { type: "DISBURSEMENT", beneficiary: "BEN005", scheme: "SCH004", amount: 12000, time: "2026-02-10T16:20:00Z" },
  ];
  const blocks = [genesis];
  txns.forEach((tx, i) => {
    const prev = blocks[blocks.length - 1];
    blocks.push({ index: i + 1, time: tx.time, data: tx, prevHash: prev.hash, hash: makeHash({ ...tx, i }), nonce: Math.floor(Math.random() * 99999) });
  });
  return blocks;
}

const Tip = ({ children }) => (
  <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "10px 12px", fontSize: 12.5, color: "#1e40af", lineHeight: 1.55, marginBottom: 14, display: "flex", gap: 8, alignItems: "flex-start", overflow: "hidden", wordBreak: "break-word" }}>
    <span style={{ fontSize: 16, flexShrink: 0 }}>{"\u{1F4A1}"}</span>
    <span style={{ minWidth: 0 }}>{children}</span>
  </div>
);

const Badge = ({ status }) => {
  const m = { verified: { bg: "#dcfce7", c: "#166534", label: "\u2705 Verified" }, pending: { bg: "#fef9c3", c: "#854d0e", label: "\u23F3 Pending" }, rejected: { bg: "#fee2e2", c: "#991b1b", label: "\u274C Rejected" } };
  const s = m[status] || m.pending;
  return <span style={{ background: s.bg, color: s.c, padding: "3px 10px", borderRadius: 20, fontSize: 11.5, fontWeight: 600, whiteSpace: "nowrap" }}>{s.label}</span>;
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
:root{
  --bg:#f8fafc;--card:#ffffff;--border:#e2e8f0;--border2:#cbd5e1;
  --text:#0f172a;--text2:#475569;--text3:#94a3b8;
  --blue:#3b82f6;--blue-bg:#eff6ff;--green:#10b981;--green-bg:#ecfdf5;
  --amber:#f59e0b;--amber-bg:#fffbeb;--red:#ef4444;--red-bg:#fef2f2;
  --purple:#8b5cf6;
  --shadow:0 1px 3px rgba(0,0,0,0.06),0 1px 2px rgba(0,0,0,0.04);
  --shadow2:0 4px 12px rgba(0,0,0,0.08);
}
html{overflow-x:hidden;width:100%}
body{background:var(--bg);color:var(--text);font-family:'DM Sans',sans-serif;overflow-x:hidden;width:100%;-webkit-text-size-adjust:100%}
.app-wrap{display:flex;min-height:100vh;flex-direction:column;overflow-x:hidden;max-width:100vw;width:100%}
.topbar{background:var(--card);border-bottom:1px solid var(--border);padding:0 12px;position:sticky;top:0;z-index:50;box-shadow:var(--shadow)}
.topbar-inner{display:flex;align-items:center;justify-content:space-between;height:52px;max-width:1200px;margin:0 auto}
.logo{display:flex;align-items:center;gap:8px}
.logo-icon{width:30px;height:30px;background:linear-gradient(135deg,#3b82f6,#8b5cf6);border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:800;flex-shrink:0}
.logo-text{font-size:14px;font-weight:800;color:var(--text);letter-spacing:-0.3px}
.logo-sub{font-size:9px;color:var(--text3);font-weight:500;margin-top:-2px}
.tab-nav{display:flex;gap:0;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:var(--card);border-bottom:1px solid var(--border);padding:0 4px;position:sticky;top:52px;z-index:40}
.tab-nav::-webkit-scrollbar{display:none}
.tab-btn{display:flex;align-items:center;gap:4px;padding:10px 10px;font-size:11.5px;font-weight:600;color:var(--text3);border:none;background:none;cursor:pointer;white-space:nowrap;border-bottom:2.5px solid transparent;transition:all .2s;font-family:'DM Sans',sans-serif;flex-shrink:0}
.tab-btn:hover{color:var(--text2)}
.tab-btn.active{color:var(--blue);border-bottom-color:var(--blue)}
.tab-btn .tab-emoji{font-size:14px}
.main-content{flex:1;padding:16px 12px 80px;max-width:1200px;margin:0 auto;width:100%;overflow-x:hidden}
.page-head{margin-bottom:16px}
.page-head h2{font-size:18px;font-weight:800;color:var(--text);letter-spacing:-0.3px}
.page-head p{font-size:12.5px;color:var(--text2);margin-top:3px;line-height:1.5}
.stats-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}
.s-card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:12px;box-shadow:var(--shadow);position:relative;overflow:hidden}
.s-card::after{content:'';position:absolute;top:0;left:0;right:0;height:3px;border-radius:12px 12px 0 0}
.s-card.blue::after{background:var(--blue)}.s-card.green::after{background:var(--green)}
.s-card.amber::after{background:var(--amber)}.s-card.purple::after{background:var(--purple)}
.s-card .s-emoji{font-size:20px;margin-bottom:4px}
.s-card .s-label{font-size:10px;color:var(--text3);font-weight:600;text-transform:uppercase;letter-spacing:0.4px}
.s-card .s-val{font-size:18px;font-weight:800;margin-top:2px;letter-spacing:-0.5px}
.s-card .s-sub{font-size:10px;color:var(--text3);margin-top:2px}
.panel{background:var(--card);border:1px solid var(--border);border-radius:12px;margin-bottom:14px;box-shadow:var(--shadow);overflow:hidden}
.panel-head{padding:12px 14px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px}
.panel-title{font-size:13px;font-weight:700;display:flex;align-items:center;gap:6px}
.panel-body{padding:12px 14px}
.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 -14px;padding:0 14px}
table{width:100%;border-collapse:collapse;min-width:500px}
th{text-align:left;padding:8px 8px;font-size:9.5px;text-transform:uppercase;letter-spacing:0.6px;color:var(--text3);font-weight:700;border-bottom:1px solid var(--border);white-space:nowrap}
td{padding:8px;font-size:12px;border-bottom:1px solid #f1f5f9;color:var(--text2);white-space:nowrap}
tr:last-child td{border-bottom:none}
.mono{font-family:'IBM Plex Mono',monospace;font-size:10.5px;word-break:break-all}
.form-grid{display:grid;grid-template-columns:1fr;gap:12px}
.fg{display:flex;flex-direction:column;gap:5px}
.fg label{font-size:11px;font-weight:700;color:var(--text2);text-transform:uppercase;letter-spacing:0.5px}
.fg input,.fg select{background:var(--bg);border:1.5px solid var(--border);border-radius:10px;padding:10px 12px;font-size:14px;color:var(--text);outline:none;font-family:'DM Sans',sans-serif;transition:border .2s;width:100%}
.fg input:focus,.fg select:focus{border-color:var(--blue)}
.fg select option{background:#fff}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;border:none;transition:all .2s;font-family:'DM Sans',sans-serif}
.btn-blue{background:var(--blue);color:#fff}.btn-blue:hover{background:#2563eb}
.btn-green{background:var(--green);color:#fff}.btn-green:hover{background:#059669}
.btn-outline{background:transparent;color:var(--blue);border:1.5px solid var(--border)}.btn-outline:hover{border-color:var(--blue);background:var(--blue-bg)}
.btn:disabled{opacity:.5;cursor:not-allowed;transform:none!important}
.btn-sm{padding:8px 14px;font-size:12px;border-radius:8px}
.chain-scroll{display:flex;gap:0;overflow-x:auto;padding:12px 0;-webkit-overflow-scrolling:touch}
.chain-scroll::-webkit-scrollbar{height:4px}.chain-scroll::-webkit-scrollbar-thumb{background:var(--border2);border-radius:3px}
.blk{min-width:160px;max-width:180px;background:var(--bg);border:1.5px solid var(--border);border-radius:12px;padding:12px;flex-shrink:0;cursor:pointer;transition:all .2s}
.blk:hover{border-color:var(--blue);box-shadow:var(--shadow2)}
.blk.sel{border-color:var(--blue);box-shadow:0 0 0 3px rgba(59,130,246,0.15)}
.blk.genesis{border-color:var(--green);background:var(--green-bg)}
.blk-idx{font-family:'IBM Plex Mono',monospace;font-size:9px;color:var(--text3);font-weight:600;text-transform:uppercase;letter-spacing:0.6px}
.blk-type{font-size:12px;font-weight:700;margin-top:3px}
.blk-detail{font-size:11px;color:var(--text2);margin-top:2px;white-space:normal;word-break:break-word}
.blk-hash{font-family:'IBM Plex Mono',monospace;font-size:8.5px;color:var(--text3);margin-top:6px;padding-top:6px;border-top:1px solid var(--border);word-break:break-all;line-height:1.5}
.arrow{display:flex;align-items:center;padding:0 3px;color:var(--text3);flex-shrink:0;font-size:16px}
.sch-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-bottom:16px}
.sch{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:14px;box-shadow:var(--shadow)}
.sch-top{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.sch-emoji{font-size:24px;flex-shrink:0}.sch-name{font-size:13px;font-weight:700}
.sch-id{font-size:10px;color:var(--text3);font-family:'IBM Plex Mono',monospace}
.prog-bg{width:100%;height:7px;background:var(--bg);border-radius:4px;overflow:hidden;margin-top:6px}
.prog-fill{height:100%;border-radius:4px;transition:width .5s ease}
.sch-nums{display:flex;justify-content:space-between;font-size:10.5px;color:var(--text3);margin-top:4px;flex-wrap:wrap;gap:4px}
.vbox{background:var(--blue-bg);border:1.5px dashed #93c5fd;border-radius:12px;padding:20px 14px;text-align:center;margin-bottom:14px}
.v-result{margin-top:14px;padding:14px;border-radius:12px;text-align:left}
.v-result.ok{background:var(--green-bg);border:1px solid #86efac}
.v-result.fail{background:var(--red-bg);border:1px solid #fca5a5}
.preview{background:var(--bg);border:1.5px solid var(--border);border-radius:12px;padding:12px;margin-top:12px}
.preview-row{display:flex;justify-content:space-between;padding:4px 0;font-size:12px;flex-wrap:wrap;gap:2px}
.preview-label{color:var(--text3);font-weight:600;flex-shrink:0}.preview-val{color:var(--text);font-weight:600;word-break:break-all;text-align:right}
.toast{position:fixed;bottom:16px;left:12px;right:12px;max-width:400px;margin:0 auto;background:#065f46;color:#fff;border-radius:12px;padding:11px 14px;font-size:12.5px;font-weight:600;z-index:100;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.15);animation:popUp .35s ease}
@keyframes popUp{from{transform:translateY(30px);opacity:0}to{transform:translateY(0);opacity:1}}
.fade-in{animation:fadeUp .35s ease}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@media(min-width:640px){
  .stats-row{grid-template-columns:repeat(4,1fr)}
  .sch-grid{grid-template-columns:1fr 1fr}
  .form-grid{grid-template-columns:1fr 1fr}
  .tab-btn{padding:12px 16px;font-size:13px;gap:6px}
  .tab-btn .tab-emoji{font-size:16px}
  .main-content{padding:20px 20px 80px}
  .s-card{padding:16px}.s-card .s-val{font-size:22px}.s-card .s-emoji{font-size:22px}
  .page-head h2{font-size:20px}
  .panel-body{padding:16px}.panel-head{padding:14px 16px}
  .topbar{padding:0 16px}.topbar-inner{height:56px}
}
@media(min-width:900px){.main-content{padding:24px 32px 80px}}
`;

// ─── PAGES ───

function DashboardPage({ bens, chain, schemes }) {
  const totalDisbursed = bens.reduce((s, b) => s + b.disbursed, 0);
  const verified = bens.filter(b => b.status === "verified").length;
  return (
    <div className="fade-in">
      <div className="page-head">
        <h2>{"\u{1F4CA}"} Dashboard</h2>
        <p>A quick overview of how welfare funds are being distributed</p>
      </div>
      <Tip>
        <strong>What is this?</strong> This dashboard shows real-time data from our blockchain. Every rupee sent to a beneficiary is recorded as a permanent, tamper-proof "block" — so no one can cheat the system.
      </Tip>
      <div className="stats-row">
        <div className="s-card blue">
          <div className="s-emoji">{"\u{1F4B0}"}</div>
          <div className="s-label">Money Sent</div>
          <div className="s-val" style={{ color: "#3b82f6" }}>{"\u20B9"}{totalDisbursed.toLocaleString()}</div>
          <div className="s-sub">{chain.length - 1} transactions recorded</div>
        </div>
        <div className="s-card green">
          <div className="s-emoji">{"\u{1F465}"}</div>
          <div className="s-label">Verified People</div>
          <div className="s-val" style={{ color: "#10b981" }}>{verified} / {bens.length}</div>
          <div className="s-sub">Aadhaar-linked verification</div>
        </div>
        <div className="s-card amber">
          <div className="s-emoji">{"\u{1F4CB}"}</div>
          <div className="s-label">Active Schemes</div>
          <div className="s-val" style={{ color: "#f59e0b" }}>{schemes.length}</div>
          <div className="s-sub">Government programs</div>
        </div>
        <div className="s-card purple">
          <div className="s-emoji">{"\u{1F517}"}</div>
          <div className="s-label">Blocks Mined</div>
          <div className="s-val" style={{ color: "#8b5cf6" }}>{chain.length}</div>
          <div className="s-sub">Immutable chain length</div>
        </div>
      </div>
      <div className="sch-grid">
        {schemes.map((sc) => {
          const spent = bens.filter(b => b.scheme === sc.id).reduce((s, b) => s + b.disbursed, 0);
          const pct = Math.min((spent / sc.budget) * 100, 100);
          const count = bens.filter(b => b.scheme === sc.id).length;
          return (
            <div className="sch" key={sc.id}>
              <div className="sch-top">
                <span className="sch-emoji">{sc.emoji}</span>
                <div>
                  <div className="sch-name">{sc.name}</div>
                  <div className="sch-id">{sc.id} {"\u00B7"} {count} beneficiaries</div>
                </div>
              </div>
              <div className="prog-bg"><div className="prog-fill" style={{ width: `${pct}%`, background: sc.color }} /></div>
              <div className="sch-nums">
                <span>{"\u20B9"}{spent.toLocaleString()} spent</span>
                <span>{"\u20B9"}{sc.budget.toLocaleString()} budget</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">{"\u{1F552}"} Recent Activity</div>
        </div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Block</th><th>What Happened</th><th>Details</th><th>Date</th></tr></thead>
            <tbody>
              {[...chain].reverse().slice(0, 6).map(b => {
                const d = b.data;
                let what = d.type === "DISBURSEMENT" ? "\u{1F4B8} Money Sent" : d.type === "REGISTER" ? "\u{1F4DD} Registration" : d.type === "VERIFICATION" ? "\u2705 Verification" : "\u{1F7E2} Genesis";
                let detail = d.type === "DISBURSEMENT" ? `\u20B9${d.amount?.toLocaleString()} \u2192 ${d.beneficiary}` : d.type === "REGISTER" ? `${d.beneficiary} added to ${d.scheme}` : d.type === "VERIFICATION" ? `${d.beneficiary} ${d.decision}` : d.message || "Chain started";
                return (
                  <tr key={b.index}>
                    <td className="mono" style={{ fontWeight: 600 }}>#{b.index}</td>
                    <td style={{ fontSize: 12 }}>{what}</td>
                    <td style={{ fontSize: 11.5, color: "var(--text2)" }}>{detail}</td>
                    <td className="mono" style={{ fontSize: 10.5, color: "var(--text3)" }}>{new Date(b.time).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function BeneficiariesPage({ bens, schemes }) {
  return (
    <div className="fade-in">
      <div className="page-head">
        <h2>{"\u{1F465}"} Beneficiaries</h2>
        <p>Everyone registered in the welfare system</p>
      </div>
      <Tip>
        Each person gets a unique <strong>digital wallet address</strong> on the blockchain. Money goes directly to their wallet — no middlemen, no corruption.
      </Tip>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">{"\u{1F4CB}"} All Registered People</div>
          <span style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600 }}>{bens.length} records</span>
        </div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Scheme</th><th>Status</th><th>Received</th></tr></thead>
            <tbody>
              {bens.map(b => {
                const sc = schemes.find(s => s.id === b.scheme);
                return (
                  <tr key={b.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{b.id}</td>
                    <td style={{ color: "var(--text)", fontWeight: 600 }}>{b.name}</td>
                    <td style={{ fontSize: 12 }}>{sc?.emoji} {sc?.name}</td>
                    <td><Badge status={b.status} /></td>
                    <td style={{ fontWeight: 700, color: b.disbursed > 0 ? "#10b981" : "var(--text3)" }}>{"\u20B9"}{b.disbursed.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AddBeneficiaryPage({ bens, schemes, onAdd }) {
  const [name, setName] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [scheme, setScheme] = useState("");
  const [added, setAdded] = useState(null);

  const submit = () => {
    if (!name.trim() || !aadhaar.trim() || !scheme) return;
    const newBen = {
      id: `BEN${String(bens.length + 1).padStart(3, "0")}`,
      name: name.trim(),
      aadhaar: `XXXX-${aadhaar.trim().slice(-4)}`,
      scheme,
      status: "pending",
      wallet: wallet(),
      disbursed: 0,
    };
    onAdd(newBen);
    setAdded(newBen);
    setName(""); setAadhaar(""); setScheme("");
  };

  return (
    <div className="fade-in">
      <div className="page-head">
        <h2>{"\u2795"} Add Beneficiary</h2>
        <p>Register a new person on the blockchain</p>
      </div>
      <Tip>
        When you add a beneficiary, a new <strong>block is mined</strong> on the chain. This permanently records their registration — it can never be deleted or altered. That's the power of blockchain!
      </Tip>
      <div className="panel">
        <div className="panel-head"><div className="panel-title">{"\u{1F4DD}"} Registration Form</div></div>
        <div className="panel-body">
          <div className="form-grid">
            <div className="fg">
              <label>Full Name</label>
              <input placeholder="e.g. Ravi Shankar" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="fg">
              <label>Aadhaar Number</label>
              <input placeholder="e.g. 1234 5678 9012" value={aadhaar} onChange={e => setAadhaar(e.target.value)} />
            </div>
            <div className="fg">
              <label>Welfare Scheme</label>
              <select value={scheme} onChange={e => setScheme(e.target.value)}>
                <option value="">Choose a scheme...</option>
                {schemes.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
              </select>
            </div>
            <div className="fg">
              <label>Status</label>
              <input value="\u23F3 Pending (auto-set)" disabled style={{ color: "var(--text3)" }} />
            </div>
          </div>
          {name && scheme && (
            <div className="preview">
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>{"\u{1F4CB}"} Preview of New Block</div>
              <div className="preview-row"><span className="preview-label">Name</span><span className="preview-val">{name}</span></div>
              <div className="preview-row"><span className="preview-label">Scheme</span><span className="preview-val">{schemes.find(s => s.id === scheme)?.emoji} {schemes.find(s => s.id === scheme)?.name}</span></div>
              <div className="preview-row"><span className="preview-label">Wallet</span><span className="preview-val mono" style={{ fontSize: 10.5, color: "var(--text3)" }}>Will be generated automatically</span></div>
              <div className="preview-row"><span className="preview-label">Block Type</span><span className="preview-val" style={{ color: "#8b5cf6" }}>REGISTER</span></div>
            </div>
          )}
          <div style={{ marginTop: 16 }}>
            <button className="btn btn-blue" onClick={submit} disabled={!name.trim() || !aadhaar.trim() || !scheme}>
              {"\u{1F517}"} Add to Blockchain
            </button>
          </div>
        </div>
      </div>
      {added && (
        <div className="panel fade-in" style={{ borderColor: "#86efac" }}>
          <div className="panel-body" style={{ background: "#ecfdf5" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 22 }}>{"\u2705"}</span>
              <strong style={{ color: "#065f46" }}>Successfully Added to Blockchain!</strong>
            </div>
            <div style={{ fontSize: 12.5, color: "#047857", lineHeight: 1.7 }}>
              <strong>{added.name}</strong> has been registered as <span className="mono" style={{ background: "#d1fae5", padding: "1px 6px", borderRadius: 4 }}>{added.id}</span> under the <strong>{schemes.find(s => s.id === added.scheme)?.name}</strong> scheme. A new REGISTER block has been mined and added to the chain. Their wallet address is <span className="mono" style={{ fontSize: 10 }}>{added.wallet}</span>.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DisbursePage({ bens, schemes, onDisburse }) {
  const [sel, setSel] = useState("");
  const [amt, setAmt] = useState("");
  const eligible = bens.filter(b => b.status === "verified");
  const go = () => { if (!sel || !amt || Number(amt) <= 0) return; onDisburse(sel, Number(amt)); setSel(""); setAmt(""); };
  const ben = bens.find(b => b.id === sel);
  const sc = ben ? schemes.find(s => s.id === ben.scheme) : null;
  return (
    <div className="fade-in">
      <div className="page-head">
        <h2>{"\u{1F4B8}"} Send Funds</h2>
        <p>Disburse money directly to a verified beneficiary's blockchain wallet</p>
      </div>
      <Tip>
        When you press "Send", a <strong>DISBURSEMENT block</strong> is created. The money amount, recipient, and timestamp are permanently recorded. This makes every transaction publicly auditable — preventing fraud.
      </Tip>
      <div className="panel">
        <div className="panel-head"><div className="panel-title">{"\u{1F4B3}"} New Payment</div></div>
        <div className="panel-body">
          <div className="form-grid">
            <div className="fg">
              <label>Select Beneficiary</label>
              <select value={sel} onChange={e => setSel(e.target.value)}>
                <option value="">Choose a verified person...</option>
                {eligible.map(b => <option key={b.id} value={b.id}>{b.name} ({b.id})</option>)}
              </select>
            </div>
            <div className="fg">
              <label>Amount ({"\u20B9"})</label>
              <input type="number" placeholder="e.g. 10000" value={amt} onChange={e => setAmt(e.target.value)} min="1" />
            </div>
          </div>
          {ben && (
            <div className="preview">
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>{"\u{1F4CB}"} Transaction Preview</div>
              <div className="preview-row"><span className="preview-label">To</span><span className="preview-val">{ben.name}</span></div>
              <div className="preview-row"><span className="preview-label">Scheme</span><span className="preview-val">{sc?.emoji} {sc?.name}</span></div>
              <div className="preview-row"><span className="preview-label">Wallet</span><span className="preview-val mono" style={{ fontSize: 10, color: "var(--text3)" }}>{ben.wallet}</span></div>
              <div className="preview-row"><span className="preview-label">Amount</span><span className="preview-val" style={{ color: "#10b981", fontSize: 16 }}>{"\u20B9"}{Number(amt || 0).toLocaleString()}</span></div>
              <div className="preview-row"><span className="preview-label">Block Type</span><span className="preview-val" style={{ color: "#3b82f6" }}>DISBURSEMENT</span></div>
            </div>
          )}
          <div style={{ marginTop: 16 }}>
            <button className="btn btn-green" onClick={go} disabled={!sel || !amt || Number(amt) <= 0}>
              {"\u2705"} Sign & Send to Blockchain
            </button>
          </div>
          {!eligible.length && (
            <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--amber)", background: "var(--amber-bg)", padding: "10px 14px", borderRadius: 10 }}>
              {"\u26A0\uFE0F"} No verified beneficiaries yet. Add and verify someone first!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ExplorerPage({ chain, bens }) {
  const [sel, setSel] = useState(null);
  return (
    <div className="fade-in">
      <div className="page-head">
        <h2>{"\u{1F517}"} Block Explorer</h2>
        <p>See every block in the chain — tap any block to inspect it</p>
      </div>
      <Tip>
        Each block contains: (1) its own unique <strong>Hash</strong> — like a fingerprint, (2) the <strong>Previous Hash</strong> — linking it to the block before, and (3) the <strong>Data</strong> — the actual transaction info. If anyone changes a block, its hash changes and breaks the chain. That's why blockchain is tamper-proof!
      </Tip>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">{"\u26D3\uFE0F"} Chain Visualization</div>
          <span style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600 }}>{chain.length} blocks</span>
        </div>
        <div className="panel-body">
          <div className="chain-scroll">
            {chain.map((b, i) => (
              <div key={b.index} style={{ display: "flex", alignItems: "center" }}>
                <div className={`blk ${b.index === 0 ? "genesis" : ""} ${sel?.index === b.index ? "sel" : ""}`} onClick={() => setSel(b)}>
                  <div className="blk-idx">Block #{b.index}</div>
                  <div className="blk-type">{b.data.type === "GENESIS" ? "\u{1F7E2} Genesis" : b.data.type === "DISBURSEMENT" ? "\u{1F4B8} Payment" : b.data.type === "REGISTER" ? "\u{1F4DD} Register" : b.data.type === "VERIFICATION" ? "\u{1F6E1}\uFE0F Verify" : "\u{1F4E6} " + b.data.type}</div>
                  {b.data.amount && <div className="blk-detail">{"\u20B9"}{b.data.amount.toLocaleString()}</div>}
                  {b.data.decision && <div className="blk-detail" style={{ color: b.data.decision === "APPROVED" ? "#10b981" : "#ef4444", fontWeight: 600 }}>{b.data.decision === "APPROVED" ? "\u2705" : "\u274C"} {b.data.decision}</div>}
                  {b.data.beneficiary && <div className="blk-detail">{"\u2192"} {bens.find(x => x.id === b.data.beneficiary)?.name || b.data.beneficiary}</div>}
                  <div className="blk-hash">{"\u{1F511}"} {b.hash}</div>
                </div>
                {i < chain.length - 1 && <div className="arrow">{"\u2192"}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
      {sel && (
        <div className="panel fade-in">
          <div className="panel-head">
            <div className="panel-title">{"\u{1F50D}"} Block #{sel.index} Details</div>
            <button className="btn btn-outline btn-sm" onClick={() => setSel(null)}>Close</button>
          </div>
          <div className="panel-body">
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
              {[
                ["\u{1F4E6} Block Number", sel.index],
                ["\u{1F522} Nonce", sel.nonce],
                ["\u{1F550} Timestamp", new Date(sel.time).toLocaleString()],
                ["\u{1F4CC} Type", sel.data.type || "GENESIS"],
              ].map(([l, v]) => (
                <div key={l} style={{ background: "var(--bg)", borderRadius: 10, padding: 12, border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 700, marginBottom: 4 }}>{l}</div>
                  <div className="mono" style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text)" }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "var(--bg)", borderRadius: 10, padding: 12, border: "1px solid var(--border)", marginTop: 10 }}>
              <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 700, marginBottom: 4 }}>{"\u{1F511}"} This Block's Hash (its "fingerprint")</div>
              <div className="mono" style={{ fontSize: 11, color: "#3b82f6", wordBreak: "break-all" }}>{sel.hash}</div>
            </div>
            <div style={{ background: "var(--bg)", borderRadius: 10, padding: 12, border: "1px solid var(--border)", marginTop: 10 }}>
              <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 700, marginBottom: 4 }}>{"\u{1F517}"} Previous Block's Hash (the "link")</div>
              <div className="mono" style={{ fontSize: 11, color: "var(--text3)", wordBreak: "break-all" }}>{sel.prevHash}</div>
            </div>
            <div style={{ background: "var(--bg)", borderRadius: 10, padding: 12, border: "1px solid var(--border)", marginTop: 10 }}>
              <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 700, marginBottom: 4 }}>{"\u{1F4C4}"} Data Stored in This Block</div>
              <pre className="mono" style={{ fontSize: 11, color: "var(--text2)", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{JSON.stringify(sel.data, null, 2)}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function VerifyPage({ chain, bens, schemes }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null);
  const verify = () => {
    if (!q.trim()) return;
    const qu = q.trim().toUpperCase();
    const ben = bens.find(b => b.id === qu);
    if (ben) { const txns = chain.filter(bl => bl.data.beneficiary === ben.id); setRes({ ok: true, type: "ben", data: ben, txns, sc: schemes.find(s => s.id === ben.scheme) }); return; }
    const bl = chain.find(b => b.hash.toLowerCase().startsWith(q.trim().toLowerCase()));
    if (bl) { setRes({ ok: true, type: "block", data: bl }); return; }
    setRes({ ok: false });
  };
  return (
    <div className="fade-in">
      <div className="page-head">
        <h2>{"\u{1F50D}"} Verify</h2>
        <p>Check if a beneficiary or transaction exists on the blockchain</p>
      </div>
      <Tip>
        This is the <strong>transparency feature</strong>. Any citizen or auditor can enter a beneficiary ID and instantly see all funds sent to them — verified by the blockchain. No government official can hide or fake transactions.
      </Tip>
      <div className="vbox">
        <div style={{ fontSize: 32 }}>{"\u{1F50D}"}</div>
        <div style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>Public Verification Portal</div>
        <div style={{ fontSize: 12.5, color: "var(--text2)", marginTop: 4 }}>Enter a Beneficiary ID (e.g. <strong>BEN001</strong>) or a block hash</div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap", padding: "0 4px" }}>
          <input placeholder="BEN001" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && verify()} style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: 10, padding: "10px 14px", fontSize: 14, textAlign: "center", width: "100%", maxWidth: 280, outline: "none", fontFamily: "'DM Sans', sans-serif", boxSizing: "border-box" }} />
          <button className="btn btn-blue" onClick={verify} style={{ flexShrink: 0 }}>Verify</button>
        </div>
        {res && res.ok && res.type === "ben" && (
          <div className="v-result ok fade-in" style={{ maxWidth: 480, margin: "16px auto 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <span style={{ fontSize: 20 }}>{"\u2705"}</span>
              <strong style={{ color: "#065f46", fontSize: 14 }}>Found on Blockchain!</strong>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6, fontSize: 12.5 }}>
              <div><span style={{ color: "var(--text3)" }}>Name:</span> <strong>{res.data.name}</strong></div>
              <div><span style={{ color: "var(--text3)" }}>ID:</span> <span className="mono">{res.data.id}</span></div>
              <div><span style={{ color: "var(--text3)" }}>Scheme:</span> {res.sc?.emoji} {res.sc?.name}</div>
              <div><span style={{ color: "var(--text3)" }}>Total Received:</span> <strong style={{ color: "#10b981" }}>{"\u20B9"}{res.data.disbursed.toLocaleString()}</strong></div>
              <div><span style={{ color: "var(--text3)" }}>Status:</span> <Badge status={res.data.status} /></div>
            </div>
            {res.txns.length > 0 && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #bbf7d0" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#047857", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>Blockchain Transactions ({res.txns.length})</div>
                {res.txns.map((tx, i) => (
                  <div key={i} className="mono" style={{ fontSize: 11, color: "#047857", padding: "3px 0" }}>
                    Block #{tx.index} {"\u00B7"} {tx.data.type} {tx.data.amount ? `\u00B7 \u20B9${tx.data.amount.toLocaleString()}` : ""} {"\u00B7"} {new Date(tx.time).toLocaleDateString("en-IN")}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {res && res.ok && res.type === "block" && (
          <div className="v-result ok fade-in" style={{ maxWidth: 480, margin: "16px auto 0" }}>
            <strong style={{ color: "#065f46" }}>{"\u2705"} Block #{res.data.index} verified!</strong>
            <div className="mono" style={{ fontSize: 10, color: "#047857", marginTop: 6, wordBreak: "break-all" }}>Hash: {res.data.hash}</div>
          </div>
        )}
        {res && !res.ok && (
          <div className="v-result fail fade-in" style={{ maxWidth: 480, margin: "16px auto 0" }}>
            <strong style={{ color: "#991b1b" }}>{"\u274C"} Not Found</strong>
            <div style={{ fontSize: 12, color: "#b91c1c", marginTop: 4 }}>No matching record found. Check the ID and try again.</div>
          </div>
        )}
      </div>
      <div className="panel">
        <div className="panel-head"><div className="panel-title">{"\u{1F6E1}\uFE0F"} Chain Integrity Check</div></div>
        <div className="panel-body">
          <Tip>Every block's hash is linked to the previous block. If all links are valid, the chain has not been tampered with.</Tip>
          {chain.map((b, i) => {
            const ok = i === 0 || b.prevHash === chain[i - 1].hash;
            return (
              <div key={b.index} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, padding: "5px 0", borderBottom: "1px solid #f1f5f9" }}>
                <span style={{ fontSize: 14 }}>{ok ? "\u2705" : "\u274C"}</span>
                <span className="mono" style={{ color: "var(--text3)", minWidth: 60, fontWeight: 600 }}>Block #{b.index}</span>
                <span style={{ color: ok ? "#10b981" : "#ef4444", fontWeight: 600, fontSize: 11.5 }}>{ok ? "Hash link valid" : "BROKEN LINK!"}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ApprovePage({ bens, schemes, onApprove, onReject }) {
  const pending = bens.filter(b => b.status === "pending");
  const history = bens.filter(b => b.status === "verified" || b.status === "rejected");

  return (
    <div className="fade-in">
      <div className="page-head">
        <h2>{"\u{1F6E1}\uFE0F"} Approve Beneficiaries</h2>
        <p>Review and verify pending registrations — each decision is recorded on the blockchain</p>
      </div>
      <Tip>
        <strong>How verification works:</strong> When a new beneficiary registers, their status is "Pending". A government admin reviews their Aadhaar details and either <strong>Approves</strong> or <strong>Rejects</strong> them. Each decision mines a new <strong>VERIFICATION block</strong> on the chain — creating a permanent, auditable record of who approved whom and when. Once approved, they can receive funds.
      </Tip>

      {pending.length === 0 ? (
        <div className="panel">
          <div className="panel-body" style={{ textAlign: "center", padding: 40 }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>{"\u2705"}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>All caught up!</div>
            <div style={{ fontSize: 13, color: "var(--text2)" }}>No pending beneficiaries to review. Add someone new from the "Add New" tab to see them here.</div>
          </div>
        </div>
      ) : (
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">{"\u23F3"} Pending Review ({pending.length})</div>
          </div>
          <div className="panel-body">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {pending.map(b => {
                const sc = schemes.find(s => s.id === b.scheme);
                return (
                  <div key={b.id} style={{ background: "var(--bg)", border: "1.5px solid var(--border)", borderRadius: 12, padding: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, color: "#3b82f6", flexShrink: 0 }}>
                        {b.name.charAt(0)}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text)" }}>{b.name}</div>
                        <div className="mono" style={{ fontSize: 10, color: "var(--text3)" }}>{b.id}</div>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 5, fontSize: 12, marginBottom: 12 }}>
                      <div><span style={{ color: "var(--text3)" }}>Aadhaar:</span> <span className="mono" style={{ fontWeight: 600 }}>{b.aadhaar}</span></div>
                      <div><span style={{ color: "var(--text3)" }}>Scheme:</span> <span style={{ fontWeight: 600 }}>{sc?.emoji} {sc?.name}</span></div>
                      <div style={{ overflow: "hidden" }}><span style={{ color: "var(--text3)" }}>Wallet:</span> <span className="mono" style={{ fontSize: 9.5, color: "var(--text3)" }}>{b.wallet}</span></div>
                      <div><span style={{ color: "var(--text3)" }}>Status:</span> <Badge status={b.status} /></div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-sm" style={{ flex: 1, background: "#dcfce7", color: "#166534", border: "1.5px solid #86efac", fontWeight: 700, fontSize: 12.5 }} onClick={() => onApprove(b.id)}>
                        {"\u2705"} Approve
                      </button>
                      <button className="btn btn-sm" style={{ flex: 1, background: "#fee2e2", color: "#991b1b", border: "1.5px solid #fca5a5", fontWeight: 700, fontSize: 12.5 }} onClick={() => onReject(b.id)}>
                        {"\u274C"} Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">{"\u{1F4CB}"} Verification History</div>
        </div>
        <div className="panel-body">
          <Tip>
            This log shows everyone who has been approved or rejected. Each entry corresponds to a VERIFICATION block on the blockchain — meaning the decision is <strong>permanent and auditable</strong>.
          </Tip>
          {history.length === 0 ? (
            <div style={{ textAlign: "center", padding: 20, color: "var(--text3)", fontSize: 13 }}>No verification history yet.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {history.map(b => {
                const sc = schemes.find(s => s.id === b.scheme);
                return (
                  <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid #f1f5f9", fontSize: 12, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 14 }}>{b.status === "verified" ? "\u2705" : "\u274C"}</span>
                    <span style={{ fontWeight: 700, color: "var(--text)" }}>{b.name}</span>
                    <span className="mono" style={{ color: "var(--text3)", fontSize: 10 }}>{b.id}</span>
                    <span style={{ fontSize: 11 }}>{sc?.emoji} {sc?.name}</span>
                    <Badge status={b.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><div className="panel-title">{"\u{1F9E9}"} The Verification Flow</div></div>
        <div className="panel-body">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "10px 0" }}>
            {[
              { label: "\u{1F4DD} Citizen Registers (REGISTER block mined)", bg: "#eff6ff", border: "#93c5fd", c: "#1e40af" },
              { label: "\u2193", isArrow: true },
              { label: "\u23F3 Status: PENDING (awaiting review)", bg: "#fef9c3", border: "#fde68a", c: "#854d0e" },
              { label: "\u2193", isArrow: true },
              { label: "\u{1F6E1}\uFE0F Admin Reviews Aadhaar & Details", bg: "#f3e8ff", border: "#d8b4fe", c: "#6b21a8" },
              { label: "\u2193", isArrow: true },
              { label: "\u2705 Approved OR \u274C Rejected (VERIFICATION block mined)", bg: "#ecfdf5", border: "#86efac", c: "#065f46" },
              { label: "\u2193", isArrow: true },
              { label: "\u{1F4B0} If Approved \u2192 Eligible for Disbursement", bg: "#fff7ed", border: "#fdba74", c: "#9a3412" },
            ].map((item, i) =>
              item.isArrow ? (
                <div key={i} style={{ fontSize: 18, color: "var(--text3)", fontWeight: 700 }}>{item.label}</div>
              ) : (
                <div key={i} style={{ background: item.bg, border: `1.5px solid ${item.border}`, borderRadius: 12, padding: "10px 16px", color: item.c, fontWeight: 700, fontSize: 12.5, textAlign: "center", width: "100%", maxWidth: 360 }}>
                  {item.label}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HowItWorksPage() {
  const steps = [
    { emoji: "1\uFE0F\u20E3", title: "Beneficiary Registers", desc: "A citizen applies for a welfare scheme. Their details (name, Aadhaar, scheme) are submitted. A REGISTER block is created on the blockchain." },
    { emoji: "2\uFE0F\u20E3", title: "Identity Verification", desc: "The government verifies the beneficiary's identity using Aadhaar. Once verified, they become eligible to receive funds." },
    { emoji: "3\uFE0F\u20E3", title: "Funds are Disbursed", desc: "The government sends money directly to the beneficiary's blockchain wallet. A DISBURSEMENT block is created, recording the exact amount, time, and recipient." },
    { emoji: "4\uFE0F\u20E3", title: "Block is Mined", desc: "The transaction is sealed into a block with a unique hash. This block is linked to the previous block using its hash — forming a chain." },
    { emoji: "5\uFE0F\u20E3", title: "Anyone Can Verify", desc: "Any citizen or auditor can look up a beneficiary's ID and see exactly how much money was sent, when, and to whom. No one can alter past records." },
  ];
  return (
    <div className="fade-in">
      <div className="page-head">
        <h2>{"\u{1F4D6}"} How It Works</h2>
        <p>A simple explanation of blockchain-based welfare distribution</p>
      </div>
      <div className="panel">
        <div className="panel-head"><div className="panel-title">{"\u{1F9E9}"} The Big Picture</div></div>
        <div className="panel-body">
          <Tip>
            <strong>Blockchain</strong> is like a public notebook that everyone can read but no one can erase. Each page (block) is stamped with a unique code (hash). If anyone tries to change a page, the code changes and everyone knows it was tampered with.
          </Tip>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {steps.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 14, padding: "18px 0", borderBottom: i < steps.length - 1 ? "1px dashed var(--border)" : "none", alignItems: "flex-start" }}>
                <div style={{ fontSize: 28, flexShrink: 0, width: 40, textAlign: "center" }}>{s.emoji}</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>{s.title}</div>
                  <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head"><div className="panel-title">{"\u{1F914}"} Why Blockchain?</div></div>
        <div className="panel-body">
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
            {[
              { emoji: "\u{1F512}", title: "Tamper-Proof", desc: "Once a transaction is recorded, it can never be changed or deleted." },
              { emoji: "\u{1F441}\uFE0F", title: "Transparent", desc: "Every transaction is visible to the public \u2014 citizens can verify where their tax money goes." },
              { emoji: "\u{1F6AB}", title: "No Middlemen", desc: "Money goes directly from government to beneficiary\u2019s wallet \u2014 eliminating corruption." },
              { emoji: "\u26A1", title: "Fast & Efficient", desc: "Digital transfers happen instantly, no paperwork or delays." },
              { emoji: "\u{1F4CA}", title: "Auditable", desc: "Every rupee is tracked. Auditors can verify the entire history in seconds." },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", background: "var(--bg)", padding: 14, borderRadius: 12, border: "1px solid var(--border)" }}>
                <span style={{ fontSize: 24, flexShrink: 0 }}>{item.emoji}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 2 }}>{item.title}</div>
                  <div style={{ fontSize: 12.5, color: "var(--text2)", lineHeight: 1.5 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head"><div className="panel-title">{"\u{1F3D7}\uFE0F"} System Architecture</div></div>
        <div className="panel-body">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "10px 0" }}>
            {[
              { label: "\u{1F464} Citizen / Beneficiary", bg: "#eff6ff", border: "#93c5fd", c: "#1e40af" },
              { label: "\u2193", isArrow: true },
              { label: "\u{1F3DB}\uFE0F Government Portal", bg: "#fef9c3", border: "#fde68a", c: "#854d0e" },
              { label: "\u2193", isArrow: true },
              { label: "\u{1F510} Smart Contract (Verification)", bg: "#f3e8ff", border: "#d8b4fe", c: "#6b21a8" },
              { label: "\u2193", isArrow: true },
              { label: "\u26D3\uFE0F Blockchain Ledger", bg: "#ecfdf5", border: "#86efac", c: "#065f46" },
              { label: "\u2193", isArrow: true },
              { label: "\u{1F4B0} Direct Wallet Transfer", bg: "#fff7ed", border: "#fdba74", c: "#9a3412" },
            ].map((item, i) =>
              item.isArrow ? (
                <div key={i} style={{ fontSize: 18, color: "var(--text3)", fontWeight: 700 }}>{item.label}</div>
              ) : (
                <div key={i} style={{ background: item.bg, border: `1.5px solid ${item.border}`, borderRadius: 12, padding: "10px 20px", color: item.c, fontWeight: 700, fontSize: 13.5, textAlign: "center", width: "100%", maxWidth: 320 }}>
                  {item.label}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ───
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [bens, setBens] = useState(INIT_BEN);
  const [chain, setChain] = useState(buildChain);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(null), 3500); }, []);

  const addBen = useCallback((newBen) => {
    setBens(prev => [...prev, newBen]);
    const newBlock = { index: chain.length, time: new Date().toISOString(), data: { type: "REGISTER", beneficiary: newBen.id, scheme: newBen.scheme, name: newBen.name }, prevHash: chain[chain.length - 1].hash, hash: "", nonce: Math.floor(Math.random() * 99999) };
    newBlock.hash = makeHash(newBlock);
    setChain(prev => [...prev, newBlock]);
    showToast(`\u2705 ${newBen.name} registered \u2014 Block #${newBlock.index} mined!`);
  }, [chain, showToast]);

  const disburse = useCallback((benId, amount) => {
    const b = bens.find(x => x.id === benId);
    if (!b) return;
    const newBlock = { index: chain.length, time: new Date().toISOString(), data: { type: "DISBURSEMENT", beneficiary: benId, scheme: b.scheme, amount }, prevHash: chain[chain.length - 1].hash, hash: "", nonce: Math.floor(Math.random() * 99999) };
    newBlock.hash = makeHash(newBlock);
    setChain(prev => [...prev, newBlock]);
    setBens(prev => prev.map(x => x.id === benId ? { ...x, disbursed: x.disbursed + amount } : x));
    showToast(`\u{1F4B8} \u20B9${amount.toLocaleString()} sent to ${b.name} \u2014 Block #${newBlock.index} mined!`);
  }, [bens, chain, showToast]);

  const approveBen = useCallback((benId) => {
    const b = bens.find(x => x.id === benId);
    if (!b) return;
    setBens(prev => prev.map(x => x.id === benId ? { ...x, status: "verified" } : x));
    const newBlock = { index: chain.length, time: new Date().toISOString(), data: { type: "VERIFICATION", beneficiary: benId, scheme: b.scheme, name: b.name, decision: "APPROVED" }, prevHash: chain[chain.length - 1].hash, hash: "", nonce: Math.floor(Math.random() * 99999) };
    newBlock.hash = makeHash(newBlock);
    setChain(prev => [...prev, newBlock]);
    showToast(`\u2705 ${b.name} approved \u2014 VERIFICATION Block #${newBlock.index} mined!`);
  }, [bens, chain, showToast]);

  const rejectBen = useCallback((benId) => {
    const b = bens.find(x => x.id === benId);
    if (!b) return;
    setBens(prev => prev.map(x => x.id === benId ? { ...x, status: "rejected" } : x));
    const newBlock = { index: chain.length, time: new Date().toISOString(), data: { type: "VERIFICATION", beneficiary: benId, scheme: b.scheme, name: b.name, decision: "REJECTED" }, prevHash: chain[chain.length - 1].hash, hash: "", nonce: Math.floor(Math.random() * 99999) };
    newBlock.hash = makeHash(newBlock);
    setChain(prev => [...prev, newBlock]);
    showToast(`\u274C ${b.name} rejected \u2014 VERIFICATION Block #${newBlock.index} mined!`);
  }, [bens, chain, showToast]);

  const pendingCount = bens.filter(b => b.status === "pending").length;

  const tabs = [
    { id: "dashboard", emoji: "\u{1F4CA}", label: "Dashboard" },
    { id: "beneficiaries", emoji: "\u{1F465}", label: "People" },
    { id: "add", emoji: "\u2795", label: "Add New" },
    { id: "approve", emoji: "\u{1F6E1}\uFE0F", label: pendingCount > 0 ? `Approve (${pendingCount})` : "Approve" },
    { id: "disburse", emoji: "\u{1F4B8}", label: "Send" },
    { id: "explorer", emoji: "\u{1F517}", label: "Blocks" },
    { id: "verify", emoji: "\u{1F50D}", label: "Verify" },
    { id: "how", emoji: "\u{1F4D6}", label: "How It Works" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="app-wrap">
        <div className="topbar">
          <div className="topbar-inner">
            <div className="logo">
              <div className="logo-icon">W</div>
              <div>
                <div className="logo-text">WelfareChain</div>
                <div className="logo-sub">Blockchain Welfare Distribution</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981" }} />
              <span style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600 }}>Network Active</span>
            </div>
          </div>
        </div>
        <div className="tab-nav">
          {tabs.map(t => (
            <button key={t.id} className={`tab-btn ${page === t.id ? "active" : ""}`} onClick={() => setPage(t.id)}>
              <span className="tab-emoji">{t.emoji}</span>
              {t.label}
            </button>
          ))}
        </div>
        <div className="main-content">
          {page === "dashboard" && <DashboardPage bens={bens} chain={chain} schemes={SCHEMES} />}
          {page === "beneficiaries" && <BeneficiariesPage bens={bens} schemes={SCHEMES} />}
          {page === "add" && <AddBeneficiaryPage bens={bens} schemes={SCHEMES} onAdd={addBen} />}
          {page === "approve" && <ApprovePage bens={bens} schemes={SCHEMES} onApprove={approveBen} onReject={rejectBen} />}
          {page === "disburse" && <DisbursePage bens={bens} schemes={SCHEMES} onDisburse={disburse} />}
          {page === "explorer" && <ExplorerPage chain={chain} bens={bens} />}
          {page === "verify" && <VerifyPage chain={chain} bens={bens} schemes={SCHEMES} />}
          {page === "how" && <HowItWorksPage />}
        </div>
        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}