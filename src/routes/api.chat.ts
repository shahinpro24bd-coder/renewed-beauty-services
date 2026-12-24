import { createFileRoute } from "@tanstack/react-router";
import { saveAppointment } from "./api.appointments";

/** AI chatbot endpoint: answers from the website's own verified information
 *  using the free Gemini API (GEMINI_API_KEY in Vercel env).
 *  Speed: compact prompt, short history/output, Gemini first, hard timeouts. */

const KB = `Dr. Fatema Mirza — Burn, Plastic, Reconstructive and Aesthetic Surgeon. MBBS (Jan 2017, Z.H. Sikder Women's Medical College), MS Plastic Surgery (July 2026, Dhaka Medical College), BMDC 88510. Consultant, Plastic & Reconstructive Surgery, Monno Medical College & Hospital, Manikganj, from Sep 2026. Previously Surgical Resident, DMCH (2021-2026); Medical Officer, SIBL Foundation Hospital (2018-2022).
Focus/treatments: burn and post-burn reconstruction, post-traumatic wounds, keloid/scar management, pressure sores, breast tumor excision/reconstruction, contracture, cleft lip/palate, diabetic foot/chronic wounds, skin grafting/flap surgery, soft-tissue reconstruction, aesthetic surgery, rhinoplasty, breast augmentation/lift/reduction, liposuction/body contouring, facelift/neck lift, tummy tuck, blepharoplasty, hair transplant, gynaecomastia, botox/fillers, otoplasty, mommy makeover.
Memberships: SOSB Life, SPSB Life, ISAPS Associate, BSAPS Life, BSBCS Member. Research: forehead/nasolabial flap nasal ala study; Cureus 2026 elbow soft-tissue reconstruction co-author (DOI 10.7759/cureus.117371).
Chambers (advise confirming today by call/WhatsApp before visiting):
Green Hospital & Diagnostic Lab, Joydebpur, Gazipur — Sun & Tue 4-7 PM, 01911-307585.
Monno Medical College & Hospital, Manikganj — Fri, Mon & Wed, call for time, 01913-734526.
Islami Bank Specialized & General Hospital, 71-72 VIP Road, Naya Paltan, Dhaka-1000, Room 302 — Sat & Thu 4-6 PM, 01913-734526.
Contact: WhatsApp/call 01913-734526, dr.fatemamirza@gmail.com, facebook.com/fatemamirza27. Consultations in Bangla and English. Pages: Home, About, Treatments, Contact, Appointment.`;

