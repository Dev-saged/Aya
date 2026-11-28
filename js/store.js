/* =====================================================================
   AYA ELAGHA STUDIO — Global Real-Time Cloud Sync Engine v6 (Supabase)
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

  // Supports BOTH new Supabase Publishable Keys (sb_publishable_...) AND legacy anon JWT (eyJ...)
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

  async function loadState(opts = {}) {
    const local = getLocalState();
    const cloud = getCloudConfig();
    if (!cloud.connected) {
      return { state: local, source: "local", cloudUpdatedAt: null };
    }

    try {
      const res = await fetch(
        `${cloud.url}/rest/v1/portfolio_state?id=eq.main&select=data,updated_at&_t=${Date.now()}`,
        {
          headers: buildHeaders(cloud.key, {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache"
          }),
          cache: "no-store"
        }
      );

      if (!res.ok) {
        return { state: local, source: "cloud-error", error: `خطأ قراءة السحابة (${res.status})` };
      }

      const rows = await res.json();
      if (Array.isArray(rows) && rows.length && rows[0].data) {
        const cloudState = mergeWithDefaults(rows[0].data);
        const cloudTs = Number(cloudState._meta?.updatedAt || Date.parse(rows[0].updated_at) || 0);
        const localTs = Number(local._meta?.updatedAt || 0);

        // On admin only, protect unsynced local edits; on public site (forceCloud:true), ALWAYS trust cloud
        if (!opts.forceCloud && localTs > cloudTs && local._meta?.unsynced) {
          return { state: local, source: "local-unsynced", cloudUpdatedAt: rows[0].updated_at };
        }

        cloudState._meta = { updatedAt: cloudTs || Date.now(), unsynced: false };
        setLocalState(cloudState);
        return { state: cloudState, source: "cloud", cloudUpdatedAt: rows[0].updated_at };
      }

      return { state: local, source: "cloud-empty", cloudUpdatedAt: null };
    } catch (err) {
      return { state: local, source: "cloud-error", error: "تعذّر الاتصال بالسحابة" };
    }
  }

  // Ultra-lightweight freshness ping (~50 bytes) for automatic cross-device live sync
  async function checkFreshness() {
    const cloud = getCloudConfig();
    if (!cloud.connected) return null;
    try {
      const res = await fetch(
        `${cloud.url}/rest/v1/portfolio_state?id=eq.main&select=updated_at&_t=${Date.now()}`,
        { headers: buildHeaders(cloud.key), cache: "no-store" }
      );
      if (!res.ok) return null;
      const rows = await res.json();
      return (Array.isArray(rows) && rows[0] && rows[0].updated_at) ? rows[0].updated_at : null;
    } catch (_) {
      return null;
    }
  }

  async function saveState(state) {
    const clean = mergeWithDefaults(state);
    const now = Date.now();
    clean._meta = { updatedAt: now, unsynced: true };

    const cloud = getCloudConfig();
    if (!cloud.connected) {
      setLocalState(clean);
      return { saved: "local", confirmed: false, fromConfigFile: false, updatedAt: new Date(now).toISOString() };
    }

    const res = await fetch(`${cloud.url}/rest/v1/portfolio_state?on_conflict=id`, {
      method: "POST",
      headers: buildHeaders(cloud.key, {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation"
      }),
      body: JSON.stringify({
        id: "main",
        data: clean,
        updated_at: new Date(now).toISOString()
      })
    });

    if (!res.ok) {
      setLocalState(clean);
      const txt = await res.text().catch(() => res.statusText);
      throw new Error(`فشل الحفظ في Supabase (رمز ${res.status}): ${txt.slice(0, 140)}`);
    }

    const returned = await res.json().catch(() => []);
    if (!Array.isArray(returned) || !returned.length || !returned[0].updated_at) {
      setLocalState(clean);
      throw new Error("لم يتم تأكيد الحفظ من قاعدة البيانات — يرجى تنفيذ supabase-setup.sql");
    }

    clean._meta.unsynced = false;
    setLocalState(clean);
    return {
      saved: "cloud",
      confirmed: true,
      fromConfigFile: cloud.fromConfigFile,
      updatedAt: returned[0].updated_at
    };
  }

  async function testCloud(url, key) {
    const u = sanitizeUrl(url);
    const k = String(key || "").trim();
    if (!u || !k) throw new Error("يرجى إدخال رابط Supabase والمفتاح.");
    const res = await fetch(`${u}/rest/v1/portfolio_state?select=id,updated_at&limit=1&_t=${Date.now()}`, {
      headers: buildHeaders(k),
      cache: "no-store"
    });
    if (!res.ok) {
      throw new Error(`فشل الاتصال (رمز ${res.status}). تأكد من تنفيذ supabase-setup.sql وصحة المفتاح.`);
    }
    return { url: u, key: k };
  }

  // Fast client-side WebP compression (optimized for mobile uploads)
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
        "x-upsert": "true"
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

  // Detect any local Base64 images trapped inside state JSON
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

  // 1-Click Auto-Migrator: converts ALL trapped Base64 images into fast public Supabase Storage URLs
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

  // Simulates a brand-new laptop / incognito visitor to verify TRUE global visibility
  async function runPublicDiagnostic(currentState) {
    const cfg = window.AYA_CONFIG || {};
    const cfgUrl = sanitizeUrl(cfg.supabaseUrl || "");
    const cfgKey = isRealKey(cfg.supabaseAnonKey) ? String(cfg.supabaseAnonKey).trim() : "";
    const configReady = Boolean(cfgUrl && cfgKey);

    let publicReadOk = false;
    let cloudUpdatedAt = null;
    let publicReadError = "";

    const active = getCloudConfig();
    const testUrl = configReady ? cfgUrl : active.url;
    const testKey = configReady ? cfgKey : active.key;

    if (testUrl && testKey) {
      try {
        const res = await fetch(
          `${testUrl}/rest/v1/portfolio_state?id=eq.main&select=updated_at&_t=${Date.now()}`,
          { headers: buildHeaders(testKey), cache: "no-store" }
        );
        if (res.ok) {
          const rows = await res.json();
          publicReadOk = Array.isArray(rows) && rows.length > 0;
          cloudUpdatedAt = rows[0]?.updated_at || null;
          if (!publicReadOk) publicReadError = "الجدول فارغ بعد — اضغطي «تأكيد الحفظ ☁» لرفع بياناتك.";
        } else {
          publicReadError = `رفض القراءة برمز ${res.status} — نفّذي supabase-setup.sql`;
        }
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
      allGoodForEveryone: configReady && publicReadOk && base64Count === 0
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
    resetDefaults: () => mergeWithDefaults(null)
  };
})();
