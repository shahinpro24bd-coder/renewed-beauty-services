import { createFileRoute } from "@tanstack/react-router";
import { put, list, del } from "@vercel/blob";

/** Appointments booked by the AI chatbot, stored in Vercel Blob.
 *  POST: create (used by /api/chat server-side and direct form posts)
 *  GET: list for admin (requires x-admin-key header matching env) */

const BLOB_API = "https://blob.vercel-storage.com";

async function blobPut(pathname: string, body: string) {
  return put(pathname, body, { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 0 });
}

async function blobList() {
  const { blobs } = await list({ prefix: "appointments/", limit: 200 });
  return blobs as { url: string; pathname: string; uploadedAt: string }[];
}

export async function saveAppointment(a: Record<string, string>) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const record = { id, ...a, status: "pending", createdAt: new Date().toISOString() };
  await blobPut(`appointments/${id}.json`, JSON.stringify(record));
  return record;
}

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type, x-admin-key, Authorization", "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS" };
export const Route = createFileRoute("/api/appointments")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        try {
          const d: any = await request.json();
          const name = String(d.name ?? "").slice(0, 120).trim();
          const phone = String(d.phone ?? "").slice(0, 40).trim();
          if (!name || phone.replace(/\D/g, "").length < 7)
            return Response.json({ ok: false, error: "name and phone required" }, { status: 400 });
          const record = await saveAppointment({
            name, phone,
            chamber: String(d.chamber ?? "").slice(0, 160),
            day: String(d.day ?? "").slice(0, 80),
            problem: String(d.problem ?? "").slice(0, 500),
            source: String(d.source ?? "chatbot").slice(0, 40),
          });
          return Response.json({ ok: true, id: record.id }, { headers: CORS });
        } catch (e:any) {
          return Response.json({ ok: false, error: String(e?.message ?? e).slice(0,300) }, { status: 500 });
        }
      },
      PATCH: async ({ request }) => {
        const key = request.headers.get("x-admin-key") ?? "";
        if (!process.env["APPOINTMENTS_ADMIN_KEY"] || key !== process.env["APPOINTMENTS_ADMIN_KEY"])
          return Response.json({ ok: false }, { status: 401 });
        try {
          const d: any = await request.json();
          const id = String(d.id ?? "").replace(/[^a-z0-9]/gi, "");
          const status = ["pending","confirmed","done","cancelled"].includes(d.status) ? d.status : "pending";
          const blobs = await blobList();
          const b = blobs.find((x) => x.pathname === `appointments/${id}.json`);
          if (!b) return Response.json({ ok: false }, { status: 404 });
          const r = await fetch(b.url, { headers: { authorization: `Bearer ${process.env["BLOB_READ_WRITE_TOKEN"]}` } });
          const rec = await r.json();
          rec.status = status;
          await blobPut(`appointments/${id}.json`, JSON.stringify(rec));
          return Response.json({ ok: true }, { headers: CORS });
        } catch (e:any) { return Response.json({ ok: false, error: String(e?.message ?? e).slice(0,200) }, { status: 500 }); }
      },
      DELETE: async ({ request }) => {
        const key = request.headers.get("x-admin-key") ?? "";
        if (!process.env["APPOINTMENTS_ADMIN_KEY"] || key !== process.env["APPOINTMENTS_ADMIN_KEY"])
          return Response.json({ ok: false }, { status: 401 });
        try {
          const d: any = await request.json();
          const id = String(d.id ?? "").replace(/[^a-z0-9]/gi, "");
          const blobs = await blobList();
          const b = blobs.find((x) => x.pathname === `appointments/${id}.json`);
          if (b) await del(b.url);
          return Response.json({ ok: true }, { headers: CORS });
        } catch (e:any) { return Response.json({ ok: false, error: String(e?.message ?? e).slice(0,200) }, { status: 500 }); }
      },
      GET: async ({ request }) => {
        const key = request.headers.get("x-admin-key") ?? "";
        if (!process.env["APPOINTMENTS_ADMIN_KEY"] || key !== process.env["APPOINTMENTS_ADMIN_KEY"])
          return Response.json({ ok: false }, { status: 401 });
        try {
          const blobs = await blobList();
          const items = await Promise.all(
            blobs.map(async (b) => {
              try { const r = await fetch(b.url, { headers: { authorization: `Bearer ${process.env["BLOB_READ_WRITE_TOKEN"]}` } }); return await r.json(); }
              catch { return null; }
            }),
          );
          const list = items.filter(Boolean).sort((x: any, y: any) =>
            String(y.createdAt).localeCompare(String(x.createdAt)));
          return Response.json({ ok: true, appointments: list }, { headers: CORS });
        } catch {
          return Response.json({ ok: false, appointments: [] }, { status: 500 });
        }
      },
    },
  },
});
