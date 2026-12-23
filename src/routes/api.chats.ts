import { createFileRoute } from "@tanstack/react-router";
import { put, list, del } from "@vercel/blob";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const FIVE_DAYS = 5 * 24 * 60 * 60 * 1000;
async function cleanup() {
  try {
    const { blobs } = await list({ prefix: "chats/", limit: 100 });
    for (const b of blobs) if (Date.now() - new Date(b.uploadedAt).getTime() > FIVE_DAYS) await del(b.url);
  } catch {}
}
export const Route = createFileRoute("/api/chats")({
  server: { handlers: {
    OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
    GET: async () => { await cleanup(); return Response.json({ ok: true }, { headers: CORS }); },
    POST: async ({ request }) => {
      try {
        const d: any = await request.json();
        const id = String(d.deviceId || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 64);
        if (!id) return Response.json({ ok: false }, { status: 400, headers: CORS });
        await cleanup();
        await put(`chats/${id}.json`, JSON.stringify({ deviceId: id, updatedAt: Date.now(), history: (d.history || []).slice(-60) }),
          { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 0 });
        return Response.json({ ok: true }, { headers: CORS });
      } catch (e: any) { return Response.json({ ok: false, error: String(e?.message ?? e).slice(0, 150) }, { status: 500, headers: CORS }); }
    },
  } },
});
