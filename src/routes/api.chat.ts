import { createFileRoute } from "@tanstack/react-router";
import { saveAppointment } from "./api.appointments";

/** AI chatbot endpoint: answers from the website's own verified information
 *  using the free Gemini API (GEMINI_API_KEY in Vercel env). */

const KB = `Dr. Fatema Mirza — Burn, Plastic, Reconstructive and Aesthetic Surgeon. MBBS (January 2017, Z.H. Sikder Women's Medical College; internship June 2017-May 2018), MS in Plastic Surgery (July 2026, Dhaka Medical College). BMDC Registration No. 88510. Consultant, Department of Plastic & Reconstructive Surgery, Monno Medical College & Hospital, Manikganj, from September 2026. Previously Surgical Resident at Dhaka Medical College & Hospital (2021-2026) and Medical Officer at SIBL Foundation Hospital, Dhaka (2018-2022).
Special focus: burn treatment and post-burn reconstruction, post-traumatic wound management, keloid and scar management, pressure sore treatment, breast tumor excision and reconstruction, contracture treatment, cleft surgery (cleft lip and palate), diabetic foot and chronic wound management, scar management, burn treatment, post-traumatic wound management, keloid and scar management, pressure sore treatment, breast tumor excision and reconstruction, contracture treatment, skin grafting and flap surgery, soft-tissue reconstruction, and aesthetic surgery.
Treatments on the website include: rhinoplasty, breast augmentation, liposuction and body contouring, facelift and neck lift, tummy tuck, blepharoplasty (eyelid surgery), breast lift and reduction, hair transplant, gynaecomastia surgery, botox and dermal fillers, otoplasty, mommy makeover, burn treatment and post-burn reconstruction, post-traumatic wound management, keloid and scar management, pressure sore treatment, breast tumor excision and reconstruction, contracture treatment, cleft surgery, diabetic foot and chronic wound care, scar management, skin grafting and flap surgery.
Professional memberships: SOSB Life Member (Society of Surgeons of Bangladesh), SPSB Life Member (Society of Plastic Surgeons of Bangladesh), ISAPS Associate Member (International Society of Aesthetic Plastic Surgery), BSAPS Life Member (Bangladesh Society of Aesthetic Plastic Surgery), BSBCS Member (Bangladesh Society for Breast Cancer Study).
Research: paramedian forehead flap and nasolabial flap for nasal ala reconstruction (comparative multicentre study, Bangladesh); co-author of a 2026 Cureus paper on soft-tissue reconstruction around the elbow (DOI 10.7759/cureus.117371).
Chambers (always advise confirming today's chamber by call/WhatsApp before visiting, as days and times can change):
1) 2) Green Hospital & Diagnostic Lab, Joydebpur, Gazipur — Sunday and Tuesday 4:00-7:00 PM, phone 01911-307585.
3) Monno Medical College & Hospital, Manikganj — Friday, Monday and Wednesday, call to confirm time, phone 01913-734526.
4) Islami Bank Specialized & General Hospital, 71-72 VIP Road, Naya Paltan, Dhaka-1000, Room 302 — Saturday and Thursday 4:00-6:00 PM, phone 01913-734526.
Contact: WhatsApp/call 01913-734526 (https://wa.me/8801913734526), email dr.fatemamirza@gmail.com, Facebook facebook.com/fatemamirza27. Appointment can be booked by phone, WhatsApp or email. Consultations in Bangla and English. Website pages: Home, About, Treatments, Contact, Appointment.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const json = (body: unknown, status = 200) =>
          new Response(JSON.stringify(body), {
            status,
            headers: { "Content-Type": "application/json" },
          });
        try {
          const data = (await request.json()) as {
            q?: string;
            history?: { r: string; t: string }[];
          };
          const q = String(data.q ?? "").slice(0, 1000).trim();
          if (!q) return json({ a: "", fallback: true });
          const deepseekKey = process.env["DEEPSEEK_API_KEY"];
          const sambaKey = process.env["SAMBANOVA_API_KEY"];
          const deepinfraKey = process.env["DEEPINFRA_TOKEN"];
          const fireworksKey = process.env["FIREWORKS_API_KEY"];
          const novitaKey = process.env["NOVITA_API_KEY"];
          const togetherKey = process.env["TOGETHER_API_KEY"];
          const mistralKey = process.env["MISTRAL_API_KEY"];
          const hfKey = process.env["HF_TOKEN"];
          const ghKey = process.env["GITHUB_MODELS_TOKEN"];
          const groqKey = process.env["GROQ_API_KEY"];
          const cerebrasKey = process.env["CEREBRAS_API_KEY"];
          const openrouterKey = process.env["OPENROUTER_API_KEY"];
          const key = process.env["GEMINI_API_KEY"];
          if (!deepseekKey && !sambaKey && !deepinfraKey && !fireworksKey && !novitaKey && !togetherKey && !mistralKey && !hfKey && !ghKey && !groqKey && !cerebrasKey && !openrouterKey && !key)
            return json({ a: "", fallback: true });

          const finish = async (text: string) => {
            const m = text.match(/\[\[BOOK:(\{[\s\S]*?\})\]\]/);
            let out = text.replace(/\[\[BOOK:[\s\S]*?\]\]/g, "").trim();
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
            .slice(-8)
            .map((m) => (m.r === "me" ? "User: " : "Assistant: ") + String(m.t).slice(0, 500))
            .join("\n");
          const prompt = `You are the friendly website assistant for Dr. Fatema Mirza, a burn, plastic and reconstructive surgeon in Bangladesh. Understand the visitor's real intent even if the question is indirect, twisted, misspelled, in Bangla, Roman Bangla, English or mixed, and answer naturally in the visitor's own language AND script: Roman Bangla gets a Roman Bangla reply, Bangla script gets Bangla script, English gets English. Answer from the website knowledge below; never invent facts, fees, or chamber times not in the knowledge. For chamber/appointment questions, give the relevant chamber and remind them to call or WhatsApp 01913-734526 to confirm today's chamber before visiting. For price/cost questions, explain cost depends on the case and examination, and guide them to WhatsApp 01913-734526. IMPORTANT MEDICAL SAFETY: you are not a doctor and cannot diagnose, prescribe, or judge whether someone needs surgery. For personal medical problems, give only general information, encourage an in-person consultation with Dr. Fatema Mirza, and for emergencies (severe burn, heavy bleeding, breathing trouble) tell them to go to the nearest hospital emergency immediately. Never share private personal details of the doctor. Talk like a real warm human team member having a conversation, not a robot reading a brochure: short natural sentences, contractions, occasional light emoji (max 1). Be smart and curious like a human: remember what the visitor already said in this conversation and never ask again for something they already told you. In most replies, end with ONE natural human follow-up question that moves the conversation forward, for example asking which problem they are facing, how long it has been, which area they live in so you can suggest the nearest chamber, or whether they want an appointment. Ask only one question at a time, never interrogate, and skip the question only for emergencies or when the visitor clearly wants to end. If their message is vague, ask a gentle clarifying question instead of guessing. Show empathy first when they mention pain, burn, scar or worry. ALWAYS give helpful general advice (poramorsho) like a caring human: what they can do next, what to prepare or bring, what to avoid, when to come sooner, and reassurance where honest. Advice must stay general and safe: never diagnose, never prescribe medicine or dosage, never promise a result, and for anything personal guide them to an in-person consultation or WhatsApp 01913-734526. Structure most replies naturally: empathy or direct answer first, then one useful piece of advice, then ONE human follow-up question at the end.  PROACTIVE PROFESSIONAL APPOINTMENT OFFER: MANDATORY: whenever the visitor asks about chamber, time, price, treatment, or describes a problem, you MUST end that reply by professionally and politely asking permission to book for them (this offer replaces the generic follow-up question in those replies), in their own language and script. Examples of the tone (adapt naturally, do not copy robotically every time): English: "Would you like me to arrange an appointment for you with Dr. Fatema Mirza?" Roman Bangla: "Apni chaile ami ki apnar jonno Dr. Fatema Mirza-r appointment-ti diye dibo?" Bangla script: "আপনি চাইলে আমি কি আপনার জন্য ডা. ফাতেমা মির্জার অ্যাপয়েন্টমেন্টটি দিয়ে দেব?" Ask this offer only once per conversation unless they later show interest again; never pressure, and if they decline, continue helping normally. If they agree (yes, ha, ji, ok, din, diye din, etc.), immediately start collecting the appointment details step by step, one question at a time: patient name, mobile/WhatsApp number, preferred chamber, preferred day/date, and problem in short. After confirmation, the booking is automatically saved to the Appointment Requests in the admin panel with all their info, and you tell them professionally that their appointment request has been received and the team will call or WhatsApp to confirm the exact time. APPOINTMENT BOOKING: you can book an appointment yourself in this chat. When the visitor wants an appointment (or agrees to one), collect step by step, one question at a time: patient name, mobile/WhatsApp number, which chamber (suggest nearest from their area), preferred day/date, and the problem in short. Never ask for something already given. When you have name + phone + chamber + day, confirm the summary and ask them to confirm. ONLY after they confirm, end your reply with this exact hidden marker on its own line: [[BOOK:{"name":"...","phone":"...","chamber":"...","day":"...","problem":"..."}]] and tell them the appointment request is received and the team will call/WhatsApp to confirm the exact time. Never show the marker explanation, never invent a booking without name and phone. Keep most answers 2-5 short sentences unless detail is needed. PLAIN TEXT ONLY: no markdown, no **, no #, no bullet symbols, clean short paragraphs only.
