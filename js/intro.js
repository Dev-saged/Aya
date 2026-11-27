/* Intro: a gold dot hops across the words, grows into a disc,
   «أية» writes itself in calligraphy, then the badge rolls away. Plays once per session. */
(() => {
  const root = document.documentElement, el = document.getElementById("intro");
  if (!el || root.classList.contains("no-intro")) { el && el.remove(); root.classList.remove("intro-on"); return; }
  const q = (s) => el.querySelector(s);
  const line = q("#inLine"), dot = q("#inDot"), disc = q("#inDisc"), badge = q("#inBadge"), logo = q("#inLogo"), speed = q("#inSpeed"), skip = q("#intSkip");
  const AR = (window.lang || root.lang) !== "en";
  const WORDS = AR ? ["هويّات،", "بروفايلات،", "سوشيال", "ميديا"] : ["BRANDS,", "PROFILES,", "SOCIAL", "MEDIA"];
  skip.textContent = AR ? "تخطي" : "Skip";
  line.dir = AR ? "rtl" : "ltr";
  line.innerHTML = WORDS.map((w) => `<span>${w}</span>`).join("");

  let done = false, skipped = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, skipped ? 0 : ms));
  const A = (n, kf, o) => (skipped || !n.animate) ? { finished: Promise.resolve() } : n.animate(kf, Object.assign({ fill: "forwards" }, o));

  // one parabolic hop of the pill-shaped dot, leaning with its velocity and squashing on landing
  function hop(from, to, h, ms) {
    const N = 16, kf = [];
    for (let k = 0; k <= N; k++) {
      const t = k / N, x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t - h * 4 * t * (1 - t);
      const vx = to[0] - from[0], vy = (to[1] - from[1]) - h * 4 * (1 - 2 * t), ang = Math.atan2(vy, vx) * 57.3;
      kf.push({ transform: `translate(${x}px,${y}px) rotate(${k === N ? 0 : ang}deg) ${k === N ? "scale(1.35,.65)" : "scale(1,1)"}`, offset: t });
    }
    return A(dot, kf, { duration: ms, easing: "linear" }).finished;
  }

  async function run() {
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, wait(1200)]);
    await wait(120);
    // 1 · each landing writes a word; colours flip on two of them
    const spans = [...line.children], r = spans.map((s) => s.getBoundingClientRect());
    let p = [AR ? innerWidth + 30 : -30, innerHeight * 0.3];
    dot.style.opacity = 1;
    for (let i = 0; i < spans.length; i++) {
      const t = [r[i].left + r[i].width / 2, r[i].top - 8];
      await hop(p, t, i ? 70 : 40, i ? 340 : 360); p = t;
      el.classList.toggle("inv", i === 0 || i === 2);
      A(spans[i], [{ opacity: 0, transform: "translateY(14px) scaleY(.6)" }, { opacity: 1, transform: "translateY(-3px) scaleY(1.08)", offset: 0.6 }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.3,1.4,.5,1)" });
    }
    await wait(380);
    el.classList.remove("inv");
    // 2 · words fade, the dot hops to the centre and swells into a screen-filling gold disc
    A(line, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
    await hop(p, [innerWidth / 2, innerHeight / 2], 90, 460);
    await wait(120);
    const Dm = badge.getBoundingClientRect().width, cover = Math.hypot(innerWidth, innerHeight) / Dm * 1.05;
    dot.style.opacity = 0; disc.style.opacity = 1;
    await A(disc, [{ transform: `scale(${16 / Dm})` }, { transform: `scale(${cover})` }], { duration: 620, easing: "cubic-bezier(.6,0,.4,1)" }).finished;
    // 3 · «أية» writes itself, then A·Y·A pops in letter by letter
    const ar = logo.querySelector(".lg-ar"), en = [...logo.querySelectorAll(".lg-en")];
    A(ar, [{ strokeDashoffset: 3000 }, { strokeDashoffset: 0 }], { duration: 1300, easing: "cubic-bezier(.45,0,.3,1)" });
    await A(ar, [{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 380, delay: 1000, easing: "ease-out" }).finished;
    en.forEach((t, i) => A(t, [{ opacity: 0, transform: "translateY(30px) scale(.6)" }, { opacity: 1, transform: "translateY(-5px) scale(1.06)", offset: 0.65 }, { opacity: 1, transform: "none" }], { duration: 380, delay: i * 110, easing: "cubic-bezier(.3,1.3,.5,1)" }));
    await wait(700);
    ar.style.stroke = "none";
    // 4 · the disc shrinks back into a round badge around the name
    await A(disc, [{ transform: `scale(${cover})` }, { transform: "scale(.94)", offset: 0.85 }, { transform: "scale(1)" }], { duration: 780, easing: "cubic-bezier(.7,0,.25,1)" }).finished;
    await wait(700);
    // 5 · it rolls away with speed lines and the page appears
    A(speed, [{ opacity: 0, transform: "translateX(30px)" }, { opacity: 0, transform: "translateX(30px)", offset: 0.2 }, { opacity: 1, transform: "translateX(-20vw)", offset: 0.55 }, { opacity: 0, transform: "translateX(-75vw)" }], { duration: 720, easing: "cubic-bezier(.6,0,.8,.4)" });
    await A(badge, [{ transform: "none" }, { transform: "translateX(30px) rotate(20deg)", offset: 0.2 }, { transform: `translateX(-75vw) rotate(-360deg)` }], { duration: 720, easing: "cubic-bezier(.6,0,.8,.4)" }).finished;
    finish();
  }
  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem("aya-intro", "1"); } catch (_) {}
    el.classList.add("out");
    setTimeout(() => { el.remove(); root.classList.remove("intro-on"); }, 470);
  }
  skip.addEventListener("click", () => { skipped = true; finish(); });
  run().catch(finish);
})();
