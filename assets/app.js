(function(){
  const KEY_THEME = "examTickets.theme";
  const $ = (s)=>document.querySelector(s);

  const data = (window.__TICKETS__ || []);

  const listEl = $("#list");
  const qEl = $("#q");
  const themeBtn = $("#themeBtn");
  const countEl = $("#count");
  const mainTitle = $("#mainTitle");
  const mainMeta = $("#mainMeta");
  const theoryBody = $("#theoryBody");
  const practiceBody = $("#practiceBody");
  const explainBody = $("#explainBody");
  const codeEl = $("#code");
  const copyBtn = $("#copyBtn");

  function setTheme(theme){
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(KEY_THEME, theme); } catch(e){}
    themeBtn.textContent = theme === "light" ? "🌙 Тема" : "☀️ Тема";
  }
  function initTheme(){
    let saved = null;
    try { saved = localStorage.getItem(KEY_THEME); } catch(e){}
    if(saved) return setTheme(saved);
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    setTheme(prefersLight ? "light" : "dark");
  }

  function itemTemplate(t){
    return `
      <div class="item" data-id="${t.n}">
        <div class="badge">${t.n}</div>
        <div>
          <div style="font-weight:900">${t.title}</div>
          <div class="small">Билет ${t.n}</div>
        </div>
      </div>
    `;
  }

  function stripHtml(html){
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  }

  function getCurrentId(){
    const m = location.hash.match(/#ticket-(\d+)/);
    if(!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) ? n : null;
  }

  function setActive(id){
    listEl.querySelectorAll(".item").forEach(el=>{
      el.setAttribute("data-active", el.getAttribute("data-id") == String(id) ? "true" : "false");
    });
  }

  function openTicket(id, push=true){
    const t = data.find(x => x.n === Number(id));
    if(!t) return;

    if(push) location.hash = `ticket-${t.n}`;
    setActive(t.n);

    mainTitle.textContent = `Билет ${t.n}: ${t.title}`;
    mainMeta.textContent = "Теория → Практика → Решение (с объяснениями)";

    theoryBody.innerHTML = t.theory;
    practiceBody.innerHTML = t.practice;
    explainBody.innerHTML = t.explain;
    codeEl.textContent = t.solution_code;
  }

  function renderList(){
    const q = (qEl.value || "").trim().toLowerCase();
    const filtered = !q ? data : data.filter(t =>
      t.title.toLowerCase().includes(q) ||
      stripHtml(t.theory).toLowerCase().includes(q) ||
      stripHtml(t.practice).toLowerCase().includes(q)
    );

    listEl.innerHTML = filtered.map(itemTemplate).join("");
    countEl.textContent = `Билетов: ${filtered.length}/20`;

    const current = getCurrentId() || (filtered[0]?.n ?? 1);
    const exists = filtered.some(t => t.n === current);
    openTicket(exists ? current : (filtered[0]?.n ?? 1), false);
  }

  listEl.addEventListener("click", (e)=>{
    const item = e.target.closest(".item");
    if(!item) return;
    openTicket(Number(item.getAttribute("data-id")));
  });

  qEl.addEventListener("input", renderList);

  async function copyText(text){
    // Modern API (works on https/localhost)
    try{
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch(e){}
    // Fallback for file://
    try{
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch(e){
      return false;
    }
  }

  copyBtn.addEventListener("click", async ()=>{
    const ok = await copyText(codeEl.textContent);
    if(ok){
      copyBtn.textContent = "✅ Скопировано";
      setTimeout(()=>copyBtn.textContent="📋 Копировать", 900);
    } else {
      alert("Копирование недоступно в этом режиме. Выдели код и скопируй вручную (Ctrl+C).");
    }
  });

  themeBtn.addEventListener("click", ()=>{
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    setTheme(cur === "light" ? "dark" : "light");
  });

  window.addEventListener("hashchange", ()=>{
    const id = getCurrentId();
    if(id) openTicket(id, false);
  });

  // If data didn't load, show a friendly message
  if(!Array.isArray(data) || data.length === 0){
    mainTitle.textContent = "Ошибка загрузки данных";
    mainMeta.textContent = "Похоже, не удалось прочитать билеты.";
    return;
  }

  initTheme();
  renderList();
})();