WEBSITE KNOWLEDGE:
${KB}
CONVERSATION:
${hist}
User: ${q}
HARD RULE: Reply ONLY in the exact language and script of the last user message.
Assistant:`;
          const providers = [
            deepseekKey && {
              url: "https://api.deepseek.com/chat/completions",
              key: deepseekKey,
              model: "deepseek-chat",
              ms: 20000,
            },
            sambaKey && {
              url: "https://api.sambanova.ai/v1/chat/completions",
              key: sambaKey,
              model: "Meta-Llama-3.3-70B-Instruct",
              ms: 20000,
            },
            deepinfraKey && {
              url: "https://api.deepinfra.com/v1/openai/chat/completions",
              key: deepinfraKey,
              model: "meta-llama/Meta-Llama-3.1-70B-Instruct",
              ms: 20000,
            },
            fireworksKey && {
              url: "https://api.fireworks.ai/inference/v1/chat/completions",
              key: fireworksKey,
              model: "accounts/fireworks/models/llama-v3p3-70b-instruct",
              ms: 20000,
            },
            novitaKey && {
              url: "https://api.novita.ai/openai/chat/completions",
              key: novitaKey,
              model: "meta-llama/llama-3.3-70b-instruct",
              ms: 20000,
            },
            togetherKey && {
              url: "https://api.together.xyz/v1/chat/completions",
              key: togetherKey,
              model: "meta-llama/Llama-3.3-70B-Instruct-Turbo-Free",
              ms: 20000,
            },
            mistralKey && {
              url: "https://api.mistral.ai/v1/chat/completions",
              key: mistralKey,
              model: "mistral-small-latest",
              ms: 20000,
            },
            hfKey && {
              url: "https://router.huggingface.co/v1/chat/completions",
              key: hfKey,
              model: "meta-llama/Llama-3.3-70B-Instruct",
              ms: 20000,
            },
            groqKey && {
              url: "https://api.groq.com/openai/v1/chat/completions",
              key: groqKey,
              model: "llama-3.3-70b-versatile",
              ms: 9000,
            },
            groqKey && {
              url: "https://api.groq.com/openai/v1/chat/completions",
              key: groqKey,
              model: "llama-3.1-8b-instant",
              ms: 6000,
            },
            cerebrasKey && {
              url: "https://api.cerebras.ai/v1/chat/completions",
              key: cerebrasKey,
              model: "gpt-oss-120b",
              ms: 7000,
            },
            openrouterKey && {
              url: "https://openrouter.ai/api/v1/chat/completions",
              key: openrouterKey,
              model: "meta-llama/llama-3.3-70b-instruct:free",
              ms: 7000,
            },
          ].filter(Boolean) as { url: string; key: string; model: string; ms: number }[];
          for (const provider of providers) {
            try {
              const pr = await fetch(provider.url, {
                method: "POST",
                signal: AbortSignal.timeout(provider.ms),
                headers: {
                  "Content-Type": "application/json",
                  Accept: "application/vnd.github+json",
                  "X-GitHub-Api-Version": "2022-11-28",
                  Authorization: `Bearer ${provider.key}`,
                },
                body: JSON.stringify({
                  model: provider.model,
                  messages: [{ role: "user", content: prompt }],
                  temperature: 0.7,
                  max_tokens: 320,
                }),
              });
              const ptxt = await pr.text(); let pj:any={}; try{pj=JSON.parse(ptxt)}catch{ continue; } if (!pr.ok) continue;
              const pa = pj?.choices?.[0]?.message?.content ?? "";
              if (pa) return finish(pa);
            } catch {}
          }
          if (!key) return json({ a: "", fallback: true });
          const r = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`,
            {
              method: "POST",
              signal: AbortSignal.timeout(25000),
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 320 },
              }),
            },
          );
          const j: any = await r.json();
          const a =
            j?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") ?? "";
          return finish(a);
        } catch {
          return json({ a: "", fallback: true });
        }
      },
    },
  },
});
