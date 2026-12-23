// Cloudflare Pages chat endpoint.
// Direct Gemini calls from Pages hung indefinitely (>70s measured
// 2026-12-23), so proxy to the Vercel chat API — the same shared-backend
// pattern already used for appointments and content — with a hard
// timeout so visitors never wait on a dead request.
const TARGET = "https://drfatemamirza.vercel.app/api/chat";
const json = (b, st = 200) =>
  new Response(JSON.stringify(b), {
    status: st,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export async function onRequestGet() {
  return json({ ok: true });
}

export async function onRequestPost({ request }) {
  try {
    const body = await request.text();
    const r = await fetch(TARGET, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: AbortSignal.timeout(15000),
    });
    return new Response(r.body, {
      status: r.status,
      headers: {
        "Content-Type": r.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
      },
    });
  } catch {
    return json({ a: "", fallback: true });
  }
}
