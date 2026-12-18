import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, ImagePlus, LogOut, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

const PAGES = [
  { slug: "index", label: "Anasayfa" },
  { slug: "about", label: "Hakkımda" },
  { slug: "service", label: "Tedaviler" },
  { slug: "appoinment", label: "Randevu" },
  { slug: "contact", label: "İletişim" },
] as const;

const ADMIN_USER = "admin";
const ADMIN_PASSWORD = "admin123";
const SESSION_KEY = "site_admin_session_v1";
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
      { title: "İçerik Yönetimi | Dr. Fatema Mirza" },
      { name: "description", content: "Site metinlerini ve görsellerini düzenleyin." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "İçerik Yönetimi | Dr. Fatema Mirza" },
      { property: "og:description", content: "Site metinlerini ve görsellerini düzenleyin." },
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
    <div className="flex min-h-dvh items-center justify-center bg-muted px-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (user.trim() === ADMIN_USER && password === ADMIN_PASSWORD) onSuccess();
          else setError("Kullanıcı adı veya şifre hatalı.");
        }}
        className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-sm"
      >
        <h1 className="text-lg font-semibold text-card-foreground">İçerik Yönetimi</h1>
        <p className="mt-1 text-sm text-muted-foreground">Devam etmek için giriş yapın.</p>

        <label className="mt-5 block text-xs font-medium text-muted-foreground">
          Kullanıcı adı
          <input
            value={user}
            onChange={(e) => setUser(e.target.value)}
            autoComplete="username"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
        </label>
        <label className="mt-3 block text-xs font-medium text-muted-foreground">
          Şifre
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
          Giriş yap
        </Button>
      </form>
    </div>
  );
}


