/* Control panel: sign in with the admin password, then switch categories on/off. */
(() => {
  const D = window.AYA;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KEY = "aya-admin-key";
  let key = sessionStorage.getItem(KEY) || "";
  let cats = [];

  const api = async (path, opts = {}) => {
    const r = await fetch(path, { ...opts, headers: { "Content-Type": "application/json", "x-admin-key": key, ...(opts.headers || {}) } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || r.status); e.status = r.status; throw e; }
    return j;
  };

  let tt;
  const toast = (msg, bad = false) => {
    const t = $("#toast"); t.textContent = msg; t.classList.toggle("bad", bad); t.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600);
  };

  const fmtDate = (d) => { try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d)); } catch (_) { return ""; } };

  function render() {
    const on = cats.filter((c) => c.enabled).length;
    $("#onCount").textContent = on;
    $("#allCount").textContent = cats.length;
    $("#ring").style.setProperty("--p", cats.length ? on / cats.length : 0);
    $("#cats").innerHTML = cats.map((c) => {
      const k = D.collections[c.slug] || {};
      const n = (k.projects || []).length;
      const src = k.img ? `/.netlify/images?url=${encodeURIComponent(k.img)}&w=260&h=260&fit=cover&fm=webp&q=75` : "";
      return `<article class="cat${c.enabled ? " on" : ""}" data-slug="${esc(c.slug)}">
        <div class="cat-img">${src ? `<img src="${src}" alt="" loading="lazy">` : ""}</div>
        <div class="cat-info">
          <h2>${esc(c.name.ar)}</h2><span class="en">${esc(c.name.en)}</span>
          <div class="meta">
            <span class="pill ${c.enabled ? "ok" : "no"}">${c.enabled ? "ظاهر في الموقع" : "مخفي"}</span>
            <span>${n} مشاريع</span>
            ${c.updatedAt ? `<span>· آخر تعديل ${esc(fmtDate(c.updatedAt))}</span>` : ""}
          </div>
        </div>
        <label class="sw" title="${c.enabled ? "إيقاف" : "تفعيل"}">
          <input type="checkbox" role="switch" ${c.enabled ? "checked" : ""} aria-label="${c.enabled ? "إيقاف" : "تفعيل"} ${esc(c.name.ar)}">
          <span></span>
        </label>
      </article>`;
    }).join("");
  }

  $("#cats").addEventListener("change", async (e) => {
    const input = e.target.closest("input[type=checkbox]"); if (!input) return;
    const card = input.closest(".cat"), slug = card.dataset.slug, enabled = input.checked;
    const c = cats.find((x) => x.slug === slug);
    card.classList.add("busy"); input.disabled = true;
    try {
      const j = await api(`/api/admin/categories/${encodeURIComponent(slug)}`, { method: "PATCH", body: JSON.stringify({ enabled }) });
      Object.assign(c, j.category);
      toast(enabled ? `تم تفعيل «${c.name.ar}» ✦` : `تم إيقاف «${c.name.ar}»`);
    } catch (err) {
      if (err.status === 401) return signOut("انتهت الجلسة، سجّلي الدخول من جديد.");
      toast("تعذّر الحفظ، حاولي مرة أخرى.", true);
    }
    render();
  });

  document.querySelectorAll("[data-bulk]").forEach((b) => b.addEventListener("click", async () => {
    const enabled = b.dataset.bulk === "true";
    try {
      const j = await api("/api/admin/categories/bulk", { method: "POST", body: JSON.stringify({ enabled }) });
      cats = j.categories; render();
      toast(enabled ? "كل التصنيفات ظاهرة الآن" : "تم إخفاء كل التصنيفات");
    } catch (err) {
      if (err.status === 401) return signOut("انتهت الجلسة، سجّلي الدخول من جديد.");
      toast("تعذّر الحفظ، حاولي مرة أخرى.", true);
    }
  }));

  async function enter() {
    const j = await api("/api/admin/categories");
    cats = j.categories;
    $("#login").hidden = true; $("#app").hidden = false;
    render();
  }

  function signOut(msg = "") {
    key = ""; sessionStorage.removeItem(KEY);
    $("#app").hidden = true; $("#login").hidden = false;
    $("#loginErr").textContent = msg; $("#pw").value = ""; $("#pw").focus();
  }
  $("#logout").addEventListener("click", () => signOut());

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#loginBtn"), err = $("#loginErr");
    btn.disabled = true; err.textContent = "";
    key = $("#pw").value;
    try {
      await api("/api/admin/login", { method: "POST" });
      sessionStorage.setItem(KEY, key);
      await enter();
    } catch (ex) {
      key = "";
      err.textContent = ex.status === 401 ? "كلمة المرور غير صحيحة." : ex.status === 503 ? "لم يتم ضبط كلمة مرور اللوحة بعد." : "تعذّر الاتصال، حاولي مرة أخرى.";
      const card = $("#loginForm"); card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
    } finally { btn.disabled = false; }
  });

  if (key) enter().catch(() => signOut());
})();
