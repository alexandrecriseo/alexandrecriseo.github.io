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
// The apps share this origin's storage with their product pages: keep a copy and put it back after any tour
const STORE = (() => { try { const s = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); s[k] = localStorage.getItem(k); } return s; } catch { return null; } })();
function restoreStore() {
  if (!STORE) return;
  try {
    for (const k of Object.keys(localStorage)) if (!(k in STORE)) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(STORE)) if (localStorage.getItem(k) !== v) localStorage.setItem(k, v);
  } catch {}
}
addEventListener("pagehide", restoreStore);
class Cancelled extends Error {}
class Tour {
  constructor(device, script) {
    this.device = device; this.script = script;
    this.screen = device.querySelector(".screen");
    this.frame = device.querySelector("iframe");
    this.cursor = device.querySelector(".cursor");
    this.spotEl = device.querySelector(".spot");
    // A phone keeps its own size and is scaled; a desktop app runs at real size in the frame width
    this.fixed = !!device.dataset.w;
    this.W = +device.dataset.w || 900; this.H = +device.dataset.h;
    this.done = -1; this.token = 0; this.live = false; this.loaded = false;
    this.cx = this.W * 0.6; this.cy = this.H * 0.7;
    this.layout(); addEventListener("resize", () => this.layout());
    this.takeBtn = device.querySelector(".take") || device.closest(".panel").querySelector(".take");
    this.takeBtn.addEventListener("click", () => this.takeOver());
  }
  layout() {
    const sw = this.screen.clientWidth;
    if (this.fixed) {
      this.scale = sw / this.W || 0.5;
      this.screen.style.height = this.H * this.scale + "px";
      Object.assign(this.frame.style, { width: this.W + "px", height: this.H + "px", transform: `scale(${this.scale})` });
    } else {
      this.scale = 1; this.W = sw;
      const h = Math.round(Math.min(+this.device.dataset.h, Math.max(440, innerHeight * (sw < 600 ? 0.7 : 0.58))));
      this.screen.style.height = h + "px";
      Object.assign(this.frame.style, { width: sw + "px", height: h + "px", transform: "none" });
    }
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
  // Scroll inside the app only, never the page around it
  reveal(el) {
    let moved = false;
    for (let n = el.parentElement; n && n !== this.doc.body && n !== this.doc.documentElement; n = n.parentElement) {
      const cs = this.win.getComputedStyle(n);
      if (!/(auto|scroll)/.test(cs.overflowY + cs.overflowX) || (n.scrollHeight <= n.clientHeight + 2 && n.scrollWidth <= n.clientWidth + 2)) continue;
      const r = el.getBoundingClientRect(), pr = n.getBoundingClientRect();
      let dy = 0, dx = 0;
      if (r.top < pr.top + 8) dy = r.top - pr.top - 24; else if (r.bottom > pr.bottom - 8) dy = Math.min(r.bottom - pr.bottom + 24, r.top - pr.top - 24);
      if (r.left < pr.left + 8) dx = r.left - pr.left - 24; else if (r.right > pr.right - 8) dx = Math.min(r.right - pr.right + 24, r.left - pr.left - 24);
      if (dx || dy) { n.scrollBy({ top: dy, left: dx, behavior: this.fast ? "instant" : "smooth" }); moved = true; }
    }
    const se = this.doc.scrollingElement, r = el.getBoundingClientRect(), H = this.win.innerHeight;
    let dy = 0;
    if (r.top < 8) dy = r.top - 48; else if (r.bottom > H - 8) dy = Math.min(r.bottom - H + 48, r.top - 48);
    if (dy) { se.scrollBy({ top: dy, behavior: this.fast ? "instant" : "smooth" }); moved = true; }
    return moved;
  }
  async move(el, tok, dur = 900) {
    if (!el) return;
    if (this.reveal(el)) await this.wait(450, tok);
    const r = this.rect(el);
    this.place(r.x + Math.min(r.w / 2, 60), r.y + r.h / 2);
    await this.wait(dur, tok);
  }
  // The highlight fades out, then fades in on its target once the cursor gets there
  spot(el) {
    const sp = this.spotEl;
    clearTimeout(this.spotT);
    sp.classList.remove("on");
    if (!el) return;
    const show = () => {
      if (!el.isConnected) return;
      const r = this.rect(el), s = this.scale, p = 6;
      Object.assign(sp.style, { left: (r.x - p) * s + "px", top: (r.y - p) * s + "px", width: (r.w + 2 * p) * s + "px", height: (r.h + 2 * p) * s + "px" });
      sp.classList.add("on");
    };
    if (this.fast) show(); else this.spotT = setTimeout(show, 650);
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
  // Back to a clean app. The very first run reuses the frame preloaded just before it showed up.
  clean() {
    restoreStore();
    if (this.script.restore) this.script.restore(this);
    this.loading = null; this.loaded = false;
  }
  async reset(tok) {
    this.spot(null);
    if (this.used || !this.loading) this.clean();
    this.used = true; this.done = -1; this.dirty = false;
    await this.load(); this.check(tok);
    if (this.script.ready) await this.until(() => this.script.ready(this), tok, 15000);
  }
  park() { if (!this.live && this.script.park) { this.frame.src = "about:blank"; this.loading = null; this.loaded = false; this.used = true; } }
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
        for (let i = 0; i < this.script.steps.length; i++) { this.progress(i); this.dirty = true; await this.script.steps[i](this, tok); this.done = i; this.dirty = false; await this.wait(900, tok); }
        await this.wait(1800, tok);
      }
    } catch (e) { if (!(e instanceof Cancelled)) console.error(e); }
  }
  stop() { this.token++; this.target = undefined; }
  // Hand over a fresh app, then let the reader use it
  async takeOver() {
    if (this.live) return;
    this.live = true; this.token++; this.target = undefined; clearTimeout(this.resume);
    this.spot(null);
    this.device.classList.remove("touring");
    this.device.classList.add("live");
    this.section?.querySelectorAll(".tabs button").forEach((b) => b.classList.remove("now", "done"));
    this.clean(); this.used = true; this.done = -1; this.dirty = false;
    await this.load();
    this.frame.tabIndex = 0; this.frame.focus();
  }
  leave() {
    if (!this.live) return;
    this.live = false; this.dirty = true;
    this.device.classList.remove("live");
    this.frame.tabIndex = -1;
  }
}

const scripts = {
  lookpilot: {
    dur: [4.3, 4.4, 9.3, 8.5],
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
    dur: [4.7, 4.8, 5.4, 8.7],
    ready: (t) => t.doc.querySelector(".job-card"),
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
    dur: [4.8, 15.7, 11.3, 13.4],
    park: true,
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
    else if (!t.live) { t.looping = false; t.manual = false; clearTimeout(t.resume); t.stop(); t.park(); }
  }
}, { threshold: 0.35 });
tours.forEach((t) => loopIO.observe(t.device));

/* Walkthrough tabs jump the tour to a step, then the loop resumes */
for (const t of tours) {
  t.section.querySelectorAll(".tabs button").forEach((b, i) => b.addEventListener("click", async () => {
    t.leave();
    t.looping = false; t.manual = true; clearTimeout(t.resume);
    t.target = undefined;
    await t.goto(i);
    t.resume = setTimeout(() => { if (t.visible && !t.live && t.manual) { t.manual = false; t.looping = true; t.loop(); } }, 5000);
  }));
}

/* ---------- Scroll depth: the hero screens settle flat as they arrive ---------- */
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
  const N = () => (innerWidth < 700 ? 140 : 350);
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
