(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const small = matchMedia("(max-width:860px)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // Menu
  const burger = $("#burger");
  const menu = (o) => { document.body.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu"); };
  burger.onclick = () => menu(!document.body.classList.contains("open"));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => menu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && menu(false));
  small.addEventListener("change", () => menu(false));

  // Current section + heading entrance
  const links = $$("[data-link]");
  const spy = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && links.forEach((l) => l.classList.toggle("cur", l.dataset.link === e.target.id))), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((x) => spy.observe(x));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".xh").forEach((x) => io.observe(x));

  // Portrait: black & white → original colour under the pointer (tap on phones)
  const person = $("#person");
  const at = (e) => { const r = person.getBoundingClientRect(); person.style.setProperty("--mx", e.clientX - r.left + "px"); person.style.setProperty("--my", e.clientY - r.top + "px"); };
  if (fine) {
    person.addEventListener("pointermove", (e) => { at(e); person.classList.add("hot"); });
    person.addEventListener("pointerleave", () => person.classList.remove("hot"));
  }
  person.addEventListener("click", (e) => { at(e); person.classList.toggle("full"); });

  // Hero depth
  const layers = $$("[data-depth]");
  if (fine && !calm) $(".hero").addEventListener("pointermove", (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    layers.forEach((l) => { const d = +l.dataset.depth; l.style.transform = `translate3d(${x * d}px,${Math.max(y * d * 0.6, l === person ? -4 : -99)}px,0)`; });
  });

  // Skills timeline
  const tl = $("#tl"), sc = $("#scroller"), tracks = $("#tracks"), ph = $("#playhead"), mon = $("#monitor"), mt = $("#mtext"), mg = $("#mgroup"), mc = $("#mtime");
  const clips = $$(".clip").map((el) => ({ el, s: +el.dataset.s, e: +el.dataset.e, on: false, g: $("h3", el.closest(".group")).textContent }));
  let p = -1, hovering = false, shown = "";
  const lab = () => (small.matches ? 0 : parseFloat(getComputedStyle(tl).getPropertyValue("--lab")));
  const setP = (v, over) => {
    v = clamp(v, 0, 1); if (Math.abs(v - p) < 0.0004 && !over) return; p = v;
    const pc = v * 100; let entered = null;
    clips.forEach((k) => { const on = pc >= k.s && pc <= k.e; if (on && !k.on) entered = k; if (on !== k.on) { k.on = on; k.el.classList.toggle("on", on); } });
    if (!small.matches) { const L = lab(); ph.style.transform = `translateX(${L + v * (tl.clientWidth - L) - 1}px)`; } else ph.style.transform = "";
    tracks.style.setProperty("--p", pc + "%");
    const f = Math.round(v * 60 * 30), z = (n) => String(n).padStart(2, "0");
    mc.textContent = `${z(Math.floor(f / 1800))}:${z(Math.floor(f / 30) % 60)}:${z(f % 30)}`;
    if (over) entered = clips.find((k) => k.el === over) || entered;
    if (entered && entered.el.textContent !== shown) {
      shown = entered.el.textContent; mt.textContent = shown; mg.textContent = entered.g;
      mon.classList.toggle("color", /colou?r/i.test(shown)); mon.classList.toggle("caps", /caption/i.test(shown));
      mt.classList.remove("go"); void mt.offsetWidth; mt.classList.add("go");
    }
  };
  tl.addEventListener("pointermove", (e) => { if (small.matches) return; hovering = true; const r = tl.getBoundingClientRect(), L = lab(); setP((e.clientX - r.left - L) / (r.width - L), e.target.closest(".clip")); });
  tl.addEventListener("pointerleave", () => (hovering = false));
  sc.addEventListener("scroll", () => small.matches && setP(sc.scrollLeft / tracks.offsetWidth), { passive: true });
  sc.addEventListener("keydown", (e) => { const d = { ArrowRight: 0.03, ArrowLeft: -0.03 }[e.key]; if (d && !small.matches) { e.preventDefault(); setP(p + d); } });

  // Scroll-linked: nav, ribbons, playhead
  const nav = $("#nav"), cross = $("#cross"), runs = $$(".run"); let nudged = false, tick = false;
  const lens = $("#lens"), lensBox = $(".lensbox");
  const frame = () => {
    tick = false; nav.classList.toggle("on", scrollY > 30);
    const cr = cross.getBoundingClientRect();
    if (cr.top < innerHeight && cr.bottom > 0) { const k = (innerHeight - cr.top) * (calm ? 0 : 0.55); runs[0].style.transform = `translateX(${-900 + k}px)`; runs[1].style.transform = `translateX(${-120 - k}px)`; }
    if (!calm) { const lr = lensBox.getBoundingClientRect(); if (lr.top < innerHeight && lr.bottom > 0) lens.style.transform = `rotate(${(innerHeight - lr.top) * 0.05 - 32}deg)`; }
    const t = tl.getBoundingClientRect();
    if (t.top < innerHeight && t.bottom > 0) {
      if (!small.matches) { if (!hovering) setP((innerHeight * 0.92 - t.top) / (innerHeight * 0.92 + t.height * 0.25)); }
      else if (!nudged && t.top < innerHeight * 0.6) { nudged = true; sc.scrollTo({ left: tracks.offsetWidth * 0.13, behavior: calm ? "auto" : "smooth" }); }
    }
  };
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { p = -1; req(); if (small.matches) setP(sc.scrollLeft / tracks.offsetWidth); });
  setP(0); frame();

  // Videos come from videos.json. If it cannot be read, the videos written in index.html stay.
  const reel = $("#reel"), bar = $(".filters");
  const watch = (i) => {
    const fix = () => { if (i.dataset.fb && (!i.naturalWidth || i.naturalWidth <= 120)) { i.src = i.dataset.fb; delete i.dataset.fb; } };
    i.addEventListener("load", fix); i.addEventListener("error", fix); if (i.complete && i.src) fix();
  };
  $$(".vid img").forEach(watch);
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]"); if (!b) return; const f = b.dataset.f;
    $$("[data-f]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    reel.classList.toggle("f", f !== "all"); $$(".vid").forEach((v) => v.classList.toggle("m", v.dataset.cat === f)); reel.scrollTo({ left: 0 });
  });
  const idOf = (u) => ((u || "").trim().match(/(?:youtu\.be\/|\/shorts\/|\/embed\/|\/live\/|[?&]v=)([\w-]{11})/) || (u || "").trim().match(/^([\w-]{11})$/) || [])[1];
  const build = (list) => {
    const mould = $(".vid");
    const cards = list.map((v) => {
      const c = mould.cloneNode(true), i = c.querySelector("img"), n = i.cloneNode(false); c.classList.remove("m");
      Object.assign(c.dataset, { cat: v.cat, video: v.id, title: v.title }); c.setAttribute("aria-label", "Play video: " + (v.title || v.cat));
      c.querySelector("em").textContent = v.note || v.cat; c.querySelector("strong").textContent = v.title;
      n.dataset.fb = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`; n.src = `https://i.ytimg.com/vi/${v.id}/oar2.jpg`; i.replaceWith(n); watch(n); return c;
    });
    const tab = (f, l, on) => { const b = document.createElement("button"); b.dataset.f = f; b.textContent = l; b.setAttribute("aria-pressed", on); return b; };
    reel.classList.remove("f"); reel.replaceChildren(...cards);
    bar.replaceChildren(tab("all", "All", true), ...[...new Set(list.map((v) => v.cat))].map((k) => tab(k, k, false)));
  };
  fetch("videos.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : Promise.reject())).then((rows) => {
    const list = rows.map((v) => ({ id: idOf(v.link), title: v.title || "", cat: v.section || "Other", note: v.smallText || "" })).filter((v) => v.id);
    if (list.length) build(list);
  }).catch(() => {});

  // Player
  const modal = $("#modal"), fr = $("#frame"); let from;
  reel.addEventListener("click", (e) => {
    const v = e.target.closest(".vid"); if (!v) return;
    from = v; const id = encodeURIComponent(v.dataset.video), f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`; f.title = v.dataset.title || v.dataset.cat; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    fr.replaceChildren(f); $("#mt").textContent = v.dataset.title; $("#ml").href = "https://youtu.be/" + id; modal.showModal();
  });
  $("#mx").onclick = () => modal.close();
  modal.addEventListener("click", (e) => e.target === modal && modal.close());
  modal.addEventListener("close", () => { fr.replaceChildren(); from && from.focus(); });

  // Contact form → WhatsApp or email app (no server needed)
  const form = $("#form"), note = $("#note");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = form.elements.name, m = form.elements.message; let bad = null;
    [m, n].forEach((x) => { const b = !x.value.trim(); x.classList.toggle("bad", b); x.setAttribute("aria-invalid", b); if (b) bad = x; });
    if (bad) { note.textContent = "Please add your name and a short message."; bad.focus(); return; }
    const mail = e.submitter && e.submitter.value === "mail", txt = `${m.value.trim()}\n\n${n.value.trim()}`;
    if (mail) location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent("Video editing project from " + n.value.trim())}&body=${encodeURIComponent(txt)}`;
    else open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
    note.textContent = mail ? "Opening your email app." : "Opening WhatsApp.";
  });
})();
