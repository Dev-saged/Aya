/* Aya Elagha portfolio — renders collections from data.js, filtered by the
   category visibility saved in the control panel (/api/categories). */
(() => {
  const D = window.AYA;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const img = (src, w) => `/.netlify/images?url=${encodeURIComponent(src)}&w=${w}&fm=webp&q=78`;

  let lang = root.lang === "en" ? "en" : "ar";
  window.lang = lang;
  let categories = D.categories.slice();
  let active = "all";
  const T = (o) => (o && (o[lang] ?? o.ar)) || "";

  /* ---------- language ---------- */
  function applyLang() {
    root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr"; window.lang = lang;
    document.querySelectorAll("[data-en]").forEach((el) => {
      if (el.dataset.ar === undefined) el.dataset.ar = el.textContent;
      el.textContent = lang === "en" ? el.dataset.en : el.dataset.ar;
    });
    document.querySelectorAll(".lang-tg button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    document.title = lang === "en" ? "Aya Elagha · Portfolio" : "أية الاغا · معرض الأعمال";
    render();
  }
  document.querySelectorAll(".lang-tg button").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang;
    try { localStorage.setItem("aya-lang", lang); } catch (_) {}
    applyLang();
  }));

  /* ---------- rendering ---------- */
  const visible = () => categories.filter((c) => c.enabled && D.collections[c.slug]).sort((a, b) => a.order - b.order);

  function render() {
    const cats = visible();
    if (active !== "all" && !cats.some((c) => c.slug === active)) active = "all";

    $("#statCats").textContent = cats.length;

    // chips
    const total = cats.reduce((n, c) => n + D.collections[c.slug].projects.length, 0);
    $("#chips").innerHTML = cats.length ? [
      `<button class="chip${active === "all" ? " on" : ""}" data-cat="all" role="tab">${lang === "en" ? "All" : "الكل"} <small>${total}</small></button>`,
      ...cats.map((c) => `<button class="chip${active === c.slug ? " on" : ""}" data-cat="${c.slug}" role="tab">${esc(T(c.name))} <small>${D.collections[c.slug].projects.length}</small></button>`),
    ].join("") : "";

    // collections
    $("#collections").innerHTML = cats.map((c, i) => {
      const k = D.collections[c.slug];
      return `<article class="coll reveal in${active !== "all" && active !== c.slug ? " hide" : ""}" data-cat="${c.slug}">
        <div class="coll-img">
          <img loading="lazy" src="${img(k.img, 900)}" srcset="${img(k.img, 600)} 600w, ${img(k.img, 900)} 900w, ${img(k.img, 1300)} 1300w" sizes="(max-width:900px) 92vw, 600px" alt="${esc(T(c.name))}">
          <span class="coll-num">${String(i + 1).padStart(2, "0")} / ${String(cats.length).padStart(2, "0")}</span>
        </div>
        <div class="coll-body">
          <span class="mono">${lang === "en" ? "Collection" : "مجموعة"}</span>
          <h3>${esc(T(c.name))}</h3>
          <p class="coll-kicker">${esc(T(k.kicker))}</p>
          <p class="coll-desc">${esc(T(k.desc))}</p>
          <ul class="plist">${k.projects.map((p) => `<li>${esc(T(p.t))}<span>${esc(T(p.c))}</span><time>${p.y}</time></li>`).join("")}</ul>
        </div>
      </article>`;
    }).join("");
    $("#emptyWork").hidden = cats.length > 0;

    // services (only for visible categories)
    const on = new Set(cats.map((c) => c.slug));
    $("#servicesGrid").innerHTML = D.services.filter((s) => on.has(s.cat)).map((s) =>
      `<article class="svc"><i>${s.i}</i><h3>${esc(T(s.t))}</h3><p>${esc(T(s.d))}</p></article>`).join("");
    $("#services").hidden = !on.size;

    // reviews
    $("#reviewsGrid").innerHTML = D.reviews.map((r) =>
      `<figure class="rev"><blockquote>${esc(T(r.q))}</blockquote><figcaption><b>${esc(T(r.n)).charAt(0)}</b><span>${esc(T(r.n))}<small>${esc(T(r.r))}</small></span></figcaption></figure>`).join("");

    // marquee
    const names = (cats.length ? cats : D.categories).map((c) => `<span>${esc(T(c.name))}</span><b>✦</b>`).join("");
    $("#marquee").innerHTML = names + names + names + names;

    // form select
    $("#formCategory").innerHTML = cats.map((c) => `<option value="${c.slug}">${esc(T(c.name))}</option>`).join("") +
      `<option value="other">${lang === "en" ? "Other" : "أخرى"}</option>`;
  }

  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    active = b.dataset.cat;
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === b));
    document.querySelectorAll(".coll").forEach((el) => el.classList.toggle("hide", active !== "all" && el.dataset.cat !== active));
  });

  /* ---------- data ---------- */
  async function loadCategories() {
    try {
      const r = await fetch("/api/categories", { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      if (Array.isArray(j.categories) && j.categories.length) { categories = j.categories; render(); }
    } catch (_) { /* keep fallback list from data.js */ }
  }

  /* ---------- reveal on scroll ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" }) : null;
  document.querySelectorAll(".reveal").forEach((el) => io ? io.observe(el) : el.classList.add("in"));

  /* ---------- contact ---------- */
  if (D.whatsapp) { const wa = $("#waBtn"); wa.href = `https://wa.me/${D.whatsapp}`; wa.hidden = false; }
  $("#contactForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, msg = $("#formMsg"), btn = f.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(f)).toString() });
      if (!r.ok) throw new Error(r.status);
      f.reset();
      msg.textContent = lang === "en" ? "Thank you! Your message has arrived, I'll get back to you soon." : "شكراً لك! وصلتني رسالتك وسأردّ عليك قريباً.";
    } catch (_) {
      msg.textContent = lang === "en" ? "Something went wrong, please try again." : "حدث خطأ، حاول مرة أخرى.";
    } finally { btn.disabled = false; }
  });
  $("#year").textContent = new Date().getFullYear();

  applyLang();
  loadCategories();
})();
