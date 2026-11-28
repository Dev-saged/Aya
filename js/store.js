/* =====================================================================
   AYA ELAGHA STUDIO — Bulletproof Hybrid Cloud (Supabase) CMS Engine v5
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
    const url = sanitizeUrl(cfg.supabaseUrl || saved.supabaseUrl || "");
    const key = String(cfg.supabaseAnonKey || saved.supabaseAnonKey || "").trim();
    const bucket = String(cfg.storageBucket || saved.storageBucket || "portfolio-images").trim();
    return { url, key, bucket, connected: Boolean(url && key), fromConfigFile: Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey) };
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

  async function loadState() {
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

        if (localTs > cloudTs && local._meta?.unsynced) {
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

  async function saveState(state) {
    const clean = mergeWithDefaults(state);
    const now = Date.now();
    clean._meta = { updatedAt: now, unsynced: true };

    const cloud = getCloudConfig();
    if (!cloud.connected) {
      setLocalState(clean);
      return { saved: "local", confirmed: false, updatedAt: new Date(now).toISOString() };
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
    return { saved: "cloud", confirmed: true, updatedAt: returned[0].updated_at };
  }

  async function testCloud(url, key) {
    const u = sanitizeUrl(url);
    const k = String(key || "").trim();
    if (!u || !k) throw new Error("يرجى إدخال رابط Supabase والمفتاح.");
    const res = await fetch(`${u}/rest/v1/portfolio_state?select=id&limit=1&_t=${Date.now()}`, {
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

  async function uploadImage(file) {
    const { blob, dataUrl } = await compressImage(file, 1280, 0.82);
    const cloud = getCloudConfig();
    if (!cloud.connected) {
      return { url: dataUrl, storage: "local" };
    }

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
      throw new Error(`فشل رفع الصورة إلى السحابة (رمز ${res.status}): ${errTxt.slice(0, 120)}`);
    }

    return {
      url: `${cloud.url}/storage/v1/object/public/${cloud.bucket}/${name}`,
      storage: "cloud"
    };
  }

  // Parallel batch upload (3 concurrent uploads max so mobile stays blazing fast)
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

  function getEffectivePassword(state) {
    return (state && state.security && state.security.password) || (window.AYA_CONFIG && window.AYA_CONFIG.defaultPassword) || "aya2026";
  }

  return {
    sanitizeUrl,
    getCloudConfig,
    setCloudConfig,
    loadState,
    saveState,
    testCloud,
    uploadImage,
    uploadImages,
    getEffectivePassword,
    resetDefaults: () => mergeWithDefaults(null)
  };
})();
