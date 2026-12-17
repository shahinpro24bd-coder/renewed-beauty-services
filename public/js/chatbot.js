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
    ".fm-chat-wrap{position:fixed;right:18px;bottom:18px;z-index:99990;display:flex;flex-direction:column;align-items:flex-end;gap:12px;font-family:'Hind Siliguri','Work Sans',sans-serif}" +
    ".fm-wa-btn{width:56px;height:56px;border-radius:50%;background:#25d366;color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px;box-shadow:0 10px 28px rgba(0,0,0,.25);text-decoration:none}" +
    ".fm-chat-btn{width:60px;height:60px;border-radius:50%;border:2px solid #d4af37;background:linear-gradient(145deg,#1c2b4a,#0f1c33);color:#f3d27a;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:26px;box-shadow:0 12px 32px rgba(15,28,51,.45)}" +
    ".fm-chat-btn:hover{transform:translateY(-2px)}" +
    ".fm-chat-box{display:none;width:min(370px,calc(100vw - 32px));height:min(540px,calc(100dvh - 170px));background:#fffdf7;border:1px solid #e7d9ae;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(15,28,51,.35);flex-direction:column}" +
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

  function ask(q) {
    q = (q || "").trim();
    if (!q) return;
    addMsg(q, "me");
    history.push({ r: "me", t: q });
    var typing = addMsg(t.typing, "bot");
    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: q, history: history.slice(0, -1) }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        var a = (j && j.a) || t.fallback;
        typing.textContent = a;
        history.push({ r: "bot", t: a });
        msgs.scrollTop = msgs.scrollHeight;
      })
      .catch(function () {
        typing.textContent = t.fallback;
        msgs.scrollTop = msgs.scrollHeight;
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
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value;
    input.value = "";
    ask(q);
  });
})();
