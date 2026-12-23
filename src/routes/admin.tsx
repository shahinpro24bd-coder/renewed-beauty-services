import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, ImagePlus, LogOut, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

const PAGES = [
  { slug: "index", label: "Home" },
  { slug: "about", label: "About" },
  { slug: "service", label: "Treatments" },
  { slug: "appoinment", label: "Appointment" },
  { slug: "contact", label: "Contact" },
] as const;

const ADMIN_USER = "admin";
const ADMIN_PASSWORD = "admin123";
const SESSION_KEY = "site_admin_session_v1";
const APPT_API = typeof window !== "undefined" && window.location.hostname.endsWith("pages.dev") ? "https://drfatemamirza.vercel.app/api/appointments" : "/api/appointments";
const APPT_KEY = "fatema-007e1d42afd0a159efe0e4b8";
const CONTENT_KEY = "site_local_content_v1";

type LocalContent = {
  langs: Record<string, Record<string, string>>;
  images: Record<string, string>;
};

function readContent(): LocalContent {
  if (typeof window === "undefined") return { langs: {}, images: {} };
  try {
    const raw = window.localStorage.getItem(CONTENT_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<LocalContent>) : null;
    return { langs: parsed?.langs ?? {}, images: parsed?.images ?? {} };
  } catch {
    return { langs: {}, images: {} };
  }
}

function writeContent(next: LocalContent) {
  window.localStorage.setItem(CONTENT_KEY, JSON.stringify(next));
}

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Panel | Dr. Fatema Mirza" },
      { name: "description", content: "Manage appointments and website content." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin Panel | Dr. Fatema Mirza" },
      { property: "og:description", content: "Manage appointments and website content." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

type Status = { tone: "idle" | "busy" | "ok" | "error"; message: string };

function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setAuthed(window.localStorage.getItem(SESSION_KEY) === "1");
    setChecked(true);
  }, []);

  if (!checked) return null;
  if (!authed)
    return (
      <LoginScreen
        onSuccess={() => {
          window.localStorage.setItem(SESSION_KEY, "1");
          setAuthed(true);
        }}
      />
    );
  return (
    <Editor
      onSignOut={() => {
        window.localStorage.removeItem(SESSION_KEY);
        setAuthed(false);
      }}
    />
  );
}

function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="flex min-h-dvh items-center justify-center px-4" style={{background:"linear-gradient(145deg,#0f1c33,#16263f 60%,#24365a)"}}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (user.trim() === ADMIN_USER && password === ADMIN_PASSWORD) onSuccess();
          else setError("Username veya şifre hatalı.");
        }}
        className="w-full max-w-sm rounded-3xl border p-8 shadow-2xl" style={{background:"#fffdf7",borderColor:"#eadfbc"}}
      >
        <h1 className="text-2xl font-bold" style={{color:"#16263f"}}>Admin Panel</h1><p className="mt-1 text-xs font-semibold tracking-widest" style={{color:"#b08a2e"}}>DR. FATEMA MIRZA</p>
        <p className="mt-1 text-sm text-muted-foreground">Sign in to continue.</p>

        <label className="mt-5 block text-xs font-medium text-muted-foreground">
          Username
          <input
            value={user}
            onChange={(e) => setUser(e.target.value)}
            autoComplete="username"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
        </label>
        <label className="mt-3 block text-xs font-medium text-muted-foreground">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
        </label>

        {error ? <p className="mt-3 text-xs text-destructive">{error}</p> : null}

        <Button type="submit" className="mt-5 w-full">
          Sign in
        </Button>
      </form>
    </div>
  );
}


