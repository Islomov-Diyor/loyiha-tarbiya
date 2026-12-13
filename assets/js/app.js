/* =========================================================
   Loyiha·Tarbiya — interaktiv qatlam
   ========================================================= */
(() => {
"use strict";

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = "http://www.w3.org/2000/svg";
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const COMP = Object.fromEntries(COMPONENTS.map(c => [c.key, c]));
const STAGE = Object.fromEntries(STAGES.map(s => [s.key, s]));
const svg = (tag, attrs = {}, parent) => {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
};
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

$("#year").textContent = new Date().getFullYear();

/* ---------- NAV, progress, scroll-spy ---------- */
const nav = $("#nav"), burger = $("#burger"), links = $("#navLinks"), bar = $("#progress");
let ticking = false;
const onScroll = () => {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  nav.classList.toggle("is-solid", y > 40);
  bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  ticking = false;
};
addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
onScroll();
burger.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") !== "true";
  burger.setAttribute("aria-expanded", open);
  links.classList.toggle("is-open", open);
});
$$("a", links).forEach(a => a.addEventListener("click", () => { burger.setAttribute("aria-expanded", "false"); links.classList.remove("is-open"); }));
addEventListener("keydown", e => { if (e.key === "Escape" && links.classList.contains("is-open")) { burger.click(); burger.focus(); } });

const spyMap = new Map($$("a[href^='#']", links).map(a => [a.getAttribute("href").slice(1), a]));
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const id = e.target.id === "komponentlar" ? "model" : e.target.id === "metodlar" ? "loyihalar" : e.target.id;
  spyMap.forEach(a => a.classList.remove("is-active"));
  spyMap.get(id)?.classList.add("is-active");
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main > section[id]").forEach(s => spy.observe(s));

/* ---------- reveal + counters ---------- */
const rev = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("is-in"); rev.unobserve(e.target); }
}), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach(el => rev.observe(el));

const countUp = el => {
  const to = +el.dataset.count; if (REDUCED) { el.textContent = to; return; }
  const t0 = performance.now(), dur = 1200;
  const step = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } }), { threshold: .6 });
$$("[data-count]").forEach(el => cio.observe(el));

/* ---------- generic tabs (ARIA) ---------- */
function tabs(list, onChange) {
  const btns = $$("[role=tab]", list);
  const ink = $(".tabs__ink", list);
  const select = (b, focus) => {
    btns.forEach(x => {
      const on = x === b;
      x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = !on;
    });
    if (ink) { ink.style.width = b.offsetWidth + "px"; ink.style.transform = `translateX(${b.offsetLeft}px)`; }
    if (focus) b.focus();
    onChange && onChange(b);
  };
  btns.forEach((b, i) => {
    b.addEventListener("click", () => select(b));
    b.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); select(btns[(i + d + btns.length) % btns.length], true); }
    });
  });
  const cur = btns.find(b => b.getAttribute("aria-selected") === "true") || btns[0];
  requestAnimationFrame(() => select(cur));
  addEventListener("resize", () => { const s = btns.find(b => b.getAttribute("aria-selected") === "true"); if (ink && s) { ink.style.width = s.offsetWidth + "px"; ink.style.transform = `translateX(${s.offsetLeft}px)`; } });
  return select;
}
tabs($(".tabs"));
const selectLab = tabs($(".labtabs"));

