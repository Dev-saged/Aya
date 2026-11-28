/* =====================================================================
   AYA ELAGHA PORTFOLIO — Dynamic Interactive Frontend Engine v5
   ===================================================================== */
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let lang = root.lang === "en" ? "en" : "ar";
  window.lang = lang;
  let state = window.AYAStore.resetDefaults();
  let activeCat = "all";

  // Carousel state
  let galleryImgs = [];
  let slideIdx = 0;

  // Smart WhatsApp visibility state
  let contactInView = false;
  let overlayOpen = false;

  const T = (o) => {
    if (!o) return "";
    if (typeof o === "string") return o;
    return (o[lang] && o[lang].trim()) || (o.ar && o.ar.trim()) || (o.en && o.en.trim()) || "";
  };

  /* ---------- Crisp SVG Icons for Social Platforms ---------- */
  const SOC_ICONS = {
    instagram: '<svg viewBox="0 0 24 24"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z"/></svg>',
    behance: '<svg viewBox="0 0 24 24"><path d="M8.84 10.89c1.2-.58 1.88-1.5 1.88-2.85C10.72 5.4 8.76 4.5 6.3 4.5H1v15h5.6c2.77 0 4.82-1.35 4.82-4.3 0-1.92-.92-3.43-2.58-4.31ZM4.07 7h2.06c1.04 0 1.8.42 1.8 1.52 0 1.04-.66 1.54-1.72 1.54H4.07V7Zm2.22 10H4.07v-3.52h2.25c1.24 0 2.02.52 2.02 1.8 0 1.26-.82 1.72-2.05 1.72ZM15.1 6.7h5.35V5.1H15.1v1.6Zm2.75 1.75c-3.17 0-5.22 2.38-5.22 5.65 0 3.35 2.05 5.65 5.36 5.65 2.4 0 4.22-1.15 4.88-3.44h-2.6c-.36.92-1.18 1.32-2.2 1.32-1.52 0-2.46-.9-2.56-2.66h7.48c.26-3.78-1.6-6.52-5.14-6.52Zm-2.32 4.54c.16-1.46 1.04-2.36 2.35-2.36 1.38 0 2.16.92 2.26 2.36h-4.61Z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z"/></svg>',
    pinterest: '<svg viewBox="0 0 24 24"><path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.636 7.868 6.357 9.323-.088-.792-.167-2.008.035-2.874.182-.78 1.175-4.98 1.175-4.98s-.3-.6-.3-1.487c0-1.392.807-2.432 1.812-2.432.854 0 1.267.641 1.267 1.41 0 .858-.547 2.142-.83 3.332-.236.996.5 1.808 1.482 1.808 1.778 0 3.146-1.875 3.146-4.581 0-2.395-1.721-4.07-4.179-4.07-2.847 0-4.518 2.135-4.518 4.342 0 .86.331 1.782.745 2.283.082.1.094.187.069.288-.076.314-.244.996-.277 1.135-.044.183-.145.222-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.966-.527-2.292-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2Z"/></svg>',
    dribbble: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm6.605 4.61a8.502 8.502 0 0 1 1.93 5.314c-.281-.054-3.101-.629-5.943-.271-.065-.141-.12-.293-.184-.445a25.416 25.416 0 0 0-.564-1.236c3.145-1.28 4.577-3.124 4.761-3.362ZM12 3.475c2.17 0 4.154.813 5.662 2.148-.152.216-1.443 1.941-4.48 3.08-1.399-2.57-2.95-4.675-3.189-5A8.687 8.687 0 0 1 12 3.475Zm-3.633.803a53.896 53.896 0 0 1 3.167 4.935c-3.992 1.063-7.517 1.04-7.896 1.04a8.581 8.581 0 0 1 4.729-5.975ZM3.453 12.01v-.26c.37.01 4.512.065 8.775-1.215.25.477.477.965.694 1.453-.109.033-.228.065-.336.098-4.404 1.42-6.747 5.303-6.942 5.629a8.522 8.522 0 0 1-2.19-5.705ZM12 20.547a8.482 8.482 0 0 1-5.239-1.8c.152-.315 1.888-3.656 6.703-5.337.022-.01.033-.01.054-.022a35.318 35.318 0 0 1 1.823 6.475 8.4 8.4 0 0 1-3.341.684Zm4.761-1.465c-.086-.52-.542-3.015-1.659-6.084 2.679-.423 5.022.271 5.314.369a8.468 8.468 0 0 1-3.655 5.715Z"/></svg>'
  };

  /* ---------- Clean URL Smooth Navigation (NO #top or #hash clutter!) ---------- */
  function cleanUrl() {
    if (location.hash) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
    }
  }
  cleanUrl();

  function smoothJump(targetSel) {
    if (!targetSel || targetSel === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      cleanUrl();
      return;
    }
    const target = $(targetSel);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      cleanUrl();
    }
  }

  // Intercept ALL internal anchor clicks (including top brand logo & nav links)
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href === "#") return;
    e.preventDefault();
    if (drawer && drawer.classList.contains("open")) setDrawer(false);
    smoothJump(href);
  });

  /* ---------- Smart Non-Obstructive WhatsApp Visibility ---------- */
  function syncWaFloat() {
    const waFloat = $("#waFloat");
    if (!waFloat || waFloat.hidden) return;
    waFloat.classList.toggle("hidden-smart", contactInView || overlayOpen);
  }

  if ("IntersectionObserver" in window && $("#contact")) {
    new IntersectionObserver((entries) => {
      contactInView = entries[0].isIntersecting;
      syncWaFloat();
    }, { threshold: 0.15 }).observe($("#contact"));
  }

  /* ---------- Scroll Progress + Scroll-Spy Active Nav ---------- */
  const progressBar = $("#readProgress");
  const navLinks = [...document.querySelectorAll('.links a[href^="#"]')];
  const spySections = navLinks.map((a) => ({ a, el: $(a.getAttribute("href")) })).filter((x) => x.el);

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (progressBar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = h > 0 ? `${Math.min(100, (y / h) * 100)}%` : "0%";
    }
    let current = null;
    for (const s of spySections) {
      if (s.el.getBoundingClientRect().top <= 140) current = s.a;
    }
    navLinks.forEach((a) => a.classList.toggle("active", a === current));
  }, { passive: true });

  /* ---------- Glassmorphism Mobile Drawer ---------- */
  const menuBtn = $("#menuBtn"), drawer = $("#mobileDrawer"), backdrop = $("#drawerBackdrop"), drawerClose = $("#drawerClose");
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    menuBtn.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    overlayOpen = open || (modal && modal.classList.contains("open"));
    document.body.style.overflow = overlayOpen ? "hidden" : "";
    syncWaFloat();
  }
  menuBtn && menuBtn.addEventListener("click", () => setDrawer(!drawer.classList.contains("open")));
  drawerClose && drawerClose.addEventListener("click", () => setDrawer(false));
  backdrop && backdrop.addEventListener("click", () => setDrawer(false));

  /* ---------- Language Switching ---------- */
  function applyLang() {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    window.lang = lang;
    document.querySelectorAll("[data-en]").forEach((el) => {
      if (el.dataset.ar === undefined) el.dataset.ar = el.textContent;
      el.textContent = lang === "en" ? el.dataset.en : el.dataset.ar;
    });
    document.querySelectorAll(".lang-tg button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    render();
  }
  document.querySelectorAll(".lang-tg button").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang;
    try { localStorage.setItem("aya-lang", lang); } catch (_) {}
    applyLang();
  }));

  /* ---------- Social Links Markup ---------- */
  function buildSocialsHTML() {
    const active = (state.socials || []).filter((s) => s.enabled && s.url && s.url.trim());
    if (!active.length) return "";
    return active.map((s) => {
      const url = s.url.trim().startsWith("http") ? s.url.trim() : `https://${s.url.trim()}`;
      return `<a class="soc-btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}" title="${esc(s.label)}">${SOC_ICONS[s.id] || "↗"}</a>`;
    }).join("");
  }

  /* ---------- Main Dynamic Render ---------- */
  const visibleCats = () => (state.categories || []).filter((c) => c.enabled).sort((a, b) => (a.order || 0) - (b.order || 0));

  function render() {
    const P = state.profile || {};
    const nameStr = T(P.name) || (lang === "en" ? "Aya N. Elagha" : "آية الأغا");
    document.title = lang === "en" ? `${nameStr} · Portfolio` : `${nameStr} · معرض الأعمال`;

    $("#brandName").textContent = nameStr;
    $("#drawerBrandName").textContent = nameStr;
    $("#heroTag").textContent = T(P.heroTag);
    $("#heroAvailText").textContent = P.available !== false ? T(P.availableText) : T(P.busyText);
    $("#heroAvailDot").classList.toggle("busy", P.available === false);
    $("#heroLine1").textContent = T(P.heroLine1);
    $("#heroLine2").textContent = T(P.heroLine2);
    $("#heroRole").textContent = T(P.role);
    $("#heroSub").textContent = T(P.heroSub);
    $("#statProjects").textContent = P.statProjects || "+120";
    $("#statYears").textContent = P.statYears || "+6";
    if (P.heroImg) $("#heroImg").src = P.heroImg;

    // Social Media Bars
    const socHTML = buildSocialsHTML();
    ["#heroSocials", "#contactSocials", "#drawerSocials"].forEach((sel) => {
      const box = $(sel);
      if (box) { box.innerHTML = socHTML; box.hidden = !socHTML; }
    });

    // Direct Contact Buttons & Smart Floating WhatsApp
    const waDigits = (P.whatsapp || "").replace(/[^\d]/g, "");
    const waFloat = $("#waFloat"), waBtn = $("#waBtn");
    if (waDigits) {
      const defaultWaMsg = lang === "en"
        ? "Hello Aya! I visited your portfolio and would like to discuss a design project."
        : "مرحباً آية، زرت معرض أعمالك وأرغب بالاستفسار عن مشروع تصميم.";
      const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(defaultWaMsg)}`;
      waFloat.href = waHref; waFloat.hidden = false;
      waBtn.href = waHref; waBtn.hidden = false;
      syncWaFloat();
    } else {
      waFloat.hidden = true;
      waBtn.hidden = true;
    }

    const directBox = $("#directContacts");
    if (directBox) {
      const pills = [];
      if (P.phone) pills.push(`<a class="contact-pill" href="tel:${esc(P.phone)}">📞 <span dir="ltr">${esc(P.phone)}</span></a>`);
      if (P.email) pills.push(`<a class="contact-pill" href="mailto:${esc(P.email)}">✉ <span>${esc(P.email)}</span></a>`);
      if (T(P.location)) pills.push(`<span class="contact-pill">✦ ${esc(T(P.location))}</span>`);
      directBox.innerHTML = pills.join("");
      directBox.hidden = !pills.length;
    }

    // Categories & Projects
    const cats = visibleCats();
    if (activeCat !== "all" && !cats.some((c) => c.slug === activeCat)) activeCat = "all";
    $("#statCats").textContent = cats.length;

    const allProjects = state.projects || [];
    const byCat = (slug) => allProjects.filter((p) => p.cat === slug);
    const totalShownProjects = cats.reduce((n, c) => n + byCat(c.slug).length, 0);

    // Filter Chips
    $("#chips").innerHTML = cats.length ? [
      `<button class="chip${activeCat === "all" ? " on" : ""}" data-cat="all" role="tab">${lang === "en" ? "All" : "الكل"} <small>${totalShownProjects}</small></button>`,
      ...cats.map((c) => `<button class="chip${activeCat === c.slug ? " on" : ""}" data-cat="${esc(c.slug)}" role="tab">${esc(T(c.name))} <small>${byCat(c.slug).length}</small></button>`)
    ].join("") : "";

    // Collections Showcase (Cover image is also clickable to open first project!)
    $("#collections").innerHTML = cats.map((c, i) => {
      const projs = byCat(c.slug);
      const cover = c.img || "img/branding.webp";
      const firstId = projs[0]?.id || "";
      return `<article class="coll reveal in${activeCat !== "all" && activeCat !== c.slug ? " hide" : ""}" data-cat="${esc(c.slug)}">
        <div class="coll-img" ${firstId ? `data-proj-id="${esc(firstId)}" role="button" tabindex="0" aria-label="${esc(T(c.name))}"` : ""}>
          <img loading="lazy" src="${esc(cover)}" alt="${esc(T(c.name))}">
          <span class="coll-num">${String(i + 1).padStart(2, "0")} / ${String(cats.length).padStart(2, "0")}</span>
          ${firstId ? `<span class="coll-open-hint">${lang === "en" ? "Open gallery ↗" : "استعراض المعرض ↗"}</span>` : ""}
        </div>
        <div class="coll-body">
          <span class="mono">${lang === "en" ? "Collection" : "مجموعة"}</span>
          <h3>${esc(T(c.name))}</h3>
          <p class="coll-kicker">${esc(T(c.kicker))}</p>
          <p class="coll-desc">${esc(T(c.desc))}</p>
          ${projs.length ? `<ul class="plist">${projs.map((p) => {
            const imgs = Array.isArray(p.images) && p.images.length ? p.images : [p.img || cover];
            return `<li>
              <button type="button" class="proj-trigger" data-proj-id="${esc(p.id)}">
                <span class="proj-thumb">
                  <img loading="lazy" src="${esc(imgs[0] || cover)}" alt="">
                  ${imgs.length > 1 ? `<span class="proj-count-badge">${imgs.length}</span>` : ""}
                </span>
                <span class="proj-title">${esc(T(p.title))}</span>
                <span class="proj-cat">${esc(T(p.client))}</span>
                <time class="proj-year">${esc(p.year || "")}</time>
                <span class="proj-arrow" aria-hidden="true">${lang === "en" ? "→" : "←"}</span>
              </button>
            </li>`;
          }).join("")}</ul>` : `<p class="mono" style="margin-top:auto">${lang === "en" ? "Projects coming soon" : "مشاريع قريباً"}</p>`}
        </div>
      </article>`;
    }).join("");
    $("#emptyWork").hidden = cats.length > 0;

    // Interactive Services Cards (Clicking any service jumps to Contact & pre-fills it!)
    const onSet = new Set(cats.map((c) => c.slug));
    const shownServices = (state.services || []).filter((s) => !s.cat || onSet.has(s.cat));
    $("#servicesGrid").innerHTML = shownServices.map((s) =>
      `<article class="svc" data-srv-cat="${esc(s.cat || "other")}" data-srv-title="${esc(T(s.title))}" role="button" tabindex="0">
        <i>${esc(s.icon || "◆")}</i>
        <h3>${esc(T(s.title))}</h3>
        <p>${esc(T(s.desc))}</p>
        <span class="svc-cta">${lang === "en" ? "Request service →" : "اطلب هذه الخدمة ←"}</span>
      </article>`
    ).join("");
    $("#services").hidden = !shownServices.length;

    // Reviews
    const reviews = state.reviews || [];
    $("#reviewsGrid").innerHTML = reviews.map((r) =>
      `<figure class="rev"><blockquote>${esc(T(r.quote))}</blockquote><figcaption><b>${esc(T(r.name).charAt(0))}</b><span>${esc(T(r.name))}<small>${esc(T(r.role))}</small></span></figcaption></figure>`
    ).join("");
    $("#reviews").hidden = !reviews.length;

    // Marquee
    const mqSource = cats.length ? cats : (state.categories || []);
    const names = mqSource.map((c) => `<span>${esc(T(c.name))}</span><b>✦</b>`).join("");
    $("#marquee").innerHTML = names + names + names + names;

    // Contact Form Category Select
    $("#formCategory").innerHTML = cats.map((c) => `<option value="${esc(c.slug)}">${esc(T(c.name))}</option>`).join("") +
      `<option value="other">${lang === "en" ? "Other" : "أخرى"}</option>`;

    $("#footName").textContent = lang === "en" ? `${nameStr} · Graphic Designer` : `${nameStr} · مصممة جرافيك`;
  }

  /* ---------- Interactive Stats & Services Click Handlers ---------- */
  document.querySelectorAll(".stats div").forEach((el) => {
    el.addEventListener("click", () => smoothJump("#work"));
  });

  $("#servicesGrid").addEventListener("click", (e) => {
    const card = e.target.closest(".svc");
    if (!card) return;
    const cat = card.dataset.srvCat;
    const title = card.dataset.srvTitle;
    if (cat && $("#formCategory")) {
      const opt = [...$("#formCategory").options].find((o) => o.value === cat);
      if (opt) $("#formCategory").value = cat;
    }
    const msgBox = $("#contactForm textarea[name=message]");
    if (msgBox) {
      msgBox.value = lang === "en"
        ? `Hello! I would like to request the service: ${title}`
        : `مرحباً، أرغب في طلب خدمة: ${title}`;
    }
    smoothJump("#contact");
    setTimeout(() => $("#contactForm input[name=name]")?.focus(), 550);
  });

  /* ---------- Category Chip Filtering ---------- */
  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    activeCat = b.dataset.cat;
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === b));
    document.querySelectorAll(".coll").forEach((el) => el.classList.toggle("hide", activeCat !== "all" && el.dataset.cat !== activeCat));
  });

  /* ---------- Multi-Image Touch-Swipe Carousel inside Project Modal ---------- */
  const modal = $("#projectModal"), modalClose = $("#modalClose");
  const viewport = $("#carouselViewport"), track = $("#carouselTrack");
  const prevBtn = $("#carouselPrev"), nextBtn = $("#carouselNext");
  const counterEl = $("#carouselCounter"), thumbsEl = $("#carouselThumbs");
  const swipeHint = $("#swipeHint"), zoomBtn = $("#carouselZoom");
  const zoomOverlay = $("#zoomOverlay"), zoomImg = $("#zoomImg"), zoomClose = $("#zoomClose");

  function goToSlide(idx, animate = true) {
    if (!galleryImgs.length) return;
    slideIdx = Math.max(0, Math.min(galleryImgs.length - 1, idx));
    track.classList.toggle("dragging", !animate);
    track.style.transform = `translate3d(${-slideIdx * 100}%, 0, 0)`;
    counterEl.textContent = `${slideIdx + 1} / ${galleryImgs.length}`;
    thumbsEl.querySelectorAll(".c-thumb").forEach((t, i) => {
      t.classList.toggle("on", i === slideIdx);
      if (i === slideIdx) t.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
    prevBtn.hidden = galleryImgs.length <= 1 || slideIdx === 0;
    nextBtn.hidden = galleryImgs.length <= 1 || slideIdx === galleryImgs.length - 1;
  }

  prevBtn && prevBtn.addEventListener("click", () => goToSlide(slideIdx - 1));
  nextBtn && nextBtn.addEventListener("click", () => goToSlide(slideIdx + 1));
  thumbsEl && thumbsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".c-thumb");
    if (b) goToSlide(Number(b.dataset.idx));
  });

  // Smooth Touch & Mouse Drag Swipe
  let startX = 0, startY = 0, deltaX = 0, isDragging = false, lockAxis = null;

  function onDragStart(x, y) {
    if (galleryImgs.length <= 1) return;
    startX = x; startY = y; deltaX = 0; isDragging = true; lockAxis = null;
    track.classList.add("dragging");
  }
  function onDragMove(x, y, e) {
    if (!isDragging) return;
    const dx = x - startX, dy = y - startY;
    if (!lockAxis) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        lockAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      } else return;
    }
    if (lockAxis === "y") { isDragging = false; track.classList.remove("dragging"); return; }
    if (e && e.cancelable) e.preventDefault();
    deltaX = dx;
    const w = viewport.clientWidth || 320;
    const pct = (dx / w) * 100;
    // Slight rubber-band resistance at first/last edges
    const edgeResist = (slideIdx === 0 && dx > 0) || (slideIdx === galleryImgs.length - 1 && dx < 0) ? 0.32 : 1;
    track.style.transform = `translate3d(${(-slideIdx * 100) + pct * edgeResist}%, 0, 0)`;
  }
  function onDragEnd() {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove("dragging");
    if (Math.abs(deltaX) > 42) {
      if (deltaX < 0 && slideIdx < galleryImgs.length - 1) goToSlide(slideIdx + 1);
      else if (deltaX > 0 && slideIdx > 0) goToSlide(slideIdx - 1);
      else goToSlide(slideIdx);
    } else {
      goToSlide(slideIdx);
    }
    if (swipeHint) swipeHint.hidden = true;
  }

  if (viewport) {
    viewport.addEventListener("touchstart", (e) => onDragStart(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    viewport.addEventListener("touchmove", (e) => onDragMove(e.touches[0].clientX, e.touches[0].clientY, e), { passive: false });
    viewport.addEventListener("touchend", onDragEnd, { passive: true });
    viewport.addEventListener("touchcancel", onDragEnd, { passive: true });
    viewport.addEventListener("mousedown", (e) => onDragStart(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => { if (isDragging) onDragMove(e.clientX, e.clientY, e); });
    window.addEventListener("mouseup", onDragEnd);
  }

  // Fullscreen Zoom Lightbox
  function openZoom() {
    if (!galleryImgs[slideIdx] || !zoomOverlay) return;
    zoomImg.src = galleryImgs[slideIdx];
    zoomOverlay.classList.add("open");
    zoomOverlay.setAttribute("aria-hidden", "false");
  }
  function closeZoom() {
    if (!zoomOverlay) return;
    zoomOverlay.classList.remove("open");
    zoomOverlay.setAttribute("aria-hidden", "true");
  }
  zoomBtn && zoomBtn.addEventListener("click", openZoom);
  zoomClose && zoomClose.addEventListener("click", closeZoom);
  zoomOverlay && zoomOverlay.addEventListener("click", (e) => { if (e.target === zoomOverlay) closeZoom(); });

  function openProjectModal(projId) {
    const p = (state.projects || []).find((x) => x.id === projId);
    if (!p) return;
    const catObj = (state.categories || []).find((c) => c.slug === p.cat);
    const title = T(p.title);
    const catName = catObj ? T(catObj.name) : "";
    const fallback = (catObj && catObj.img) || "img/branding.webp";

    galleryImgs = (Array.isArray(p.images) && p.images.length) ? p.images : [p.img || fallback];
    slideIdx = 0;

    track.innerHTML = galleryImgs.map((src, i) =>
      `<div class="carousel-slide"><img src="${esc(src)}" alt="${esc(title)} (${i + 1})" loading="${i === 0 ? "eager" : "lazy"}"></div>`
    ).join("");

    thumbsEl.innerHTML = galleryImgs.length > 1
      ? galleryImgs.map((src, i) => `<button type="button" class="c-thumb${i === 0 ? " on" : ""}" data-idx="${i}" aria-label="Image ${i + 1}"><img src="${esc(src)}" alt=""></button>`).join("")
      : "";
    thumbsEl.hidden = galleryImgs.length <= 1;
    counterEl.hidden = galleryImgs.length <= 1;
    if (swipeHint) {
      swipeHint.hidden = galleryImgs.length <= 1;
      swipeHint.textContent = lang === "en" ? "← Swipe images →" : "← اسحب للتنقل بين الصور →";
    }

    goToSlide(0, false);

    $("#modalCat").textContent = catName;
    $("#modalClient").textContent = T(p.client);
    $("#modalClient").hidden = !T(p.client);
    $("#modalYear").textContent = p.year || "";
    $("#modalYear").hidden = !p.year;
    $("#modalTitle").textContent = title;
    $("#modalDesc").textContent = T(p.desc) || (catObj ? T(catObj.desc) : "");

    const waDigits = ((state.profile && state.profile.whatsapp) || "").replace(/[^\d]/g, "");
    const modalWa = $("#modalWaBtn");
    if (waDigits) {
      const txt = lang === "en"
        ? `Hello! I loved "${title}" in your portfolio and would like to request a similar project.`
        : `مرحباً، أعجبني مشروع «${title}» في معرض أعمالك وأرغب بطلب مشروع مشابه.`;
      modalWa.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(txt)}`;
      modalWa.hidden = false;
    } else {
      modalWa.hidden = true;
    }

    $("#modalOrderBtn").onclick = () => {
      closeProjectModal();
      if (p.cat && $("#formCategory")) $("#formCategory").value = p.cat;
      const msgBox = $("#contactForm textarea[name=message]");
      if (msgBox) {
        msgBox.value = lang === "en"
          ? `I would like to discuss a project similar to: ${title}`
          : `أرغب في تنفيذ مشروع مشابه لـ: ${title}`;
      }
      smoothJump("#contact");
    };

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    overlayOpen = true;
    document.body.style.overflow = "hidden";
    syncWaFloat();
  }

  function closeProjectModal() {
    closeZoom();
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    overlayOpen = drawer && drawer.classList.contains("open");
    document.body.style.overflow = overlayOpen ? "hidden" : "";
    syncWaFloat();
  }

  $("#collections").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-proj-id]");
    if (btn) openProjectModal(btn.dataset.projId);
  });
  modalClose && modalClose.addEventListener("click", closeProjectModal);
  modal && modal.addEventListener("click", (e) => { if (e.target === modal) closeProjectModal(); });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (zoomOverlay && zoomOverlay.classList.contains("open")) return closeZoom();
      if (modal.classList.contains("open")) return closeProjectModal();
      if (drawer && drawer.classList.contains("open")) return setDrawer(false);
    }
    if (modal.classList.contains("open") && galleryImgs.length > 1) {
      if (e.key === "ArrowRight") goToSlide(slideIdx + 1);
      if (e.key === "ArrowLeft") goToSlide(slideIdx - 1);
    }
  });

  /* ---------- Contact Form ---------- */
  $("#contactForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, msg = $("#formMsg"), btn = f.querySelector("button[type=submit]");
    const fd = new FormData(f);
    btn.disabled = true;
    try {
      const r = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(fd).toString()
      });
      if (!r.ok) throw new Error(r.status);
      f.reset();
      msg.textContent = lang === "en" ? "Thank you! Your message has arrived, I'll reply soon." : "شكراً لك! وصلتني رسالتك وسأردّ عليك قريباً.";
    } catch (_) {
      const waDigits = ((state.profile && state.profile.whatsapp) || "").replace(/[^\d]/g, "");
      if (waDigits) {
        const summary = `الاسم: ${fd.get("name")}\nالتواصل: ${fd.get("contact")}\nالمشروع: ${fd.get("message")}`;
        window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(summary)}`, "_blank", "noopener");
        msg.textContent = lang === "en" ? "Opened WhatsApp with your message." : "تم تجهيز رسالتك عبر واتساب للإرسال المباشر.";
        f.reset();
      } else {
        msg.textContent = lang === "en" ? "Please reach out via the direct contact options." : "تم حفظ طلبك. يمكنك أيضاً التواصل المباشر عبر القنوات المتاحة.";
      }
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Scroll Reveal ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -6% 0px" }) : null;
  document.querySelectorAll(".reveal").forEach((el) => io ? io.observe(el) : el.classList.add("in"));

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Live Update Pill Toast ---------- */
  let ltTimer;
  function showLiveToast(msg) {
    const el = $("#liveToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(ltTimer);
    ltTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* ---------- Cross-Device Instant Auto-Sync Engine ---------- */
  let lastCloudVersion = null;
  let syncInFlight = false;

  async function pullLatestFromCloud(notifyOnChange = false) {
    if (syncInFlight) return;
    syncInFlight = true;
    try {
      const { state: loaded, source, cloudUpdatedAt } = await window.AYAStore.loadState({ forceCloud: true });
      const changed = cloudUpdatedAt && lastCloudVersion && cloudUpdatedAt !== lastCloudVersion;
      if (cloudUpdatedAt) lastCloudVersion = cloudUpdatedAt;
      state = loaded;
      render();
      if (notifyOnChange && changed && source === "cloud") {
        showLiveToast(lang === "en" ? "Portfolio updated live ✦" : "تم تحديث المعرض تلقائياً ✦");
      }
    } finally {
      syncInFlight = false;
    }
  }

  async function checkCloudFreshness() {
    if (document.hidden || syncInFlight) return;
    const remoteTs = await window.AYAStore.checkFreshness();
    if (remoteTs && remoteTs !== lastCloudVersion) {
      await pullLatestFromCloud(true);
    }
  }

  // Instant sync on returning to tab, focusing window, or saving from another tab
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkCloudFreshness(); });
  window.addEventListener("focus", checkCloudFreshness);
  window.addEventListener("storage", (e) => {
    if (e.key === "aya_cms_state_v3") pullLatestFromCloud(true);
  });
  setInterval(checkCloudFreshness, 15000);

  // إعادة محاولة واحدة للصورة عند انقطاع الشبكة المؤقت
  document.addEventListener("error", (e) => {
    const t = e.target;
    if (!t || t.tagName !== "IMG" || t.dataset.retried || !/^https?:/.test(t.src)) return;
    t.dataset.retried = "1";
    setTimeout(() => { t.src = t.src + (t.src.includes("?") ? "&" : "?") + "r=" + Date.now(); }, 1500);
  }, true);

  /* ---------- Cloud-First Boot (Zero Flash of Fake Default Projects) ---------- */
  const cloudCfg = window.AYAStore.getCloudConfig();
  applyLang();
  if (cloudCfg.connected) {
    // Show clean shimmer placeholders during the ~200ms cloud fetch instead of default dummy cards
    $("#collections").innerHTML = '<div class="coll-skeleton"></div><div class="coll-skeleton"></div>';
  }
  pullLatestFromCloud(false);
})();
