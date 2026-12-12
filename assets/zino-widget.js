(() => {
  "use strict";
  if (document.getElementById("zino-widget")) return;
  const API = "https://zino-ai-api.colonyus666.workers.dev/v1/chat";
  const SITE_ID = "colony-qr";
  const SESSION_KEY = "zino_colony_qr_session_v1";
  const HISTORY_KEY = "zino_colony_qr_history_v1";
  function getLanguageCopy() {
    let saved = ""; try { saved = localStorage.getItem("colony_qr_language") || ""; } catch (_) {}\n    const pageLang = (document.documentElement.lang || "en").toLowerCase();\n    const lang = (["ar","fr","en"].includes(saved) ? saved : pageLang).toLowerCase();
    if (lang.startsWith("ar")) return {lang:"ar",dir:"rtl",status:"مساعد COLONY QR",welcome:"مرحباً! أنا زينو، مساعد COLONY QR. كيف نقدر نعاونك في رموز QR والصفحات الرقمية؟",placeholder:"اكتب رسالتك هنا...",send:"إرسال",foot:"ZINO AI by COLONY",error:"تعذر الاتصال حالياً. تحقق من اتصالك وحاول مجدداً.",failed:"لم أتمكن من الحصول على إجابة.",busy:"زينو يكتب..."};
    if (lang.startsWith("fr")) return {lang:"fr",dir:"ltr",status:"Assistant COLONY QR",welcome:"Bonjour ! Je suis Zino, l’assistant de COLONY QR. Comment puis-je vous aider avec les QR codes et les pages digitales ?",placeholder:"Écrivez votre message...",send:"Envoyer",foot:"ZINO AI by COLONY",error:"Connexion impossible pour le moment. Vérifiez votre connexion puis réessayez.",failed:"Je n’ai pas pu obtenir de réponse.",busy:"Zino écrit..."};
    return {lang:"en",dir:"ltr",status:"COLONY QR assistant",welcome:"Hello! I'm Zino, the COLONY QR assistant. How can I help with QR codes and digital pages?",placeholder:"Type your message...",send:"Send",foot:"ZINO AI by COLONY",error:"Connection unavailable. Please try again shortly.",failed:"I couldn't get a reply.",busy:"Zino is typing..."};
  }
  let copy = getLanguageCopy();
  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "zq-" + Date.now() + "-" + Math.random().toString(36).slice(2);
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  let history = [];
  try { const saved = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || "[]"); if (Array.isArray(saved)) history = saved.slice(-20); } catch (_) {}
  const mascot = "https://raw.githubusercontent.com/colony-ha/Colony-Digital/main/assets/ZINO%20AI%20Robot%20Crowned%20Chatbot%20Mascot.png";
  const root = document.createElement("div");
  root.id = "zino-widget";
  root.innerHTML =
    '<button id="zino-launcher" type="button" aria-label="Open Zino AI" aria-expanded="false">' +
    '<img src="' + mascot + '" alt="" aria-hidden="true"></button>' +
    '<section id="zino-panel" role="dialog" aria-label="Zino AI chat" aria-modal="false">' +
    '<header class="zino-head"><div class="zino-avatar" aria-hidden="true"><img src="' + mascot + '" alt=""></div><div class="zino-headcopy"><strong>ZINO AI <span style="font-size:10px;color:#c8a45a">by COLONY</span></strong><small>' + copy.status + '</small></div><button id="zino-close" type="button" aria-label="Close chat">×</button></header>' +
    '<div id="zino-messages" aria-live="polite"></div>' +
    '<form class="zino-compose" id="zino-form"><textarea id="zino-input" rows="1" maxlength="2000" placeholder="' + copy.placeholder + '" aria-label="' + copy.placeholder + '"></textarea><button id="zino-send" type="submit" aria-label="' + copy.send + '">➤</button></form>' +
    '<div class="zino-footnote">' + copy.foot + '</div></section>';
  document.body.appendChild(root);
  const launcher = root.querySelector("#zino-launcher"), panel = root.querySelector("#zino-panel");
  const close = root.querySelector("#zino-close"), messages = root.querySelector("#zino-messages");
  const form = root.querySelector("#zino-form"), input = root.querySelector("#zino-input"), send = root.querySelector("#zino-send");
  function appendInlineText(parent, value) {
    const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https:\/\/[^)\s]+\))/g;
    let last = 0;
    for (const match of value.matchAll(pattern)) {
      if (match.index > last) parent.appendChild(document.createTextNode(value.slice(last, match.index)));
      const token = match[0];
      if (token.startsWith("**")) {
        const strong = document.createElement("strong"); strong.textContent = token.slice(2, -2); parent.appendChild(strong);
      } else if (token.startsWith("`")) {
        const code = document.createElement("code"); code.textContent = token.slice(1, -1); parent.appendChild(code);
      } else {
        const parsed = token.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
        if (parsed) { const link = document.createElement("a"); link.textContent = parsed[1]; link.href = parsed[2]; link.target = "_blank"; link.rel = "noopener noreferrer"; parent.appendChild(link); }
        else parent.appendChild(document.createTextNode(token));
      }
      last = match.index + token.length;
    }
    if (last < value.length) parent.appendChild(document.createTextNode(value.slice(last)));
  }
  function addMessage(role, value, extraClass) {
    const item = document.createElement("div");
    item.className = "zino-message " + (role === "user" ? "user" : "bot") + (extraClass ? " " + extraClass : "");
    if (role !== "user" && !extraClass) {
      let list = null;
      for (const line of String(value).split(/\r?\n/)) {
        const bullet = line.match(/^\s*[-*]\s+(.+)$/);
        if (bullet) { if (!list) { list = document.createElement("ul"); item.appendChild(list); } const li = document.createElement("li"); appendInlineText(li, bullet[1]); list.appendChild(li); }
        else { list = null; const p = document.createElement("div"); if (line) appendInlineText(p, line); else p.appendChild(document.createElement("br")); item.appendChild(p); }
      }
    } else item.textContent = value;
    messages.appendChild(item); messages.scrollTop = messages.scrollHeight; return item;
  }
  function saveHistory() { try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-20))); } catch (_) {} }
  if (history.length) history.forEach(item => addMessage(item.role, item.content)); else addMessage("assistant", copy.welcome);
  function openPanel() { panel.classList.add("zino-open"); launcher.style.display = "none"; launcher.setAttribute("aria-expanded", "true"); input.focus(); }
  function closePanel() { panel.classList.remove("zino-open"); launcher.style.display = "grid"; launcher.setAttribute("aria-expanded", "false"); }
  launcher.addEventListener("click", openPanel); close.addEventListener("click", closePanel);
  function syncLanguage() {
    const next = getLanguageCopy(); copy = next; root.lang = next.lang; root.dir = next.dir;
    const status = root.querySelector(".zino-headcopy small"); if (status) status.textContent = next.status;
    input.placeholder = next.placeholder; input.setAttribute("aria-label", next.placeholder); send.setAttribute("aria-label", next.send);
    root.querySelector(".zino-footnote").textContent = next.foot;
    if (history.length === 0 && messages.children.length === 1) messages.firstElementChild.textContent = next.welcome;
  }
  new MutationObserver(syncLanguage).observe(document.documentElement, {attributes:true, attributeFilter:["lang","dir"]});\n  window.addEventListener("storage", event => { if (event.key === "colony_qr_language") syncLanguage(); });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const message = input.value.trim(); if (!message || send.disabled) return;
    addMessage("user", message); history.push({role:"user",content:message}); saveHistory();
    input.value = ""; send.disabled = true; const pending = addMessage("assistant", copy.busy, "pending");
    try {
      const response = await fetch(API, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({siteId:SITE_ID,sessionId,message,language:copy.lang,history:history.slice(-12)})});
      const result = await response.json(); pending.remove();
      if (!response.ok || !result.success || typeof result.reply !== "string") { const code = result && typeof result.error === "string" ? result.error : "http_" + response.status; addMessage("assistant", copy.failed + " (" + code + ")"); return; }
      addMessage("assistant", result.reply); history.push({role:"assistant",content:result.reply}); saveHistory();
    } catch (_) { pending.remove(); addMessage("assistant", copy.error); }
    finally { send.disabled = false; input.focus(); }
  });
  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 100) + "px"; });
  if (window.visualViewport) {
    const fitMobileChat = () => {
      if (window.matchMedia("(max-width: 640px)").matches && panel.classList.contains("zino-open")) { panel.style.height = window.visualViewport.height + "px"; panel.style.top = window.visualViewport.offsetTop + "px"; messages.scrollTop = messages.scrollHeight; }
      else { panel.style.height = ""; panel.style.top = ""; }
    };
    window.visualViewport.addEventListener("resize", fitMobileChat); window.visualViewport.addEventListener("scroll", fitMobileChat);
    window.addEventListener("orientationchange", fitMobileChat); input.addEventListener("focus", () => requestAnimationFrame(fitMobileChat));
  }
  input.addEventListener("keydown", event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); } });
})();