/* ---------- HERO rosette ---------- */
(function rosette() {
  const root = $("#rosette"), cap = $("#rosetteCaption");
  root.setAttribute("viewBox", "-300 -285 600 570");
  const deco = svg("g", { class: "ros-spin" }, root);
  svg("circle", { r: 238, class: "ros-ring ros-ring--dash" }, root);
  svg("circle", { r: 190, class: "ros-ring" }, root);
  // girih: 10 qirrali yulduz (decagram)
  const star = [];
  for (let i = 0; i < 20; i++) { const r = i % 2 ? 118 : 176, a = (Math.PI / 10) * i - Math.PI / 2; star.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`); }
  svg("polygon", { points: star.join(" "), fill: "none", stroke: "rgba(242,194,102,.35)", "stroke-width": 1.2, class: "ros-draw" }, deco);
  svg("circle", { r: 118, fill: "none", stroke: "rgba(242,194,102,.18)" }, deco);

  const petals = [], nodes = [];
  const pg = svg("g", {}, root);
  COMPONENTS.forEach((c, i) => {
    const ang = -90 + i * 72;
    const p = svg("ellipse", { cx: 0, cy: -92, rx: 58, ry: 104, fill: c.color, stroke: c.color, class: "ros-petal", transform: `rotate(${ang + 90})`, tabindex: -1 }, pg);
    petals.push(p);
    const rad = ang * Math.PI / 180, R = 190, LR = 212;
    const x = Math.cos(rad) * R, y = Math.sin(rad) * R;
    const lx = Math.cos(rad) * LR, ly = Math.sin(rad) * LR;
    const g = svg("g", { class: "ros-node", tabindex: 0, role: "button", "aria-label": c.name }, root);
    svg("circle", { cx: x, cy: y, r: 16, fill: c.color, opacity: .22 }, g);
    svg("circle", { cx: x, cy: y, r: 7, fill: c.color, class: "ros-dot" }, g);
    const anchor = Math.abs(lx) < 30 ? "middle" : lx > 0 ? "start" : "end";
    const t = svg("text", { x: lx + (anchor === "start" ? 6 : anchor === "end" ? -6 : 0), y: ly + (Math.abs(lx) < 30 ? (ly < 0 ? -10 : 22) : 5), "text-anchor": anchor }, g);
    t.textContent = c.short;
    nodes.push(g);
  });
  const ctr = svg("g", { class: "ros-center" }, root);
  svg("circle", { r: 64, fill: "#0A1530", stroke: "rgba(242,194,102,.6)", "stroke-width": 1.5 }, ctr);
  const t1 = svg("text", { y: -4, "font-size": 21, "font-style": "italic" }, ctr); t1.textContent = "Kasbiy";
  const t2 = svg("text", { y: 20, "font-size": 21 }, ctr); t2.textContent = "qobiliyat";

  let auto = 0, timer;
  const on = i => {
    petals.forEach((p, k) => p.classList.toggle("is-on", k === i));
    nodes.forEach((n, k) => n.classList.toggle("is-on", k === i));
    const c = COMPONENTS[i];
    cap.innerHTML = `<b style="color:${c.color === "#2F5BD3" ? "#8FAEFF" : c.color}">${c.name}</b><span>${c.lead}</span>`;
  };
  const stop = () => clearInterval(timer);
  const go = i => () => { stop(); on(i); };
  nodes.forEach((n, i) => {
    n.addEventListener("mouseenter", go(i)); n.addEventListener("focus", go(i));
    n.addEventListener("click", () => { stop(); compSelect(i); $("#komponentlar").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); });
    n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); n.dispatchEvent(new Event("click")); } });
  });
  petals.forEach((p, i) => p.addEventListener("mouseenter", go(i)));
  on(0);
  if (!REDUCED) timer = setInterval(() => { auto = (auto + 1) % 5; on(auto); }, 2600);
})();

/* ---------- Obyekt / predmet ---------- */
$$(".orbit__ring").forEach(b => b.addEventListener("click", () => {
  $$(".orbit__ring").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$("[data-op-text]").forEach(p => p.hidden = p.dataset.opText !== b.dataset.op);
}));

/* ---------- Olimlar xaritasi ---------- */
const SG = { sharq: ["Sharq allomasi", "#C7861A"], xorij: ["Xorij · PBL", "#2F5BD3"], mdh: ["Rus · MDH", "#D2463C"], uz: ["O‘zbek olimi", "#17A2A0"] };
const scBox = $("#scholars");
const SGO = ["sharq", "xorij", "mdh", "uz"];
scBox.innerHTML = [...SCHOLARS].sort((a, b) => SGO.indexOf(a.g) - SGO.indexOf(b.g)).map(s => `
  <article class="scholar" tabindex="0" data-g="${s.g}" style="--c:${SG[s.g][1]}">
    <div class="scholar__g">${SG[s.g][0]}</div>
    <h3 class="scholar__n">${s.n}</h3>
    <p class="scholar__w">${s.w}</p>
  </article>`).join("");
$$("[data-sg]").forEach(b => b.addEventListener("click", () => {
  $$("[data-sg]").forEach(x => x.classList.toggle("is-on", x === b));
  const g = b.dataset.sg;
  $$(".scholar", scBox).forEach(c => c.classList.toggle("is-dim", g !== "all" && c.dataset.g !== g));
}));

