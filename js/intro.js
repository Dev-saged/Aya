/* =====================================================================
   Cinematic Intro — Gold dot hops across craft words, blooms into a
   royal obsidian medallion revealing Aya N. Elagha's custom logo.
   ===================================================================== */
(() => {
  const root = document.documentElement;
  const el = document.getElementById("intro");
  if (!el || root.classList.contains("no-intro")) {
    if (el) el.remove();
    root.classList.remove("intro-on");
    return;
  }

  const q = (s) => el.querySelector(s);
  const line = q("#inLine"), dot = q("#inDot"), disc = q("#inDisc"), ring = q("#inRing");
  const badge = q("#inBadge"), logoWrap = q("#inLogoWrap"), shimmer = q("#inShimmer");
  const speed = q("#inSpeed"), skip = q("#intSkip");

  const AR = (window.lang || root.lang) !== "en";
  const WORDS = AR ? ["هويّات،", "بروفايلات،", "سوشيال", "ميديا"] : ["BRANDS,", "PROFILES,", "SOCIAL", "MEDIA"];
  skip.textContent = AR ? "تخطي" : "Skip";
  line.dir = AR ? "rtl" : "ltr";
  line.innerHTML = WORDS.map((w) => `<span>${w}</span>`).join("");

  let done = false, skipped = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, skipped ? 0 : ms));
  const A = (n, kf, o) => (skipped || !n || !n.animate) ? { finished: Promise.resolve() } : n.animate(kf, Object.assign({ fill: "forwards" }, o));

  function hop(from, to, h, ms) {
    const N = 16, kf = [];
    for (let k = 0; k <= N; k++) {
      const t = k / N;
      const x = from[0] + (to[0] - from[0]) * t;
      const y = from[1] + (to[1] - from[1]) * t - h * 4 * t * (1 - t);
      const vx = to[0] - from[0], vy = (to[1] - from[1]) - h * 4 * (1 - 2 * t);
      const ang = Math.atan2(vy, vx) * 57.3;
      kf.push({
        transform: `translate(${x}px,${y}px) rotate(${k === N ? 0 : ang}deg) ${k === N ? "scale(1.35,.65)" : "scale(1,1)"}`,
        offset: t
      });
    }
    return A(dot, kf, { duration: ms, easing: "linear" }).finished;
  }

  async function run() {
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, wait(1000)]);
    await wait(100);

    // 1. Hop across craft words
    const spans = [...line.children];
    const rects = spans.map((s) => s.getBoundingClientRect());
    let p = [AR ? innerWidth + 30 : -30, innerHeight * 0.3];
    dot.style.opacity = 1;

    for (let i = 0; i < spans.length; i++) {
      const t = [rects[i].left + rects[i].width / 2, rects[i].top - 10];
      await hop(p, t, i ? 66 : 38, i ? 310 : 330);
      p = t;
      el.classList.toggle("inv", i === 0 || i === 2);
      A(spans[i], [
        { opacity: 0, transform: "translateY(14px) scaleY(.6)" },
        { opacity: 1, transform: "translateY(-3px) scaleY(1.08)", offset: 0.6 },
        { opacity: 1, transform: "none" }
      ], { duration: 300, easing: "cubic-bezier(.3,1.4,.5,1)" });
    }

    await wait(320);
    el.classList.remove("inv");

    // 2. Fade words & expand dot into royal medallion
    A(line, [{ opacity: 1 }, { opacity: 0 }], { duration: 280 });
    await hop(p, [innerWidth / 2, innerHeight / 2], 82, 420);
    await wait(90);

    dot.style.opacity = 0;
    disc.style.opacity = 1;
    await A(disc, [
      { transform: "scale(.05)" },
      { transform: "scale(1.06)", offset: 0.78 },
      { transform: "scale(1)" }
    ], { duration: 640, easing: "cubic-bezier(.22,1,.36,1)" }).finished;

    // 3. Reveal Aya N. Elagha transparent logo + luxury golden shimmer sweep
    A(ring, [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "scale(1)" }], { duration: 500, easing: "ease-out" });
    await A(logoWrap, [
      { opacity: 0, transform: "scale(.78) translateY(14px)", filter: "blur(6px)" },
      { opacity: 1, transform: "scale(1.03) translateY(-2px)", filter: "blur(0px)", offset: 0.72 },
      { opacity: 1, transform: "scale(1) translateY(0)", filter: "blur(0px)" }
    ], { duration: 760, easing: "cubic-bezier(.22,1,.36,1)" }).finished;

    // Shimmer across the logo
    A(shimmer, [
      { transform: "translateX(-125%)" },
      { transform: "translateX(140%)" }
    ], { duration: 850, easing: "ease-in-out" });

    await wait(950);

    // 4. Glide away with speed lines
    A(speed, [
      { opacity: 0, transform: "translateX(20px)" },
      { opacity: 1, transform: "translateX(-18vw)", offset: 0.45 },
      { opacity: 0, transform: "translateX(-70vw)" }
    ], { duration: 620, easing: "cubic-bezier(.6,0,.8,.4)" });

    await A(badge, [
      { transform: "scale(1)", opacity: 1 },
      { transform: "scale(1.08) rotate(8deg)", opacity: 1, offset: 0.22 },
      { transform: "translateX(-68vw) scale(.7) rotate(-18deg)", opacity: 0 }
    ], { duration: 640, easing: "cubic-bezier(.6,0,.8,.4)" }).finished;

    finish();
  }

  function finish() {
    if (done) return;
    done = true;
    try { sessionStorage.setItem("aya-intro", "1"); } catch (_) {}
    el.classList.add("out");
    setTimeout(() => {
      el.remove();
      root.classList.remove("intro-on");
    }, 520);
  }

  skip.addEventListener("click", () => { skipped = true; finish(); });
  run().catch(finish);
})();
