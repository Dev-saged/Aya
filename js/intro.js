/* =====================================================================
   Iconic 5-Act Cinematic Intro:
   1. Dot hops across the words, flipping Blush <-> Burgundy on impact
   2. Dot hops to center & swells into a screen-filling Rose-Gold disc
   3. Aya N. Elagha's custom logo reveals smoothly + shimmer sweep
   4. Disc shrinks back into a round medallion around the logo
   5. Medallion winds up & rolls away with speed lines revealing the site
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

  // Parabolic hop with velocity tilt and squash on landing
  function hop(from, to, h, ms) {
    const N = 16, kf = [];
    for (let k = 0; k <= N; k++) {
      const t = k / N;
      const x = from[0] + (to[0] - from[0]) * t;
      const y = from[1] + (to[1] - from[1]) * t - h * 4 * t * (1 - t);
      const vx = to[0] - from[0], vy = (to[1] - from[1]) - h * 4 * (1 - 2 * t);
      const ang = Math.atan2(vy, vx) * 57.3;
      kf.push({
        transform: `translate(${x}px,${y}px) rotate(${k === N ? 0 : ang}deg) ${k === N ? "scale(1.38,.62)" : "scale(1,1)"}`,
        offset: t
      });
    }
    return A(dot, kf, { duration: ms, easing: "linear" }).finished;
  }

  async function run() {
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, wait(1100)]);
    await wait(110);

    // ACT 1 · Dot hops across words; screen flips Blush <-> Deep Burgundy
    const spans = [...line.children];
    const rects = spans.map((s) => s.getBoundingClientRect());
    let p = [AR ? innerWidth + 30 : -30, innerHeight * 0.3];
    dot.style.opacity = 1;

    for (let i = 0; i < spans.length; i++) {
      const t = [rects[i].left + rects[i].width / 2, rects[i].top - 10];
      await hop(p, t, i ? 72 : 42, i ? 330 : 350);
      p = t;
      el.classList.toggle("inv", i === 0 || i === 2);
      A(spans[i], [
        { opacity: 0, transform: "translateY(14px) scaleY(.6)" },
        { opacity: 1, transform: "translateY(-3px) scaleY(1.08)", offset: 0.6 },
        { opacity: 1, transform: "none" }
      ], { duration: 310, easing: "cubic-bezier(.3,1.4,.5,1)" });
    }

    await wait(360);
    el.classList.remove("inv");

    // ACT 2 · Words fade; dot hops to center and SWELLS TO FILL THE ENTIRE SCREEN
    A(line, [{ opacity: 1 }, { opacity: 0 }], { duration: 280 });
    await hop(p, [innerWidth / 2, innerHeight / 2], 90, 450);
    await wait(110);

    const Dm = badge.getBoundingClientRect().width || 300;
    const cover = (Math.hypot(innerWidth, innerHeight) / Dm) * 1.08;
    dot.style.opacity = 0;
    disc.style.opacity = 1;
    await A(disc, [
      { transform: `scale(${16 / Dm})` },
      { transform: `scale(${cover})` }
    ], { duration: 620, easing: "cubic-bezier(.6,0,.4,1)" }).finished;

    // ACT 3 · Custom Aya N. Elagha logo reveals dramatically in calligraphy sweep + shimmer
    logoWrap.style.opacity = 1;
    await A(logoWrap, [
      { clipPath: "inset(0 0 100% 0)", transform: "scale(.92) translateY(10px)" },
      { clipPath: "inset(0 0 0% 0)", transform: "scale(1.03) translateY(0)", offset: 0.78 },
      { clipPath: "inset(0 0 0% 0)", transform: "scale(1) translateY(0)" }
    ], { duration: 1050, easing: "cubic-bezier(.35,0,.2,1)" }).finished;

    A(shimmer, [
      { transform: "translateX(-130%)" },
      { transform: "translateX(145%)" }
    ], { duration: 760, easing: "ease-in-out" });

    await wait(520);

    // ACT 4 · Screen-filling disc SHRINKS BACK into a round medallion around the logo
    A(ring, [{ opacity: 0, transform: "scale(1.25)" }, { opacity: 1, transform: "scale(1)" }], { duration: 650, delay: 180, easing: "ease-out" });
    await A(disc, [
      { transform: `scale(${cover})` },
      { transform: "scale(.94)", offset: 0.85 },
      { transform: "scale(1)" }
    ], { duration: 760, easing: "cubic-bezier(.7,0,.25,1)" }).finished;

    await wait(620);

    // ACT 5 · Medallion winds up & ROLLS AWAY (-360deg) with speed lines!
    A(speed, [
      { opacity: 0, transform: "translateX(30px)" },
      { opacity: 0, transform: "translateX(30px)", offset: 0.2 },
      { opacity: 1, transform: "translateX(-20vw)", offset: 0.55 },
      { opacity: 0, transform: "translateX(-75vw)" }
    ], { duration: 720, easing: "cubic-bezier(.6,0,.8,.4)" });

    await A(badge, [
      { transform: "none" },
      { transform: "translateX(30px) rotate(20deg)", offset: 0.2 },
      { transform: "translateX(-75vw) rotate(-360deg)" }
    ], { duration: 720, easing: "cubic-bezier(.6,0,.8,.4)" }).finished;

    finish();
  }

  function finish() {
    if (done) return;
    done = true;
    try { sessionStorage.setItem("aya-intro-v3", "1"); } catch (_) {}
    el.classList.add("out");
    setTimeout(() => {
      el.remove();
      root.classList.remove("intro-on");
    }, 520);
  }

  skip.addEventListener("click", () => { skipped = true; finish(); });
  run().catch(finish);
})();
