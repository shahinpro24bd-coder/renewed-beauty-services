const TARGET = "https://drfatemamirza.vercel.app/api/content";
export const onRequest = async ({ request }) => {
  const init = { method: request.method, headers: { "Content-Type": "application/json", "x-admin-key": request.headers.get("x-admin-key") ?? "" } };
  if (request.method !== "GET") init.body = await request.text();
  const r = await fetch(TARGET, init);
  return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};
