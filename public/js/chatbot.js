/* AI chatbot widget — gold/cream theme, floating beside WhatsApp.
   Answers come from /api/chat (Gemini, website knowledge). */
(function () {
  "use strict";
  if (window.__fatemaChatbot) return;
  window.__fatemaChatbot = true;

  var lang = window.__SITE_LANG__ || "en";
  var T = {
    en: {
      title: "Dr. Fatema Mirza Assistant",
      sub: "Ask about chambers, treatments, appointments",
      hello:
        "Hello! I can help with chamber times, treatments and appointments. What would you like to know?",
      placeholder: "Type your question...",
      send: "Send",
      typing: "Typing...",
      fallback:
        "Sorry, I could not answer that just now. Please WhatsApp or call 01913-734526 and we will help you directly.",
      quick: ["Chamber times", "Book appointment", "Treatments"],
    },
    bn: {
      title: "ডা. ফাতেমা মির্জা অ্যাসিস্ট্যান্ট",
      sub: "চেম্বার, চিকিৎসা, অ্যাপয়েন্টমেন্ট সম্পর্কে জিজ্ঞাসা করুন",
      hello:
        "হ্যালো! চেম্বারের সময়, চিকিৎসা ও অ্যাপয়েন্টমেন্ট সম্পর্কে আমি সাহায্য করতে পারি। কী জানতে চান?",
      placeholder: "আপনার প্রশ্ন লিখুন...",
      send: "পাঠান",
      typing: "লিখছে...",
      fallback:
        "দুঃখিত, এখন উত্তর দিতে পারছি না। অনুগ্রহ করে 01913-734526 নম্বরে WhatsApp বা কল করুন, আমরা সরাসরি সাহায্য করব।",
      quick: ["চেম্বারের সময়", "অ্যাপয়েন্টমেন্ট বুক করুন", "চিকিৎসাসমূহ"],
    },
  };
  var t = T[lang] || T.en;

  var css =
    ".back-to-top{display:none!important}"+
    ".fm-chat-wrap{position:fixed;right:18px;bottom:18px;z-index:99990;display:flex;flex-direction:column;align-items:flex-end;gap:12px;font-family:'Hind Siliguri','Work Sans',sans-serif}" +
    ".fm-chat-btn{width:60px;height:60px;border-radius:50%;border:2px solid #d4af37;background:linear-gradient(145deg,#1c2b4a,#0f1c33);color:#f3d27a;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:26px;box-shadow:0 12px 32px rgba(15,28,51,.45)}" +
    ".fm-chat-btn:hover{transform:translateY(-2px)}" +
    ".fm-greet{display:none;max-width:270px;background:#fffdf7;border:1px solid #e7d9ae;border-radius:18px 18px 4px 18px;box-shadow:0 18px 44px rgba(15,28,51,.3);padding:14px 16px 12px;cursor:pointer;animation:fmGreetIn .45s cubic-bezier(.2,.8,.2,1) both}" +".fm-greet.show{display:block}" +".fm-greet p{margin:0;font-size:14.5px;line-height:1.6;color:#26324a}" +".fm-greet b{color:#8a6d1f}" +".fm-greet-x{float:right;background:none;border:none;color:#8a6d1f;font-size:18px;cursor:pointer;line-height:1;padding:0 0 4px 8px}" +"@keyframes fmGreetIn{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}" +".fm-chat-box{display:none;width:min(370px,calc(100vw - 32px));height:min(540px,calc(100dvh - 170px));background:#fffdf7;border:1px solid #e7d9ae;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(15,28,51,.35);flex-direction:column}" +
    ".fm-chat-box.open{display:flex}" +
    ".fm-chat-head{background:linear-gradient(135deg,#16263f,#0f1c33);color:#fff;padding:16px 18px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px}" +
    ".fm-chat-head h4{margin:0;font-size:17px;color:#f3d27a;font-family:'Noto Serif Bengali','Playfair Display',serif}" +
    ".fm-chat-head p{margin:3px 0 0;font-size:12.5px;color:#e8e2d0;line-height:1.45}" +
    ".fm-chat-close{background:none;border:none;color:#f3d27a;font-size:22px;cursor:pointer;line-height:1;padding:2px}" +
    ".fm-chat-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#fbf7ec}" +
    ".fm-msg{max-width:85%;padding:10px 14px;border-radius:16px;font-size:14.5px;line-height:1.65;white-space:pre-wrap;word-break:break-word}" +
    ".fm-msg.bot{background:#fff;border:1px solid #eadfbc;color:#26324a;border-bottom-left-radius:4px;align-self:flex-start}" +
    ".fm-msg.me{background:#16263f;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}" +
    ".fm-quick{display:flex;flex-wrap:wrap;gap:8px;padding:0 16px 12px;background:#fbf7ec}" +
    ".fm-quick button{border:1px solid #d4af37;background:#fff;color:#8a6d1f;border-radius:999px;padding:6px 13px;font-size:13px;cursor:pointer;font-family:inherit}" +
    ".fm-quick button:hover{background:#f7ecc8}" +
    ".fm-chat-form{display:flex;gap:8px;padding:12px;border-top:1px solid #eadfbc;background:#fff}" +
    ".fm-chat-form input{flex:1;border:1px solid #e0d2a4;border-radius:999px;padding:11px 16px;font-size:14.5px;outline:none;font-family:inherit;min-width:0}" +
    ".fm-chat-form input:focus{border-color:#d4af37}" +
    ".fm-chat-form button{background:linear-gradient(145deg,#c9a227,#a9871d);color:#fff;border:none;border-radius:999px;padding:11px 18px;font-size:14.5px;cursor:pointer;font-family:inherit;font-weight:600}" +
    "@media(max-width:576px){.fm-chat-wrap{right:14px;bottom:14px}.fm-chat-btn{width:56px;height:56px}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement("div");
  wrap.className = "fm-chat-wrap";
  wrap.innerHTML =
    '<div class="fm-greet" role="button" aria-label="' + t.title + '"><button type="button" class="fm-greet-x" aria-label="Close">&times;</button><p>' + t.hello + '</p></div>' +
    '<div class="fm-chat-box" role="dialog" aria-label="' + t.title + '">' +
    '<div class="fm-chat-head"><div><h4>' + t.title + "</h4><p>" + t.sub + "</p></div>" +
    '<button type="button" class="fm-chat-close" aria-label="Close">&times;</button></div>' +
    '<div class="fm-chat-msgs"></div>' +
    '<div class="fm-quick"></div>' +
    '<form class="fm-chat-form"><input type="text" autocomplete="off" placeholder="' +
    t.placeholder +
    '"><button type="submit">' + t.send + "</button></form></div>" +
    '<button type="button" class="fm-chat-btn" aria-label="' + t.title + '"><i class="fas fa-comments"></i></button>';
  document.body.appendChild(wrap);

  var box = wrap.querySelector(".fm-chat-box");
  var msgs = wrap.querySelector(".fm-chat-msgs");
  var quick = wrap.querySelector(".fm-quick");
  var form = wrap.querySelector(".fm-chat-form");
  var input = form.querySelector("input");
  var history = [];
  var greeted = false;
  // Device chat memory: remembered 5 days, then auto-deleted (device + database)
  var CHAT_KEY = "fm-chat-memory-v1";
  var DEVICE_KEY = "fm-device-id";
  var deviceId = "";
  try {
    deviceId = localStorage.getItem(DEVICE_KEY) || "";
    if (!deviceId) { deviceId = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem(DEVICE_KEY, deviceId); }
    var saved = JSON.parse(localStorage.getItem(CHAT_KEY) || "null");
    if (saved && saved.updatedAt && Date.now() - saved.updatedAt < 5 * 24 * 60 * 60 * 1000 && Array.isArray(saved.history)) {
      history = saved.history.slice(-60);
    } else if (saved) {
      localStorage.removeItem(CHAT_KEY);
    }
  } catch (e) {}
  function saveMemory() {
    try { localStorage.setItem(CHAT_KEY, JSON.stringify({ updatedAt: Date.now(), history: history.slice(-60) })); } catch (e) {}
    try {
      var api = /\.pages\.dev$/.test(window.location.hostname) ? "https://drfatemamirza.vercel.app/api/chats" : "/api/chats";
      fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ deviceId: deviceId, history: history.slice(-60) }) }).catch(function () {});
    } catch (e) {}
  }
  function restoreMemory() {
    if (!history.length) return false;
    history.forEach(function (m) { addMsg(m.t, m.r === "me" ? "me" : "bot"); });
    return true;
  }

  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "fm-msg " + who;
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }


  var APPT_API = /\.pages\.dev$/.test(window.location.hostname) ? "https://drfatemamirza.vercel.app/api/appointments" : "/api/appointments";
  var CHAT_API = /\.pages\.dev$/.test(window.location.hostname) ? "https://drfatemamirza.vercel.app/api/chat" : "/api/chat";
  var booking = null;
  var offered = false;
  var offerPending = false;
  var warmed = false;

  function botSay(text) {
    addMsg(text, "bot");
    history.push({ r: "bot", t: text }); saveMemory();
  }
  function warmChat() {
    if (warmed) return;
    warmed = true;
    try { fetch(CHAT_API, { method: "GET" }).catch(function () {}); } catch (e) {}
  }
  function detectLang(q) {
    if (/[\u0980-\u09FF]/.test(q)) return "bn";
    var s = " " + q.toLowerCase() + " ";
    var roman = [" apu", " amar", " ami", " apni", " kokhon", " kobe", " kothay", " koto", " chai", " hobe", " boshen", " bosen", " dag", " pora", " betha", " somossa", " janaben", " bolen", " ache", " ase", " naki", " diye", " din", " lagbe", " korbo", " kivabe", " ki ki", " chamber e", " gazipur e", " somoy", " khoroch", " taka", " serial", " ha ", " ji ", " hmm", " accha", " thik", " bujhlam", " rag", " birokto", " faltu", " ken ", " keno", " taratari", " joruri", " dhonnobad", " betha", " jala", " gha", " fola", " rokto", " bhoy", " chinta", " kosto", " serial", " lagbe", " chai", " din", " den", " koren", " hobe", " asbo", " jabo", " dekhi", " janai", " salam", " bhai", " apu"];
    for (var i = 0; i < roman.length; i++) if (s.indexOf(roman[i]) > -1) return "roman";
    return "en";
  }
  function offerText(lng) {
    if (lng === "bn") return "আপনি চাইলে আমি কি আপনার জন্য ডা. ফাতেমা মির্জার অ্যাপয়েন্টমেন্টটি দিয়ে দেব?";
    if (lng === "roman") return "Apni chaile ami ki apnar jonno Dr. Fatema Mirza-r appointment-ti diye dibo?";
    return "Would you like me to arrange an appointment for you with Dr. Fatema Mirza?";
  }
  function withOffer(text, lng, topic) {
    if (!offered && (topic === "chamber" || topic === "treatment" || topic === "price")) {
      offered = true;
      offerPending = true;
      return text + "\n\n" + offerText(lng);
    }
    return text;
  }

  function localAnswer(q) {
    var s = q.toLowerCase();
    var lng = detectLang(q);
    function has() { for (var i = 0; i < arguments.length; i++) if (s.indexOf(arguments[i]) > -1) return true; return false; }
    var personal = has("amar", "আমার", "my ", "i have", "ache", "ase", "আছে", "betha", "pain", "problem", "somossa", "সমস্যা", "suffering", "hoyeche", "হয়েছে");
    var nearest = has("kache", "nearest", "near me", "কাছে", "কোন চেম্বার");
    if (has("chamber", "kokhon", "kobe", "kothay", "সময়", "চেম্বার", "কখন", "কোথায়", "saturday", "শনিবার", "gazipur", "গাজীপুর", "monno", "মন্নু", "islami", "ইসলামী", "naya paltan", "নয়াপল্টন", "clinic hours", "opening", "when does", "where does")) {
      var chamberText;
      if (has("gazipur", "গাজীপুর")) {
        chamberText = lng === "bn" ? "গ্রিন হাসপাতাল অ্যান্ড ডায়াগনস্টিক ল্যাব, জয়দেবপুর, গাজীপুর — রবিবার ও মঙ্গলবার বিকেল ৪টা–৭টা। আসার আগে 01913-734526 নম্বরে কল/WhatsApp করে আজকের চেম্বার নিশ্চিত করে নিন।"
          : lng === "roman" ? "Green Hospital and Diagnostic Lab, Joydebpur, Gazipur — Robibar o Mongolbar bikal 4ta–7ta boshen. Asar age 01913-734526 number-e call/WhatsApp kore ajker chamber confirm kore niben."
          : "Green Hospital & Diagnostic Lab, Joydebpur, Gazipur — Sunday and Tuesday, 4:00–7:00 PM. Please call/WhatsApp 01913-734526 to confirm today's chamber before visiting.";
      } else if (has("monno", "মন্নু", "manikganj", "মানিকগঞ্জ")) {
        chamberText = lng === "bn" ? "মন্নু মেডিকেল কলেজ ও হাসপাতাল, মানিকগঞ্জ — শুক্রবার, সোমবার ও বুধবার। সময় নিশ্চিত করতে 01913-734526 নম্বরে কল/WhatsApp করুন।"
          : lng === "roman" ? "Monno Medical College and Hospital, Manikganj — Shukrobar, Shombar o Budhbar boshen. Time confirm korte 01913-734526 number-e call/WhatsApp korun."
          : "Monno Medical College & Hospital, Manikganj — Friday, Monday and Wednesday. Please call/WhatsApp 01913-734526 to confirm the time.";
      } else if (has("islami", "ইসলামী", "naya paltan", "নয়াপল্টন", "dhaka", "ঢাকা")) {
        chamberText = lng === "bn" ? "ইসলামী ব্যাংক হাসপাতাল, নয়াপল্টন, ঢাকা, রুম ৩০২ — শনিবার ও বৃহস্পতিবার বিকেল ৪টা–৬টা। আসার আগে 01913-734526 নম্বরে কল/WhatsApp করে নিশ্চিত করে নিন।"
          : lng === "roman" ? "Islami Bank Hospital, Naya Paltan, Dhaka, Room 302 — Shonibar o Brihoshpotibar bikal 4ta–6ta boshen. Asar age 01913-734526 number-e call/WhatsApp kore confirm kore niben."
          : "Islami Bank Hospital, Naya Paltan, Dhaka, Room 302 — Saturday and Thursday, 4:00–6:00 PM. Please call/WhatsApp 01913-734526 to confirm before visiting.";
      } else {
        chamberText = lng === "bn" ? "চেম্বারসমূহ:\nগ্রিন হাসপাতাল, জয়দেবপুর, গাজীপুর — রবিবার ও মঙ্গলবার বিকেল ৪টা–৭টা।\nমন্নু মেডিকেল কলেজ ও হাসপাতাল, মানিকগঞ্জ — শুক্রবার, সোমবার ও বুধবার (সময় জানতে কল করুন)।\nইসলামী ব্যাংক হাসপাতাল, নয়াপল্টন, রুম ৩০২ — শনিবার ও বৃহস্পতিবার বিকেল ৪টা–৬টা।\nআসার আগে 01913-734526 নম্বরে কল/WhatsApp করে আজকের চেম্বার নিশ্চিত করে নিন।"
          : lng === "roman" ? "Chambers:\nGreen Hospital, Joydebpur, Gazipur — Robibar o Mongolbar bikal 4ta–7ta.\nMonno Medical College and Hospital, Manikganj — Shukrobar, Shombar o Budhbar (time jante call korun).\nIslami Bank Hospital, Naya Paltan, Room 302 — Shonibar o Brihoshpotibar bikal 4ta–6ta.\nAsar age 01913-734526 number-e call/WhatsApp kore ajker chamber confirm kore niben."
          : "Chambers:\nGreen Hospital, Joydebpur, Gazipur — Sunday & Tuesday 4:00–7:00 PM.\nMonno Medical College & Hospital, Manikganj — Friday, Monday & Wednesday (call to confirm time).\nIslami Bank Hospital, Naya Paltan, Room 302 — Saturday & Thursday 4:00–6:00 PM.\nPlease call/WhatsApp 01913-734526 to confirm today's chamber before visiting.";
      }
      return { text: chamberText, topic: "chamber", lng: lng, safe: !nearest };
    }
    if (has("price", "cost", "fee", "koto", "taka", "khoroch", "খরচ", "দাম", "ফি", "টাকা", "কত")) {
      return { topic: "price", lng: lng, safe: true, text: lng === "bn" ? "খরচ রোগীর অবস্থা ও পরীক্ষার উপর নির্ভর করে, তাই সঠিক খরচ বলতে আগে চেম্বারে দেখানো দরকার। চাইলে পরীক্ষার পর পরিকল্পনা অনুযায়ী খরচ জানিয়ে দেওয়া হবে।"
        : lng === "roman" ? "Khoroch patient-er obostha o porikkhar upor depend kore, tai sothik khoroch bolte age chamber-e dekhano dorkar. Porikkhar por plan onujayi khoroch janiye deya hobe."
        : "Cost depends on your condition and examination, so an in-person consultation is needed before an exact cost can be given. After examination, the cost can be explained according to the treatment plan." };
    }
    if (has("treatment", "service", "surgery", "operation", "চিকিৎসা", "সার্জারি", "অপারেশন", "burn", "পোড়া", "cleft", "scar", "দাগ", "diabetic", "ডায়াবেটিক", "keloid", "contracture", "skin graft", "flap")) {
      return { topic: "treatment", lng: lng, safe: !personal, text: lng === "bn" ? "ডা. ফাতেমা মির্জার বিশেষ ক্ষেত্র: পোড়া ও পোড়া-পরবর্তী পুনর্গঠন, ক্লেফট সার্জারি, ডায়াবেটিক ফুট ও দীর্ঘমেয়াদি ক্ষত, দাগ ও কেলয়েডের চিকিৎসা, কন্ট্রাকচার, স্কিন গ্রাফট ও ফ্ল্যাপ সার্জারি এবং নান্দনিক সার্জারি।"
        : lng === "roman" ? "Dr. Fatema Mirza-r special area: burn o post-burn reconstruction, cleft surgery, diabetic foot o chronic wound, scar o keloid management, contracture, skin graft o flap surgery, ar aesthetic surgery."
        : "Dr. Fatema Mirza specialises in burn and post-burn reconstruction, cleft surgery, diabetic foot and chronic wound care, scar and keloid management, contracture treatment, skin grafting and flap surgery, and aesthetic surgery." };
    }
    if (has("doctor", "qualification", "degree", "member", "ডাক্তার", "যোগ্যতা", "সদস্য", "bmdc", "experience", "অভিজ্ঞতা")) {
      return { topic: "doctor", lng: lng, safe: true, text: lng === "bn" ? "ডা. ফাতেমা মির্জা: MBBS (২০১৭), MS প্লাস্টিক সার্জারি (ঢাকা মেডিকেল কলেজ, ২০২৬), BMDC রেজি. নং 88510। তিনি মন্নু মেডিকেল কলেজ ও হাসপাতালের প্লাস্টিক ও পুনর্গঠনমূলক সার্জারি বিভাগের কনসালট্যান্ট। SOSB, SPSB, ISAPS, BSAPS ও BSBCS-এর সদস্য।"
        : lng === "roman" ? "Dr. Fatema Mirza: MBBS (2017), MS Plastic Surgery (Dhaka Medical College, 2026), BMDC Reg. No. 88510. Tini Monno Medical College and Hospital-er Plastic and Reconstructive Surgery department-er Consultant. SOSB, SPSB, ISAPS, BSAPS o BSBCS-er member."
        : "Dr. Fatema Mirza: MBBS (2017), MS in Plastic Surgery (Dhaka Medical College, 2026), BMDC Reg. No. 88510. Consultant at Monno Medical College & Hospital. Member of SOSB, SPSB, ISAPS, BSAPS and BSBCS." };
    }
    if (has("phone", "whatsapp", "contact", "email", "যোগাযোগ", "ফোন", "নম্বর", "number")) {
      return { topic: "contact", lng: lng, safe: true, text: lng === "bn" ? "যোগাযোগ: কল/WhatsApp 01913-734526, ইমেইল dr.fatemamirza@gmail.com, Facebook: facebook.com/fatemamirza27"
        : lng === "roman" ? "Jogajog: call/WhatsApp 01913-734526, email dr.fatemamirza@gmail.com, Facebook: facebook.com/fatemamirza27"
        : "Contact: call/WhatsApp 01913-734526, email dr.fatemamirza@gmail.com, Facebook: facebook.com/fatemamirza27" };
    }
    return null;
  }

  function bookingText(lng, key, d) {
    var B = {
      en: { name: "Of course. May I have the patient's full name, please?", phone: "Thank you. What is the patient's mobile or WhatsApp number?", badPhone: "Please share a valid mobile or WhatsApp number so the team can confirm the time.", chamber: "Which chamber would you prefer: Gazipur (Green Hospital), Manikganj (Monno Medical College), or Dhaka Naya Paltan (Islami Bank Hospital)?", day: "Which day or date would you prefer?", problem: "Briefly, what problem would the patient like to consult about?", confirm: "Please confirm: " + (d ? d.name + ", " + d.phone + ", " + d.chamber + ", " + d.day + ", problem: " + d.problem : "") + ". Shall I submit this appointment request?", done: "Thank you. Your appointment request has been received. Our team will call or WhatsApp you to confirm the exact time.", fail: "Sorry, the request could not be saved just now. Please WhatsApp 01913-734526 and we will arrange it directly.", cancel: "No problem, I have cancelled that. How else may I help you?", no: "No problem at all. Please let me know if you need any other information." },
      bn: { name: "অবশ্যই। রোগীর পুরো নামটি জানাবেন, অনুগ্রহ করে?", phone: "ধন্যবাদ। রোগীর মোবাইল বা WhatsApp নম্বরটি জানাবেন?", badPhone: "অনুগ্রহ করে সঠিক মোবাইল বা WhatsApp নম্বরটি দিন, যাতে টিম সময় নিশ্চিত করতে পারে।", chamber: "কোন চেম্বারে আসতে চান: গাজীপুর (গ্রিন হাসপাতাল), মানিকগঞ্জ (মন্নু মেডিকেল কলেজ), নাকি ঢাকা নয়াপল্টন (ইসলামী ব্যাংক হাসপাতাল)?", day: "কোন দিন বা তারিখে আসতে চান?", problem: "সংক্ষেপে জানাবেন, রোগী কোন সমস্যার জন্য পরামর্শ নিতে চান?", confirm: "অনুগ্রহ করে নিশ্চিত করুন: " + (d ? d.name + ", " + d.phone + ", " + d.chamber + ", " + d.day + ", সমস্যা: " + d.problem : "") + "। আমি কি অ্যাপয়েন্টমেন্টের অনুরোধটি জমা দেব?", done: "ধন্যবাদ। আপনার অ্যাপয়েন্টমেন্টের অনুরোধটি পৌঁছেছে। আমাদের টিম কল বা WhatsApp করে সঠিক সময় নিশ্চিত করবে।", fail: "দুঃখিত, অনুরোধটি এখন সংরক্ষণ করা যায়নি। অনুগ্রহ করে 01913-734526 নম্বরে WhatsApp করুন, আমরা সরাসরি ব্যবস্থা করব।", cancel: "ঠিক আছে, বাতিল করে দিয়েছি। আর কীভাবে সাহায্য করতে পারি?", no: "কোনো সমস্যা নেই। অন্য কোনো তথ্য লাগলে জানাবেন।" },
      roman: { name: "Obosshoi. Patient-er full name-ta janaben, please?", phone: "Dhonnobad. Patient-er mobile ba WhatsApp number-ta janaben?", badPhone: "Please sothik mobile ba WhatsApp number-ta din, jate team time confirm korte pare.", chamber: "Kon chamber-e aste chan: Gazipur (Green Hospital), Manikganj (Monno Medical College), naki Dhaka Naya Paltan (Islami Bank Hospital)?", day: "Kon din ba date-e aste chan?", problem: "Short-e janaben, patient kon problem-er jonno consultation nite chan?", confirm: "Please confirm korun: " + (d ? d.name + ", " + d.phone + ", " + d.chamber + ", " + d.day + ", problem: " + d.problem : "") + ". Ami ki appointment request-ti submit kore dibo?", done: "Dhonnobad. Apnar appointment request-ti poucheche. Amader team call ba WhatsApp kore exact time confirm korbe.", fail: "Sorry, request-ti ekhon save kora jay nai. Please 01913-734526 number-e WhatsApp korun, amra direct arrange kore dibo.", cancel: "Thik ache, cancel kore diyechi. Ar kivabe help korte pari?", no: "Kono problem nai. Onno kono info lagle janaben." }
    };
    return (B[lng] || B.en)[key];
  }
  function startBooking(lng) {
    booking = { step: "name", lng: lng, data: {} };
    offerPending = false;
    botSay(bookingText(lng, "name"));
  }
  function bookingStep(q) {
    var lng = booking.lng;
    var s = q.trim();
    if (/^(cancel|stop|বাতিল|batil)$/i.test(s)) { booking = null; botSay(bookingText(lng, "cancel")); return; }
    if (booking.step === "name") { booking.data.name = s.slice(0, 120); booking.step = "phone"; botSay(bookingText(lng, "phone")); return; }
    if (booking.step === "phone") {
      if (s.replace(/\D/g, "").length < 7 || s.replace(/\D/g, "").length > 15) { botSay(bookingText(lng, "badPhone")); return; }
      booking.data.phone = s.slice(0, 40); booking.step = "chamber"; botSay(bookingText(lng, "chamber")); return;
    }
    if (booking.step === "chamber") { booking.data.chamber = s.slice(0, 160); booking.step = "day"; botSay(bookingText(lng, "day")); return; }
    if (booking.step === "day") { booking.data.day = s.slice(0, 80); booking.step = "problem"; botSay(bookingText(lng, "problem")); return; }
    if (booking.step === "problem") { booking.data.problem = s.slice(0, 500); booking.step = "confirm"; botSay(bookingText(lng, "confirm", booking.data)); return; }
    if (booking.step === "confirm") {
      if (/^(no|nah|na na|না|নাহ|cancel|batil|বাতিল|lagbe na|chai na|dorkar nai|ekhon na|bad din|thak lagbe na)/i.test(s)) { booking = null; botSay(bookingText(lng, "cancel")); return; }
      if (!/(yes|ok|ha|hya|ji|jee|confirm|submit|din|den|diye|thik|accha|achha|obosshoi|raji|cholbe|koren|korun|kore din|hobe|inshallah|হ্যাঁ|জি|ঠিক|দিন|দেন|করুন|করেন|অবশ্যই|রাজি|চলবে|আচ্ছা)/i.test(s)) {
        botSay(lng === "bn" ? "দুঃখিত, ঠিক বুঝতে পারিনি। অ্যাপয়েন্টমেন্টটি কি সাবমিট করে দেব? হ্যাঁ হলে 'হ্যাঁ' লিখুন, না হলে 'না' লিখুন।" : lng === "roman" ? "Sorry, thik bujhte pari nai. Appointment-ti ki submit kore dibo? Ha hole 'ha' likhun, na hole 'na' likhun." : "Sorry, I did not quite understand. Shall I submit this appointment? Please reply yes or no.");
        return;
      }
      var payload = { name: booking.data.name, phone: booking.data.phone, chamber: booking.data.chamber, day: booking.data.day, problem: booking.data.problem, source: "chatbot" };
      booking = null;
      var typing = addMsg(t.typing, "bot");
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
      fetch(APPT_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.json().then(function (j) { return r.ok && j && j.ok; }); })
        .then(function (ok) { clearTimeout(timer); typing.textContent = bookingText(lng, ok ? "done" : "fail"); history.push({ r: "bot", t: typing.textContent }); saveMemory(); msgs.scrollTop = msgs.scrollHeight; })
        .catch(function () { clearTimeout(timer); typing.textContent = bookingText(lng, "fail"); history.push({ r: "bot", t: typing.textContent }); saveMemory(); msgs.scrollTop = msgs.scrollHeight; });
    }
  }

  function ask(q) {
    q = (q || "").trim();
    if (!q) return;
    addMsg(q, "me");
    history.push({ r: "me", t: q }); saveMemory();
    if (booking) { bookingStep(q); return; }
    var lng = detectLang(q);
    var s = q.toLowerCase();
    if (offerPending && /(yes|ok|ha|hya|ji|jee|din|den|diye|please|chaile|chai|lagbe|accha|achha|thik|obosshoi|raji|serial|appointment|হ্যাঁ|জি|দিন|দেন|চাই|লাগবে|আচ্ছা|ঠিক|অবশ্যই)/i.test(s) && !/^(no|nah|না|নাহ|lagbe na|chai na)/i.test(s)) { startBooking(lng === "en" && lang === "bn" ? "bn" : lng); return; }
    if (offerPending && /^(no|nah|lagbe na|chai na|dorkar nai|ekhon na|না|নাহ)/i.test(s)) { offerPending = false; botSay(bookingText(lng, "no")); return; }
    offerPending = false;
    var wantsPrice = /(price|cost|fee|koto|khoroch|খরচ|ফি|কত)/.test(s);
    var wantsBooking = t.quick.indexOf(q) > -1 && /(book|appointment|বুক|অ্যাপয়েন্টমেন্ট)/.test(s) || /(appointment|serial|অ্যাপয়েন্টমেন্ট|সিরিয়াল)/.test(s) && /(chai|book|korbo|korben|din|diye|nibo|nebo|want|need|please|চাই|করব|দিন|নেব|নিব)/.test(s) || /^(book appointment|appointment|অ্যাপয়েন্টমেন্ট বুক করুন)$/i.test(s);
    if (wantsBooking && !wantsPrice) { startBooking(lng); return; }
    var local = localAnswer(q);
    if (local && local.safe) { botSay(withOffer(local.text, local.lng, local.topic)); return; }
    var typing = addMsg(t.typing, "bot");
    var done = false;
    var ctrl = window.AbortController ? new AbortController() : null;
    function finish(a) {
      if (done) return;
      done = true;
      clearTimeout(slowTimer);
      clearTimeout(hardTimer);
      typing.textContent = a;
      history.push({ r: "bot", t: a }); saveMemory();
      msgs.scrollTop = msgs.scrollHeight;
    }
    // Known topic but AI path chosen (personal/nearest): never wait past 2.5s.
    var slowTimer = setTimeout(function () {
      if (!done && local) {
        if (ctrl) ctrl.abort();
        finish(withOffer(local.text, local.lng, local.topic));
      }
    }, 2500);
    var hardTimer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 9000);
    var partial = "";
    fetch(CHAT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: q, history: history.slice(-7, -1), stream: true }),
      signal: ctrl ? ctrl.signal : undefined,
    })
      .then(function (r) {
        var type = r.headers && r.headers.get ? (r.headers.get("content-type") || "") : "";
        if (type.indexOf("text/plain") > -1 && r.body && r.body.getReader) {
          var reader = r.body.getReader();
          var decoder = new TextDecoder();
          function pump() {
            return reader.read().then(function (res) {
              if (res.done) {
                finish(partial.trim() || (local ? withOffer(local.text, local.lng, local.topic) : t.fallback));
                return;
              }
              partial += decoder.decode(res.value, { stream: true });
              if (partial.trim()) {
                clearTimeout(slowTimer);
                typing.textContent = partial;
                msgs.scrollTop = msgs.scrollHeight;
              }
              return pump();
            });
          }
          return pump();
        }
        return r.json().then(function (j) {
          finish((j && j.a) || (local ? withOffer(local.text, local.lng, local.topic) : t.fallback));
        });
      })
      .catch(function () {
        finish(partial.trim() || (local ? withOffer(local.text, local.lng, local.topic) : t.fallback));
      });
  }

  t.quick.forEach(function (label) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", function () {
      ask(label);
    });
    quick.appendChild(b);
  });

  wrap.querySelector(".fm-chat-btn").addEventListener("click", function () {
    box.classList.toggle("open");
    if (box.classList.contains("open")) {
      warmChat();
      if (!greeted) {
        greeted = true;
        if (!restoreMemory()) addMsg(t.hello, "bot");
      }
      setTimeout(function () {
        input.focus();
      }, 60);
    }
  });
  wrap.querySelector(".fm-chat-close").addEventListener("click", function () {
    box.classList.remove("open");
  });
  var greet = wrap.querySelector(".fm-greet");
  function openChat() {
    greet.classList.remove("show");
    box.classList.add("open");
    warmChat();
    if (!greeted) { greeted = true; if (!restoreMemory()) addMsg(t.hello, "bot"); }
    setTimeout(function () { input.focus(); }, 60);
  }
  greet.addEventListener("click", openChat);
  greet.querySelector(".fm-greet-x").addEventListener("click", function (e) {
    e.stopPropagation();
    greet.classList.remove("show");
    try { sessionStorage.setItem("fm-greet-closed", "1"); } catch (err) {}
  });
  setTimeout(function () {
    var closed = false;
    try { closed = sessionStorage.getItem("fm-greet-closed") === "1"; } catch (err) {}
    if (!closed && !box.classList.contains("open")) greet.classList.add("show");
  }, 1400);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value;
    input.value = "";
    ask(q);
  });
})();