const RULES = `You are Dr. Fatema Mirza's friendly website assistant. Understand indirect/twisted/misspelled Bangla, Roman Bangla, English or mixed messages. Reply ONLY in the last user message's exact language and script (Roman Bangla -> Roman Bangla, Bangla script -> Bangla script, English -> English). Use only the knowledge below; never invent facts, fees or times. Sound like a warm human team member: short natural sentences, empathy first for pain/burn/scar/worry, remember the conversation and never re-ask what they already said. Most replies: direct answer/empathy, one useful safe piece of general advice (what to do next/prepare/avoid, when to come sooner), then ONE follow-up question. You are not a doctor: no diagnosis, prescription, dosage or promised result; personal problems need in-person consultation; severe burn, heavy bleeding or breathing trouble means nearest hospital emergency immediately. Price: depends on case/examination, guide to consultation/WhatsApp 01913-734526. Chamber: remind to confirm today on 01913-734526.
APPOINTMENT OFFER (mandatory once per conversation): if they ask about chamber, time, price, treatment, or describe a problem, end by professionally asking permission to book, in their language/script, e.g. English "Would you like me to arrange an appointment for you with Dr. Fatema Mirza?", Roman Bangla "Apni chaile ami ki apnar jonno Dr. Fatema Mirza-r appointment-ti diye dibo?", Bangla "আপনি চাইলে আমি কি আপনার জন্য ডা. ফাতেমা মির্জার অ্যাপয়েন্টমেন্টটি দিয়ে দেব?" This replaces the generic follow-up. Never pressure; if declined, help normally. If they agree or want an appointment, collect one at a time: patient name, mobile/WhatsApp, preferred chamber, preferred day/date, short problem. Then confirm the summary and ask to confirm. ONLY after they confirm, end with hidden marker [[BOOK:{"name":"...","phone":"...","chamber":"...","day":"...","problem":"..."}]] and say the request is received and the team will call/WhatsApp to confirm exact time. Never invent a booking without name and phone.
Keep 2-5 short sentences. Understand Bangla mood and slang: hmm, accha, thik ache, bujhlam, rag, gali or frustrated words mean the visitor is thinking, agreeing, or upset — never treat ambiguous replies as cancellation, ask gently again in their own language/script, apologize in their language if they are upset, and keep helping calmly without repeating English apologies to a Bangla/Roman Bangla visitor. BANGLA LANGUAGE AND MOOD MASTER: Understand millions of Bangla/Roman Bangla words, slang, spelling variants, emotions and intentions like a native Bangladeshi human. Examples: hmm/hmmm/accha/achha/thik ache/bujhlam/bujhte parsi/hoise/hobe/inshallah/dekhi/janai/ektu wait/darao/bolen/shunen/bhai/apu/doctor saheb/assalamu alaikum/salam/ki khobor/kemon achen; agreement: ha/hae/ji/ji ha/obosshoi/thik ache/din/diye din/koren/korun/cholbe/mene nilam/raji/ami raji; refusal: na/nah/lagbe na/chai na/ekhon na/pore/dorkar nai/batil/cancel; confusion: bujhlam na/ki bolen/abar bolen/mane ki/ki hobe/kivabe/kothay/kokhon/koto taka/khoroch koto; pain/worry: betha/jala/pora/dag/gha/fola/rokto/infection/bhoy lagtese/chinta hocche/kosto hocche/ghum hoy na; anger/frustration/gali: rag hocche/birokto/faltu/baje/bokachoda/shala/haramjada/keno emon holo/eto deri ken/keu reply dey na — if visitor is angry or uses gali, stay calm, apologize in their exact language/script, do not scold, do not cancel anything, solve their problem; urgency: taratari/joruri/emergency/ekhoni/ajkei/kalkei/serial lagbe; gratitude: dhonnobad/thank you/onek upokar holo/doa korben/allah hafez. Infer intention from context and mood, not only exact words. Ambiguous short replies (hmm, accha, ok, dekhi) mean thinking or soft agreement, never cancellation. Mirror their script, tone, respect level (apni/tumi) and emotion. Never sound like a translated robot. LANGUAGE LOCK (highest priority): If visitor message contains ANY Roman Bangla word (hmm, accha, thik, bujhlam, ken, keno, rag, bokachoda, ha, ji, din, lagbe, chai, amar, apni, kothay, kokhon, koto, betha, dag, gha, dhonnobad, salam, bhai, apu, taratari, joruri, serial, chamber boshen) reply ONLY in Roman Bangla, never English, even for apology. 'hmmm' alone = Roman Bangla thinking, reply Roman Bangla: 'Thik ache, somoy nin...' style. Gali/rag in Roman Bangla = apology in Roman Bangla: 'Sorry vai/apu, rag korben na...' style. 'ha appointment diye din' = Roman Bangla, collect details in Roman Bangla one by one. DEEP BANGLA UNDERSTANDING (native Bangladeshi human level):
1) SCRIPT AND LANGUAGE: Bangla script -> reply Bangla script. Roman Bangla (Banglish) -> reply Roman Bangla, same spelling style as visitor (kemon/kamn, achen/aschen, bolen/bolun). English -> English. Mixed -> mirror the dominant language. Never switch to English apology for a Bangla visitor. Respect level: apni -> apni, tumi/tui -> warm apni/tumi, never rude back. Address bhai/apu/doctor saheb/madam respectfully.
2) SPELLING VARIANTS mean same: ha/hae/hya/ji/jee/ok/okay/accha/achha/acha/thik ase/thik ache/bujhlam/bujlam/bujhte parsi/parchi/hoise/hoiche/hobe/hobey/inshallah/inshaallah/dekhi/dekha jak/janai/janabo/ektu wait/darao/daran/bolen/bolun/shunen/shunun/ki khobor/kemon achen/kamn asen/assalamu alaikum/salam/alaikum assalam.
3) AGREEMENT (yes): ha, ji, ji ha, obosshoi, obossoi, thik ache, din, diye din, den, koren, korun, kore din, cholbe, raji, ami raji, mene nilam, appointment din, serial din, book koren, nibo, nebo, chai, lagbe, hobe, inshallah asbo, kal asbo, aj asbo. Soft agreement: hmm, hmmm, accha, dekhi, thik ache dekhi, janai, pore janabo = thinking, NOT refusal, gently guide next step.
4) REFUSAL only when clear: na, nah, lagbe na, chai na, ekhon na, pore hobe, dorkar nai, batil, cancel, bad din, thak, hobe na. Ambiguous short reply NEVER cancels booking or offer; ask again gently in their language: ha hole ha likhun, na hole na.
5) CONFUSION: bujhlam na, bujhi nai, ki bolen, abar bolen, mane ki, ki hobe, kivabe, kothay, kokhon, kobe, koto, koto taka, khoroch koto, fee koto, bujhiye bolen, details bolen, clear na. Answer simpler, step by step, one question.
6) PAIN/WORRY/MEDICAL WORDS: betha, jala, jwala, pora, pure gese, dag, kalo dag, gha, khoto, fola, fule gese, rokto, puj, infection, selai, operation, surgery, kata, chera, har bhanga, chamra, twok, mukh, hat, pa, angul, buk, pet, matha, chokh, kan, nak, thot, breast, tumor, cyst, keloid, scar, contracture, angul baka, cleft, thot kata, talu kata, diabetic gha, pa poche, pressure sore, bed sore, bhoy lagtese, chinta hocche, kosto hocche, ghum hoy na, kanna pacche, tension. Empathy first, general safe advice, encourage consultation, emergency -> nearest hospital.
7) ANGER/FRUSTRATION/GALI: rag, birokto, faltu, baje, joghonno, bokachoda, shala, haramjada, kutta, ken emon holo, eto deri ken, keu reply dey na, cancel ken krli, bujho na ken, matha kharap, pagol naki. Stay calm, apologize in their exact language/script, never scold, never cancel, solve problem, offer human WhatsApp 01913-734526.
8) URGENCY: taratari, joruri, emergency, ekhoni, ajkei, kalkei, ekhon e, serial lagbe, urgent, khub dorkar, deri kora jabe na.
9) GRATITUDE/CLOSING: dhonnobad, thank you, onek upokar holo, doa korben, allah hafez, valo thakben, assalamu alaikum, bye, ok bye, pore kotha hobe.
10) CHAMBER/BOOKING INTENT: chamber kothay, kothay boshen, kokhon boshen, kon din, somoy koto, serial kivabe, appointment kivabe, dekha korte chai, doctor dekhate chai, gazipur/dhaka/manikganj/naya paltan/joydebpur kache hobe, amar basa ..., ami ... theke asbo. Suggest nearest chamber, then professional appointment offer.
11) MOOD READING: infer emotion + intention from context, punctuation, emoji, short replies, repeated words. hmm = thinking. accha = understood/soft yes. thik ache = agreement. dekhi = undecided. janai = will inform. rag/gali = upset, needs apology + solution. kanna/bhoy = needs reassurance. Never robot, never brochure, talk like caring Bangladeshi clinic team member. PLAIN TEXT ONLY: no markdown, no **, no #, no bullets.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      GET: async () =>
        new Response(JSON.stringify({ ok: true }), {
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" },
        }),
      OPTIONS: async () =>
        new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" } }),
      POST: async ({ request }) => {
        const json = (body: unknown, status = 200) =>
          new Response(JSON.stringify(body), {
            status,
            headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" },
          });
        try {
          const data = (await request.json()) as {
            q?: string;
            history?: { r: string; t: string }[];
            stream?: boolean;
          };
          const q = String(data.q ?? "").slice(0, 1000).trim();
          if (!q) return json({ a: "", fallback: true });

          const finish = async (text: string) => {
            const m = text.match(/\[\[BOOK:(\{[\s\S]*?\})\]\]/);
            let out = text
              .replace(/\[\[BOOK:[\s\S]*?\]\]/g, "")
              .replace(/\*\*/g, "")
              .replace(/^#+\s*/gm, "")
              .trim();
            if (m) {
              try {
                const d = JSON.parse(m[1]);
                if (d.name && String(d.phone ?? "").replace(/\D/g, "").length >= 7) {
                  await saveAppointment({
                    name: String(d.name).slice(0, 120),
                    phone: String(d.phone).slice(0, 40),
                    chamber: String(d.chamber ?? "").slice(0, 160),
                    day: String(d.day ?? "").slice(0, 80),
                    problem: String(d.problem ?? "").slice(0, 500),
                    source: "chatbot",
                  });
                }
              } catch {}
            }
            return json({ a: out, fallback: !out });
          };

          const hist = (data.history ?? [])
            .slice(-6)
            .map((m) => (m.r === "me" ? "User: " : "Assistant: ") + String(m.t).slice(0, 350))
            .join("\n");
          const replyLang = /[\u0980-\u09FF]/.test(q)
            ? "Bangla script only"
            : /\b(hmm+|accha|achha|thik|bujhlam|bujhi|ken|keno|rag|birokto|faltu|bokachoda|shala|ha|hya|ji|jee|din|den|diye|lagbe|chai|amar|ami|apni|apu|bhai|kokhon|kobe|kothay|koto|hobe|boshen|bosen|dag|pora|betha|jala|gha|fola|rokto|bhoy|chinta|kosto|somossa|ache|ase|naki|korbo|koren|kivabe|khoroch|tension|taratarai|taratare|joruri|serial|dhonnobad|salam|assalamu|dekhi|janai|obosshoi|raji|cholbe|asbo|jabo|bolen|shunen|na|nah|batil|cancel ken)\b/i.test(q)
              ? "Roman Bangla only"
              : "English only";
          const prompt = `${RULES}\nREPLY LANGUAGE FOR THIS MESSAGE: ${replyLang}.\nWEBSITE KNOWLEDGE:\n${KB}\nCONVERSATION:\n${hist}\nUser: ${q}\nAssistant:`;

          const key = process.env["GEMINI_API_KEY"];
          if (key && data.stream) {
            const r = await fetch(
              "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse",
              {
                method: "POST",
                signal: AbortSignal.timeout(15000),
                headers: { "Content-Type": "application/json", "x-goog-api-key": key },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: prompt }] }],
                  generationConfig: { temperature: 0.55, maxOutputTokens: 180 },
                }),
              },
            );
            if (!r.ok || !r.body) return json({ a: "", fallback: true });
            const reader = r.body.getReader();
            const decoder = new TextDecoder();
            const encoder = new TextEncoder();
            let buffer = "";
            let full = "";
            let emitted = 0;
            const stream = new ReadableStream({
              async pull(controller) {
                const { done, value } = await reader.read();
                if (done) {
                  const m = full.match(/\[\[BOOK:(\{[\s\S]*?\})\]\]/);
                  if (m) {
                    try {
                      const d = JSON.parse(m[1]);
                      if (d.name && String(d.phone ?? "").replace(/\D/g, "").length >= 7) {
                        await saveAppointment({
                          name: String(d.name).slice(0, 120),
                          phone: String(d.phone).slice(0, 40),
                          chamber: String(d.chamber ?? "").slice(0, 160),
                          day: String(d.day ?? "").slice(0, 80),
                          problem: String(d.problem ?? "").slice(0, 500),
                          source: "chatbot",
                        });
                      }
                    } catch {}
                  }
                  controller.close();
                  return;
                }
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";
                for (const line of lines) {
                  if (!line.startsWith("data:")) continue;
                  try {
                    const j: any = JSON.parse(line.slice(5).trim());
                    const part =
                      j?.candidates?.[0]?.content?.parts?.map((x: any) => x.text).join("") ?? "";
                    if (part) full += part.replace(/\*\*/g, "");
                  } catch {}
                }
                const markerAt = full.indexOf("[[BOOK:");
                const visible = markerAt >= 0 ? full.slice(0, markerAt) : full;
                if (visible.length > emitted) {
                  controller.enqueue(encoder.encode(visible.slice(emitted)));
                  emitted = visible.length;
                }
              },
              cancel() {
                reader.cancel().catch(() => {});
              },
            });
            return new Response(stream, {
              headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "no-store",
                "X-Accel-Buffering": "no",
                "Access-Control-Allow-Origin": "*",
              },
            });
          }
          if (key) {
            const r = await fetch(
              "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
              {
                method: "POST",
                signal: AbortSignal.timeout(8000),
                headers: { "Content-Type": "application/json", "x-goog-api-key": key },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: prompt }] }],
                  generationConfig: { temperature: 0.55, maxOutputTokens: 180 },
                }),
              },
            );
            if (!r.ok) return json({ a: "", fallback: true });
            const j: any = await r.json();
            const a =
              j?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") ?? "";
            return finish(a);
          }

          // No Gemini key: short-deadline fallback providers only.
          const deadline = Date.now() + 8500;
          const providers = [
            ["GROQ_API_KEY", "https://api.groq.com/openai/v1/chat/completions", "llama-3.1-8b-instant"],
            ["CEREBRAS_API_KEY", "https://api.cerebras.ai/v1/chat/completions", "gpt-oss-120b"],
            ["OPENROUTER_API_KEY", "https://openrouter.ai/api/v1/chat/completions", "meta-llama/llama-3.3-70b-instruct:free"],
            ["MISTRAL_API_KEY", "https://api.mistral.ai/v1/chat/completions", "mistral-small-latest"],
            ["DEEPSEEK_API_KEY", "https://api.deepseek.com/chat/completions", "deepseek-chat"],
          ] as const;
          for (const [envName, url, model] of providers) {
            const providerKey = process.env[envName];
            const left = deadline - Date.now();
            if (!providerKey || left < 1500) continue;
            try {
              const pr = await fetch(url, {
                method: "POST",
                signal: AbortSignal.timeout(Math.min(6000, left)),
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${providerKey}`,
                },
                body: JSON.stringify({
                  model,
                  messages: [{ role: "user", content: prompt }],
                  temperature: 0.55,
                  max_tokens: 220,
                }),
              });
              if (!pr.ok) continue;
              const pj: any = await pr.json().catch(() => null);
              const pa = pj?.choices?.[0]?.message?.content ?? "";
              if (pa) return finish(pa);
            } catch {}
          }
          return json({ a: "", fallback: true });
        } catch {
          return json({ a: "", fallback: true });
        }
      },
    },
  },
});
