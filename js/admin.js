/* =====================================================================
   AYA ELAGHA STUDIO — Full CMS Admin Controller v3 (Confirmed Cloud Sync)
   ===================================================================== */
(() => {
  const Store = window.AYAStore;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const AUTH_SESSION = "aya_admin_auth_s";
  const AUTH_LOCAL = "aya_admin_auth_l";

  let state = Store.resetDefaults();
  let stateReady = false;
  let lastSavedAt = null;
  let projFilter = "all";
  let editingProjId = null;
  let editingGallery = [];
  let editingCatSlug = null;

  /* ---------- Toast ---------- */
  let tt;
  const toast = (msg, bad = false) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.toggle("bad", bad);
    t.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove("show"), bad ? 4600 : 2800);
  };

  function fmtTime(iso) {
    if (!iso) return "";
    try {
      return new Intl.DateTimeFormat("ar", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(iso));
    } catch (_) {
      return "";
    }
  }

  /* ---------- Confirmed Cloud Save Helper ---------- */
  const adminPw = () => sessionStorage.getItem(AUTH_SESSION) || localStorage.getItem(AUTH_LOCAL) || "";

  async function persist(msg = "تم الحفظ بنجاح ✦", force = false) {
    const badge = $("#syncBadge");
    if (badge) {
      badge.className = "sync-badge local";
      badge.innerHTML = "<i></i> جاري الحفظ والتأكيد...";
    }
    try {
      const res = await Store.saveState(state, { password: adminPw(), base: lastSavedAt, force });
      lastSavedAt = res.updatedAt;
      updateSyncBadge(res.confirmed ? "confirmed" : "local");
      if (res.saved === "cloud" && res.confirmed) {
        toast(res.fromConfigFile ? `${msg} — متزامن للجميع الآن ✓` : `${msg} — محفوظ بسحابة جهازك (ضعي المفتاح في js/config.js ليظهر على اللابتوب)`);
        refreshSyncRadar();
      } else {
        toast(`${msg} (محلي فقط — فعّل السحابة من js/config.js)`);
      }
      return true;
    } catch (err) {
      updateSyncBadge("error");
      if (err.code === "CONFLICT") return resolveConflict(msg);
      if (err.code === "AUTH") {
        toast(err.message, true);
        signOut();
        return false;
      }
      toast(err.message || "فشل الحفظ السحابي!", true);
      return false;
    }
  }

  // جهاز آخر حفظ نسخة أحدث: إما تحميلها (آمن) أو استبدالها بتعديلات هذا الجهاز
  async function resolveConflict(msg) {
    const loadNewer = confirm("يوجد تعديل أحدث محفوظ من جهاز آخر (قد يحتوي صوراً جديدة).\n\nموافق = تحميل النسخة الأحدث (موصى به)\nإلغاء = استبدالها بتعديلات هذا الجهاز");
    if (loadNewer) {
      const { state: loaded, cloudUpdatedAt } = await Store.loadState({ forceCloud: true });
      state = loaded;
      lastSavedAt = cloudUpdatedAt || null;
      renderAll();
      updateSyncBadge("confirmed");
      toast("تم تحميل أحدث نسخة من السحابة — أعيدي تعديلك عليها ✓");
      return false;
    }
    return persist(msg, true);
  }

  function getConfigSnippet() {
    const cfg = Store.getCloudConfig();
    const url = Store.sanitizeUrl($("#cfgSupaUrl")?.value || cfg.url || "https://uzorxcowgrxpinzglosi.supabase.co");
    const key = ($("#cfgSupaKey")?.value || cfg.key || "").trim();
    const bucket = ($("#cfgBucket")?.value || cfg.bucket || "portfolio-images").trim() || "portfolio-images";
    return `window.AYA_CONFIG = {\n  supabaseUrl: "${url}",\n  supabaseAnonKey: "${key}",\n  storageBucket: "${bucket}",\n  defaultPassword: "${Store.getEffectivePassword(state)}"\n};`;
  }

  async function copyConfigSnippet() {
    const snippet = getConfigSnippet();
    try {
      await navigator.clipboard.writeText(snippet);
      toast("تم نسخ كود js/config.js الجاهز ✓ — الصقيه في GitHub واحفظي");
    } catch (_) {
      prompt("انسخي كود js/config.js:", snippet);
    }
  }

  function detectGithubConfigUrl() {
    const host = location.hostname || "";
    if (host.endsWith(".github.io")) {
      const user = host.replace(".github.io", "");
      const repo = (location.pathname.split("/").filter(Boolean)[0]) || "";
      if (user && repo) return `https://github.com/${user}/${repo}/edit/main/js/config.js`;
    }
    return "";
  }

  function updateSyncBadge(mode = null) {
    const b = $("#syncBadge");
    const banner = $("#globalSyncBanner");
    const ghLink = $("#bannerGhLink");
    const cfg = Store.getCloudConfig();

    if (banner) {
      banner.hidden = cfg.fromConfigFile;
      const ghUrl = detectGithubConfigUrl();
      if (ghLink && ghUrl) { ghLink.href = ghUrl; ghLink.hidden = false; }
    }

    if (!b) return;
    if (!cfg.connected) {
      b.className = "sync-badge warn";
      b.innerHTML = "<i></i> وضع محلي فقط (غير مربوط)";
      return;
    }
    if (mode === "error" || state._meta?.unsynced) {
      b.className = "sync-badge warn";
      b.innerHTML = "<i></i> بانتظار التأكيد — اضغطي تأكيد الحفظ";
      return;
    }
    if (!cfg.fromConfigFile) {
      b.className = "sync-badge warn";
      b.innerHTML = "<i></i> سحابي على هذا الجهاز فقط (أضيفي المفتاح لـ config.js)";
      return;
    }
    const t = fmtTime(lastSavedAt);
    b.className = "sync-badge cloud";
    b.innerHTML = t ? `<i></i> متزامن للجميع ✓ (${t})` : "<i></i> متزامن عالمياً للجميع ✓";
  }

  async function refreshSyncRadar() {
    const rc = $("#radConfig"), rcv = $("#radConfigVal");
    const rd = $("#radCloud"), rdv = $("#radCloudVal");
    const ri = $("#radImages"), riv = $("#radImagesVal");
    const migBtn = $("#migrateImgsBtn"), sum = $("#radSummary");
    if (!rc) return;

    const d = await Store.runPublicDiagnostic(state);

    rc.className = `radar-item ${d.configReady ? "ok" : "warn"}`;
    rcv.textContent = d.configReady ? "جاهز للجميع ✓" : "ناقص المفتاح — لن يظهر على اللابتوب!";

    rd.className = `radar-item ${d.publicReadOk ? "ok" : "warn"}`;
    rdv.textContent = d.publicReadOk ? "قراءة عامة سريعة ✓" : (d.publicReadError || "غير متصل");

    const rs = $("#radSecure"), rsv = $("#radSecureVal");
    if (rs) {
      rs.className = `radar-item ${d.secureReady ? "ok" : "warn"}`;
      rsv.textContent = d.secureReady
        ? "محمية بكلمة مرور على الخادم + منع تعارض الأجهزة ✓"
        : "غير مفعّلة — نفّذي supabase-setup.sql (v5) في Supabase";
    }

    ri.className = `radar-item ${d.base64Count === 0 ? "ok" : "warn"}`;
    riv.textContent = d.base64Count === 0
      ? "جميع الصور بروابط سحابية سريعة ✓"
      : `${d.base64Count} صور محلية تحتاج ترقية للسحابة`;

    if (migBtn) migBtn.hidden = !(d.base64Count > 0 && d.localConnected);
    if (sum) {
      sum.textContent = d.allGoodForEveryone
        ? "✦ ممتاز! أي تعديل أو صورة تحفظينها الآن تظهر تلقائياً على اللابتوب وكل الهواتف."
        : "⚠ اتبعي التنبيه بالأعلى لظهور التعديلات على اللابتوب ولكل الزوار فوراً.";
    }
  }

  /* ---------- Login Screen: Show/Hide Password + Remember Me ---------- */
  const pwInput = $("#pw"), pwToggle = $("#pwToggle"), loginBtn = $("#loginBtn");
  if (pwToggle && pwInput) {
    pwToggle.addEventListener("click", () => {
      const showing = pwInput.type === "text";
      pwInput.type = showing ? "password" : "text";
      pwToggle.setAttribute("aria-label", showing ? "إظهار كلمة المرور" : "إخفاء كلمة المرور");
      $("#eyeOpen").hidden = !showing;
      $("#eyeClosed").hidden = showing;
    });
  }

  async function isLoggedIn() {
    const pw = adminPw();
    if (!pw) return false;
    const r = await Store.verifyPassword(pw, state);
    if (!r.ok && !r.offline) {
      sessionStorage.removeItem(AUTH_SESSION);
      localStorage.removeItem(AUTH_LOCAL);
    }
    return r.ok;
  }

  function signOut() {
    sessionStorage.removeItem(AUTH_SESSION);
    localStorage.removeItem(AUTH_LOCAL);
    $("#app").hidden = true;
    $("#login").hidden = false;
    $("#pw").value = "";
    $("#pw").focus();
  }

  $("#logout").addEventListener("click", signOut);

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!stateReady) {
      $("#loginErr").textContent = "جاري تحميل بيانات السحابة، لحظة واحدة...";
      return;
    }
    const entered = $("#pw").value;
    if (loginBtn) loginBtn.disabled = true;
    const check = await Store.verifyPassword(entered, state).catch(() => ({ ok: false }));
    if (loginBtn) loginBtn.disabled = false;
    if (check.offline) {
      $("#loginErr").textContent = "تعذّر الاتصال بالسحابة للتحقق — تأكدي من الإنترنت.";
      return;
    }
    if (check.ok) {
      if ($("#rememberMe").checked) localStorage.setItem(AUTH_LOCAL, entered);
      else sessionStorage.setItem(AUTH_SESSION, entered);
      $("#loginErr").textContent = "";
      enterDashboard();
    } else {
      $("#loginErr").textContent = "كلمة المرور غير صحيحة.";
      const card = $("#loginForm");
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
    }
  });

  // Manual Force Sync & Verify Button in Top Bar
  const forceSyncBtn = $("#forceSyncBtn");
  if (forceSyncBtn) {
    forceSyncBtn.addEventListener("click", async () => {
      forceSyncBtn.disabled = true;
      await persist("تم تأكيد ومزامنة كامل بيانات الموقع");
      forceSyncBtn.disabled = false;
    });
  }

  /* ---------- Tab Navigation ---------- */
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("on", b === btn));
      document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("on", p.id === `panel-${target}`));
    });
  });

  /* ---------- Render All Sections ---------- */
  function renderAll() {
    updateSyncBadge();
    renderOverview();
    renderProjects();
    renderCategories();
    renderProfileForm();
    renderSocials();
    renderServicesReviews();
    renderSettings();
    refreshSyncRadar();
  }

  /* 1. OVERVIEW */
  function renderOverview() {
    const cats = state.categories || [];
    const onCats = cats.filter((c) => c.enabled).length;
    const projs = (state.projects || []).length;
    const activeSoc = (state.socials || []).filter((s) => s.enabled && s.url).length;
    const revs = (state.reviews || []).length;

    $("#kpiProjects").textContent = projs;
    $("#kpiCats").textContent = `${onCats} / ${cats.length}`;
    $("#kpiSocials").textContent = activeSoc;
    $("#kpiReviews").textContent = revs;

    $("#onCount").textContent = onCats;
    $("#allCount").textContent = cats.length;
    $("#ring").style.setProperty("--p", cats.length ? onCats / cats.length : 0);
  }

  /* 2. PROJECTS */
  function renderProjects() {
    const cats = state.categories || [];
    const filterSel = $("#projFilterCat");
    filterSel.innerHTML = `<option value="all">كل التصنيفات (${(state.projects || []).length})</option>` +
      cats.map((c) => `<option value="${esc(c.slug)}"${projFilter === c.slug ? " selected" : ""}>${esc(c.name.ar)}</option>`).join("");

    const list = (state.projects || []).filter((p) => projFilter === "all" || p.cat === projFilter);
    const catMap = Object.fromEntries(cats.map((c) => [c.slug, c.name.ar]));

    $("#projectsList").innerHTML = list.length ? list.map((p) => `
      <article class="p-card">
        <div class="p-thumb">
          <img src="${esc(p.img || "img/branding.webp")}" alt="" loading="lazy">
          <span class="p-badge">${esc(catMap[p.cat] || p.cat)} · ${esc(p.year || "")}${(p.images && p.images.length > 1) ? ` · 🖼 ${p.images.length}` : ""}</span>
        </div>
        <div class="p-body">
          <h4>${esc(p.title.ar || p.title.en)}</h4>
          <p>${esc(p.desc?.ar || p.desc?.en || "")}</p>
          <div class="p-foot">
            <span class="mono">${esc(p.client?.ar || "")}</span>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn btn-ghost xs" data-edit-proj="${esc(p.id)}">تعديل</button>
              <button type="button" class="btn btn-danger xs" data-del-proj="${esc(p.id)}">حذف</button>
            </div>
          </div>
        </div>
      </article>`).join("") : `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--muted)">لا توجد مشاريع في هذا التصنيف بعد. اضغطي «+ إضافة مشروع جديد».</div>`;
  }

  $("#projFilterCat").addEventListener("change", (e) => { projFilter = e.target.value; renderProjects(); });

  function renderGalleryEditor() {
    const grid = $("#pGalleryGrid");
    if (!grid) return;
    grid.innerHTML = editingGallery.map((url, i) => `
      <div class="g-item${i === 0 ? " cover" : ""}" data-g-idx="${i}">
        <img src="${esc(url)}" alt="">
        ${i === 0 ? '<span class="g-cover-tag">غلاف ★</span>' : ""}
        <div class="g-actions">
          ${i > 0 ? '<button type="button" class="g-btn" data-g-act="cover" title="تعيين كغلاف">★</button>' : ""}
          ${i > 0 ? '<button type="button" class="g-btn" data-g-act="prev" title="تقديم">→</button>' : ""}
          ${i < editingGallery.length - 1 ? '<button type="button" class="g-btn" data-g-act="next" title="تأخير">←</button>' : ""}
          <button type="button" class="g-btn del" data-g-act="del" title="حذف">×</button>
        </div>
      </div>`).join("");
  }

  $("#pGalleryGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-g-act]");
    if (!btn) return;
    const idx = Number(btn.closest(".g-item").dataset.gIdx);
    const act = btn.dataset.gAct;
    if (act === "del") editingGallery.splice(idx, 1);
    else if (act === "cover" && idx > 0) {
      const [item] = editingGallery.splice(idx, 1);
      editingGallery.unshift(item);
    } else if (act === "prev" && idx > 0) {
      [editingGallery[idx], editingGallery[idx - 1]] = [editingGallery[idx - 1], editingGallery[idx]];
    } else if (act === "next" && idx < editingGallery.length - 1) {
      [editingGallery[idx], editingGallery[idx + 1]] = [editingGallery[idx + 1], editingGallery[idx]];
    }
    renderGalleryEditor();
  });

  $("#pAddUrlBtn").addEventListener("click", () => {
    const u = $("#pImgUrlInput").value.trim();
    if (!u) return;
    editingGallery.push(u);
    $("#pImgUrlInput").value = "";
    renderGalleryEditor();
  });

  function openProjectEditor(projId = null) {
    editingProjId = projId;
    const p = projId ? state.projects.find((x) => x.id === projId) : null;
    $("#projModalTitle").textContent = p ? "تعديل المشروع ومعرض صوره" : "إضافة مشروع جديد";
    $("#pCat").innerHTML = (state.categories || []).map((c) => `<option value="${esc(c.slug)}">${esc(c.name.ar)}</option>`).join("");
    $("#pTitleAr").value = p?.title?.ar || "";
    $("#pTitleEn").value = p?.title?.en || "";
    $("#pCat").value = p?.cat || (state.categories[0]?.slug || "branding");
    $("#pYear").value = p?.year || String(new Date().getFullYear());
    $("#pClientAr").value = p?.client?.ar || "";
    $("#pClientEn").value = p?.client?.en || "";
    $("#pDescAr").value = p?.desc?.ar || "";
    $("#pDescEn").value = p?.desc?.en || "";
    $("#pImgUrlInput").value = "";
    $("#pImgFiles").value = "";
    $("#pUploadBar").hidden = true;
    $("#pUploadStatus").textContent = "";
    editingGallery = p ? (Array.isArray(p.images) && p.images.length ? p.images.slice() : (p.img ? [p.img] : [])) : [];
    renderGalleryEditor();
    $("#projModal").classList.add("open");
  }

  $("#addProjBtn").addEventListener("click", () => openProjectEditor(null));
  $("#closeProjModal").addEventListener("click", () => $("#projModal").classList.remove("open"));
  $("#projModal").addEventListener("click", (e) => { if (e.target === $("#projModal")) $("#projModal").classList.remove("open"); });

  $("#pImgFiles").addEventListener("change", async (e) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    const bar = $("#pUploadBar"), fill = $("#pUploadFill"), st = $("#pUploadStatus");
    bar.hidden = false; fill.style.width = "10%";
    st.textContent = `جاري ضغط ورفع ${files.length} صور...`;
    try {
      const results = await Store.uploadImages(files, (done, total) => {
        fill.style.width = `${Math.round((done / total) * 100)}%`;
        st.textContent = `تم رفع ${done} من ${total} صور ✓`;
      });
      results.forEach((r) => { if (r && r.url) editingGallery.push(r.url); });
      renderGalleryEditor();
      const cloudCount = results.filter((r) => r.storage === "cloud").length;
      toast(cloudCount ? `تم رفع ${results.length} صور سحابياً بنجاح ✓` : `تم تجهيز ${results.length} صور`);
      setTimeout(() => { bar.hidden = true; }, 1200);
    } catch (err) {
      st.textContent = err.message;
      toast(err.message, true);
    } finally {
      e.target.value = "";
    }
  });

  $("#projForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const extraUrl = $("#pImgUrlInput").value.trim();
    if (extraUrl) editingGallery.push(extraUrl);
    const catObj = (state.categories || []).find((c) => c.slug === $("#pCat").value);
    const finalImgs = editingGallery.length ? editingGallery.slice() : [(catObj && catObj.img) || "img/branding.webp"];
    const obj = {
      id: editingProjId || `p-${Date.now()}`,
      cat: $("#pCat").value,
      year: $("#pYear").value.trim() || String(new Date().getFullYear()),
      img: finalImgs[0],
      images: finalImgs,
      title: { ar: $("#pTitleAr").value.trim(), en: $("#pTitleEn").value.trim() || $("#pTitleAr").value.trim() },
      client: { ar: $("#pClientAr").value.trim(), en: $("#pClientEn").value.trim() || $("#pClientAr").value.trim() },
      desc: { ar: $("#pDescAr").value.trim(), en: $("#pDescEn").value.trim() || $("#pDescAr").value.trim() }
    };
    if (editingProjId) {
      const idx = state.projects.findIndex((x) => x.id === editingProjId);
      if (idx > -1) state.projects[idx] = obj;
    } else {
      state.projects.unshift(obj);
    }
    $("#projModal").classList.remove("open");
    renderProjects();
    renderOverview();
    renderCategories();
    await persist(editingProjId ? "تم تحديث المشروع" : "تمت إضافة المشروع الجديد ✦");
  });

  $("#projectsList").addEventListener("click", async (e) => {
    const editBtn = e.target.closest("[data-edit-proj]");
    if (editBtn) return openProjectEditor(editBtn.dataset.editProj);
    const delBtn = e.target.closest("[data-del-proj]");
    if (delBtn && confirm("هل أنتِ متأكدة من حذف هذا المشروع؟")) {
      state.projects = state.projects.filter((p) => p.id !== delBtn.dataset.delProj);
      renderProjects();
      renderOverview();
      renderCategories();
      await persist("تم حذف المشروع");
    }
  });

  /* 3. CATEGORIES */
  function renderCategories() {
    state.categories.sort((a, b) => (a.order || 0) - (b.order || 0));
    $("#cats").innerHTML = state.categories.map((c, idx) => {
      const count = (state.projects || []).filter((p) => p.cat === c.slug).length;
      return `<article class="cat${c.enabled ? " on" : ""}" data-slug="${esc(c.slug)}">
        <div class="cat-img"><img src="${esc(c.img || "img/branding.webp")}" alt="" loading="lazy"></div>
        <div class="cat-info">
          <h3>${esc(c.name.ar)}</h3>
          <span class="en">${esc(c.name.en)}</span>
          <div class="meta">
            <span class="pill ${c.enabled ? "ok" : "no"}">${c.enabled ? "ظاهر في الموقع" : "مخفي"}</span>
            <span>${count} مشاريع</span>
          </div>
        </div>
        <div class="cat-controls">
          <button type="button" class="btn btn-ghost xs" data-move="up" ${idx === 0 ? "disabled" : ""} title="أعلى">↑</button>
          <button type="button" class="btn btn-ghost xs" data-move="down" ${idx === state.categories.length - 1 ? "disabled" : ""} title="أسفل">↓</button>
          <button type="button" class="btn btn-ghost xs" data-edit-cat="${esc(c.slug)}">تعديل</button>
          <label class="sw" title="${c.enabled ? "إيقاف" : "تفعيل"}">
            <input type="checkbox" role="switch" ${c.enabled ? "checked" : ""}>
            <span></span>
          </label>
        </div>
      </article>`;
    }).join("");
  }

  $("#cats").addEventListener("change", async (e) => {
    const sw = e.target.closest("input[type=checkbox]");
    if (!sw) return;
    const slug = sw.closest(".cat").dataset.slug;
    const c = state.categories.find((x) => x.slug === slug);
    if (!c) return;
    c.enabled = sw.checked;
    renderCategories();
    renderOverview();
    await persist(c.enabled ? `تم تفعيل «${c.name.ar}» ✦` : `تم إخفاء «${c.name.ar}»`);
  });

  $("#cats").addEventListener("click", async (e) => {
    const moveBtn = e.target.closest("[data-move]");
    if (moveBtn) {
      const slug = moveBtn.closest(".cat").dataset.slug;
      const idx = state.categories.findIndex((c) => c.slug === slug);
      const swap = moveBtn.dataset.move === "up" ? idx - 1 : idx + 1;
      if (swap >= 0 && swap < state.categories.length) {
        [state.categories[idx], state.categories[swap]] = [state.categories[swap], state.categories[idx]];
        state.categories.forEach((c, i) => (c.order = i + 1));
        renderCategories();
        await persist("تم تحديث ترتيب الأقسام");
      }
      return;
    }
    const editBtn = e.target.closest("[data-edit-cat]");
    if (editBtn) openCategoryEditor(editBtn.dataset.editCat);
  });

  document.querySelectorAll("[data-bulk]").forEach((b) => b.addEventListener("click", async () => {
    const enabled = b.dataset.bulk === "true";
    state.categories.forEach((c) => (c.enabled = enabled));
    renderCategories();
    renderOverview();
    await persist(enabled ? "تم إظهار كل التصنيفات" : "تم إخفاء كل التصنيفات");
  }));

  function openCategoryEditor(slug = null) {
    editingCatSlug = slug;
    const c = slug ? state.categories.find((x) => x.slug === slug) : null;
    $("#catModalTitle").textContent = c ? `تعديل قسم «${c.name.ar}»` : "إضافة قسم جديد";
    $("#cNameAr").value = c?.name?.ar || "";
    $("#cNameEn").value = c?.name?.en || "";
    $("#cKickerAr").value = c?.kicker?.ar || "";
    $("#cKickerEn").value = c?.kicker?.en || "";
    $("#cDescAr").value = c?.desc?.ar || "";
    $("#cDescEn").value = c?.desc?.en || "";
    $("#cImgUrl").value = c?.img || "";
    $("#cImgFile").value = "";
    const prev = $("#cImgPreview");
    if (c?.img) { prev.src = c.img; prev.hidden = false; } else { prev.hidden = true; }
    $("#delCatBtn").hidden = !c;
    $("#catModal").classList.add("open");
  }

  $("#addCatBtn").addEventListener("click", () => openCategoryEditor(null));
  $("#closeCatModal").addEventListener("click", () => $("#catModal").classList.remove("open"));
  $("#catModal").addEventListener("click", (e) => { if (e.target === $("#catModal")) $("#catModal").classList.remove("open"); });

  $("#cImgFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    toast("جاري رفع صورة الغلاف إلى السحابة...");
    try {
      const { url, storage } = await Store.uploadImage(file);
      $("#cImgUrl").value = url;
      $("#cImgPreview").src = url;
      $("#cImgPreview").hidden = false;
      toast(storage === "cloud" ? "تم رفع صورة الغلاف سحابياً ✓" : "تم تجهيز الصورة محلياً");
    } catch (err) { toast(err.message, true); }
  });

  $("#catForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameAr = $("#cNameAr").value.trim();
    const nameEn = $("#cNameEn").value.trim() || nameAr;
    if (editingCatSlug) {
      const c = state.categories.find((x) => x.slug === editingCatSlug);
      if (c) {
        c.name = { ar: nameAr, en: nameEn };
        c.kicker = { ar: $("#cKickerAr").value.trim(), en: $("#cKickerEn").value.trim() || $("#cKickerAr").value.trim() };
        c.desc = { ar: $("#cDescAr").value.trim(), en: $("#cDescEn").value.trim() || $("#cDescAr").value.trim() };
        c.img = $("#cImgUrl").value.trim() || c.img;
      }
    } else {
      const slug = `cat-${Date.now()}`;
      state.categories.push({
        slug,
        name: { ar: nameAr, en: nameEn },
        enabled: true,
        order: state.categories.length + 1,
        img: $("#cImgUrl").value.trim() || "img/branding.webp",
        kicker: { ar: $("#cKickerAr").value.trim(), en: $("#cKickerEn").value.trim() || $("#cKickerAr").value.trim() },
        desc: { ar: $("#cDescAr").value.trim(), en: $("#cDescEn").value.trim() || $("#cDescAr").value.trim() }
      });
    }
    $("#catModal").classList.remove("open");
    renderCategories();
    renderProjects();
    renderOverview();
    await persist("تم حفظ بيانات القسم ✦");
  });

  $("#delCatBtn").addEventListener("click", async () => {
    if (!editingCatSlug || !confirm("حذف هذا القسم نهائياً؟")) return;
    state.categories = state.categories.filter((c) => c.slug !== editingCatSlug);
    $("#catModal").classList.remove("open");
    renderCategories();
    renderProjects();
    renderOverview();
    await persist("تم حذف القسم");
  });

  /* 4. PROFILE & CONTACT */
  function renderProfileForm() {
    const P = state.profile || {};
    $("#prNameAr").value = P.name?.ar || "";
    $("#prNameEn").value = P.name?.en || "";
    $("#prRoleAr").value = P.role?.ar || "";
    $("#prRoleEn").value = P.role?.en || "";
    $("#prAvailable").checked = P.available !== false;
    $("#prHero1Ar").value = P.heroLine1?.ar || "";
    $("#prHero2Ar").value = P.heroLine2?.ar || "";
    $("#prHeroSubAr").value = P.heroSub?.ar || "";
    $("#prStatProj").value = P.statProjects || "+120";
    $("#prStatYears").value = P.statYears || "+6";
    $("#prWhatsapp").value = P.whatsapp || "";
    $("#prPhone").value = P.phone || "";
    $("#prEmail").value = P.email || "";
    $("#prLocationAr").value = P.location?.ar || "";
    $("#prHeroImg").value = P.heroImg || "img/hero.webp";
    const hp = $("#prHeroPreview"); if (hp && P.heroImg) { hp.src = P.heroImg; hp.hidden = false; }
  }

  $("#prHeroFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    toast("جاري رفع صورة الواجهة إلى السحابة...");
    try {
      const { url, storage } = await Store.uploadImage(file);
      $("#prHeroImg").value = url;
      const hp = $("#prHeroPreview"); if (hp) { hp.src = url; hp.hidden = false; }
      toast(storage === "cloud" ? "تم رفع الصورة سحابياً ✓ — اضغطي حفظ التعديلات" : "تم تجهيز الصورة — اضغطي حفظ التعديلات");
    } catch (err) { toast(err.message, true); }
  });

  $("#profileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const P = state.profile;
    P.name = { ar: $("#prNameAr").value.trim(), en: $("#prNameEn").value.trim() || $("#prNameAr").value.trim() };
    P.role = { ar: $("#prRoleAr").value.trim(), en: $("#prRoleEn").value.trim() || $("#prRoleAr").value.trim() };
    P.available = $("#prAvailable").checked;
    P.heroLine1.ar = $("#prHero1Ar").value.trim();
    P.heroLine2.ar = $("#prHero2Ar").value.trim();
    P.heroSub.ar = $("#prHeroSubAr").value.trim();
    P.statProjects = $("#prStatProj").value.trim();
    P.statYears = $("#prStatYears").value.trim();
    P.whatsapp = $("#prWhatsapp").value.trim();
    P.phone = $("#prPhone").value.trim();
    P.email = $("#prEmail").value.trim();
    P.location.ar = $("#prLocationAr").value.trim();
    P.heroImg = $("#prHeroImg").value.trim() || "img/hero.webp";
    await persist("تم حفظ بيانات الهوية والتواصل ✦");
  });

  /* 5. SOCIAL MEDIA */
  function renderSocials() {
    $("#socialsGrid").innerHTML = (state.socials || []).map((s, i) => `
      <div class="soc-card" data-soc-idx="${i}">
        <div class="soc-head">
          <b>${esc(s.label)}</b>
          <label class="sw">
            <input type="checkbox" class="soc-en" ${s.enabled ? "checked" : ""}>
            <span></span>
          </label>
        </div>
        <input type="url" class="soc-url" placeholder="https://..." value="${esc(s.url || "")}" dir="ltr">
      </div>`).join("");
  }

  $("#saveSocialsBtn").addEventListener("click", async () => {
    document.querySelectorAll(".soc-card").forEach((card) => {
      const idx = Number(card.dataset.socIdx);
      state.socials[idx].enabled = card.querySelector(".soc-en").checked;
      state.socials[idx].url = card.querySelector(".soc-url").value.trim();
    });
    renderOverview();
    await persist("تم حفظ حسابات السوشيال ميديا ✦");
  });

  /* 6. SERVICES & REVIEWS */
  function renderServicesReviews() {
    $("#srvList").innerHTML = (state.services || []).map((s, i) => `
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 18px">
        <div>
          <b>${esc(s.icon || "◆")} ${esc(s.title.ar)}</b>
          <div style="font-size:13px;color:var(--muted)">${esc(s.desc.ar)}</div>
        </div>
        <button type="button" class="btn btn-danger xs" data-del-srv="${i}">حذف</button>
      </div>`).join("");

    $("#revList").innerHTML = (state.reviews || []).map((r, i) => `
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 18px">
        <div>
          <b>${esc(r.name.ar)}</b> <span class="mono">· ${esc(r.role.ar)}</span>
          <div style="font-size:13px;color:var(--muted);margin-top:4px">${esc(r.quote.ar)}</div>
        </div>
        <button type="button" class="btn btn-danger xs" data-del-rev="${i}">حذف</button>
      </div>`).join("");
  }

  $("#addSrvForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = $("#newSrvTitle").value.trim(), desc = $("#newSrvDesc").value.trim(), icon = $("#newSrvIcon").value.trim() || "◆";
    if (!title) return;
    state.services.push({ id: `s-${Date.now()}`, cat: "", icon, title: { ar: title, en: title }, desc: { ar: desc, en: desc } });
    e.target.reset();
    renderServicesReviews();
    await persist("تمت إضافة الخدمة ✦");
  });

  $("#srvList").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-del-srv]");
    if (!b) return;
    state.services.splice(Number(b.dataset.delSrv), 1);
    renderServicesReviews();
    await persist("تم حذف الخدمة");
  });

  $("#addRevForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#newRevName").value.trim(), role = $("#newRevRole").value.trim(), quote = $("#newRevQuote").value.trim();
    if (!name || !quote) return;
    state.reviews.push({ id: `r-${Date.now()}`, name: { ar: name, en: name }, role: { ar: role, en: role }, quote: { ar: quote, en: quote } });
    e.target.reset();
    renderServicesReviews();
    renderOverview();
    await persist("تمت إضافة رأي العميل ✦");
  });

  $("#revList").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-del-rev]");
    if (!b) return;
    state.reviews.splice(Number(b.dataset.delRev), 1);
    renderServicesReviews();
    renderOverview();
    await persist("تم حذف التقييم");
  });

  /* 7. SETTINGS, CLOUD SYNC & BACKUP */
  function renderSettings() {
    const cfg = Store.getCloudConfig();
    $("#cfgSupaUrl").value = cfg.url;
    $("#cfgSupaKey").value = cfg.key;
    $("#cfgBucket").value = cfg.bucket;
  }

  $("#cloudForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const url = $("#cfgSupaUrl").value.trim(), key = $("#cfgSupaKey").value.trim(), bucket = $("#cfgBucket").value.trim() || "portfolio-images";
    if (url && key) {
      toast("جاري اختبار الاتصال بـ Supabase...");
      try {
        const clean = await Store.testCloud(url, key);
        Store.setCloudConfig({ supabaseUrl: clean.url, supabaseAnonKey: clean.key, storageBucket: bucket });
        $("#cfgSupaUrl").value = clean.url;
        await persist("تم الربط السحابي ومزامنة البيانات بنجاح ✦");
      } catch (err) {
        toast(err.message, true);
      }
    } else {
      Store.setCloudConfig({ supabaseUrl: "", supabaseAnonKey: "", storageBucket: bucket });
      updateSyncBadge();
      toast("تم التحويل إلى الوضع المحلي");
    }
  });

  $("#pwChangeForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const p1 = $("#newPw1").value.trim(), p2 = $("#newPw2").value.trim();
    if (p1.length < 6) return toast("كلمة المرور يجب أن تكون 6 أحرف على الأقل", true);
    if (p1 !== p2) return toast("كلمتا المرور غير متطابقتين", true);
    const storeNewPw = () => {
      if (localStorage.getItem(AUTH_LOCAL)) localStorage.setItem(AUTH_LOCAL, p1);
      else sessionStorage.setItem(AUTH_SESSION, p1);
    };
    try {
      const r = await Store.changePassword(adminPw(), p1);
      if (r.secure) {
        storeNewPw();
        e.target.reset();
        return toast("تم تغيير كلمة المرور على الخادم لكل الأجهزة ✦");
      }
    } catch (err) {
      return toast(err.message, true);
    }
    state.security = state.security || {};
    state.security.password = p1;
    storeNewPw();
    e.target.reset();
    await persist("تم تغيير كلمة المرور بنجاح ✦");
  });

  $("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aya-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    toast("تم تنزيل النسخة الاحتياطية");
  });

  $("#importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      state = parsed;
      await persist("تم استعادة النسخة الاحتياطية بنجاح ✦");
      renderAll();
    } catch (_) {
      toast("ملف النسخة الاحتياطية غير صالح", true);
    }
  });

  $("#resetBtn").addEventListener("click", async () => {
    if (!confirm("استعادة جميع البيانات الافتراضية؟")) return;
    state = Store.resetDefaults();
    await persist("تمت استعادة البيانات الافتراضية");
    renderAll();
  });

  $("#copyConfigBtn")?.addEventListener("click", copyConfigSnippet);
  $("#bannerCopyCfg")?.addEventListener("click", copyConfigSnippet);

  $("#runDiagBtn")?.addEventListener("click", async () => {
    toast("جاري فحص المزامنة العالمية...");
    await refreshSyncRadar();
    const d = await Store.runPublicDiagnostic(state);
    toast(d.allGoodForEveryone ? "الفحص ناجح 100% — الموقع متزامن لكل الأجهزة ✓" : "توجد نقطة تحتاج ضبط في رادار المزامنة بالأعلى", !d.allGoodForEveryone);
  });

  $("#migrateImgsBtn")?.addEventListener("click", async () => {
    const btn = $("#migrateImgsBtn");
    btn.disabled = true;
    toast("جاري ترقية ورفع الصور المحلية إلى سحابة Supabase...");
    try {
      const count = await Store.migrateBase64ToCloud(state, (done, total) => {
        toast(`تم رفع ${done} من ${total} صور إلى السحابة...`);
      });
      if (count > 0) {
        await persist(`تمت ترقية ${count} صور إلى السحابة بنجاح`);
        renderAll();
      }
    } catch (err) {
      toast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  // Auto-refresh Admin Dashboard if edited from another device while tab was in background
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden || !stateReady || $("#app").hidden) return;
    if ($("#projModal").classList.contains("open") || $("#catModal").classList.contains("open")) return;
    const remoteTs = await Store.checkFreshness();
    if (remoteTs && remoteTs !== lastSavedAt && !state._meta?.unsynced) {
      const { state: loaded, cloudUpdatedAt } = await Store.loadState({ forceCloud: true });
      state = loaded;
      lastSavedAt = cloudUpdatedAt || remoteTs;
      renderAll();
      toast("تمت مزامنة أحدث التعديلات من جهازك الآخر ✓");
    }
  });

  /* ---------- Enter Dashboard ---------- */
  function enterDashboard() {
    $("#login").hidden = true;
    $("#app").hidden = false;
    renderAll();
  }

  /* ---------- Safe Boot (NEVER allows defaults to overwrite cloud!) ---------- */
  if (loginBtn) {
    loginBtn.disabled = true;
    loginBtn.textContent = "جاري الاتصال بالسحابة...";
  }
  Store.loadState().then(async ({ state: loaded, source, cloudUpdatedAt, base, error }) => {
    state = loaded;
    lastSavedAt = source === "local-unsynced" ? (base || null) : (cloudUpdatedAt || null);
    stateReady = true;
    if (loginBtn) {
      loginBtn.disabled = false;
      loginBtn.textContent = "دخول للوحة التحكم";
    }
    if (await isLoggedIn()) {
      enterDashboard();
      if (source === "local-unsynced") {
        toast("توجد تعديلات غير متزامنة — جاري رفعها وتأكيدها الآن...");
        await persist("تمت مزامنة التعديلات السابقة بنجاح");
      } else if (error) {
        toast(error, true);
      }
    }
  });
})();
