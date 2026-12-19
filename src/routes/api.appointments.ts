import { createFileRoute } from "@tanstack/react-router";

/** Appointments booked by the AI chatbot, stored in Vercel Blob.
 *  POST: create (used by /api/chat server-side and direct form posts)
 *  GET: list for admin (requires x-admin-key header matching env) */

const BLOB_API = "https://blob.vercel-storage.com";

async function blobPut(pathname: string, body: string) {
  const token = process.env["BLOB_READ_WRITE_TOKEN"];
  if (!token) throw new Error("no blob token");
  const r = await fetch(`${BLOB_API}/?pathname=${encodeURIComponent(pathname)}&access=private`, {
    method: "PUT",
    headers: {
      authorization: `Bearer ${token}`,
      "x-api-version": "10",
      access: "private",
      "x-allow-overwrite": "1",
      "x-content-type": "application/json",
      "x-add-random-suffix": "0",
      "x-cache-control-max-age": "0",
    },
    body,
  });
  if (!r.ok) throw new Error("blob put " + r.status + " " + (await r.text()).slice(0,300));
  return r.json();
}

async function blobList() {
  const token = process.env["BLOB_READ_WRITE_TOKEN"];
  if (!token) throw new Error("no blob token");
  const r = await fetch(`${BLOB_API}/?prefix=appointments/&limit=200`, {
    headers: { authorization: `Bearer ${token}`, "x-api-version": "10" },
  });
  if (!r.ok) throw new Error("blob list " + r.status);
  const j: any = await r.json();
  return (j.blobs ?? []) as { url: string; pathname: string; uploadedAt: string }[];
}

export async function saveAppointment(a: Record<string, string>) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const record = { id, ...a, status: "pending", createdAt: new Date().toISOString() };
  await blobPut(`appointments/${id}.json`, JSON.stringify(record));
  return record;
}

export const Route = createFileRoute("/api/appointments")({
  server: {
    handlers: {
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
          return Response.json({ ok: true, id: record.id });
        } catch (e:any) {
          return Response.json({ ok: false, error: String(e?.message ?? e).slice(0,300) }, { status: 500 });
        }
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
          return Response.json({ ok: true, appointments: list });
        } catch {
          return Response.json({ ok: false, appointments: [] }, { status: 500 });
        }
      },
    },
  },
});
