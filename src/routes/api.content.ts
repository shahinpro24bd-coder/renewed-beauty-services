import { createFileRoute } from "@tanstack/react-router";
import { put, list } from "@vercel/blob";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type, x-admin-key, Authorization", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
async function readOverrides() {
  try {
    const { blobs } = await list({ prefix: "content/overrides.json", limit: 1 });
    if (!blobs.length) return { langs: {}, images: {} };
    const r = await fetch(blobs[0].url, { headers: { authorization: `Bearer ${process.env["BLOB_READ_WRITE_TOKEN"]}` } });
    return await r.json();
  } catch { return { langs: {}, images: {} }; }
}
export const Route = createFileRoute("/api/content")({
  server: { handlers: {
    OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
    GET: async () => Response.json(await readOverrides(), { headers: { ...CORS, "Cache-Control": "no-store" } }),
    POST: async ({ request }) => {
      const key = request.headers.get("x-admin-key") ?? (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
      if (!process.env["APPOINTMENTS_ADMIN_KEY"] || key !== process.env["APPOINTMENTS_ADMIN_KEY"])
        return Response.json({ ok: false }, { status: 401, headers: CORS });
      try {
        const d: any = await request.json();
        const current: any = await readOverrides();
        if (d.reset) { await put("content/overrides.json", JSON.stringify({ langs: {}, images: {} }), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 0 }); return Response.json({ ok: true }, { headers: CORS }); }
        current.langs = current.langs ?? {}; current.images = current.images ?? {};
        for (const [lang, texts] of Object.entries(d.langs ?? {})) current.langs[lang] = { ...(current.langs[lang] ?? {}), ...(texts as object) };
        Object.assign(current.images, d.images ?? {});
        await put("content/overrides.json", JSON.stringify(current), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 0 });
        return Response.json({ ok: true }, { headers: CORS });
      } catch (e: any) { return Response.json({ ok: false, error: String(e?.message ?? e).slice(0, 200) }, { status: 500, headers: CORS }); }
    },
  } },
});