function AppointmentsPanel({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [msg, setMsg] = useState("Loading...");
  const [q, setQ] = useState("");
  const load = useCallback(() => {
    setMsg("Loading...");
    fetch(APPT_API, { headers: { "x-admin-key": APPT_KEY, Authorization: "Bearer " + APPT_KEY } })
      .then((r) => r.json())
      .then((j) => { setItems(j.appointments ?? []); setMsg(j.ok ? "" : "Load failed"); })
      .catch(() => setMsg("Load failed"));
  }, []);
  useEffect(load, [load]);
  async function setStatus(id: string, status: string) {
    await fetch(APPT_API, { method: "PATCH", headers: { "Content-Type": "application/json", "x-admin-key": APPT_KEY, Authorization: "Bearer " + APPT_KEY }, body: JSON.stringify({ id, status }) });
    load();
  }
  async function remove(id: string) {
    if (!window.confirm("Delete this appointment?")) return;
    await fetch(APPT_API, { method: "DELETE", headers: { "Content-Type": "application/json", "x-admin-key": APPT_KEY, Authorization: "Bearer " + APPT_KEY }, body: JSON.stringify({ id }) });
    load();
  }
  function exportCsv() {
    const rows = [["Name","Phone","Chamber","Day","Problem","Status","Created"], ...items.map((a) => [a.name,a.phone,a.chamber,a.day,a.problem,a.status,a.createdAt])];
    const csv = rows.map((r) => r.map((c) => '"' + String(c ?? "").replace(/"/g, '""') + '"').join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "appointments.csv"; a.click();
  }
  const shown = items.filter((a) => JSON.stringify(a).toLowerCase().includes(q.toLowerCase()));
  const counts = ["pending","confirmed","done","cancelled"].map((st) => st + ": " + items.filter((a) => a.status === st).length).join("  ·  ");
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-muted p-4">
      <div className="mx-auto max-w-4xl rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Appointments ({items.length})</h2>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={load}>Refresh</Button>
            <Button type="button" variant="secondary" size="sm" onClick={exportCsv}>Export CSV</Button>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>Close</Button>
          </div>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">{counts}</p>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, chamber..." className="mb-4 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
        {msg ? <p className="text-sm text-muted-foreground">{msg}</p> : null}
        {!msg && !shown.length ? <p className="text-sm text-muted-foreground">No appointments found. AI chatbot bookings will appear here.</p> : null}
        <div className="space-y-3">
          {shown.map((a) => (
            <div key={a.id} className="rounded-lg border border-border p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <strong>{a.name}</strong>
                <a className="text-primary underline" href={"https://wa.me/" + String(a.phone).replace(/\D/g, "")} target="_blank" rel="noreferrer">{a.phone}</a>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{a.status}</span>
                <span className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleString()}</span>
              </div>
              <div className="mt-1 text-muted-foreground">
                {a.chamber ? <div>Chamber: {a.chamber}</div> : null}
                {a.day ? <div>Day: {a.day}</div> : null}
                {a.problem ? <div>Problem: {a.problem}</div> : null}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {["pending","confirmed","done","cancelled"].map((st) => (
                  <Button key={st} type="button" size="sm" variant={a.status === st ? "default" : "secondary"} onClick={() => setStatus(a.id, st)}>{st}</Button>
                ))}
                <Button type="button" size="sm" variant="ghost" onClick={() => remove(a.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Editor({ onSignOut }: { onSignOut: () => void }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [page, setPage] = useState<string>("index");
  const [showAppts, setShowAppts] = useState(false);
  const [view, setView] = useState<"dashboard" | "edit">("dashboard");
  const [lang, setLang] = useState<string>("en");
  const [dirty, setDirty] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ tone: "idle", message: "" });
  const [images, setImages] = useState<{ slot: string; url: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingSlot = useRef<string | null>(null);

  const dirtyCount = useMemo(() => Object.keys(dirty).length, [dirty]);
  const frameSrc = `/${page}.html?edit=1&lang=${lang}`;

  const saveImage = useCallback(async (slot: string, file: File) => {
    setStatus({ tone: "busy", message: "Saving image…" });
    if (file.size > 1_500_000) {
      setStatus({ tone: "error", message: "Image too large (max 1.5 MB)." });
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    }).catch(() => "");
    if (!dataUrl) {
      setStatus({ tone: "error", message: "Could not read image." });
      return;
    }
    try {
      const current = readContent();
      current.images[slot] = dataUrl;
      writeContent(current);
      void fetch(APPT_API.replace("appointments", "content"), { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": APPT_KEY }, body: JSON.stringify({ images: { [slot]: dataUrl } }) });
      frameRef.current?.contentWindow?.postMessage(
        { source: "cms-admin", type: "image-saved", slot, url: dataUrl },
        "*",
      );
      setStatus({ tone: "ok", message: "Image updated in this browser." });
    } catch {
      setStatus({ tone: "error", message: "Browser storage full, image not saved." });
    }
  }, []);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || data.source !== "cms-editor") return;
      if (data.type === "lang-changed" && typeof data.lang === "string") {
        setLang(data.lang);
        return;
      }
      if (data.type === "images" && Array.isArray(data.images)) {
        setImages(data.images);
        return;
      }
      if (data.type === "text") {
        setDirty((prev) => ({ ...prev, [data.key]: data.value }));
      } else if (data.type === "image" && data.file instanceof File) {
        void saveImage(data.slot, data.file);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [saveImage]);

  function handleSave() {
    if (!dirtyCount) return;
    try {
      const current = readContent();
      const forLang = { ...(current.langs[lang] ?? {}) };
      for (const [key, value] of Object.entries(dirty)) forLang[key] = value;
      current.langs[lang] = forLang;
      writeContent(current);
      setDirty({});
      setStatus({ tone: "busy", message: "Saving worldwide..." });
      fetch(APPT_API.replace("appointments", "content"), { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": APPT_KEY }, body: JSON.stringify({ langs: current.langs }) })
        .then((r) => r.json()).then((j) => setStatus(j.ok ? { tone: "ok", message: "Saved — live on all devices worldwide." } : { tone: "error", message: "Server save failed." }))
        .catch(() => setStatus({ tone: "error", message: "Server save failed." }));
    } catch {
      setStatus({ tone: "error", message: "Could not save." });
    }
  }

  function handleReset() {
    if (!window.confirm("Delete all changes in this browser?")) return;
    window.localStorage.removeItem(CONTENT_KEY); void fetch(APPT_API.replace("appointments", "content"), { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": APPT_KEY }, body: JSON.stringify({ reset: true }) });
    setDirty({});
    setStatus({ tone: "ok", message: "Original content restored." });
    frameRef.current?.contentWindow?.location.reload();
  }

  function switchTo(next: { page?: string; lang?: string }) {
    if (dirtyCount && !window.confirm("Unsaved changes. Continue?")) return;
    setDirty({});
    if (next.page) setPage(next.page);
    if (next.lang) setLang(next.lang);
  }

  if (view === "dashboard") {
    const btn = (active: boolean): React.CSSProperties => ({ background: active ? "#c9a227" : "#fff", color: active ? "#16263f" : "#212529", border: "1px solid " + (active ? "#c9a227" : "#dee2e6"), borderRadius: 6, padding: "8px 16px", fontWeight: active ? 700 : 400, cursor: "pointer", fontSize: 15 });
    const pages = [
      { slug: "index", name: "Home", desc: "Hero, about, treatments, chambers", icon: "⌂" },
      { slug: "about", name: "About", desc: "Doctor profile and memberships", icon: "ⓘ" },
      { slug: "service", name: "Treatments", desc: "All treatments overview", icon: "✚" },
      { slug: "appoinment", name: "Appointment", desc: "Booking page and chambers", icon: "▦" },
      { slug: "contact", name: "Contact", desc: "Contact details and form", icon: "✉" },
    ];
    return (
      <div style={{ minHeight: "100vh", background: "#f8f9fa", fontFamily: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", color: "#212529" }}>
        <header style={{ background: "#16263f", color: "#fff", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ maxWidth: 1320, margin: "0 auto", padding: "16px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            <h4 style={{ margin: 0, marginRight: "auto", fontSize: 22, fontWeight: 500 }}>Dr. Fatema Mirza <span style={{ color: "#f3d27a" }}>Admin</span></h4>
            <a href="/" target="_blank" rel="noreferrer" style={{ color: "#fff", border: "1px solid #f8f9fa", borderRadius: 6, padding: "6px 14px", textDecoration: "none", fontSize: 14 }}>View site</a>
            <button type="button" style={{ background: "#c9a227", color: "#16263f", border: "1px solid #c9a227", borderRadius: 6, padding: "6px 18px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Saved</button>
            <button type="button" onClick={onSignOut} style={{ background: "transparent", color: "#fff", border: "1px solid #f8f9fa", borderRadius: 6, padding: "6px 14px", fontSize: 14, cursor: "pointer" }}>Sign out</button>
          </div>
        </header>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "24px 20px 48px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
            <button type="button" style={btn(true)}>▦ Dashboard</button>
            <button type="button" onClick={() => setShowAppts(true)} style={btn(false)}>✉ Appointment Requests</button>
            <button type="button" onClick={() => { setPage("contact"); setView("edit"); }} style={btn(false)}>⌂ Contact Info</button>
            <button type="button" onClick={() => { setPage("service"); setView("edit"); }} style={btn(false)}>✚ Treatments</button>
            <button type="button" onClick={() => switchTo({ lang: lang === "en" ? "bn" : "en" })} style={btn(false)}>{lang === "en" ? "বাংলা" : "English"}</button>
          </div>
          {showAppts ? <AppointmentsPanel onClose={() => setShowAppts(false)} /> : null}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginBottom: 28 }}>
            {[["—", "New appointment requests"], ["—", "Requests this week"], ["20", "Treatments listed"], ["5", "Website pages"]].map(([n, label]) => (
              <button key={label} type="button" onClick={() => setShowAppts(true)} style={{ background: "#fff", border: 0, boxShadow: "0 2px 10px rgba(0,0,0,.05)", padding: 20, textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: 4 }}>
                <strong style={{ fontSize: 30, color: "#16263f" }}>{n}</strong><span style={{ color: "#6c757d" }}>{label}</span>
              </button>
            ))}
          </div>
          <h4 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 500 }}>Which page do you want to edit?</h4>
          <p style={{ color: "#6c757d", margin: "0 0 16px" }}>Open a page to change its texts and photos directly on the page.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))", gap: 16, marginBottom: 32 }}>
            {pages.map((p) => (
              <button key={p.slug} type="button" onClick={() => { setPage(p.slug); setView("edit"); }} style={{ background: "#fff", padding: 20, boxShadow: "0 2px 10px rgba(0,0,0,.05)", height: "100%", display: "flex", flexDirection: "column", gap: 8, border: 0, borderTop: "3px solid transparent", textAlign: "left", cursor: "pointer", font: "inherit" }}>
                <span style={{ width: 46, height: 46, display: "grid", placeItems: "center", background: "rgba(201,162,39,.14)", color: "#a9871d", fontSize: 20 }}>{p.icon}</span>
                <h5 style={{ margin: 0, fontSize: 18 }}>{p.name}</h5>
                <small style={{ color: "#6c757d" }}>{p.desc}</small>
                <span style={{ color: "#a9871d", marginTop: "auto", fontWeight: 700 }}>✎ Edit page</span>
              </button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 24 }}>
            <div style={{ background: "#fff", padding: 24, boxShadow: "0 2px 10px rgba(0,0,0,.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h5 style={{ margin: 0, fontSize: 18 }}>Latest appointment requests</h5>
                <button type="button" onClick={() => setShowAppts(true)} style={{ background: "none", border: 0, color: "#a9871d", cursor: "pointer", fontSize: 14 }}>See all</button>
              </div>
              <p style={{ color: "#6c757d", margin: 0 }}>Chatbot bookings will appear in Appointment Requests.</p>
            </div>
            <div style={{ background: "#fff", padding: 24, boxShadow: "0 2px 10px rgba(0,0,0,.05)" }}>
              <h5 style={{ margin: "0 0 16px", fontSize: 18 }}>Quick actions</h5>
              <div style={{ display: "grid", gap: 8 }}>
                <button type="button" onClick={() => { setPage("index"); setView("edit"); }} style={{ background: "#c9a227", color: "#16263f", border: 0, borderRadius: 6, padding: "9px 16px", fontWeight: 700, cursor: "pointer" }}>✎ Edit home page</button>
                <button type="button" onClick={() => setShowAppts(true)} style={btn(false)}>✉ Appointment Requests</button>
                <button type="button" onClick={() => { setPage("service"); setView("edit"); }} style={btn(false)}>✚ Manage treatments</button>
                <a href="/" target="_blank" rel="noreferrer" style={{ ...btn(false), textAlign: "center", textDecoration: "none" }}>Open website</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-muted"><style>{`
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600;700&display=swap');
body{font-family:Inter,system-ui,sans-serif}
header{position:sticky;top:0;z-index:2000;display:flex;flex-wrap:wrap;align-items:center;gap:.7rem;padding:.9rem 1.4rem!important;background:linear-gradient(120deg,#0b1626,#16263f 55%,#1d3357)!important;color:#f8f9fa!important;box-shadow:0 18px 45px rgba(11,22,38,.45),inset 0 -1px 0 rgba(243,210,122,.45);border:0!important}
header span{color:#f8f9fa!important}
header button{background:rgba(255,255,255,.06)!important;color:#f8f9fa!important;border:1px solid rgba(243,210,122,.4)!important;border-radius:999px!important;padding:.45rem 1.1rem!important;font-size:.875rem;font-weight:600;backdrop-filter:blur(8px);transition:all .25s}
header button:hover{background:rgba(243,210,122,.18)!important;border-color:#f3d27a!important;transform:translateY(-1px)}
header button:disabled{opacity:.45;transform:none}
header a{color:#f8f9fa!important;border:1px solid rgba(243,210,122,.4);border-radius:999px;padding:.45rem 1.1rem;font-size:.875rem;font-weight:600;text-decoration:none;background:rgba(255,255,255,.06)}
header a:hover{background:rgba(243,210,122,.18)}
header .save-btn{background:linear-gradient(135deg,#f3d27a,#c9a227 60%,#a9871d)!important;border:0!important;color:#16263f!important;font-weight:800;padding:.55rem 1.8rem!important;box-shadow:0 10px 28px rgba(201,162,39,.45)}
header .save-btn:hover{box-shadow:0 14px 34px rgba(201,162,39,.6);color:#0b1626!important}
.cms-title{margin-right:auto;display:flex;flex-direction:column;line-height:1.25}
.cms-title>span{font-family:'Playfair Display',serif;font-size:1.25rem;letter-spacing:.3px}
.cms-title strong{color:#f3d27a}
.cms-title small{opacity:.7;font-size:.75rem;letter-spacing:.4px}
.cms-page-select{background:rgba(255,255,255,.08);color:#f3d27a;border:1px solid rgba(243,210,122,.4);border-radius:999px;font:inherit;font-size:.85rem;font-weight:700;cursor:pointer;margin-left:.6rem;padding:.25rem .7rem}
.cms-page-select option{color:#16263f}
header .cms-lang{color:#f3d27a!important;font-size:.8rem!important;padding:.35rem .8rem!important}
.cms-note{font-size:.8rem;color:#f3d27a;background:rgba(243,210,122,.12);border:1px solid rgba(243,210,122,.35);padding:.4rem .9rem;border-radius:999px}
.feature-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;padding:.8rem 1.4rem;background:linear-gradient(180deg,#fffdf7,#fbf3df);border-bottom:1px solid #eadfbc;box-shadow:0 8px 24px rgba(22,38,63,.07)}
.feature-bar .tab{border:1px solid #eadfbc;background:#fff;color:#16263f;border-radius:999px;padding:.45rem 1.1rem;font-size:.85rem;font-weight:600;cursor:pointer;transition:all .25s}
.feature-bar .tab:hover{border-color:#c9a227;transform:translateY(-1px);box-shadow:0 8px 20px rgba(201,162,39,.25)}
.feature-bar .tab.active{background:linear-gradient(135deg,#16263f,#24365a);color:#f3d27a;border-color:#16263f;box-shadow:0 10px 24px rgba(22,38,63,.35)}
.feature-bar .stat{margin-left:auto;display:flex;gap:.6rem;flex-wrap:wrap}
.feature-bar .chip{background:#fff;border:1px solid #eadfbc;border-radius:14px;padding:.45rem .9rem;font-size:.78rem;color:#5b6577;box-shadow:0 6px 16px rgba(22,38,63,.06)}
.feature-bar .chip b{color:#16263f;font-size:.95rem}
aside{background:linear-gradient(180deg,#fffdf7,#fbf3df)!important;border-left:1px solid #eadfbc!important;padding:22px!important;width:310px!important}
aside h2{font-family:'Playfair Display',serif;font-size:1.15rem;color:#16263f}
aside li{background:#fff;border:1px solid #eadfbc!important;border-radius:18px!important;padding:12px!important;box-shadow:0 14px 32px rgba(22,38,63,.09);transition:all .25s}
aside li:hover{transform:translateY(-3px);box-shadow:0 20px 40px rgba(22,38,63,.14);border-color:#c9a227!important}
aside img{border-radius:12px!important;height:130px!important}
aside button{background:linear-gradient(135deg,#16263f,#24365a)!important;color:#f3d27a!important;border-radius:999px!important;font-weight:700;border:0!important}
iframe{background:#fff}
`}</style>
      <header className="cms-toolbar">
        <Button type="button" size="sm" onClick={() => setView("dashboard")}>← Dashboard</Button>
        {showAppts ? <AppointmentsPanel onClose={() => setShowAppts(false)} /> : null}
        <div className="cms-title">
          <span>Editing: <strong>{PAGES.find((p) => p.slug === page)?.label}</strong>
            <select aria-label="Page to edit" value={page} onChange={(e) => switchTo({ page: e.target.value })} className="cms-page-select">
              {PAGES.map((p) => (<option key={p.slug} value={p.slug}>{p.label}</option>))}
            </select>
            <button type="button" className="cms-lang" onClick={() => switchTo({ lang: lang === "en" ? "bn" : "en" })}>{lang === "en" ? "বাংলা" : "English"}</button>
          </span>
          <small>Click any text to type · click any photo to replace it</small>
        </div>
        {status.message ? <span className="cms-note">{status.message}</span> : null}
        <a href={`/${page}.html`} target="_blank" rel="noreferrer">View live</a>
        <Button type="button" onClick={handleReset} size="sm" disabled={!dirtyCount}>Discard</Button>
        <Button type="button" className="save-btn" onClick={handleSave} disabled={!dirtyCount || status.tone === "busy"} size="sm">
          {status.tone === "busy" ? "Saving…" : dirtyCount ? "Save changes •" : "Saved"}
        </Button>
      </header>

      <div className="feature-bar">
        {PAGES.map((p) => (
          <button key={p.slug} type="button" className={"tab" + (page === p.slug ? " active" : "")} onClick={() => switchTo({ page: p.slug })}>{p.label}</button>
        ))}
        <div className="stat">
          <span className="chip"><b>{images.length}</b> images</span>
          <span className="chip"><b>{dirtyCount}</b> unsaved edits</span>
          <span className="chip">Save = <b>worldwide live</b></span>
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        <iframe
          ref={frameRef}
          key={frameSrc}
          src={frameSrc}
          title="Site preview"
          className="min-h-0 min-w-0 flex-1 border-0 bg-background"
        />
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-l border-border bg-card p-3 md:block">
          <h2 className="mb-2 text-sm font-semibold text-card-foreground">
            Images ({images.length})
          </h2>
          <p className="mb-3 text-xs text-muted-foreground">
            Press Change on an image to replace it.
          </p>
          <ul className="space-y-3">
            {images.map((img) => (
              <li key={img.slot} className="rounded-md border border-border p-2">
                <button
                  type="button"
                  onClick={() =>
                    frameRef.current?.contentWindow?.postMessage(
                      { source: "cms-admin", type: "scroll-to", slot: img.slot },
                      "*",
                    )
                  }
                  className="block w-full"
                  title="Show on page"
                >
                  <img src={img.url} alt={img.slot} className="h-24 w-full rounded object-cover" />
                </button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="mt-2 w-full"
                  disabled={status.tone === "busy"}
                  onClick={() => {
                    pendingSlot.current = img.slot;
                    fileRef.current?.click();
                  }}
                >
                  <ImagePlus aria-hidden="true" />
                  Change
                </Button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file && pendingSlot.current) void saveImage(pendingSlot.current, file);
        }}
      />
    </div>
  );
}
