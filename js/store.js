/* =====================================================================
   AYA ELAGHA STUDIO — Hybrid Cloud (Supabase) + LocalStorage CMS Engine
   ===================================================================== */
window.AYAStore = (() => {
  const STATE_KEY = "aya_cms_state_v2";
  const CLOUD_KEY = "aya_cloud_cfg_v2";

  const clone = (o) => JSON.parse(JSON.stringify(o));

  function getCloudConfig() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(CLOUD_KEY) || "{}"); } catch (_) {}
    const cfg = window.AYA_CONFIG || {};
    const url = (saved.supabaseUrl || cfg.supabaseUrl || "").trim().replace(/\/+$/, "");
    const key = (saved.supabaseAnonKey || cfg.supabaseAnonKey || "").trim();
    const bucket = (saved.storageBucket || cfg.storageBucket || "portfolio-images").trim();
    return { url, key, bucket, connected: Boolean(url && key) };
  }

  function setCloudConfig({ supabaseUrl, supabaseAnonKey, storageBucket }) {
    const clean = {
      supabaseUrl: (supabaseUrl || "").trim().replace(/\/+$/, ""),
      supabaseAnonKey: (supabaseAnonKey || "").trim(),
      storageBucket: (storageBucket || "portfolio-images").trim()
    };
    localStorage.setItem(CLOUD_KEY, JSON.stringify(clean));
    return getCloudConfig();
  }

  function mergeWithDefaults(raw) {
    const def = clone(window.AYA_DEFAULTS);
    if (!raw || typeof raw !== "object") return def;
    return {
      profile: Object.assign({}, def.profile, raw.profile || {}),
      socials: Array.isArray(raw.socials) && raw.socials.length ? raw.socials : def.socials,
      categories: Array.isArray(raw.categories) && raw.categories.length ? raw.categories : def.categories,
      projects: Array.isArray(raw.projects) ? raw.projects : def.projects,
      services: Array.isArray(raw.services) ? raw.services : def.services,
      reviews: Array.isArray(raw.reviews) ? raw.reviews : def.reviews,
      security: Object.assign({}, def.security, raw.security || {})
    };
  }

  function getLocalState() {
    try {
      const s = localStorage.getItem(STATE_KEY);
      if (s) return mergeWithDefaults(JSON.parse(s));
    } catch (_) {}
    return mergeWithDefaults(null);
  }

  async function loadState() {
    const cloud = getCloudConfig();
    if (cloud.connected) {
      try {
        const res = await fetch(`${cloud.url}/rest/v1/portfolio_state?id=eq.main&select=data`, {
          headers: {
            apikey: cloud.key,
            Authorization: `Bearer ${cloud.key}`
          },
          cache: "no-store"
        });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length && rows[0].data) {
            const merged = mergeWithDefaults(rows[0].data);
            try { localStorage.setItem(STATE_KEY, JSON.stringify(merged)); } catch (_) {}
            return { state: merged, source: "cloud" };
          }
        }
      } catch (err) {
        console.warn("Supabase fetch fallback to local:", err);
      }
    }
    return { state: getLocalState(), source: cloud.connected ? "cloud-empty" : "local" };
  }

  async function saveState(state) {
    const clean = mergeWithDefaults(state);
    try { localStorage.setItem(STATE_KEY, JSON.stringify(clean)); } catch (_) {}

    const cloud = getCloudConfig();
    if (!cloud.connected) return { saved: "local" };

    const res = await fetch(`${cloud.url}/rest/v1/portfolio_state`, {
      method: "POST",
      headers: {
        apikey: cloud.key,
        Authorization: `Bearer ${cloud.key}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates"
      },
      body: JSON.stringify({
        id: "main",
        data: clean,
        updated_at: new Date().toISOString()
      })
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => res.statusText);
      throw new Error(`Supabase error (${res.status}): ${txt}`);
    }
    return { saved: "cloud" };
  }

  async function testCloud(url, key) {
    const u = (url || "").trim().replace(/\/+$/, "");
    const k = (key || "").trim();
    if (!u || !k) throw new Error("يرجى إدخال رابط Supabase والمفتاح.");
    const res = await fetch(`${u}/rest/v1/portfolio_state?select=id&limit=1`, {
      headers: { apikey: k, Authorization: `Bearer ${k}` }
    });
    if (!res.ok) throw new Error(`فشل الاتصال (رمز ${res.status}). تأكد من تنفيذ ملف SQL وضبط المفتاح.`);
    return true;
  }

  // Client-side image compression to WebP (ultra-fast mobile uploads)
  function compressImage(file, maxDim = 1400, quality = 0.82) {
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
    const { blob, dataUrl } = await compressImage(file, 1400, 0.82);
    const cloud = getCloudConfig();
    if (cloud.connected) {
      const name = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.webp`;
      const res = await fetch(`${cloud.url}/storage/v1/object/${cloud.bucket}/${name}`, {
        method: "POST",
        headers: {
          apikey: cloud.key,
          Authorization: `Bearer ${cloud.key}`,
          "Content-Type": "image/webp",
          "x-upsert": "true"
        },
        body: blob
      });
      if (res.ok) {
        return `${cloud.url}/storage/v1/object/public/${cloud.bucket}/${name}`;
      }
      console.warn("Storage upload failed, falling back to compressed inline image:", res.status);
    }
    return dataUrl;
  }

  function getEffectivePassword(state) {
    return (state && state.security && state.security.password) || (window.AYA_CONFIG && window.AYA_CONFIG.defaultPassword) || "aya2026";
  }

  return {
    getCloudConfig,
    setCloudConfig,
    loadState,
    saveState,
    testCloud,
    uploadImage,
    getEffectivePassword,
    resetDefaults: () => clone(window.AYA_DEFAULTS)
  };
})();
