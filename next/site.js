const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = (n) => Math.round(n).toLocaleString("en-US");

/* ---------- counters and reveals ---------- */
function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = "1";
  const to = +el.dataset.count;
  if (reduce) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), dur = 1400 + Math.min(to, 30000) / 30;
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
    el.textContent = fmt(to * e);
    if (k < 1) requestAnimationFrame(tick);
  };
  el.textContent = "0";
  requestAnimationFrame(tick);
}
const revealIO = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(countUp);
    revealIO.unobserve(e.target);
  }
}, { threshold: 0.25 });
document.querySelectorAll(".reveal,.card").forEach((el) => revealIO.observe(el));

/* ---------- tour engine: drives the real app inside a same-origin iframe ---------- */
class Cancelled extends Error {}
class Tour {
  constructor(device, script) {
    this.device = device; this.script = script;
    this.screen = device.querySelector(".screen");
    this.frame = device.querySelector("iframe");
    this.cursor = device.querySelector(".cursor");
    this.spotEl = device.querySelector(".spot");
    this.W = +device.dataset.w; this.H = +device.dataset.h;
    this.done = -1; this.token = 0; this.live = false; this.loaded = false;
    this.cx = this.W * 0.6; this.cy = this.H * 0.7;
    this.layout(); addEventListener("resize", () => this.layout());
    device.querySelector(".take").addEventListener("click", () => this.takeOver());
  }
  layout() {
    this.scale = this.screen.clientWidth / this.W || 0.5;
    this.screen.style.height = this.H * this.scale + "px";
    Object.assign(this.frame.style, { width: this.W + "px", height: this.H + "px", transform: `scale(${this.scale})` });
    this.place(this.cx, this.cy, true);
  }
  load() {
    if (this.loading) return this.loading;
    this.loading = new Promise((res) => {
      this.frame.addEventListener("load", () => { this.loaded = true; setTimeout(res, 600); }, { once: true });
      this.frame.src = this.device.dataset.src;
    });
    return this.loading;
  }
  get doc() { return this.frame.contentDocument; }
  get win() { return this.frame.contentWindow; }
  check(tok) { if (tok !== this.token || this.live) throw new Cancelled(); }
  async wait(ms, tok) { if (this.fast) return; await new Promise((r) => setTimeout(r, ms)); this.check(tok); }
  async until(fn, tok, ms = 6000) {
    const t0 = Date.now();
    for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > ms) return null; await new Promise((r) => setTimeout(r, 60)); this.check(tok); }
  }
  find(text, sel = "button,a,h1,h2,h3,p,span,div,li,label") {
    const els = [...this.doc.querySelectorAll(sel)].filter((e) => e.offsetParent !== null && e.textContent.trim().includes(text));
    els.sort((a, b) => a.textContent.length - b.textContent.length);
    return els[0] || null;
  }
  rect(el) { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  place(x, y, instant) {
    this.cx = x; this.cy = y;
    this.cursor.style.transition = instant || this.fast ? "none" : "";
    this.cursor.style.transform = `translate(${x * this.scale}px,${y * this.scale}px)`;
  }
  async move(el, tok, dur = 900) {
    if (!el) return;
    el.scrollIntoView?.({ block: "nearest" });
    const r = this.rect(el);
    this.place(r.x + Math.min(r.w / 2, 60), r.y + r.h / 2);
    await this.wait(dur, tok);
  }
  spot(el) {
    if (!el) { this.spotEl.classList.remove("on"); return; }
    const r = this.rect(el), s = this.scale, p = 6;
    Object.assign(this.spotEl.style, { left: (r.x - p) * s + "px", top: (r.y - p) * s + "px", width: (r.w + 2 * p) * s + "px", height: (r.h + 2 * p) * s + "px" });
    this.spotEl.classList.add("on");
  }
  async click(el, tok) {
    if (!el) return;
    await this.move(el, tok, 800);
    if (!this.fast) { this.cursor.classList.remove("click"); void this.cursor.offsetWidth; this.cursor.classList.add("click"); }
    el.click();
    await this.wait(450, tok);
  }
  async tap(el, tok) {
    if (!el) return;
    await this.move(el, tok, 800);
    if (!this.fast) { this.cursor.classList.remove("click"); void this.cursor.offsetWidth; this.cursor.classList.add("click"); }
    await this.wait(450, tok);
  }
  async type(el, text, tok) {
    await this.click(el, tok);
    const set = Object.getOwnPropertyDescriptor(this.win.HTMLInputElement.prototype, "value").set;
    for (let i = 1; i <= text.length; i++) {
      set.call(el, text.slice(0, i));
      el.dispatchEvent(new this.win.Event("input", { bubbles: true }));
      await this.wait(70 + Math.random() * 60, tok);
    }
  }
  async choose(el, value, tok) {
    await this.move(el, tok, 700);
    const set = Object.getOwnPropertyDescriptor(this.win.HTMLSelectElement.prototype, "value").set;
    set.call(el, value);
    el.dispatchEvent(new this.win.Event("change", { bubbles: true }));
    await this.wait(500, tok);
  }
  progress(i) {
    this.section?.querySelectorAll(".tabs button").forEach((b, j) => {
      b.classList.toggle("done", j < i);
      if (j === i) { b.classList.remove("now"); void b.offsetWidth; b.style.setProperty("--d", (this.script.dur?.[j] || 7) + "s"); b.classList.add("now"); }
      else b.classList.remove("now");
    });
  }
  async reset(tok) {
    this.spot(null);
    if (this.script.restore) this.script.restore(this);
    this.loading = null; this.loaded = false; this.done = -1; this.dirty = false;
    await this.load(); this.check(tok);
    if (this.script.ready) await this.until(() => this.script.ready(this), tok, 15000);
    if (this.script.snapshot && !this.snap) this.snap = this.script.snapshot(this);
  }
  async goto(step) {
    if (this.live || step === this.target) return;
    this.target = step;
    const tok = ++this.token;
    try {
      if (!this.loaded || step <= this.done || this.dirty) await this.reset(tok);
      this.dirty = true;
      this.device.classList.add("touring");
      while (this.done < step - 1) { this.fast = true; await this.script.steps[this.done + 1](this, tok); this.fast = false; this.done++; }
      this.progress(step);
      await this.script.steps[step](this, tok);
      this.done = step; this.dirty = false;
    } catch (e) { this.fast = false; if (!(e instanceof Cancelled)) console.error(e); }
  }
  async loop() {
    const tok = ++this.token;
    try {
      for (;;) {
        await this.reset(tok);
        this.device.classList.add("touring");
        for (let i = 0; i < this.script.steps.length; i++) { this.progress(i); await this.script.steps[i](this, tok); this.done = i; await this.wait(900, tok); }
        await this.wait(1800, tok);
      }
    } catch (e) { if (!(e instanceof Cancelled)) console.error(e); }
  }
  stop() { this.token++; this.target = undefined; }
  takeOver() {
    this.live = true; this.token++;
    this.spot(null);
    this.device.classList.remove("touring");
    this.device.classList.add("live");
    this.device.style.setProperty("--rx", "0deg");
    this.section?.querySelectorAll(".tabs button").forEach((b) => b.classList.remove("now", "done"));
    this.frame.tabIndex = 0; this.frame.focus();
  }
}