/* ---------- Pedagogik model (SVG) ---------- */
(function model() {
  const root = $("#modelSvg"), panel = $("#modelPanel");
  const X = 30, W = 400, H = 74, G = 18, Y0 = 8;
  const defs = svg("defs", {}, root);
  const mk = svg("marker", { id: "arr", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
  svg("path", { d: "M0 0L10 5L0 10z", fill: "rgba(255,255,255,.45)" }, mk);
  const mk2 = svg("marker", { id: "arrT", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
  svg("path", { d: "M0 0L10 5L0 10z", fill: "#17A2A0" }, mk2);

  const blocks = MODEL.map((m, i) => {
    const y = Y0 + i * (H + G);
    if (i) svg("line", { x1: X + W / 2, y1: y - G + 2, x2: X + W / 2, y2: y - 3, class: "mflow", "marker-end": "url(#arr)" }, root);
    const g = svg("g", { class: "mb", tabindex: 0, role: "button", "aria-label": m.name }, root);
    svg("rect", { x: X, y, width: W, height: H, rx: 16 }, g);
    const n = svg("text", { x: X + 22, y: y + 48, class: "mb-num" }, g); n.textContent = i + 1;
    const tg = svg("text", { x: X + 64, y: y + 28, class: "mb-tag" }, g); tg.textContent = m.tag;
    const nm = svg("text", { x: X + 64, y: y + 54, class: "mb-name" }, g); nm.textContent = m.name;
    return g;
  });
  // natija → maqsad teskari aloqa
  const yTop = Y0 + H / 2, yBot = Y0 + 4 * (H + G) + H / 2, xR = X + W, xF = X + W + 70;
  svg("path", { d: `M${xR} ${yBot} C ${xF} ${yBot}, ${xF} ${yBot}, ${xF} ${yBot - 40} L ${xF} ${yTop + 40} C ${xF} ${yTop}, ${xF} ${yTop}, ${xR + 4} ${yTop}`, class: "mfeed", "marker-end": "url(#arrT)" }, root);
  const fl = svg("text", { class: "mfeed-label", transform: `translate(${xF + 22} ${(yTop + yBot) / 2}) rotate(90)`, "text-anchor": "middle" }, root);
  fl.textContent = "teskari aloqa · monitoring";
  // chiqish
  const yo = Y0 + 5 * (H + G);
  svg("line", { x1: X + W / 2, y1: yo - G + 2, x2: X + W / 2, y2: yo - 3, class: "mflow", "marker-end": "url(#arr)" }, root);
  const out = svg("g", { class: "mout" }, root);
  svg("rect", { x: X + 40, y: yo, width: W - 80, height: 54, rx: 27 }, out);
  const ot = svg("text", { x: X + W / 2, y: yo + 34, "text-anchor": "middle" }, out); ot.textContent = "Kasbiy qobiliyatli bitiruvchi";
  root.setAttribute("viewBox", `0 0 ${xF + 50} ${yo + 60}`);

  let cur = 0;
  const show = i => {
    cur = (i + MODEL.length) % MODEL.length;
    blocks.forEach((b, k) => b.classList.toggle("is-on", k === cur));
    const m = MODEL[cur];
    panel.innerHTML = `
      <span class="mp-tag">${cur + 1}-blok · ${m.tag}</span>
      <h3>${m.name}</h3>
      <p>${m.text}</p>
      <ul>${m.items.map(x => `<li>${x}</li>`).join("")}</ul>
      <div class="mp-nav"><button aria-label="Oldingi blok" data-d="-1">←</button><button aria-label="Keyingi blok" data-d="1">→</button></div>`;
    $$("[data-d]", panel).forEach(b => b.addEventListener("click", () => show(cur + +b.dataset.d)));
  };
  blocks.forEach((b, i) => {
    b.addEventListener("click", () => show(i));
    b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(i); } });
  });
  show(0);
})();

/* ---------- Komponentlar ---------- */
const compBox = $("#comps"), compDetail = $("#compDetail");
compBox.innerHTML = COMPONENTS.map((c, i) => `
  <button class="comp" role="tab" aria-selected="false" style="--c:${c.color}" data-i="${i}">
    <span class="comp__n">0${i + 1}</span>
    <span class="comp__name">${c.name}</span>
    <span class="comp__lead">${c.lead}</span>
  </button>`).join("");
function compSelect(i) {
  const c = COMPONENTS[i];
  $$(".comp", compBox).forEach((b, k) => b.setAttribute("aria-selected", k === i));
  compDetail.style.setProperty("--c", c.color);
  compDetail.innerHTML = `
    <div><span class="flabel-sm">${i + 1}-komponent</span><h3>${c.name}</h3><p>${c.desc}</p></div>
    <div><span class="flabel-sm">Shakllanganlik belgilari</span><ul>${c.signs.map(s => `<li>${s}</li>`).join("")}</ul></div>`;
}
$$(".comp", compBox).forEach(b => b.addEventListener("click", () => compSelect(+b.dataset.i)));
compSelect(0);

/* ---------- Bosqichlar ---------- */
const stepper = $("#stepper"), stepDetail = $("#stepDetail"), fill = $("#stepFill");
STAGES.forEach((s, i) => stepper.insertAdjacentHTML("beforeend", `
  <button class="step" role="tab" aria-selected="false" data-i="${i}">
    <span class="step__dot">${s.n}</span><span class="step__name">${s.name}</span>
  </button>`));
function stepSelect(i) {
  const s = STAGES[i];
  $$(".step", stepper).forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.classList.toggle("is-done", k < i); });
  fill.style.width = (i / (STAGES.length - 1)) * 100 + "%";
  const ms = METHODS.filter(m => m.st.includes(s.key)).map(m => m.n);
  stepDetail.innerHTML = `
    <div class="sd">
      <div class="sd__main">
        <span class="big">${s.n}</span>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <p class="chip-row">${ms.map(m => `<span class="chip">${m}</span>`).join("")}</p>
        <div class="sd__role"><b>Pedagog roli:</b><span>${s.role}</span></div>
      </div>
      <div class="sd__tasks"><span class="eyebrow eyebrow--light" style="margin:0">Talaba vazifalari</span>
        <ol>${s.tasks.map(t => `<li>${t}</li>`).join("")}</ol>
        <div class="row-btns">${i > 0 ? `<button class="btn btn--ghost btn--sm" data-step="${i - 1}">← Oldingi</button>` : ""}${i < STAGES.length - 1 ? `<button class="btn btn--gold btn--sm" data-step="${i + 1}">Keyingi bosqich <span>→</span></button>` : ""}</div>
      </div>
    </div>`;
  $$("[data-step]", stepDetail).forEach(b => b.addEventListener("click", () => stepSelect(+b.dataset.step)));
}
$$(".step", stepper).forEach(b => b.addEventListener("click", () => stepSelect(+b.dataset.i)));
stepSelect(0);

