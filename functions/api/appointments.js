// Cloudflare Pages Function: proxy to the main (Vercel) appointments API so
// both hosts share ONE booking list in admin.
const TARGET = "https://drfatemamirza.vercel.app/api/appointments";
async function proxy(request) {
  const init = { method: request.method, headers: { "Content-Type": "application/json", "x-admin-key": request.headers.get("x-admin-key") ?? (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "") } };
  if (request.method !== "GET") init.body = await request.text();
  const r = await fetch(TARGET, init);
  return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
}
export const onRequestGet = ({ request }) => proxy(request);
export const onRequestPost = ({ request }) => proxy(request);
export const onRequestPatch = ({ request }) => proxy(request);
export const onRequestDelete = ({ request }) => proxy(request);