const scripts = {
  lookpilot: {
    dur: [4, 5, 8, 5],
    ready: (t) => t.find("Edit", "button"),
    steps: [
      async (t, k) => {
        const w = t.find("feels");
        t.spot(w); await t.move(w, k);
        await t.move(t.find("Rain risk"), k); await t.wait(700, k);
      },
      async (t, k) => {
        for (const n of ["Light blue oxford shirt", "Navy merino crewneck", "Olive cotton trousers", "Navy chore jacket"]) {
          const el = t.find(n); const row = el?.closest("li,div") || el;
          t.spot(row); await t.move(el, k, 650);
        }
        t.spot(null);
      },
      async (t, k) => {
        await t.click(t.find("Edit", "button"), k);
        await t.click(t.find("Trousers", "button"), k);
        const sand = t.find("Sand linen trousers", "button");
        t.spot(sand); await t.click(sand, k); t.spot(null);
        await t.wait(3800, k);
      },
      async (t, k) => {
        await t.click(t.find("Done", "button"), k);
        const img = [...t.doc.querySelectorAll("img")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
        await t.wait(600, k); t.spot(img); await t.move(img, k); await t.wait(1500, k); t.spot(null);
      },
    ],
  },
  workbench: {
    dur: [5, 4, 6, 6],
    ready: (t) => t.doc.querySelector(".job-card"),
    snapshot: (t) => { const s = {}; const ls = t.win.localStorage; for (let i = 0; i < ls.length; i++) s[ls.key(i)] = ls.getItem(ls.key(i)); return s; },
    restore: (t) => {
      if (!t.snap || !t.loaded) return;
      const ls = t.win.localStorage, own = (k) => !/^(aplomb|tomorrow-fit)/.test(k);
      for (const k of Object.keys(ls)) if (own(k) && !(k in t.snap)) ls.removeItem(k);
      for (const [a, b] of Object.entries(t.snap)) if (own(a)) ls.setItem(a, b);
    },
    steps: [
      async (t, k) => {
        for (const c of [...t.doc.querySelectorAll(".col-head")].slice(0, 4)) { t.spot(c); await t.move(c, k, 600); }
        t.spot(null); await t.wait(400, k);
      },
      async (t, k) => {
        const s = t.doc.querySelector("input.search, .toolbar input");
        t.spot(s); await t.type(s, "founding", k); t.spot(null);
        await t.wait(900, k);
      },
      async (t, k) => {
        const card = t.find("Founding Product Lead", ".job-title")?.closest(".job-card");
        await t.click(card, k);
        await t.until(() => t.find("Heuristic"), k, 3000);
        let box = t.find("Scores", "div,h3,h4,span,p");
        while (box && box.getBoundingClientRect().height < 120) box = box.parentElement;
        t.spot(box); await t.move(box, k, 900); await t.wait(1500, k); t.spot(null);
      },
      async (t, k) => {
        const sel = [...t.doc.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.textContent.trim() === "Shortlist") && [...s.options].some((o) => o.textContent.trim() === "Discovered"));
        if (sel) { const opt = [...sel.options].find((o) => o.textContent.trim() === "Applied"); t.spot(sel); await t.choose(sel, opt.value, k); t.spot(null); }
        await t.wait(900, k);
        await t.click(t.find("✕", "button"), k);
        await t.wait(1200, k);
      },
    ],
  },
  aplomb: {
    dur: [5, 12, 12, 8],
    // Same origin: removing the journal makes the app rebuild its four fictional weeks on reload
    restore: () => { try { localStorage.removeItem("aplomb.journal"); } catch {} },
    ready: (t) => t.find("Start", "button") && t.find("Session", "h1,h2,span,div"),
    steps: [
      async (t, k) => {
        const body = [...t.doc.querySelectorAll("img")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
        t.spot(body); await t.move(body, k, 900); await t.wait(500, k);
        let card = t.find("Session", "h1,h2,span,div");
        while (card && card.getBoundingClientRect().height < 110) card = card.parentElement;
        t.spot(card); await t.move(card, k, 900); await t.wait(700, k); t.spot(null);
      },
      async (t, k) => {
        await t.click(t.find("Start", "button"), k);
        await t.until(() => t.find("Log set", "button"), k);
        await t.wait(2200, k);
        const more = t.doc.querySelector('button[aria-label="More"]');
        await t.click(more, k); await t.click(more, k);
        await t.click(t.find("Easy", "button"), k);
        await t.click(t.find("Log set", "button"), k);
        await t.wait(1800, k);
        await t.click(t.find("Skip", "button"), k);
        await t.wait(900, k);
      },
      async (t, k) => {
        t.win.location.hash = "#/";
        await t.until(() => t.find("Meals", "a,button"), k);
        await t.click(t.find("Meals", "a,button"), k);
        const shoot = await t.until(() => t.find("Take a photo", "button"), k);
        t.spot(shoot); await t.tap(shoot, k); t.spot(null);
        const w = t.win; w.__photoDemo = "avocado-toast";
        const blob = await (await w.fetch("demo/repas/avocado-toast.jpg")).blob();
        const dt = new w.DataTransfer(); dt.items.add(new w.File([blob], "meal.jpg", { type: "image/jpeg" }));
        const input = t.doc.querySelector('input[type="file"]');
        input.files = dt.files; input.dispatchEvent(new w.Event("change", { bubbles: true }));
        const egg = await t.until(() => t.find("Whole egg"), k, 8000);
        let list = egg; while (list && list.getBoundingClientRect().height < 150) list = list.parentElement;
        await t.wait(400, k); t.spot(list); await t.move(egg, k, 900); await t.wait(1200, k); t.spot(null);
        await t.click(t.find("Save", "button"), k);
        await t.until(() => t.find("Take a photo", "button"), k);
        await t.wait(1000, k);
      },
      async (t, k) => {
        await t.until(() => t.find("Progress", "a,button"), k);
        await t.click(t.find("Progress", "a,button"), k);
        const chart = await t.until(() => t.win.location.hash.startsWith("#/progres") && [...t.doc.querySelectorAll("svg")].find((g) => g.getBoundingClientRect().height > 200), k);
        await t.wait(500, k); t.spot(chart); await t.move(chart, k, 900); await t.wait(900, k); t.spot(null);
        await t.click(t.find("Month", "button"), k); await t.wait(1400, k);
        await t.click(t.find("Waist", "button"), k); await t.wait(1600, k);
      },
    ],
  },
};

const tours = [...document.querySelectorAll(".product[data-tour]")].map((sec) => {
  const tour = new Tour(sec.querySelector(".device"), scripts[sec.dataset.tour]);
  tour.section = sec;
  return tour;
});

/* load frames shortly before they appear */
const nearIO = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const t = tours.find((x) => x.section === e.target); t.load(); nearIO.unobserve(e.target);
}), { rootMargin: "800px 0px" });
tours.forEach((t) => nearIO.observe(t.section));


