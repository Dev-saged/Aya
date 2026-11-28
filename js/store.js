/* =====================================================================
   AYA ELAGHA STUDIO — Global Real-Time Cloud Sync Engine v7 (Supabase)
   ===================================================================== */
window.AYAStore = (() => {
  const STATE_KEY = "aya_cms_state_v3";
  const CLOUD_KEY = "aya_cloud_cfg_v3";
  const LEGACY_STATE_KEY = "aya_cms_state_v2";
  const LEGACY_CLOUD_KEY = "aya_cloud_cfg_v2";

  const clone = (o) => JSON.parse(JSON.stringify(o));

  function sanitizeUrl(raw) {
    return String(raw || "")
      .trim()
      .replace(/\/rest\/v1\/?.*$/i, "")
      .replace(/\/storage\/v1\/?.*$/i, "")
      .replace(/\/+$/, "");
  }

  function isRealKey(k) {
    const s = String(k || "").trim();
    return Boolean(s && s.length > 20 && !s.includes("PUT_YOUR") && !s.includes("الصق"));
  }

  function buildHeaders(key, extra = {}) {
    const h = { apikey: key, ...extra };
    if (String(key).startsWith("eyJ")) {
      h.Authorization = `Bearer ${key}`;
    }
    return h;
  }

  function getCloudConfig() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(CLOUD_KEY) || localStorage.getItem(LEGACY_CLOUD_KEY) || "{}");
    } catch (_) {}
    const cfg = window.AYA_CONFIG || {};
    const cfgUrl = sanitizeUrl(cfg.supabaseUrl || "");
    const cfgKey = isRealKey(cfg.supabaseAnonKey) ? String(cfg.supabaseAnonKey).trim() : "";
    const localUrl = sanitizeUrl(saved.supabaseUrl || "");
    const localKey = isRealKey(saved.supabaseAnonKey) ? String(saved.supabaseAnonKey).trim() : "";

    const url = cfgUrl || localUrl;
    const key = cfgKey || localKey;
    const bucket = String(cfg.storageBucket || saved.storageBucket || "portfolio-images").trim() || "portfolio-images";
    const fromConfigFile = Boolean(cfgUrl && cfgKey);

    return {
      url,
      key,
      bucket,
      connected: Boolean(url && key),
      fromConfigFile,
      fromLocalStorage: Boolean(!fromConfigFile && localUrl && localKey)
    };
  }

  function setCloudConfig({ supabaseUrl, supabaseAnonKey, storageBucket }) {
    const clean = {
      supabaseUrl: sanitizeUrl(supabaseUrl),
      supabaseAnonKey: String(supabaseAnonKey || "").trim(),
      storageBucket: String(storageBucket || "portfolio-images").trim() || "portfolio-images"
    };
    localStorage.setItem(CLOUD_KEY, JSON.stringify(clean));
    return getCloudConfig();
  }

  function normalizeProjects(list) {
    if (!Array.isArray(list)) return [];
    return list.map((p) => {
      const imgs = Array.isArray(p.images) && p.images.length
        ? p.images.filter((u) => typeof u === "string" && u.trim())
        : (p.img && String(p.img).trim() ? [String(p.img).trim()] : []);
      const cover = imgs[0] || p.img || "img/branding.webp";
      return {
        ...p,
        img: cover,
        images: imgs.length ? imgs : [cover]
      };
    });
  }

  function mergeWithDefaults(raw) {
    const def = clone(window.AYA_DEFAULTS);
    if (!raw || typeof raw !== "object") {
      def.projects = normalizeProjects(def.projects);
      def._meta = { updatedAt: 0 };
      return def;
    }
    return {
      profile: Object.assign({}, def.profile, raw.profile || {}),
      socials: Array.isArray(raw.socials) && raw.socials.length ? raw.socials : def.socials,
      categories: Array.isArray(raw.categories) && raw.categories.length ? raw.categories : def.categories,
      projects: normalizeProjects(Array.isArray(raw.projects) ? raw.projects : def.projects),
      services: Array.isArray(raw.services) ? raw.services : def.services,
      reviews: Array.isArray(raw.reviews) ? raw.reviews : def.reviews,
      security: Object.assign({}, def.security, raw.security || {}),
      _meta: Object.assign({ updatedAt: 0 }, raw._meta || {})
    };
  }

  function getLocalState() {
    try {
      const s = localStorage.getItem(STATE_KEY) || localStorage.getItem(LEGACY_STATE_KEY);
      if (s) return mergeWithDefaults(JSON.parse(s));
    } catch (_) {}
    return mergeWithDefaults(null);
  }

  function setLocalState(clean) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(clean));
      return true;
    } catch (err) {
      console.warn("LocalStorage quota warning:", err);
      return false;
    }
  }

  async function readBody(res) {
    const txt = await res.text().catch(() => "");
    try { return { txt, json: txt ? JSON.parse(txt) : null }; } catch (_) { return { txt, json: null }; }
  }

  function describeHttpError(status, body) {
    const msg = (body && body.json && (body.json.message || body.json.hint)) || (body && body.txt) || "";
    return `${status}${msg ? " — " + String(msg).slice(0, 120) : ""}`;
  }

  async function rpc(cloud, fn, args) {
    const res = await fetch(`${cloud.url}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: buildHeaders(cloud.key, { "Content-Type": "application/json" }),
      body: JSON.stringify(args),
      cache: "no-store"
    });
    const body = await readBody(res);
    return { ok: res.ok, status: res.status, body };
  }

  function rpcMissing(r) {
    const code = r.body && r.body.json && r.body.json.code;
    return r.status === 404 || code === "PGRST202" || code === "42883";
  }

  let secureMode = null;

  async function loadState(opts = {}) {
    const local = getLocalState();
    const cloud = getCloudConfig();
    if (!cloud.connected) {
      return { state: local, source: "local", cloudUpdatedAt: null, base: null };
    }

    try {
      const res = await fetch(
        `${cloud.url}/rest/v1/portfolio_state?id=eq.main&select=data,updated_at`,
        { headers: buildHeaders(cloud.key), cache: "no-store" }
      );

      if (!res.ok) {
        const body = await readBody(res);
        return { state: local, source: "cloud-error", base: local._meta?.base || null, error: `خطأ قراءة السحابة (${describeHttpError(res.status, body)})` };
      }

      const rows = await res.json();
      if (Array.isArray(rows) && rows.length && rows[0].data) {
        const remoteAt = rows[0].updated_at;
        const cloudState = mergeWithDefaults(rows[0].data);
        const cloudTs = Date.parse(remoteAt) || Number(cloudState._meta?.updatedAt || 0);
        const localTs = Number(local._meta?.updatedAt || 0);

        if (!opts.forceCloud && local._meta?.unsynced && localTs > cloudTs) {
          return { state: local, source: "local-unsynced", cloudUpdatedAt: remoteAt, base: local._meta?.base || null };
        }

        cloudState._meta = { updatedAt: cloudTs || Date.now(), unsynced: false, base: remoteAt };
        setLocalState(cloudState);
        return { state: cloudState, source: "cloud", cloudUpdatedAt: remoteAt, base: remoteAt };
      }

      return { state: local, source: "cloud-empty", cloudUpdatedAt: null, base: null };
    } catch (err) {
      return { state: local, source: "cloud-error", base: local._meta?.base || null, error: "تعذّر الاتصال بالسحابة" };
    }
  }

  async function checkFreshness() {
    const cloud = getCloudConfig();
    if (!cloud.connected) return null;
    try {
      const res = await fetch(
        `${cloud.url}/rest/v1/portfolio_state?id=eq.main&select=updated_at`,
        { headers: buildHeaders(cloud.key), cache: "no-store" }
      );
      if (!res.ok) return null;
      const rows = await res.json();
      return (Array.isArray(rows) && rows[0] && rows[0].updated_at) ? rows[0].updated_at : null;
    } catch (_) {
      return null;
    }
  }

  const sameVersion = (a, b) => Boolean(a && b && Math.floor(Date.parse(a)) === Math.floor(Date.parse(b)));

  function conflictError(remoteAt) {
    const e = new Error("يوجد تعديل أحدث من جهاز آخر — لم يُحفظ شيء حتى لا تُمسح صوره.");
    e.code = "CONFLICT";
    e.remoteAt = remoteAt || null;
    return e;
  }

  // opts: { password, base, force }
  async function saveState(state, opts = {}) {
    const clean = mergeWithDefaults(state);
    const now = Date.now();
    clean._meta = { updatedAt: now, unsynced: true, base: opts.base || null };

    const cloud = getCloudConfig();
    if (!cloud.connected) {
      setLocalState(clean);
      return { saved: "local", confirmed: false, fromConfigFile: false, updatedAt: new Date(now).toISOString() };
    }

    const payload = clone(clean);
    payload._meta = { updatedAt: now, unsynced: false };

    let r;
    try {
      r = await rpc(cloud, "save_portfolio", {
        p_password: String(opts.password || ""),
        p_data: (({ security, ...rest }) => rest)(payload),
        p_base: opts.base || null,
        p_force: Boolean(opts.force)
      });
    } catch (_) {
      setLocalState(clean);
      throw new Error("تعذّر الاتصال بالسحابة — حُفظ التعديل على هذا الجهاز وسيُرفع تلقائياً.");
    }

    if (r.ok) {
      secureMode = true;
      const updatedAt = typeof r.body.json === "string" ? r.body.json : new Date().toISOString();
      clean._meta = { updatedAt: Date.parse(updatedAt) || now, unsynced: false, base: updatedAt };
      setLocalState(clean);
      return { saved: "cloud", confirmed: true, secure: true, fromConfigFile: cloud.fromConfigFile, updatedAt };
    }

    const msg = (r.body.json && r.body.json.message) || r.body.txt || "";
    if (msg.includes("AYA409")) {
      setLocalState(clean);
      throw conflictError(msg.replace(/^.*AYA409\s*/, "").trim());
    }
    if (msg.includes("AYA401")) {
      setLocalState(clean);
      const e = new Error("كلمة المرور المحفوظة على هذا الجهاز لم تعد صحيحة — سجّلي الدخول من جديد.");
      e.code = "AUTH";
      throw e;
    }
    if (!rpcMissing(r)) {
      setLocalState(clean);
      throw new Error(`فشل الحفظ في Supabase (${describeHttpError(r.status, r.body)})`);
    }

    // وضع قديم: الدالة المحمية غير منشأة بعد (لم يُنفَّذ supabase-setup.sql v5)
    secureMode = false;
    if (!opts.force) {
      const remoteAt = await checkFreshness();
      if (remoteAt && !sameVersion(remoteAt, opts.base)) {
        setLocalState(clean);
        throw conflictError(remoteAt);
      }
    }

    const res = await fetch(`${cloud.url}/rest/v1/portfolio_state?on_conflict=id`, {
      method: "POST",
      headers: buildHeaders(cloud.key, {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation"
      }),
      body: JSON.stringify({ id: "main", data: payload, updated_at: new Date(now).toISOString() })
    });

    if (!res.ok) {
      setLocalState(clean);
      const body = await readBody(res);
      throw new Error(`فشل الحفظ في Supabase (${describeHttpError(res.status, body)}) — نفّذي supabase-setup.sql`);
    }

    const returned = await res.json().catch(() => []);
    if (!Array.isArray(returned) || !returned.length || !returned[0].updated_at) {
      setLocalState(clean);
      throw new Error("لم يتم تأكيد الحفظ من قاعدة البيانات — يرجى تنفيذ supabase-setup.sql");
    }

    const updatedAt = returned[0].updated_at;
    clean._meta = { updatedAt: Date.parse(updatedAt) || now, unsynced: false, base: updatedAt };
    setLocalState(clean);
    return { saved: "cloud", confirmed: true, secure: false, fromConfigFile: cloud.fromConfigFile, updatedAt };
  }

  // يرجع { ok, secure } — التحقق على الخادم متى توفرت الدالة المحمية
  async function verifyPassword(pw, state) {
    const cloud = getCloudConfig();
    if (cloud.connected) {
      try {
        const r = await rpc(cloud, "verify_admin", { p_password: String(pw || "") });
        if (r.ok) {
          secureMode = true;
          return { ok: r.body.json === true, secure: true };
        }
        if (rpcMissing(r)) secureMode = false;
      } catch (_) {
        if (secureMode) return { ok: false, secure: true, offline: true };
      }
    }
    return { ok: String(pw || "") === getEffectivePassword(state), secure: false };
  }

  async function changePassword(oldPw, newPw) {
    const cloud = getCloudConfig();
    if (!cloud.connected) return { secure: false };
    const r = await rpc(cloud, "change_admin_password", { p_old: String(oldPw || ""), p_new: String(newPw || "") });
    if (r.ok) return { secure: true };
    if (rpcMissing(r)) return { secure: false };
    const msg = (r.body.json && r.body.json.message) || r.body.txt || "";
    if (msg.includes("AYA401")) throw new Error("كلمة المرور الحالية غير صحيحة.");
    if (msg.includes("AYA422")) throw new Error("كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.");
    throw new Error(`فشل تغيير كلمة المرور (${describeHttpError(r.status, r.body)})`);
  }

  const isSecure = () => secureMode;

  async function testCloud(url, key) {
    const u = sanitizeUrl(url);
    const k = String(key || "").trim();
    if (!u || !k) throw new Error("يرجى إدخال رابط Supabase والمفتاح.");
    const res = await fetch(`${u}/rest/v1/portfolio_state?select=id,updated_at&limit=1`, {
      headers: buildHeaders(k),
      cache: "no-store"
    });
    if (!res.ok) {
      throw new Error(`فشل الاتصال (رمز ${res.status}). تأكد من تنفيذ supabase-setup.sql وصحة المفتاح.`);
    }
    return { url: u, key: k };
  }

  function compressImage(file, maxDim = 1280, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("تعذّر قراءة الصورة"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("صيغة الصورة غير مدعومة"));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round(height * (maxDim / width));
              width = maxDim;
            } else {
              width = Math.round(width * (maxDim / height));
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (!blob) return reject(new Error("فشل ضغط الصورة"));
              resolve({ blob, dataUrl: canvas.toDataURL("image/webp", quality) });
            },
            "image/webp",
            quality
          );
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function uploadBlobToCloud(blob) {
    const cloud = getCloudConfig();
    if (!cloud.connected) throw new Error("غير متصل بـ Supabase");
    const name = `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.webp`;
    const res = await fetch(`${cloud.url}/storage/v1/object/${cloud.bucket}/${name}`, {
      method: "POST",
      headers: buildHeaders(cloud.key, {
        "Content-Type": "image/webp",
        "Cache-Control": "max-age=31536000",
        "x-upsert": "false"
      }),
      body: blob
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => res.statusText);
      throw new Error(`فشل رفع الصورة للسحابة (رمز ${res.status}): ${errTxt.slice(0, 120)}`);
    }
    return `${cloud.url}/storage/v1/object/public/${cloud.bucket}/${name}`;
  }

  async function uploadImage(file) {
    const { blob, dataUrl } = await compressImage(file, 1280, 0.82);
    const cloud = getCloudConfig();
    if (!cloud.connected) {
      return { url: dataUrl, storage: "local" };
    }
    const url = await uploadBlobToCloud(blob);
    return { url, storage: "cloud" };
  }

  async function uploadImages(fileList, onProgress) {
    const files = Array.from(fileList || []).filter((f) => f && f.type.startsWith("image/"));
    if (!files.length) return [];
    const results = new Array(files.length);
    let completed = 0;
    let cursor = 0;
    const concurrency = Math.min(3, files.length);

    async function worker() {
      while (cursor < files.length) {
        const idx = cursor++;
        const r = await uploadImage(files[idx]);
        results[idx] = r;
        completed++;
        if (onProgress) onProgress(completed, files.length);
      }
    }

    await Promise.all(Array.from({ length: concurrency }, worker));
    return results;
  }

  function countBase64Images(st) {
    let n = 0;
    const check = (u) => { if (typeof u === "string" && u.startsWith("data:image/")) n++; };
    if (st?.profile) check(st.profile.heroImg);
    (st?.categories || []).forEach((c) => check(c.img));
    (st?.projects || []).forEach((p) => {
      if (Array.isArray(p.images) && p.images.length) p.images.forEach(check);
      else check(p.img);
    });
    return n;
  }

  async function dataUrlToBlob(dataUrl) {
    const res = await fetch(dataUrl);
    return await res.blob();
  }

  async function migrateBase64ToCloud(st, onProgress) {
    const cloud = getCloudConfig();
    if (!cloud.connected) throw new Error("يرجى ربط Supabase أولاً.");
    const jobs = [];
    if (st?.profile?.heroImg?.startsWith("data:image/")) {
      jobs.push({ get: () => st.profile.heroImg, set: (u) => { st.profile.heroImg = u; } });
    }
    (st?.categories || []).forEach((c) => {
      if (c.img?.startsWith("data:image/")) {
        jobs.push({ get: () => c.img, set: (u) => { c.img = u; } });
      }
    });
    (st?.projects || []).forEach((p) => {
      if (Array.isArray(p.images) && p.images.length) {
        p.images.forEach((imgUrl, idx) => {
          if (imgUrl?.startsWith("data:image/")) {
            jobs.push({
              get: () => p.images[idx],
              set: (u) => { p.images[idx] = u; if (idx === 0) p.img = u; }
            });
          }
        });
      } else if (p.img?.startsWith("data:image/")) {
        jobs.push({ get: () => p.img, set: (u) => { p.img = u; p.images = [u]; } });
      }
    });

    if (!jobs.length) return 0;
    let done = 0;
    for (const job of jobs) {
      const blob = await dataUrlToBlob(job.get());
      const publicUrl = await uploadBlobToCloud(blob);
      job.set(publicUrl);
      done++;
      if (onProgress) onProgress(done, jobs.length);
    }
    return done;
  }

  async function runPublicDiagnostic(currentState) {
    const cfg = window.AYA_CONFIG || {};
    const cfgUrl = sanitizeUrl(cfg.supabaseUrl || "");
    const cfgKey = isRealKey(cfg.supabaseAnonKey) ? String(cfg.supabaseAnonKey).trim() : "";
    const configReady = Boolean(cfgUrl && cfgKey);

    let publicReadOk = false;
    let cloudUpdatedAt = null;
    let publicReadError = "";
    let secureReady = false;

    const active = getCloudConfig();
    const testUrl = configReady ? cfgUrl : active.url;
    const testKey = configReady ? cfgKey : active.key;

    if (testUrl && testKey) {
      try {
        const res = await fetch(
          `${testUrl}/rest/v1/portfolio_state?id=eq.main&select=updated_at`,
          { headers: buildHeaders(testKey), cache: "no-store" }
        );
        if (res.ok) {
          const rows = await res.json();
          publicReadOk = Array.isArray(rows) && rows.length > 0;
          cloudUpdatedAt = rows[0]?.updated_at || null;
          if (!publicReadOk) publicReadError = "الجدول فارغ بعد — اضغطي «تأكيد الحفظ ☁» لرفع بياناتك.";
        } else {
          const body = await readBody(res);
          publicReadError = `رفض القراءة (${describeHttpError(res.status, body)}) — نفّذي supabase-setup.sql`;
        }
        const probe = await rpc({ url: testUrl, key: testKey }, "verify_admin", { p_password: "" });
        secureReady = probe.ok;
        if (probe.ok) secureMode = true;
      } catch (_) {
        publicReadError = "تعذّر الوصول إلى خادم Supabase.";
      }
    } else {
      publicReadError = "مفتاح Supabase غير مضبوط.";
    }

    const base64Count = countBase64Images(currentState);
    return {
      configReady,
      localConnected: active.connected,
      publicReadOk,
      cloudUpdatedAt,
      publicReadError,
      base64Count,
      secureReady,
      allGoodForEveryone: configReady && publicReadOk && base64Count === 0 && secureReady
    };
  }

  function getEffectivePassword(state) {
    return (state && state.security && state.security.password) || (window.AYA_CONFIG && window.AYA_CONFIG.defaultPassword) || "aya2026";
  }

  return {
    sanitizeUrl,
    getCloudConfig,
    setCloudConfig,
    loadState,
    checkFreshness,
    saveState,
    testCloud,
    uploadImage,
    uploadImages,
    countBase64Images,
    migrateBase64ToCloud,
    runPublicDiagnostic,
    getEffectivePassword,
    verifyPassword,
    changePassword,
    isSecure,
    resetDefaults: () => mergeWithDefaults(null)
  };
})();
