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
    e.target.querySelectorAll(".funnel div").forEach((d, i) => setTimeout(() => d.style.setProperty("--grow", 1), 120 * i));
    revealIO.unobserve(e.target);
  }
}, { threshold: 0.25 });
document.querySelectorAll(".funnel div").forEach((d) => d.style.setProperty("--grow", 0));
document.querySelectorAll(".reveal,.chapter").forEach((el) => revealIO.observe(el));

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
    this.device.querySelector(".progress span").style.setProperty("--p", (i + 1) / this.script.steps.length);
    this.section?.querySelectorAll(".chapter").forEach((c, j) => c.classList.toggle("now", j === i));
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
    this.device.style.setProperty("--rx", "0deg"); this.device.style.setProperty("--ry", "0deg");
    this.frame.tabIndex = 0; this.frame.focus();
  }
}

const scripts = {
  lookpilot: {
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

const tours = [...document.querySelectorAll(".case[data-tour]")].map((sec) => {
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
    if (e.isIntersecting) { if (!t.looping && !t.live) { t.looping = true; t.loop(); } }
    else { t.looping = false; t.stop(); }
  }
}, { threshold: 0.35 });
tours.forEach((t) => loopIO.observe(t.device));

/* Depth: devices tilt as they arrive and follow the pointer */
if (!reduce) {
  let px = 0;
  const tilt = () => {
    const vh = innerHeight;
    for (const t of tours) {
      if (t.live) continue;
      const r = t.device.getBoundingClientRect();
      const off = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      t.device.style.setProperty("--rx", (off * 9).toFixed(2) + "deg");
      t.device.style.setProperty("--ry", (px * 5).toFixed(2) + "deg");
    }
  };
  addEventListener("scroll", tilt, { passive: true });
  addEventListener("pointermove", (e) => { px = e.clientX / innerWidth - 0.5; tilt(); }, { passive: true });
  tilt();
}

/* ---------- Hero: every input swarms, then converges into one decision ---------- */
const PRODUCTS = [
  { c: [195, 137, 74], inputs: ["Tomorrow's forecast", "Office dress code", "Clean or in the wash", "Worn this week", "Colours that go together", "Materials", "Layers"] },
  { c: [74, 114, 255], inputs: ["Thousands of career pages", "Location", "Seniority", "Role type", "Full description", "Salary range", "Remote policy"] },
  { c: [255, 106, 46], inputs: ["24-week plan", "Last session", "Rest days", "Current level", "Meals so far", "Morning weigh-in", "Runs from Apple Health"] },
];
{
  const hero = document.querySelector(".hero"), cv = document.getElementById("swarm"), g = cv.getContext("2d");
  const stage = document.querySelector(".stage"), chipBox = stage.querySelector(".chips");
  const outs = [...stage.querySelectorAll(".out")], picks = [...document.querySelectorAll(".picks a")];
  const T = 8.6, ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0, card = null, P = [], chips = [], cur = -1, visible = true, mx = -9999, my = -9999;
  const N = () => (innerWidth < 700 ? 800 : 2200);
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const h = hero.getBoundingClientRect(), s = stage.getBoundingClientRect();
    cx = s.left - h.left + s.width / 2; cy = s.top - h.top + s.height / 2;
    R = Math.min(Math.max(s.width, 320) * 0.85, 560);
    fit(Math.max(0, cur));
    const n = N();
    if (P.length !== n) P = Array.from({ length: n }, () => ({ s: Math.random(), a: Math.random() * Math.PI * 2, r: 0.18 + 0.82 * Math.sqrt(Math.random()), u: Math.random(), v: Math.random(), x: cx, y: cy, z: 0.4 + Math.random() * 1.4 }));
    for (const p of P) { p.x = cx + Math.cos(p.a) * p.r * R; p.y = cy + Math.sin(p.a) * p.r * R * 0.62; }
  }
  function fit(i) {
    const ow = outs[i].offsetWidth || 280, oh = outs[i].offsetHeight || 380;
    card = { x: cx - ow / 2, y: cy - oh / 2, w: ow, h: oh };
  }
  function setProduct(i) {
    cur = i; fit(i);
    picks.forEach((a, j) => a.classList.toggle("on", j === i));
    chipBox.textContent = "";
    const k = `rgb(${PRODUCTS[i].c.join(",")})`, list = PRODUCTS[i].inputs;
    const sw = stage.clientWidth, sh = stage.clientHeight;
    chips = list.map((text, j) => {
      const el = document.createElement("span"); el.className = "chip"; el.textContent = text; el.style.setProperty("--k", k);
      chipBox.appendChild(el);
      const ang = -Math.PI / 2 + (j / list.length) * Math.PI * 2 + 0.3;
      return { el, x: sw / 2 + Math.cos(ang) * sw * 0.5, y: sh / 2 + Math.sin(ang) * sh * 0.44, w: el.offsetWidth, h: el.offsetHeight, d: j * 0.12 };
    });
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const time = now / 1000, i = Math.floor(time / T) % PRODUCTS.length, ph = time % T;
    if (i !== cur) setProduct(i);
    const conv = ph < 2.6 ? 0 : ph < 7.3 ? ease((ph - 2.6) / 1.3) : 1 - ease((ph - 7.3) / 1.0);
    const hold = ph > 3.7 && ph < 7.4;
    outs.forEach((o, j) => o.classList.toggle("on", hold && j === i));
    const [r0, g0, b0] = PRODUCTS[i].c, sw = stage.clientWidth, sh = stage.clientHeight;
    for (const c of chips) {
      const inn = ease((ph - 0.2 - c.d) / 0.6), out = ease((ph - 2.3 - c.d * 0.5) / 0.9);
      const fx = c.x + (sw / 2 - c.x) * out, fy = c.y + (sh / 2 - c.y) * out + Math.sin(time * 1.3 + c.d * 9) * 6 * (1 - out);
      c.el.style.opacity = (inn * (1 - out)).toFixed(3);
      c.el.style.transform = `translate(${(fx - c.w / 2).toFixed(1)}px,${(fy - c.h / 2).toFixed(1)}px) scale(${(1 - out * 0.4).toFixed(3)})`;
    }
    g.clearRect(0, 0, W, H);
    const rot = time * 0.06;
    for (const p of P) {
      const a = p.a + rot * (0.6 + p.s), wob = Math.sin(time * 0.8 + p.s * 30) * 10;
      const hx = cx + Math.cos(a) * (p.r * R + wob), hy = cy + Math.sin(a) * (p.r * R + wob) * 0.62;
      const k = ease(conv * 1.35 - p.s * 0.35);
      const tx = card.x + p.u * card.w, ty = card.y + p.v * card.h;
      let dx = hx + (tx - hx) * k, dy = hy + (ty - hy) * k;
      const ex = dx - mx, ey = dy - my, d2 = ex * ex + ey * ey;
      if (d2 < 14400) { const f = (1 - Math.sqrt(d2) / 120) * 46; const d = Math.sqrt(d2) || 1; dx += (ex / d) * f; dy += (ey / d) * f; }
      p.x += (dx - p.x) * 0.14; p.y += (dy - p.y) * 0.14;
      const al = (hold ? 0.3 : 0.5 + 0.45 * k) * (0.55 + 0.45 * p.z / 1.8);
      const mix = Math.max(k, 0.18);
      g.fillStyle = `rgba(${Math.round(190 + (r0 - 190) * mix)},${Math.round(195 + (g0 - 195) * mix)},${Math.round(205 + (b0 - 205) * mix)},${al.toFixed(3)})`;
      const sz = 0.6 + p.z * (1.3 + k * 0.5);
      g.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
    }
  }
  size(); setProduct(0);
  addEventListener("resize", () => { size(); setProduct(cur); });
  hero.addEventListener("pointermove", (e) => { const h = hero.getBoundingClientRect(); mx = e.clientX - h.left; my = e.clientY - h.top; });
  hero.addEventListener("pointerleave", () => { mx = my = -9999; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  if (reduce) { outs[0].classList.add("on"); picks[0].classList.add("on"); }
  else requestAnimationFrame(frame);
}

/* hero reveal on load */
requestAnimationFrame(() => document.querySelectorAll(".hero .reveal").forEach((el, i) => setTimeout(() => el.classList.add("in"), 140 * i)));