/* ---------- Taqvim ---------- */
$("#legend").innerHTML = Object.values(PHASES).map(p => `<span style="--c:${p.color}"><i></i>${p.name}</span>`).join("");
const calWeeks = $("#calWeeks"), calDetail = $("#calDetail");
calWeeks.innerHTML = WEEKS.map((w, i) => `
  <button class="wk" role="option" aria-selected="false" style="--c:${PHASES[w.ph].color}" data-i="${i}">
    <span class="wk__n">${i + 1}<small>hafta</small></span><span class="wk__t">${w.t}</span>
  </button>`).join("");
function weekSelect(i) {
  const w = WEEKS[i], ph = PHASES[w.ph];
  $$(".wk", calWeeks).forEach((b, k) => b.setAttribute("aria-selected", k === i));
  calDetail.style.setProperty("--c", ph.color);
  calDetail.innerHTML = `<div>
    <span class="cd-ph">${i + 1}-hafta · ${ph.name}</span>
    <h3>${w.t}</h3><p>${w.d}</p>
    <ul>${w.k.map(x => `<li>${x}</li>`).join("")}</ul>
    <div class="cd-weekbar" aria-label="${i + 1} / 15">${WEEKS.map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>
  </div>`;
}
$$(".wk", calWeeks).forEach(b => b.addEventListener("click", () => {
  weekSelect(+b.dataset.i);
  if (innerWidth <= 900 && calDetail.getBoundingClientRect().top > innerHeight - 120)
    calDetail.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" });
}));
weekSelect(0);

/* ---------- Loyihalar banki ---------- */
const projBox = $("#projects"), modal = $("#projModal"), pmBody = $("#pmBody");
projBox.innerHTML = PROJECTS.map((p, i) => {
  const c = COMP[p.comp];
  return `<button class="proj" style="--c:${c.color}" data-i="${i}" aria-haspopup="dialog">
    <div class="proj__top"><span class="proj__area">${p.area}</span><span class="proj__idx">0${i + 1}</span></div>
    <h3>${p.t}</h3><p>${p.d}</p>
    <div class="proj__meta"><span class="tag tag--c">${c.name}</span><span class="tag">${p.form}</span><span class="tag">${p.weeks} hafta</span></div>
    <span class="proj__open">Batafsil <span>→</span></span>
  </button>`;
}).join("");
const canHover = matchMedia("(hover:hover)").matches && !REDUCED;
$$(".proj", projBox).forEach(card => {
  card.addEventListener("click", () => openProj(+card.dataset.i));
  if (!canHover) return;
  card.addEventListener("mousemove", e => {
    const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    card.style.setProperty("--mx", px * 100 + "%"); card.style.setProperty("--my", py * 100 + "%");
    card.style.transform = `perspective(900px) rotateY(${(px - .5) * 6}deg) rotateX(${(.5 - py) * 6}deg) translateY(-4px)`;
  });
  card.addEventListener("mouseleave", () => card.style.transform = "");
});
function openProj(i) {
  const p = PROJECTS[i], c = COMP[p.comp];
  modal.style.setProperty("--c", c.color);
  pmBody.innerHTML = `
    <div class="pm-head">
      <div><span class="proj__area" style="color:${c.color}">${p.area} · ${p.form} · ${p.weeks} hafta</span><h3 id="pmTitle">${p.t}</h3></div>
      <button class="pm-close" aria-label="Yopish" autofocus>✕</button>
    </div>
    <p>${p.d}</p>
    <p class="chip-row"><span class="tag tag--c" style="--c:${c.color}">Nishon: ${c.name}</span></p>
    <div class="pm-grid">
      <div class="pm-box"><h4>Loyiha bosqichlari</h4><ol>${p.steps.map(s => `<li>${s}</li>`).join("")}</ol></div>
      <div class="pm-box"><h4>Baholash mezonlari</h4><ul>${p.crit.map(s => `<li>${s}</li>`).join("")}</ul></div>
      <div class="pm-box pm-box--wide"><h4>Kutilayotgan mahsulot</h4><p>${p.result}</p></div>
    </div>`;
  $(".pm-close", pmBody).addEventListener("click", () => modal.close());
  modal.showModal();
}
modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });

