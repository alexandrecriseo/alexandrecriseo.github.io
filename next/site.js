const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
let motion = params.get("motion") || "b";
const body = document.body;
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
  progress(i) { this.device.querySelector(".progress span").style.setProperty("--p", (i + 1) / this.script.steps.length); }
  async reset(tok) {
    this.spot(null);
    if (this.loaded && this.script.restore) this.script.restore(this);
    this.loading = null; this.loaded = false; this.done = -1;
    await this.load(); this.check(tok);
    if (this.script.ready) await this.until(() => this.script.ready(this), tok, 15000);
    if (this.script.snapshot && !this.snap) this.snap = this.script.snapshot(this);
  }
  async goto(step) {
    if (this.live || step === this.target) return;
    this.target = step;
    const tok = ++this.token;
    try {
      if (!this.loaded || step <= this.done) await this.reset(tok);
      this.device.classList.add("touring");
      while (this.done < step - 1) { this.fast = true; await this.script.steps[this.done + 1](this, tok); this.fast = false; this.done++; }
      this.progress(step);
      await this.script.steps[step](this, tok);
      this.done = step;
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
    restore: (t) => { if (!t.snap) return; const ls = t.win.localStorage; ls.clear(); for (const [a, b] of Object.entries(t.snap)) ls.setItem(a, b); },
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

/* B and C: the chapter in the middle of the screen drives its device */
const chapterIO = new IntersectionObserver((es) => {
  if (motion === "a") return;
  for (const e of es) {
    if (!e.isIntersecting) continue;
    const ch = e.target, sec = ch.closest(".case");
    sec.querySelectorAll(".chapter").forEach((c) => c.classList.toggle("active", c === ch));
    const t = tours.find((x) => x.section === sec);
    t.goto(+ch.dataset.step);
  }
}, { rootMargin: "-45% 0px -45% 0px" });
document.querySelectorAll(".chapter").forEach((c) => chapterIO.observe(c));

/* A: each device plays its tour on a loop while visible */
const loopIO = new IntersectionObserver((es) => {
  if (motion !== "a") return;
  for (const e of es) {
    const t = tours.find((x) => x.section.contains(e.target));
    if (e.isIntersecting) { if (!t.looping) { t.looping = true; t.loop(); } }
    else { t.looping = false; t.stop(); }
  }
}, { threshold: 0.35 });
tours.forEach((t) => loopIO.observe(t.device));

/* ---------- C: depth and a WebGL field of every job posting read ---------- */
let field;
function tilt() {
  if (motion !== "c") return;
  const vh = innerHeight;
  for (const t of tours) {
    const r = t.device.getBoundingClientRect();
    const off = (r.top + r.height / 2 - vh / 2) / vh;
    t.device.style.setProperty("--rx", (Math.max(-1, Math.min(1, off)) * 10).toFixed(2) + "deg");
  }
}
addEventListener("scroll", tilt, { passive: true });
addEventListener("pointermove", (e) => {
  if (motion !== "c") return;
  const ry = ((e.clientX / innerWidth) - 0.5) * 6;
  tours.forEach((t) => t.device.style.setProperty("--ry", ry.toFixed(2) + "deg"));
  field?.pointer(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
});

const STAGES = [
  { n: 24565, l: "job postings read since July" },
  { n: 706, l: "pass my location, level and role rules" },
  { n: 81, l: "applications sent" },
  { n: 9, l: "interview processes" },
];
async function startField() {
  if (field || reduce) return;
  const THREE = await import("./vendor/three.module.min.js");
  const canvas = document.getElementById("field"), scene3 = document.querySelector(".scene");
  const num = document.querySelector(".scene-num"), lbl = document.querySelector(".scene-lbl");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 12);
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  const C = { base: dark ? "#5a606b" : "#a9adb4", keep: dark ? "#5cc4a6" : "#0d6b55", app: dark ? "#e8e9ec" : "#16181d", iv: "#e0533d" };
  const N = 9000, total = 24565;
  const share = (k) => Math.max(1, Math.round(N * k / total));
  // groups: [count, color, size]
  const groups = [
    { n: N - share(706), c: C.base, s: 0.05, kind: "out" },
    { n: share(706) - share(81), c: C.keep, s: 0.07, kind: "keep" },
    { n: share(81) - share(9), c: C.app, s: 0.11, kind: "app" },
    { n: 9, c: C.base, s: 0.05, kind: "iv" },
  ];
  const sets = groups.map((g, gi) => {
    const start = new Float32Array(g.n * 3), mid = new Float32Array(g.n * 3), end = new Float32Array(g.n * 3), pos = new Float32Array(g.n * 3), seed = new Float32Array(g.n);
    for (let i = 0; i < g.n; i++) {
      const r = Math.cbrt(Math.random()) * 5.2, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
      start.set([r * Math.sin(b) * Math.cos(a) * 1.7 + 1.5, r * Math.sin(b) * Math.sin(a) * 0.95, r * Math.cos(b)], i * 3);
      seed[i] = Math.random();
      const ka = Math.random() * Math.PI * 2, kb = Math.acos(2 * Math.random() - 1), kr = Math.cbrt(Math.random()) * 1.6;
      const sphere = [kr * Math.sin(kb) * Math.cos(ka) + 3, kr * Math.sin(kb) * Math.sin(ka) + 0.4, kr * Math.cos(kb)];
      if (g.kind === "out") { mid.set([start[i * 3] * 1.1, -10 - Math.random() * 8, start[i * 3 + 2]], i * 3); end.set(mid.subarray(i * 3, i * 3 + 3), i * 3); }
      else if (g.kind === "keep") { mid.set(sphere, i * 3); end.set([sphere[0] * 1.6 - 1.8, sphere[1] - 11, sphere[2]], i * 3); }
      else if (g.kind === "app") { mid.set(sphere, i * 3); const t = i / g.n * Math.PI * 2; end.set([3 + Math.cos(t) * 1.3, 0.4 + Math.sin(t) * 1.3, 0], i * 3); }
      else { mid.set(sphere, i * 3); const t = i / g.n * Math.PI * 2; end.set([3 + Math.cos(t) * 0.55, 0.4 + Math.sin(t) * 0.55, 0.5], i * 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: g.s, color: new THREE.Color(g.c), transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true });
    const pts = new THREE.Points(geo, mat); scene.add(pts);
    return { g, gi, start, mid, end, pos, seed, geo, mat, pts };
  });
  const dot = document.createElement("canvas"); dot.width = dot.height = 64;
  { const g = dot.getContext("2d"); g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); }
  const tex = new THREE.CanvasTexture(dot);
  sets.forEach((S) => { S.mat.map = tex; S.mat.alphaTest = 0.5; S.mat.needsUpdate = true; });
  const ivSet = sets[3], appSet = sets[2], ivFrom = new THREE.Color(C.base), ivTo = new THREE.Color(C.iv), appFrom = new THREE.Color(C.base), appTo = new THREE.Color(C.app), keepFrom = new THREE.Color(C.base), keepTo = new THREE.Color(C.keep);
  let px = 0, py = 0, shown = 0;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.x = w < 700 ? 3 : 0; camera.position.z = w < 700 ? 17 : 12; camera.updateProjectionMatrix(); };
  size(); addEventListener("resize", size);
  const clock = new THREE.Clock();
  const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  field = { pointer: (x, y) => { px = x; py = y; } };
  (function frame() {
    requestAnimationFrame(frame);
    if (motion !== "c") return;
    const r = scene3.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    const t = clock.getElapsedTime();
    const a1 = sm((p - 0.08) / 0.25), a2 = sm((p - 0.42) / 0.22), a3 = sm((p - 0.72) / 0.2);
    const stage = p < 0.2 ? 0 : p < 0.55 ? 1 : p < 0.82 ? 2 : 3;
    if (stage !== shown) { shown = stage; lbl.style.opacity = 0; setTimeout(() => { lbl.textContent = STAGES[stage].l; lbl.style.opacity = 1; }, 200); }
    const target = stage === 0 ? 24565 : STAGES[stage].n;
    const cur = +num.dataset.v || 24565, next = cur + (target - cur) * 0.12;
    num.dataset.v = Math.abs(next - target) < 0.5 ? target : next; num.textContent = fmt(+num.dataset.v);
    for (const S of sets) {
      const { g, start, mid, end, pos, seed } = S;
      const second = g.kind === "out" ? 0 : g.kind === "keep" ? a2 : g.kind === "app" ? a3 : a3;
      for (let i = 0; i < g.n; i++) {
        const s = seed[i], k1 = sm(a1 * 1.3 - s * 0.3), k2 = sm(second * 1.3 - s * 0.3), w = (1 - k1) * 0.14;
        for (let d = 0; d < 3; d++) {
          const m = start[i * 3 + d] + (mid[i * 3 + d] - start[i * 3 + d]) * k1;
          pos[i * 3 + d] = m + (end[i * 3 + d] - m) * k2;
        }
        pos[i * 3] += Math.sin(t * 0.35 + s * 40) * w; pos[i * 3 + 1] += Math.cos(t * 0.3 + s * 30) * w;
      }
      S.geo.attributes.position.needsUpdate = true;
      if (g.kind === "out") S.mat.opacity = 0.95 * (1 - a1 * 0.9);
      if (g.kind === "keep") S.mat.opacity = 0.95 * (1 - a2 * 0.85);
      if (g.kind === "keep") S.mat.color.copy(keepFrom).lerp(keepTo, a1);
      if (g.kind === "app") { S.mat.color.copy(appFrom).lerp(appTo, Math.max(a1 * 0.4, a2)); S.mat.size = 0.05 + 0.07 * a2; }
      if (g.kind === "iv") { S.mat.color.copy(ivFrom).lerp(ivTo, a3); S.mat.size = 0.05 + 0.23 * a3; }
      S.pts.rotation.y = (1 - a1) * (t * 0.05 + px * 0.4);
      S.pts.rotation.x = (1 - a1) * py * 0.2;
    }
    renderer.render(scene, camera);
  })();
}

/* ---------- motion switch (mockup only) ---------- */
function setMotion(m) {
  motion = m;
  body.classList.remove("motion-a", "motion-b", "motion-c");
  body.classList.add("motion-" + m);
  document.querySelectorAll(".switch button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m));
  const u = new URL(location.href); u.searchParams.set("motion", m); history.replaceState(null, "", u);
  tours.forEach((t) => { t.stop(); t.looping = false; t.target = undefined; t.device.style.removeProperty("--rx"); t.device.style.removeProperty("--ry"); setTimeout(() => t.layout(), 50); });
  document.querySelectorAll(".chapter").forEach((c) => { chapterIO.unobserve(c); chapterIO.observe(c); });
  tours.forEach((t) => { loopIO.unobserve(t.device); loopIO.observe(t.device); });
  if (m === "c") { startField(); tilt(); }
}
document.querySelectorAll(".switch button").forEach((b) => b.addEventListener("click", () => setMotion(b.dataset.m)));
setMotion(motion);

/* hero art: the outfit changes like it does in the app */
{
  const imgs = [...document.querySelectorAll(".art-photo img")]; let i = 0;
  imgs[0].classList.add("on");
  if (!reduce) setInterval(() => { imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on"); }, 2600);
}
/* hero reveal on load */
requestAnimationFrame(() => document.querySelectorAll(".hero .reveal").forEach((el, i) => setTimeout(() => { el.classList.add("in"); el.querySelectorAll("[data-count]").forEach(countUp); }, 120 * i)));