function AppointmentsPanel({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [msg, setMsg] = useState("Loading...");
  useEffect(() => {
    fetch("/api/appointments", { headers: { "x-admin-key": APPT_KEY } })
      .then((r) => r.json())
      .then((j) => { setItems(j.appointments ?? []); setMsg(j.ok ? "" : "Load failed"); })
      .catch(() => setMsg("Load failed"));
  }, []);
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-muted p-4">
      <div className="mx-auto max-w-4xl rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Appointments ({items.length})</h2>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>Close</Button>
        </div>
        {msg ? <p className="text-sm text-muted-foreground">{msg}</p> : null}
        {!msg && !items.length ? <p className="text-sm text-muted-foreground">No appointments yet. AI chatbot bookings will appear here.</p> : null}
        <div className="space-y-3">
          {items.map((a) => (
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
  const [lang, setLang] = useState<string>("tr");
  const [dirty, setDirty] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ tone: "idle", message: "" });
  const [images, setImages] = useState<{ slot: string; url: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingSlot = useRef<string | null>(null);

  const dirtyCount = useMemo(() => Object.keys(dirty).length, [dirty]);
  const frameSrc = `/${page}.html?edit=1&lang=${lang}`;

  const saveImage = useCallback(async (slot: string, file: File) => {
    setStatus({ tone: "busy", message: "Görsel kaydediliyor…" });
    if (file.size > 1_500_000) {
      setStatus({ tone: "error", message: "Görsel çok büyük (en fazla 1.5 MB)." });
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Dosya okunamadı."));
      reader.readAsDataURL(file);
    }).catch(() => "");
    if (!dataUrl) {
      setStatus({ tone: "error", message: "Görsel okunamadı." });
      return;
    }
    try {
      const current = readContent();
      current.images[slot] = dataUrl;
      writeContent(current);
      frameRef.current?.contentWindow?.postMessage(
        { source: "cms-admin", type: "image-saved", slot, url: dataUrl },
        "*",
      );
      setStatus({ tone: "ok", message: "Görsel bu tarayıcıda güncellendi." });
    } catch {
      setStatus({ tone: "error", message: "Tarayıcı deposu dolu, görsel kaydedilemedi." });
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
      setStatus({ tone: "ok", message: "Değişiklikler bu tarayıcıda kaydedildi." });
    } catch {
      setStatus({ tone: "error", message: "Kaydedilemedi." });
    }
  }

  function handleReset() {
    if (!window.confirm("Bu tarayıcıdaki tüm değişiklikler silinsin mi?")) return;
    window.localStorage.removeItem(CONTENT_KEY);
    setDirty({});
    setStatus({ tone: "ok", message: "Orijinal içerik geri yüklendi." });
    frameRef.current?.contentWindow?.location.reload();
  }

  function switchTo(next: { page?: string; lang?: string }) {
    if (dirtyCount && !window.confirm("Kaydedilmemiş değişiklikler var. Devam edilsin mi?")) return;
    setDirty({});
    if (next.page) setPage(next.page);
    if (next.lang) setLang(next.lang);
  }

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-muted">
      <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card px-3 py-3 sm:px-4 lg:flex lg:flex-wrap">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 text-sm font-semibold text-card-foreground">İçerik Yönetimi</span>
          <Button type="button" size="sm" onClick={() => setShowAppts(true)}>Appointments</Button>
          {showAppts ? <AppointmentsPanel onClose={() => setShowAppts(false)} /> : null}
          <select
            aria-label="Düzenlenecek sayfa"
            value={page}
            onChange={(e) => switchTo({ page: e.target.value })}
            className="min-w-0 max-w-48 rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground"
          >
            {PAGES.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex shrink-0 overflow-hidden rounded-md border border-input">
          {(
            [
              ["ar", "العربية"],
              ["en", "English"],
              ["fr", "Français"],
              ["de", "Deutsch"],
              ["tr", "Türkçe"],
            ] as const
          ).map(([code, label]) => (
            <Button
              key={code}
              type="button"
              variant={lang === code ? "default" : "ghost"}
              size="sm"
              onClick={() => switchTo({ lang: code })}
              className="rounded-none px-2.5"
            >
              {label}
            </Button>
          ))}
        </div>

        <span className="col-span-2 min-w-0 text-xs text-muted-foreground lg:col-auto">
          Çerçeveli metni yerinde düzenleyin; görsele tıklayıp değiştirin. Değişiklikler bu
          tarayıcıda saklanır.
        </span>

        <div className="col-span-2 flex min-w-0 flex-wrap items-center justify-end gap-2 lg:col-auto lg:ml-auto">
          {status.message ? (
            <span
              className={
                "text-xs " +
                (status.tone === "error" ? "text-destructive" : "text-muted-foreground")
              }
            >
              {status.message}
            </span>
          ) : null}
          <Button
            type="button"
            onClick={handleSave}
            disabled={!dirtyCount || status.tone === "busy"}
            size="sm"
          >
            <Save aria-hidden="true" />
            Kaydet{dirtyCount ? ` (${dirtyCount})` : ""}
          </Button>
          <Button type="button" onClick={handleReset} variant="ghost" size="sm">
            <RotateCcw aria-hidden="true" />
            Sıfırla
          </Button>
          <a
            href={`/${page}.html`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <ExternalLink className="size-4" aria-hidden="true" />
            Siteyi gör
          </a>
          <Button
            type="button"
            onClick={onSignOut}
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
          >
            <LogOut aria-hidden="true" />
            Çıkış
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <iframe
          ref={frameRef}
          key={frameSrc}
          src={frameSrc}
          title="Site önizleme"
          className="min-h-0 min-w-0 flex-1 border-0 bg-background"
        />
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-l border-border bg-card p-3 md:block">
          <h2 className="mb-2 text-sm font-semibold text-card-foreground">
            Görseller ({images.length})
          </h2>
          <p className="mb-3 text-xs text-muted-foreground">
            Değiştirmek istediğiniz görselde "Değiştir"e basın.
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
                  title="Sayfada göster"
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
                  Değiştir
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