/* ---------- Metodlar kutubxonasi ---------- */
let fSt = "all", fSk = "all";
const mkPills = (box, items, get, set) => {
  box.innerHTML = [["all", "Barchasi"], ...items].map(([k, n]) => `<button class="pill${k === "all" ? " is-on" : ""}" data-k="${k}" aria-pressed="${k === "all"}">${n}</button>`).join("");
  $$(".pill", box).forEach(b => b.addEventListener("click", () => {
    $$(".pill", box).forEach(x => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); });
    set(b.dataset.k); renderMethods();
  }));
};
mkPills($("#fStage"), STAGES.map(s => [s.key, s.name]), () => fSt, v => fSt = v);
mkPills($("#fSkill"), COMPONENTS.map(c => [c.key, c.short]), () => fSk, v => fSk = v);
function renderMethods() {
  const list = METHODS.filter(m => (fSt === "all" || m.st.includes(fSt)) && (fSk === "all" || m.sk.includes(fSk)));
  $("#methods").innerHTML = list.map((m, i) => `
    <article class="meth" style="animation-delay:${i * 35}ms">
      <h4>${m.n}</h4><p>${m.d}</p>
      <div class="meth__dots">${m.st.map(s => `<span>${STAGE[s].name}</span>`).join("")}${m.sk.map(s => `<span class="sk" style="--c:${COMP[s].color}">${COMP[s].short}</span>`).join("")}</div>
    </article>`).join("");
  $("#methodsEmpty").hidden = list.length > 0;
}
renderMethods();

/* ---------- Rubrika kalkulyatori ---------- */
const rState = RUBRIC.map(() => 0);
$("#rubricRows").innerHTML = RUBRIC.map((r, i) => `
  <div class="rrow">
    <div><b>${i + 1}. ${r.n}</b><small>${r.h}</small></div>
    <div class="seg" role="group" aria-label="${r.n}">${RUBRIC_LEVELS.map(l => `<button aria-pressed="false" data-r="${i}" data-s="${l.s}">${l.s}<span>${l.n}</span></button>`).join("")}</div>
  </div>`).join("");
const gauge = $("#gaugeFg");
function rUpdate() {
  const sum = rState.reduce((a, b) => a + b, 0);
  const filled = rState.filter(Boolean).length;
  $("#rScore").textContent = sum;
  gauge.style.strokeDashoffset = 252 * (1 - sum / 100);
  let g, col;
  if (!filled) { g = "Mezonlarni baholang"; col = "#E0A030"; }
  else if (sum >= 86) { g = "A’lo · 5"; col = "#17A2A0"; }
  else if (sum >= 71) { g = "Yaxshi · 4"; col = "#2F5BD3"; }
  else if (sum >= 55) { g = "Qoniqarli · 3"; col = "#E0A030"; }
  else { g = "Qoniqarsiz"; col = "#D2463C"; }
  if (filled && filled < RUBRIC.length) g += ` <small style="opacity:.6;font-size:.7em">(${filled}/${RUBRIC.length})</small>`;
  $("#rGrade").innerHTML = g; gauge.style.stroke = col;
}
$$("[data-r]").forEach(b => b.addEventListener("click", () => {
  const i = +b.dataset.r; rState[i] = +b.dataset.s;
  $$(`[data-r="${i}"]`).forEach(x => x.setAttribute("aria-pressed", x === b));
  rUpdate();
}));
$("#rReset").addEventListener("click", () => { rState.fill(0); $$("[data-r]").forEach(x => x.setAttribute("aria-pressed", "false")); rUpdate(); });
rUpdate();