/* Each device plays its tour on a loop while it is on screen */
const loopIO = new IntersectionObserver((es) => {
  for (const e of es) {
    const t = tours.find((x) => x.device === e.target);
    t.visible = e.isIntersecting;
    if (e.isIntersecting) { if (!t.looping && !t.live && !t.manual) { t.looping = true; t.loop(); } }
    else { t.looping = false; t.manual = false; clearTimeout(t.resume); t.stop(); }
  }
}, { threshold: 0.35 });
tours.forEach((t) => loopIO.observe(t.device));

/* Walkthrough tabs jump the tour to a step, then the loop resumes */
for (const t of tours) {
  t.section.querySelectorAll(".tabs button").forEach((b, i) => b.addEventListener("click", async () => {
    if (t.live) return;
    t.looping = false; t.manual = true; clearTimeout(t.resume);
    t.target = undefined;
    await t.goto(i);
    t.resume = setTimeout(() => { if (t.visible && !t.live && t.manual) { t.manual = false; t.looping = true; t.loop(); } }, 5000);
  }));
}

/* ---------- Scroll depth: hero screens and devices settle flat as they arrive ---------- */
const heroTilt = document.querySelector(".hero .tilt");
const heroShot = document.querySelector(".hero-shot");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function onScroll() {
  const vh = innerHeight;
  if (heroTilt) {
    const r = heroShot.getBoundingClientRect();
    const k = clamp(1 - (r.top - vh * 0.15) / (vh * 0.6), 0, 1);
    heroTilt.style.setProperty("--rx", (14 * (1 - k)).toFixed(2) + "deg");
    heroTilt.style.setProperty("--sc", (0.96 + 0.04 * k).toFixed(3));
  }
  for (const t of tours) {
    if (t.live) continue;
    const r = t.device.getBoundingClientRect();
    const k = clamp((vh - r.top) / (vh * 0.7), 0, 1);
    t.device.style.setProperty("--rx", (12 * (1 - k)).toFixed(2) + "deg");
  }
  document.querySelector(".nav").classList.toggle("scrolled", scrollY > 8);
}
if (!reduce) { addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); }
onScroll();

