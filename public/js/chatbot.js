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
    ".fm-wa-btn{width:56px;height:56px;border-radius:50%;background:#25d366;color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px;box-shadow:0 10px 28px rgba(0,0,0,.25);text-decoration:none}" +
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
    '<a class="fm-wa-btn" href="https://wa.me/8801913734526" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></a>' +
    '<button type="button" class="fm-chat-btn" aria-label="' + t.title + '"><i class="fas fa-comments"></i></button>';
  document.body.appendChild(wrap);

  var box = wrap.querySelector(".fm-chat-box");
  var msgs = wrap.querySelector(".fm-chat-msgs");
  var quick = wrap.querySelector(".fm-quick");
  var form = wrap.querySelector(".fm-chat-form");
  var input = form.querySelector("input");
  var history = [];
  var greeted = false;

  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "fm-msg " + who;
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }


  function localAnswer(q) {
    var s = q.toLowerCase();
    var bn = /[\u0980-\u09FF]/.test(q) || lang === "bn";
    function has() { for (var i=0;i<arguments.length;i++) if (s.indexOf(arguments[i])>-1) return true; return false; }
    if (has("chamber","time","kokhon","kobe","সময়","চেম্বার","কখন","saturday","শনিবার","gazipur","গাজীপুর","monno","মন্নু","farabi","ফারাবি","islami","ইসলামী","naya paltan","নয়াপল্টন"))
      return bn ? "চেম্বারসমূহ:\nফারাবি জেনারেল হাসপাতাল, ধানমন্ডি — শনিবার বিকেল ৪টা–৭টা।\nগ্রিন হাসপাতাল, জয়দেবপুর, গাজীপুর — রবিবার ও মঙ্গলবার বিকেল ৪টা–৭টা।\nমন্নু মেডিকেল কলেজ ও হাসপাতাল, মানিকগঞ্জ — শুক্রবার, সোমবার ও বুধবার (সময় জানতে কল করুন)।\nইসলামী ব্যাংক হাসপাতাল, নয়াপল্টন, রুম ৩০২ — শনিবার ও বৃহস্পতিবার বিকেল ৪টা–৬টা।\nআসার আগে 01913-734526 নম্বরে কল/WhatsApp করে আজকের চেম্বার নিশ্চিত করে নিন।"
        : "Chambers:\nFarabi General Hospital, Dhanmondi — Saturday 4:00-7:00 PM.\nGreen Hospital, Joydebpur, Gazipur — Sunday & Tuesday 4:00-7:00 PM.\nMonno Medical College & Hospital, Manikganj — Friday, Monday & Wednesday (call to confirm time).\nIslami Bank Hospital, Naya Paltan, Room 302 — Saturday & Thursday 4:00-6:00 PM.\nPlease call/WhatsApp 01913-734526 to confirm today's chamber before visiting.";
    if (has("appointment","book","serial","অ্যাপয়েন্টমেন্ট","বুক","সিরিয়াল"))
      return bn ? "অ্যাপয়েন্টমেন্টের জন্য 01913-734526 নম্বরে কল বা WhatsApp করুন, অথবা dr.fatemamirza@gmail.com-এ ইমেইল করুন। কোন চেম্বারে আসতে চান জানালে সময় নিশ্চিত করে দেওয়া হবে।"
        : "To book an appointment, call or WhatsApp 01913-734526, or email dr.fatemamirza@gmail.com. Tell us which chamber you prefer and we will confirm your time.";
    if (has("treatment","service","surgery","operation","চিকিৎসা","সার্জারি","অপারেশন","burn","পোড়া","cleft","scar","দাগ","diabetic","ডায়াবেটিক"))
      return bn ? "ডা. ফাতেমা মির্জার বিশেষ ক্ষেত্র: পোড়া ও পোড়া-পরবর্তী পুনর্গঠন, ক্লেফট সার্জারি, ডায়াবেটিক ফুট ও দীর্ঘমেয়াদি ক্ষত, দাগের চিকিৎসা, স্কিন গ্রাফট ও ফ্ল্যাপ সার্জারি এবং নান্দনিক সার্জারি। বিস্তারিত জানতে Treatments পেজ দেখুন বা WhatsApp করুন 01913-734526।"
        : "Dr. Fatema Mirza specialises in burn and post-burn reconstruction, cleft surgery, diabetic foot and chronic wound care, scar management, skin grafting and flap surgery, and aesthetic surgery. See the Treatments page or WhatsApp 01913-734526 for details.";
    if (has("price","cost","fee","koto","taka","খরচ","দাম","ফি","টাকা"))
      return bn ? "খরচ রোগীর অবস্থা ও পরীক্ষার উপর নির্ভর করে, তাই আগে চেম্বারে দেখানো দরকার। বিস্তারিত জানতে 01913-734526 নম্বরে WhatsApp করুন।"
        : "Cost depends on your condition and examination, so an in-person consultation is needed first. WhatsApp 01913-734526 for guidance.";
    if (has("doctor","qualification","degree","member","ডাক্তার","যোগ্যতা","সদস্য","bmdc"))
      return bn ? "ডা. ফাতেমা মির্জা: MBBS (২০১৭), MS প্লাস্টিক সার্জারি (ঢাকা মেডিকেল কলেজ, ২০২৬), BMDC রেজি. নং 88510। তিনি মন্নু মেডিকেল কলেজ ও হাসপাতালের প্লাস্টিক ও পুনর্গঠনমূলক সার্জারি বিভাগের কনসালট্যান্ট। SOSB, SPSB, ISAPS, BSAPS ও BSBCS-এর সদস্য।"
        : "Dr. Fatema Mirza: MBBS (2017), MS in Plastic Surgery (Dhaka Medical College, 2026), BMDC Reg. No. 88510. Consultant at Monno Medical College & Hospital. Member of SOSB, SPSB, ISAPS, BSAPS and BSBCS.";
    if (has("phone","whatsapp","contact","email","যোগাযোগ","ফোন","নম্বর"))
      return bn ? "যোগাযোগ: কল/WhatsApp 01913-734526, ইমেইল dr.fatemamirza@gmail.com, Facebook: facebook.com/fatemamirza27"
        : "Contact: call/WhatsApp 01913-734526, email dr.fatemamirza@gmail.com, Facebook: facebook.com/fatemamirza27";
    return null;
  }

  function ask(q) {
    q = (q || "").trim();
    if (!q) return;
    addMsg(q, "me");
    history.push({ r: "me", t: q });
    var local = localAnswer(q);
    // Quick-button taps are known topics: answer instantly, no network wait.
    if (local && t.quick.indexOf(q) > -1) {
      addMsg(local, "bot");
      history.push({ r: "bot", t: local });
      return;
    }
    var typing = addMsg(t.typing, "bot");
    var done = false;
    // If the AI is slow and we already know this topic, show the known
    // answer after 4s instead of leaving the visitor staring at Typing...
    var slowTimer = setTimeout(function () {
      if (!done && local) {
        typing.textContent = local;
        msgs.scrollTop = msgs.scrollHeight;
      }
    }, 4000);
    var ctrl = window.AbortController ? new AbortController() : null;
    var hardTimer = setTimeout(function () {
      if (ctrl) ctrl.abort();
    }, 15000);
    function finish(a) {
      done = true;
      clearTimeout(slowTimer);
      clearTimeout(hardTimer);
      typing.textContent = a;
      history.push({ r: "bot", t: a });
      msgs.scrollTop = msgs.scrollHeight;
    }
    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: q, history: history.slice(0, -1) }),
      signal: ctrl ? ctrl.signal : undefined,
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        finish((j && j.a) || local || t.fallback);
      })
      .catch(function () {
        finish(local || t.fallback);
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
      if (!greeted) {
        greeted = true;
        addMsg(t.hello, "bot");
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
    if (!greeted) { greeted = true; addMsg(t.hello, "bot"); }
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