/* ---------- Diagnostika ---------- */
const diag = $("#diag");
const LIK = ["Umuman", "Kam", "O‘rtacha", "Ko‘p", "To‘liq"];
let dI = 0, dA = [];
function diagIntro() {
  diag.innerHTML = `
    <div class="diag-intro">
      <div>
        <span class="eyebrow">Xizmat 01 · ~3 daqiqa</span>
        <h3>Kasbiy qobiliyat diagnostikasi</h3>
        <p class="muted">16 ta mulohazaga 1–5 shkalada javob bering. Natijada beshta komponent bo‘yicha shaxsiy radar-profil, daraja (past · o‘rta · yuqori) va rivojlanish tavsiyasi chiqadi. Bu modelning natijaviy-diagnostik blokidagi vosita.</p>
        <ul>${COMPONENTS.map(c => `<li><i style="--c:${c.color}"></i>${c.name}</li>`).join("")}</ul>
        <button class="btn btn--ink" id="dStart">Diagnostikani boshlash <span>→</span></button>
      </div>
      <svg viewBox="-170 -160 340 320" aria-hidden="true" id="radarPrev"></svg>
    </div>`;
  drawRadar($("#radarPrev"), [3.6, 2.8, 4.2, 3.2, 2.4], true);
  $("#dStart").addEventListener("click", () => { dI = 0; dA = new Array(DIAG.length).fill(0); diagQ(); });
}
function diagQ() {
  const q = DIAG[dI], c = COMP[q.c];
  diag.innerHTML = `
    <div class="qhead"><span>${dI + 1} / ${DIAG.length}</span><span>${c.name}</span></div>
    <div class="qbar"><span style="width:${(dI / DIAG.length) * 100}%"></span></div>
    <span class="qcomp" style="--c:${c.color}">${c.name}</span>
    <p class="qtext">${q.q}</p>
    <div class="likert" role="group" aria-label="Baho">${LIK.map((l, k) => `<button aria-pressed="${dA[dI] === k + 1}" data-v="${k + 1}"><b>${k + 1}</b>${l}</button>`).join("")}</div>
    <div class="qnav">
      <button class="btn btn--line btn--sm" id="dBack" ${dI ? "" : "disabled"}>← Orqaga</button>
      <button class="btn btn--ink btn--sm" id="dNext" ${dA[dI] ? "" : "disabled"}>${dI === DIAG.length - 1 ? "Natijani ko‘rish" : "Keyingi"} <span>→</span></button>
    </div>`;
  $$(".likert button", diag).forEach(b => b.addEventListener("click", () => {
    dA[dI] = +b.dataset.v;
    $$(".likert button", diag).forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#dNext").disabled = false;
    if (dI < DIAG.length - 1) setTimeout(() => { if (dA[dI]) { dI++; diagQ(); } }, REDUCED ? 0 : 280);
  }));
  $("#dBack").addEventListener("click", () => { dI--; diagQ(); });
  $("#dNext").addEventListener("click", () => { if (dI < DIAG.length - 1) { dI++; diagQ(); } else diagResult(); });
  ($(".likert button[aria-pressed=true]", diag) || $(".likert button", diag)).focus({ preventScroll: true });
}
const level = v => v >= 4 ? ["Yuqori", "lv-high"] : v >= 3 ? ["O‘rta", "lv-mid"] : ["Past", "lv-low"];
function diagResult() {
  const avg = COMPONENTS.map(c => { const xs = DIAG.map((q, i) => q.c === c.key ? dA[i] : null).filter(x => x !== null); return xs.reduce((a, b) => a + b, 0) / xs.length; });
  const weak = avg.indexOf(Math.min(...avg)), weakC = COMPONENTS[weak];
  const proj = PROJECTS.find(p => p.comp === weakC.key) || PROJECTS[0];
  const total = Math.round(avg.reduce((a, b) => a + b, 0) / 5 / 5 * 100);
  try { localStorage.setItem("lt-diag", JSON.stringify({ avg, t: Date.now() })); } catch (e) {}
  diag.innerHTML = `
    <div class="diag-res">
      <svg viewBox="-170 -160 340 320" id="radar" role="img" aria-label="Natija radari"></svg>
      <div>
        <span class="eyebrow">Sizning profilingiz · umumiy ${total}%</span>
        <h3 style="font-size:2rem;margin-bottom:.3rem">Kasbiy qobiliyat xaritasi</h3>
        <div class="bars">${COMPONENTS.map((c, i) => { const [ln, lc] = level(avg[i]); return `
          <div class="bar" style="--c:${c.color}">
            <div class="bar__top"><span>${c.name} · ${avg[i].toFixed(1)}</span><em class="${lc}">${ln}</em></div>
            <div class="bar__track"><span data-w="${avg[i] / 5 * 100}"></span></div>
          </div>`; }).join("")}</div>
        <div class="advice" style="--c:${weakC.color}"><b>Rivojlantirish nuqtasi: ${weakC.name}</b>Tavsiya etilgan loyiha — «${proj.t}» (${proj.weeks} hafta, ${proj.form.toLowerCase()}).</div>
        <div class="row-btns"><button class="btn btn--ink btn--sm" id="dProj">Loyihani ochish <span>→</span></button><button class="btn btn--line btn--sm" id="dAgain">Qayta o‘tish</button></div>
      </div>
    </div>`;
  drawRadar($("#radar"), avg);
  requestAnimationFrame(() => requestAnimationFrame(() => $$(".bar__track span", diag).forEach(s => s.style.width = s.dataset.w + "%")));
  $("#dProj").addEventListener("click", () => openProj(PROJECTS.indexOf(proj)));
  $("#dAgain").addEventListener("click", diagIntro);
}
function drawRadar(root, vals, ghost) {
  root.innerHTML = "";
  const R = 115, N = 5, pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [Math.cos(a) * r, Math.sin(a) * r]; };
  for (let l = 1; l <= 5; l++) svg("polygon", { class: "radar-grid", points: [...Array(N)].map((_, i) => pt(i, R * l / 5).join(",")).join(" ") }, root);
  for (let i = 0; i < N; i++) { const [x, y] = pt(i, R); svg("line", { x1: 0, y1: 0, x2: x, y2: y, class: "radar-axis" }, root); }
  const shape = svg("polygon", { class: "radar-shape", points: vals.map((v, i) => pt(i, 0).join(",")).join(" ") }, root);
  if (ghost) { shape.style.fill = "rgba(224,160,48,.16)"; shape.style.stroke = "#E0A030"; shape.style.strokeDasharray = "5 6"; }
  const dots = vals.map((v, i) => svg("circle", { r: 6, cx: 0, cy: 0, class: "radar-dot", fill: COMPONENTS[i].color }, root));
  COMPONENTS.forEach((c, i) => {
    const [x, y] = pt(i, R + 22);
    const t = svg("text", { x, y: y + 4, class: "radar-lbl", "text-anchor": Math.abs(x) < 10 ? "middle" : x > 0 ? "start" : "end" }, root);
    t.textContent = c.short;
  });
  const t0 = performance.now(), dur = REDUCED ? 1 : 1100;
  const step = t => {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    shape.setAttribute("points", vals.map((v, i) => pt(i, R * v / 5 * e).join(",")).join(" "));
    dots.forEach((d, i) => { const [x, y] = pt(i, R * vals[i] / 5 * e); d.setAttribute("cx", x); d.setAttribute("cy", y); });
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
diagIntro();

/* ---------- Vaziyat trenajyori ---------- */
const tr = $("#trainer");
let tList, tI, tScore;
const VERD = { 2: ["is-good", "fb-good", "Eng to‘g‘ri yondashuv"], 1: ["is-mid", "fb-mid", "Qisman to‘g‘ri"], 0: ["is-bad", "fb-bad", "Tavsiya etilmaydi"] };
function trStart() { tList = shuffle(CASES).slice(0, 6); tI = 0; tScore = 0; trCase(); }
function trCase() {
  const c = tList[tI];
  tr.innerHTML = `
    <div class="trainer__top"><span class="eyebrow" style="margin:0">Xizmat 02 · vaziyat ${tI + 1} / ${tList.length}</span><span class="score-pill">${tScore} ball</span></div>
    <div class="qbar"><span style="width:${(tI / tList.length) * 100}%"></span></div>
    <span class="case-tag">${c.tag}</span>
    <p class="case-s">${c.s}</p>
    <div class="opts">${c.o.map((o, k) => `<button class="opt" data-k="${k}"><span class="opt__l">${"ABC"[k]}</span><span>${o.t}</span></button>`).join("")}</div>
    <div id="trFb"></div>`;
  $$(".opt", tr).forEach(b => b.addEventListener("click", () => {
    const o = c.o[+b.dataset.k], [oc, fc, lbl] = VERD[o.v];
    tScore += o.v;
    $$(".opt", tr).forEach((x, k) => { x.disabled = true; if (x !== b) { if (c.o[k].v === 2) x.classList.add("is-good"); else x.classList.add("is-faded"); } });
    b.classList.add(oc); b.classList.remove("is-faded");
    $(".score-pill", tr).textContent = tScore + " ball";
    $("#trFb").innerHTML = `<div class="feedback ${fc}"><b>${lbl}</b>${o.a}</div>
      <div class="row-btns"><button class="btn btn--ink btn--sm" id="trNext">${tI < tList.length - 1 ? "Keyingi vaziyat" : "Natija"} <span>→</span></button></div>`;
    $("#trNext").addEventListener("click", () => { tI++; tI < tList.length ? trCase() : trEnd(); });
    $("#trNext").focus({ preventScroll: true });
  }));
}
function trEnd() {
  const max = tList.length * 2, pct = tScore / max;
  const msg = pct >= .85 ? "Ajoyib pedagogik intuitsiya! Siz vaziyatlarni bolaning shaxsini hurmat qilgan holda hal qilasiz." :
              pct >= .6 ? "Yaxshi natija. Ayrim vaziyatlarda tezkor «jazo» o‘rniga tarbiyaviy imkoniyatni ko‘rishga harakat qiling." :
              "Tarbiyaviy vaziyatlar ustida ko‘proq mashq qiling — rolli o‘yin va keys-stadi metodlari yordam beradi.";
  tr.innerHTML = ringHTML(tScore, max, msg, "trAgain", "Yangi vaziyatlar");
  animRing(tr, pct);
  $("#trAgain").addEventListener("click", trStart);
}
const ringHTML = (v, max, msg, id, lbl) => `
  <div class="final">
    <div class="ring"><svg viewBox="0 0 160 160"><circle class="r-bg" cx="80" cy="80" r="68"/><circle class="r-fg" cx="80" cy="80" r="68" stroke-dasharray="427.3" stroke-dashoffset="427.3"/></svg><b>${v}/${max}</b></div>
    <h3>${Math.round(v / max * 100)}%</h3><p>${msg}</p>
    <button class="btn btn--ink" id="${id}">${lbl} <span>↻</span></button>
  </div>`;
const animRing = (root, pct) => requestAnimationFrame(() => requestAnimationFrame(() => { $(".r-fg", root).style.strokeDashoffset = 427.3 * (1 - pct); }));
trStart();

/* ---------- Bilim testi ---------- */
const qz = $("#quiz");
let qList, qI, qOk;
function qzStart() {
  qList = shuffle(QUIZ).map(q => { const order = shuffle(q.o.map((_, i) => i)); return { ...q, o: order.map(i => q.o[i]), a: order.indexOf(q.a) }; });
  qI = 0; qOk = 0; qzQ();
}
function qzQ() {
  const q = qList[qI];
  qz.innerHTML = `
    <div class="trainer__top"><span class="eyebrow" style="margin:0">Xizmat 03 · savol ${qI + 1} / ${qList.length}</span><span class="score-pill">${qOk} to‘g‘ri</span></div>
    <div class="qbar"><span style="width:${(qI / qList.length) * 100}%"></span></div>
    <p class="case-s">${q.q}</p>
    <div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}"><span class="opt__l">${"ABCD"[k]}</span><span>${o}</span></button>`).join("")}</div>
    <div id="qzFb"></div>`;
  $$(".opt", qz).forEach(b => b.addEventListener("click", () => {
    const k = +b.dataset.k, ok = k === q.a; if (ok) qOk++;
    $$(".opt", qz).forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add("is-good"); else if (x !== b) x.classList.add("is-faded"); });
    if (!ok) b.classList.add("is-bad");
    $(".score-pill", qz).textContent = qOk + " to‘g‘ri";
    $("#qzFb").innerHTML = `<div class="feedback ${ok ? "fb-good" : "fb-bad"}"><b>${ok ? "To‘g‘ri!" : "Noto‘g‘ri"}</b>${q.f}</div>
      <div class="row-btns"><button class="btn btn--ink btn--sm" id="qzNext">${qI < qList.length - 1 ? "Keyingi savol" : "Natija"} <span>→</span></button></div>`;
    $("#qzNext").addEventListener("click", () => { qI++; qI < qList.length ? qzQ() : qzEnd(); });
    $("#qzNext").focus({ preventScroll: true });
  }));
}
function qzEnd() {
  const pct = qOk / qList.length;
  const msg = pct >= .86 ? "A’lo! Metodikani chuqur o‘zlashtirgansiz." : pct >= .71 ? "Yaxshi! Bir-ikki mavzuni takrorlab chiqing." : pct >= .55 ? "Qoniqarli — model va bosqichlar bo‘limini qayta ko‘rib chiqing." : "Metodika bo‘limlarini yana bir bor o‘qib chiqib, qayta urinib ko‘ring.";
  qz.innerHTML = ringHTML(qOk, qList.length, msg, "qzAgain", "Qaytadan");
  animRing(qz, pct);
  $("#qzAgain").addEventListener("click", qzStart);
}
qzStart();

/* ---------- Adabiyotlar ---------- */
$("#biblio").innerHTML = BIBLIO.map(b => `<li>${b}</li>`).join("");

/* hero "O‘zimni baholash" → lab diag tab */
$$('a[href="#diagnostika"]').forEach(a => a.addEventListener("click", () => selectLab($("#lt-diag"))));
})();