/* nav: highlight the section on screen */
const navLinks = [...document.querySelectorAll(".nav nav a")];
{
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("#lookpilot,#workbench,#aplomb,#about").forEach((s) => io.observe(s));
}

/* ---------- Cards: a soft light follows the pointer ---------- */
document.querySelectorAll(".card").forEach((c) => c.addEventListener("pointermove", (e) => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", e.clientX - r.left + "px");
  c.style.setProperty("--my", e.clientY - r.top + "px");
}));

/* connectors light up in turn, like a morning run */
document.querySelectorAll(".viz-grid").forEach((grid) => {
  const cells = [...grid.children];
  let i = 0, timer = null;
  const tick = () => { cells.forEach((c, j) => c.classList.toggle("lit", j <= i % (cells.length + 4))); i++; };
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting && !reduce) { i = 0; timer = setInterval(tick, 160); }
    else if (reduce) cells.forEach((c) => c.classList.add("lit"));
  }).observe(grid);
});

/* ---------- Hero: a field of points with depth, drifting toward the screens ---------- */
{
  const hero = document.querySelector(".hero"), cv = document.getElementById("field"), g = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, P = [], visible = true, px = 0, py = 0, tx = 0, ty = 0;
  const N = () => (innerWidth < 700 ? 260 : 700);
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    P = Array.from({ length: N() }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
  }
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    g.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.62, f = Math.max(W, H) * 0.55;
    for (const p of P) {
      p.z -= 0.0009;
      if (p.z <= 0.02) { p.z = 1; p.x = Math.random() * 2 - 1; p.y = Math.random() * 2 - 1; }
      const s = 1 / (p.z * 2.4 + 0.25);
      const x = cx + (p.x * f - px * 60 * (1 - p.z)) * s * 0.55, y = cy + (p.y * f * 0.7 - py * 40 * (1 - p.z)) * s * 0.55;
      if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
      const a = Math.min(1, (1 - p.z) * 1.3) * 0.5 * Math.min(1, p.z * 8);
      const r = 0.5 + (1 - p.z) * 1.3;
      g.fillStyle = `rgba(210,216,228,${a.toFixed(3)})`;
      g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    }
  }
  size();
  addEventListener("resize", size);
  hero.addEventListener("pointermove", (e) => {
    tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
    heroTilt.style.setProperty("--px", tx.toFixed(3)); heroTilt.style.setProperty("--py", ty.toFixed(3));
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  if (!reduce) requestAnimationFrame(frame);
}

/* hero reveal on load */
requestAnimationFrame(() => document.querySelectorAll(".hero .reveal").forEach((el, i) => setTimeout(() => el.classList.add("in"), 140 * i)));
