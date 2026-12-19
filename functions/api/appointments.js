const TARGET = "https://drfatemamirza.vercel.app/api/appointments";
async function proxy(request) {
  const key = request.headers.get("x-admin-key") ?? (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const init = { method: request.method, headers: { "Content-Type": "application/json", "x-admin-key": key, "User-Agent": "Mozilla/5.0" } };
  if (request.method !== "GET") init.body = await request.text();
  const r = await fetch(TARGET, init);
  const text = await r.text();
  if (!r.ok) return new Response(JSON.stringify({ ok: false, upstream: r.status, keyLen: key.length, body: text.slice(0,120) }), { status: r.status, headers: { "Content-Type": "application/json" } });
  return new Response(text, { status: r.status, headers: { "Content-Type": "application/json" } });
}
export const onRequestGet = ({ request }) => proxy(request);
export const onRequestPost = ({ request }) => proxy(request);
export const onRequestPatch = ({ request }) => proxy(request);
export const onRequestDelete = ({ request }) => proxy(request);
