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

const fmt = (v, d = 1) => v.toFixed(d).replace(".", ",");
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const download = (name, text, type = "text/plain;charset=utf-8") => {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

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
  const id = ({ manbalar: "nazariya", komponentlar: "model", taqvim: "bosqichlar", metodlar: "loyihalar" })[e.target.id] || e.target.id;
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
  const to = +el.dataset.count, pre = el.dataset.pre || ""; if (REDUCED) { el.textContent = pre + to; return; }
  const t0 = performance.now(), dur = 1200;
  const step = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = pre + Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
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

/* ---------- I bob: nazariy asoslar ---------- */
$("#theorists").innerHTML = THEORISTS.map(t => `<li><span class="tl-y">${t.y}</span><b>${t.n}</b><span class="tl-d">${t.d}</span></li>`).join("");
$("#principles").innerHTML = PRINCIPLES.map((p, i) => `
  <article class="prin" style="--c:${COMPONENTS[i % 5].color}">
    <span class="prin__n">0${i + 1}</span><h4>${p.n}</h4><p>${p.d}</p>
  </article>`).join("");
$("#compare").innerHTML = `
  <div class="vs__row vs__row--head" role="row"><span role="columnheader">Mezon</span><span role="columnheader">An’anaviy o‘qitish</span><span role="columnheader">Loyiha asosida o‘qitish</span></div>
  ${COMPARE.map(r => `<div class="vs__row" role="row"><b role="rowheader">${r[0]}</b><span role="cell" data-h="An’anaviy">${r[1]}</span><span role="cell" data-h="Loyiha asosida">${r[2]}</span></div>`).join("")}`;
$("#abilityVs").innerHTML = `<div class="qk__row qk__row--head"><span></span><span>Kasbiy qobiliyat</span><span>Kasbiy kompetensiya</span></div>` +
  ABILITY_VS.map(r => `<div class="qk__row"><b>${r[0]}</b><span>${r[1]}</span><span>${r[2]}</span></div>`).join("");
$("#gold").innerHTML = GOLD.map(g => `<li>${g}</li>`).join("");
$("#conditions").innerHTML = `
  <div class="cond__row cond__row--head"><span>Shart-sharoit</span>${COND_COLS.map(c => `<span>${c}</span>`).join("")}</div>
  ${CONDITIONS.map((c, i) => `<div class="cond__row">
    <div><b>${String.fromCharCode(97 + i)}) ${c.n}</b><small>${c.d}</small></div>
    ${c.imp.map((v, k) => `<span class="imp imp--${v === 3 ? "hi" : "mid"}" data-h="${COND_COLS[k]}"><i aria-hidden="true"></i>${v === 3 ? "Yuqori" : "O‘rta"}</span>`).join("")}
  </div>`).join("")}`;
$("#obstacles").innerHTML = OBSTACLES.map(o => `<li><span class="obst__p">${o[0]}</span><span class="obst__a" aria-hidden="true">→</span><span class="obst__s">${o[1]}</span></li>`).join("");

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

/* ---------- Rubrika kalkulyatori: 5 × 0–10 = 50 ---------- */
const rState = RUBRIC.map(() => null);
const rLevel = v => v >= 9 ? ["Yuqori", "lv-high"] : v >= 6 ? ["O‘rta", "lv-mid"] : ["Past", "lv-low"];
$("#rubricRows").innerHTML = RUBRIC.map((r, i) => `
  <div class="rrow">
    <div><b>${i + 1}. ${r.n}</b><small>${r.h}</small></div>
    <div class="rslide">
      <input type="range" min="0" max="${RUBRIC_MAX}" step="1" value="0" data-r="${i}" aria-label="${r.n}, ball" style="--p:0%">
      <output id="ro${i}" class="rout">—</output>
    </div>
  </div>`).join("");
const gauge = $("#gaugeFg"), RMAX = RUBRIC.length * RUBRIC_MAX;
function rUpdate() {
  const done = rState.filter(v => v !== null), sum = done.reduce((a, b) => a + b, 0);
  $("#rScore").textContent = sum;
  gauge.style.strokeDashoffset = 252 * (1 - sum / RMAX);
  const pct = sum / RMAX * 100;
  let g, col;
  if (!done.length) { g = "Mezonlarni baholang"; col = "#E0A030"; }
  else if (pct >= 70) { g = `Yuqori daraja · ${Math.round(pct)}%`; col = "#17A2A0"; }
  else if (pct >= 60) { g = `O‘rta daraja · ${Math.round(pct)}%`; col = "#E0A030"; }
  else { g = `Past daraja · ${Math.round(pct)}%`; col = "#D2463C"; }
  if (done.length && done.length < RUBRIC.length) g += ` <small style="opacity:.6;font-size:.7em">(${done.length}/${RUBRIC.length})</small>`;
  $("#rGrade").innerHTML = g; gauge.style.stroke = col;
}
$$("[data-r]").forEach(inp => inp.addEventListener("input", () => {
  const i = +inp.dataset.r, v = +inp.value; rState[i] = v;
  inp.style.setProperty("--p", v / RUBRIC_MAX * 100 + "%");
  const [ln, lc] = rLevel(v), o = $("#ro" + i);
  o.className = "rout " + lc; o.innerHTML = `<b>${v}</b> ${ln}`;
  rUpdate();
}));
$("#rReset").addEventListener("click", () => {
  rState.fill(null);
  $$("[data-r]").forEach(x => { x.value = 0; x.style.setProperty("--p", "0%"); $("#ro" + x.dataset.r).className = "rout"; $("#ro" + x.dataset.r).textContent = "—"; });
  rUpdate();
});
rUpdate();

/* ---------- Diagnostika ---------- */
const diag = $("#diag");
const LIK = ["Umuman", "Kam", "O‘rtacha", "Ko‘p", "To‘liq"];
let dI = 0, dA = [];
function diagIntro() {
  diag.innerHTML = `
    <div class="diag-intro">
      <div>
        <span class="eyebrow">Xizmat 01 · ~3 daqiqa · 16 savol</span>
        <h3>Kasbiy qobiliyat diagnostikasi</h3>
        <p class="muted">16 ta mulohazaga 1–5 Likert shkalasida javob bering. Natijada beshta komponent bo‘yicha foizli profil, radar-diagramma, daraja (past 0–59% · o‘rta 60–69% · yuqori 70–100%) va rivojlanish tavsiyasi chiqadi. Natijani yuklab olish va sertifikat olish mumkin.</p>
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
/* 3.1-band: yuqori 70–100% · o‘rta 60–69% · past 0–59% */
const level = pct => pct >= 70 ? ["Yuqori", "lv-high"] : pct >= 60 ? ["O‘rta", "lv-mid"] : ["Past", "lv-low"];
const diagCalc = ans => {
  const pct = COMPONENTS.map(c => { const xs = DIAG.map((q, i) => q.c === c.key ? ans[i] : null).filter(x => x !== null); return xs.reduce((a, b) => a + b, 0) / (xs.length * 5) * 100; });
  return { pct, total: Math.round(pct.reduce((a, b) => a + b, 0) / pct.length) };
};
function diagResult() {
  const { pct, total } = diagCalc(dA);
  const weak = pct.indexOf(Math.min(...pct)), weakC = COMPONENTS[weak];
  const proj = PROJECTS.find(p => p.comp === weakC.key) || PROJECTS[0];
  store.set("lt-diag", { pct, total, t: Date.now() });
  const [tl] = level(total);
  diag.innerHTML = `
    <div class="diag-res">
      <svg viewBox="-170 -160 340 320" id="radar" role="img" aria-label="Natija radari: ${COMPONENTS.map((c, i) => c.short + " " + Math.round(pct[i]) + "%").join(", ")}"></svg>
      <div>
        <span class="eyebrow">Sizning profilingiz · umumiy ${total}% · ${tl} daraja</span>
        <h3 style="font-size:2rem;margin-bottom:.3rem">Kasbiy qobiliyat xaritasi</h3>
        <div class="bars">${COMPONENTS.map((c, i) => { const [ln, lc] = level(pct[i]); return `
          <div class="bar" style="--c:${c.color}">
            <div class="bar__top"><span>${c.name} · ${Math.round(pct[i])}%</span><em class="${lc}">${ln}</em></div>
            <div class="bar__track"><span data-w="${pct[i]}"></span></div>
          </div>`; }).join("")}</div>
        <div class="advice" style="--c:${weakC.color}"><b>Rivojlantirish nuqtasi: ${weakC.name}</b>Tavsiya etilgan loyiha — «${proj.t}» (${proj.weeks} hafta, ${proj.form.toLowerCase()}).</div>
        <div class="row-btns">
          <button class="btn btn--ink btn--sm" id="dProj">Loyihani ochish <span>→</span></button>
          <button class="btn btn--gold btn--sm" id="dCert">Sertifikat olish <span>→</span></button>
          <button class="btn btn--line btn--sm" id="dTxt">Yuklab olish (.txt)</button>
          <button class="btn btn--line btn--sm" id="dAgain">Qayta o‘tish</button>
        </div>
      </div>
    </div>`;
  drawRadar($("#radar"), pct.map(v => v / 20));
  requestAnimationFrame(() => requestAnimationFrame(() => $$(".bar__track span", diag).forEach(s => s.style.width = s.dataset.w + "%")));
  $("#dProj").addEventListener("click", () => openProj(PROJECTS.indexOf(proj)));
  $("#dAgain").addEventListener("click", diagIntro);
  $("#dCert").addEventListener("click", () => { certRender(); selectLab($("#lt-cert"), true); });
  $("#dTxt").addEventListener("click", () => download("kasbiy-qobiliyat-diagnostikasi.txt",
    ["KASBIY QOBILIYAT DIAGNOSTIKASI", "Sana: " + new Date().toLocaleDateString("uz-UZ"), "",
     ...COMPONENTS.map((c, i) => c.name.padEnd(22) + " " + String(Math.round(pct[i])).padStart(3) + "%  " + level(pct[i])[0]), "",
     `Umumiy natija: ${total}% (${tl} daraja)`, `Rivojlantirish nuqtasi: ${weakC.name}`, `Tavsiya etilgan loyiha: ${proj.t}`, "",
     "Darajalar: yuqori 70–100%, o‘rta 60–69%, past 0–59%.", "Loyiha·Tarbiya platformasi — D.E. Bo‘ronova magistrlik dissertatsiyasi."].join("\n")));
  certRender();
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
function trStart() { tList = shuffle(CASES).slice(0, 5).map(c => ({ ...c, o: shuffle(c.o) })); tI = 0; tScore = 0; trCase(); }
function trCase() {
  const c = tList[tI];
  tr.innerHTML = `
    <div class="trainer__top"><span class="eyebrow" style="margin:0">Xizmat 04 · vaziyat ${tI + 1} / ${tList.length} · bankda ${CASES.length} ta</span><span class="score-pill">${tScore} ball</span></div>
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
  qList = shuffle(QUIZ).slice(0, 12).map(q => { const order = shuffle(q.o.map((_, i) => i)); return { ...q, o: order.map(i => q.o[i]), a: order.indexOf(q.a) }; });
  qI = 0; qOk = 0; qzQ();
}
function qzQ() {
  const q = qList[qI];
  qz.innerHTML = `
    <div class="trainer__top"><span class="eyebrow" style="margin:0">Xizmat 06 · savol ${qI + 1} / ${qList.length}</span><span class="score-pill">${qOk} to‘g‘ri</span></div>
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

/* ---------- Xizmat 02: g‘oya generatori ---------- */
const gen = $("#gen");
const gS = { t: 0, sk: "amaliy", f: 2, v: 0 };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const makeIdea = () => {
  const t = GEN_TOPICS[gS.t], f = GEN_FORMS[gS.f], k = gS.v % t.names.length, c = COMP[gS.sk];
  return { name: t.names[k], topic: t.n, form: f.n, weeks: f.weeks, skill: gS.sk, product: t.prod[k],
    goal: `${cap(GEN_SKILL_GOAL[gS.sk])} ${t.prod[k]} yaratish; tarbiyaviy yo‘nalish — ${t.val}; talabada ${c.name.toLowerCase()} qobiliyatni rivojlantirish.` };
};
function genRender(fresh) {
  const pick = (id, items, cur) => `<div class="pills" role="group" aria-labelledby="${id}">${items.map(([k, n, col]) => `<button class="pill${k === cur ? " is-on" : ""}" aria-pressed="${k === cur}" data-${id}="${k}"${col ? ` style="--c:${col}"` : ""}>${col ? `<i class="pdot"></i>` : ""}${n}</button>`).join("")}</div>`;
  const idea = makeIdea(), c = COMP[idea.skill];
  gen.innerHTML = `
    <div class="gen-wrap">
      <div>
        <span class="eyebrow">Xizmat 02 · loyiha g‘oyasi</span>
        <h3 class="svc-title">G‘oya generatori</h3>
        <p class="muted">Uchta parametrni tanlang — tizim loyiha nomi, maqsadi, mahsuloti va muddatini taklif qiladi. G‘oyani bir tugma bilan konstruktorga o‘tkazasiz.</p>
        <p class="flabel" id="gt">1 · Fan mavzusi</p>${pick("gt", GEN_TOPICS.map((t, i) => [String(i), t.n]), String(gS.t))}
        <p class="flabel" id="gk">2 · Rivojlantiriladigan qobiliyat</p>${pick("gk", COMPONENTS.map(c => [c.key, c.short, c.color]), gS.sk)}
        <p class="flabel" id="gf">3 · Loyiha shakli</p>${pick("gf", GEN_FORMS.map((f, i) => [String(i), f.n]), String(gS.f))}
      </div>
      <article class="idea${fresh ? " is-new" : ""}" style="--c:${c.color}" aria-live="polite">
        <span class="idea__tag">${idea.topic} · ${idea.form}</span>
        <h4>${idea.name}</h4>
        <dl>
          <div><dt>Maqsad</dt><dd>${idea.goal}</dd></div>
          <div><dt>Kutilayotgan mahsulot</dt><dd>${cap(idea.product)}</dd></div>
          <div class="idea__row"><div><dt>Muddat</dt><dd>${idea.weeks}</dd></div><div><dt>Qobiliyat</dt><dd><span class="tag tag--c">${c.name}</span></dd></div></div>
        </dl>
        <div class="row-btns">
          <button class="btn btn--ink btn--sm" id="gToCon">Konstruktorga o‘tkazish <span>→</span></button>
          <button class="btn btn--line btn--sm" id="gNext">Boshqa variant ↻</button>
        </div>
      </article>
    </div>`;
  $$("[data-gt]", gen).forEach(b => b.addEventListener("click", () => { gS.t = +b.dataset.gt; gS.v = 0; genRender(true); }));
  $$("[data-gk]", gen).forEach(b => b.addEventListener("click", () => { gS.sk = b.dataset.gk; genRender(true); }));
  $$("[data-gf]", gen).forEach(b => b.addEventListener("click", () => { gS.f = +b.dataset.gf; genRender(true); }));
  $("#gNext").addEventListener("click", () => { gS.v++; genRender(true); });
  $("#gToCon").addEventListener("click", () => {
    Object.assign(cS, { name: idea.name, topic: idea.topic, form: idea.form, goal: idea.goal, skill: idea.skill,
      result: `${cap(idea.product)}. Muddat: ${idea.weeks}.` });
    store.set("lt-plan", cS); cStep = 0; conRender(); selectLab($("#lt-con"), true);
  });
}

/* ---------- Xizmat 03: loyiha konstruktori ---------- */
const con = $("#con");
const C_STEPS = ["Mavzu", "Maqsad", "Bosqichlar", "Natija", "Yakun"];
const C_WEEKS = ["1–3", "4–5", "6–10", "11–13", "14–15"];
const cBlank = () => ({ name: "", topic: GEN_TOPICS[0].n, form: GEN_FORMS[0].n, goal: "", skill: "amaliy",
  stages: STAGES.map((st, i) => ({ n: st.name, w: C_WEEKS[i] })), result: "", crit: RUBRIC.map(() => true) });
const cS = Object.assign(cBlank(), store.get("lt-plan") || {});
let cStep = 0;
const planText = () => [
  "LOYIHA REJASI", "=".repeat(40),
  `Loyiha nomi: ${cS.name || "—"}`, `Fan mavzusi: ${cS.topic}`, `Shakli: ${cS.form}`, "",
  "MAQSAD", cS.goal || "—", `Rivojlantiriladigan qobiliyat: ${COMP[cS.skill].name}`, "",
  "BOSQICHLAR", ...cS.stages.map((x, i) => `${i + 1}. ${x.n} — ${x.w} hafta`), "",
  "KUTILAYOTGAN NATIJA", cS.result || "—", "",
  "BAHOLASH MEZONLARI (har biri 0–10 ball)", ...RUBRIC.filter((_, i) => cS.crit[i]).map(r => `• ${r.n}`), "",
  "Loyiha·Tarbiya platformasi — D.E. Bo‘ronova magistrlik dissertatsiyasi"].join("\n");
function conRender() {
  const f = cS, c = COMP[f.skill];
  const body = [
    () => `<label class="fld"><span>Loyiha nomi</span><input id="cName" value="${esc(f.name)}" placeholder="Masalan: «Mehr-oqibat» tarbiyaviy soati"></label>
      <div class="fld-row">
        <label class="fld"><span>Fan mavzusi</span><select id="cTopic">${GEN_TOPICS.map(t => `<option${t.n === f.topic ? " selected" : ""}>${t.n}</option>`).join("")}</select></label>
        <label class="fld"><span>Loyiha shakli</span><select id="cForm">${GEN_FORMS.map(x => `<option${x.n === f.form ? " selected" : ""}>${x.n}</option>`).join("")}</select></label>
      </div>`,
    () => `<label class="fld"><span>Loyiha maqsadi</span><textarea id="cGoal" rows="4" placeholder="Aniq, o‘lchanadigan, SMART tamoyiliga mos maqsad">${esc(f.goal)}</textarea></label>
      <p class="flabel">Rivojlantiriladigan qobiliyat</p>
      <div class="pills">${COMPONENTS.map(x => `<button class="pill${x.key === f.skill ? " is-on" : ""}" aria-pressed="${x.key === f.skill}" data-csk="${x.key}" style="--c:${x.color}"><i class="pdot"></i>${x.short}</button>`).join("")}</div>`,
    () => `<div class="cstages">${f.stages.map((x, i) => `<label class="cstage"><span class="cstage__n">${STAGES[i].n}</span><b>${x.n}</b><span class="cstage__w"><input data-cw="${i}" value="${esc(x.w)}" aria-label="${x.n}: haftalar" inputmode="numeric">hafta</span></label>`).join("")}</div>
      <p class="muted small">Standart taqsimot 15 haftalik semestr taqvimiga mos (VII bo‘lim).</p>`,
    () => `<label class="fld"><span>Kutilayotgan natija va mahsulot</span><textarea id="cRes" rows="3" placeholder="Dars ishlanmasi, stsenariy, didaktik materiallar…">${esc(f.result)}</textarea></label>
      <p class="flabel">Baholash mezonlari (rubrika)</p>
      <div class="cchecks">${RUBRIC.map((r, i) => `<label class="ccheck"><input type="checkbox" data-cc="${i}"${f.crit[i] ? " checked" : ""}><span>${r.n}</span></label>`).join("")}</div>`,
    () => `<div class="doc" style="--c:${c.color}">
        <span class="doc__k">Loyiha rejasi · ${esc(f.topic)} · ${esc(f.form)}</span>
        <h4>${esc(f.name) || "Nomsiz loyiha"}</h4>
        <p><b>Maqsad.</b> ${esc(f.goal) || "—"}</p>
        <p><b>Qobiliyat.</b> <span class="tag tag--c">${c.name}</span></p>
        <ol class="doc__st">${f.stages.map(x => `<li><span>${x.n}</span><em>${esc(x.w)} hafta</em></li>`).join("")}</ol>
        <p><b>Natija.</b> ${esc(f.result) || "—"}</p>
        <p><b>Mezonlar.</b> ${RUBRIC.filter((_, i) => f.crit[i]).map(r => r.n).join(" · ") || "—"}</p>
      </div>
      <div class="row-btns"><button class="btn btn--ink btn--sm" id="cTxt">Yuklab olish (.txt)</button><button class="btn btn--line btn--sm" id="cPrint">Chop etish</button><button class="btn btn--line btn--sm" id="cClear">Tozalash</button></div>`,
  ][cStep]();
  con.innerHTML = `
    <div class="con-head"><span class="eyebrow">Xizmat 03 · 5 qadam</span><h3 class="svc-title">Loyiha konstruktori</h3></div>
    <div class="csteps" role="tablist" aria-label="Konstruktor qadamlari">${C_STEPS.map((n, i) => `<button role="tab" aria-selected="${i === cStep}" class="${i < cStep ? "is-done" : ""}" data-cs="${i}"><b>${i + 1}</b>${n}</button>`).join("")}</div>
    <div class="cbody">${body}</div>
    <div class="qnav"><button class="btn btn--line btn--sm" id="cBack" ${cStep ? "" : "disabled"}>← Orqaga</button>${cStep < 4 ? `<button class="btn btn--ink btn--sm" id="cNext">Keyingi qadam <span>→</span></button>` : ""}</div>`;
  const save = () => store.set("lt-plan", cS);
  const bind = (sel, key) => { const el = $(sel, con); if (el) el.addEventListener("input", () => { cS[key] = el.value; save(); }); };
  bind("#cName", "name"); bind("#cTopic", "topic"); bind("#cForm", "form"); bind("#cGoal", "goal"); bind("#cRes", "result");
  $$("[data-csk]", con).forEach(b => b.addEventListener("click", () => { cS.skill = b.dataset.csk; save(); conRender(); }));
  $$("[data-cw]", con).forEach(i => i.addEventListener("input", () => { cS.stages[+i.dataset.cw].w = i.value; save(); }));
  $$("[data-cc]", con).forEach(i => i.addEventListener("change", () => { cS.crit[+i.dataset.cc] = i.checked; save(); }));
  $$("[data-cs]", con).forEach(b => b.addEventListener("click", () => { cStep = +b.dataset.cs; conRender(); }));
  $("#cBack", con).addEventListener("click", () => { cStep--; conRender(); });
  $("#cNext", con)?.addEventListener("click", () => { cStep++; conRender(); });
  $("#cTxt", con)?.addEventListener("click", () => download("loyiha-rejasi.txt", planText()));
  $("#cPrint", con)?.addEventListener("click", () => {
    const w = open("", "_blank"); if (!w) return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Loyiha rejasi</title><pre style="font:15px/1.6 Georgia,serif;white-space:pre-wrap;max-width:44em;margin:2rem auto">${esc(planText())}</pre>`);
    w.document.close(); w.focus(); w.print();
  });
  $("#cClear", con)?.addEventListener("click", () => { Object.assign(cS, cBlank()); save(); cStep = 0; conRender(); });
}

/* ---------- Xizmat 05: sertifikat generatori ---------- */
const cert = $("#cert");
let certName = store.get("lt-name") || "";
const GIRIH = "M20 2l4.2 9.8L34 7.6l-4.2 9.8L39.6 21l-9.8 4.2L34 35l-9.8-4.2L20 40.6l-4.2-9.8L6 35l4.2-9.8L.4 21l9.8-4.2L6 7.6l9.8 4.2z";
function certSVG(d, name) {
  const dt = new Date(d ? d.t : Date.now()), date = [dt.getDate(), dt.getMonth() + 1].map(n => String(n).padStart(2, "0")).join(".") + "." + dt.getFullYear();
  const star = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${GIRIH}" fill="#C9962E"/><circle cx="20" cy="21" r="5" fill="#FBF7EF"/></g>`;
  const bars = COMPONENTS.map((c, i) => {
    const v = d ? d.pct[i] : 0, x = 190 + i * 128;
    return `<g><text x="${x + 54}" y="474" text-anchor="middle" font-size="13" font-weight="700" fill="#18213A" font-family="Manrope,Arial,sans-serif">${c.short}</text>
      <rect x="${x}" y="484" width="108" height="8" rx="4" fill="#E8DCC4"/><rect x="${x}" y="484" width="${1.08 * v}" height="8" rx="4" fill="${c.color}"/>
      <text x="${x + 54}" y="516" text-anchor="middle" font-size="15" fill="#18213A" font-family="Fraunces,Georgia,serif">${d ? Math.round(v) + "%" : "—"}</text></g>`;
  }).join("");
  const lv = d ? level(d.total)[0] : "—";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" role="img" aria-label="Sertifikat: ${esc(name || "ism kiritilmagan")}">
  <rect width="1000" height="700" fill="#FBF7EF"/>
  <rect x="18" y="18" width="964" height="664" fill="none" stroke="#C9962E" stroke-width="5"/>
  <rect x="34" y="34" width="932" height="632" fill="none" stroke="#C9962E" stroke-width="1.2"/>
  ${star(14, 14, 1.3)}${star(934, 14, 1.3)}${star(14, 634, 1.3)}${star(934, 634, 1.3)}
  <text x="500" y="108" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="15" font-weight="800" letter-spacing="5" fill="#2F5BD3">LOYIHA · TARBIYA · QOBILIYAT</text>
  <text x="500" y="178" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="68" fill="#0A1530" letter-spacing="6">SERTIFIKAT</text>
  <text x="500" y="226" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="17" fill="#5D6478">Ushbu sertifikat</text>
  <text x="500" y="298" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-style="italic" font-size="48" fill="#0A1530">${esc(name) || "Ism Familiya"}</text>
  <line x1="250" y1="320" x2="750" y2="320" stroke="#C9962E" stroke-width="1.2"/>
  <text x="500" y="362" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="18" fill="#18213A">«Kasbiy qobiliyat diagnostikasi»dan o‘tib, kasbiy qobiliyat profilini aniqlagani</text>
  <text x="500" y="390" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="18" fill="#18213A">uchun beriladi. Umumiy natija: <tspan font-weight="800">${d ? d.total + "%" : "—"}</tspan> · <tspan font-weight="800">${lv}</tspan> daraja.</text>
  ${bars}
  <line x1="120" y1="610" x2="330" y2="610" stroke="#18213A" stroke-width="1"/>
  <text x="225" y="600" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="20" fill="#0A1530">${date}</text>
  <text x="225" y="632" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="13" fill="#5D6478">sana</text>
  <line x1="670" y1="610" x2="880" y2="610" stroke="#18213A" stroke-width="1"/>
  <text x="775" y="598" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-style="italic" font-size="26" fill="#0A1530">D.E. Bo‘ronova</text>
  <text x="775" y="632" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="13" fill="#5D6478">platforma muallifi</text>
  <g transform="translate(500 590)"><circle r="54" fill="#E0A030"/><circle r="46" fill="none" stroke="#0A1530" stroke-width="1" stroke-dasharray="3 4"/>
    <text y="-4" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="26" fill="#0A1530">${d ? d.total + "%" : "—"}</text>
    <text y="18" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="11" font-weight="800" letter-spacing="1.5" fill="#0A1530">${lv.toUpperCase()}</text></g>
</svg>`;
}
function certRender() {
  const d = store.get("lt-diag"), ok = d && Array.isArray(d.pct);
  cert.innerHTML = `
    <div class="cert-wrap">
      <div>
        <span class="eyebrow">Xizmat 05 · gamifikatsiya</span>
        <h3 class="svc-title">Sertifikat generatori</h3>
        ${ok ? `<p class="muted">Diagnostika natijangiz: <b>${d.total}%</b> · ${level(d.total)[0]} daraja. Ism-familiyangizni kiriting — sertifikat darhol tayyor.</p>`
             : `<div class="advice" style="--c:var(--pom)"><b>Avval diagnostikadan o‘ting</b>Sertifikat diagnostika natijalari asosida yaratiladi.</div>
                <div class="row-btns"><button class="btn btn--ink btn--sm" id="certGo">Diagnostikaga o‘tish <span>→</span></button></div>`}
        <label class="fld" style="margin-top:1.2rem"><span>Ism-familiya</span><input id="certName" value="${esc(certName)}" placeholder="Masalan: Dildora Bo‘ronova" ${ok ? "" : "disabled"}></label>
        <div class="row-btns"><button class="btn btn--gold btn--sm" id="certSvg" ${ok ? "" : "disabled"}>Yuklab olish (SVG)</button><button class="btn btn--line btn--sm" id="certPrint" ${ok ? "" : "disabled"}>Chop etish</button></div>
      </div>
      <div class="cert-prev${ok ? "" : " is-ghost"}" id="certBox">${certSVG(ok ? d : null, certName)}</div>
    </div>`;
  $("#certGo")?.addEventListener("click", () => selectLab($("#lt-diag"), true));
  const inp = $("#certName");
  inp.addEventListener("input", () => { certName = inp.value.slice(0, 48); store.set("lt-name", certName); $("#certBox").innerHTML = certSVG(d, certName); });
  $("#certSvg").addEventListener("click", () => download("sertifikat.svg", certSVG(d, certName), "image/svg+xml"));
  $("#certPrint").addEventListener("click", () => {
    const w = open("", "_blank"); if (!w) return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Sertifikat</title><style>@page{size:landscape;margin:0}body{margin:0}svg{width:100%;height:auto}</style>${certSVG(d, certName)}`);
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  });
}
genRender(); conRender(); certRender();

/* ---------- X. Tajriba-sinov natijalari ---------- */
(function results() {
  const TG = "var(--lapis)", NG = "var(--saffron)";
  $("#kpis").innerHTML = [
    { v: "62,8%", l: "TG yakuniy o‘rtacha", s: "boshida 44,4% · o‘sish +18,4", c: TG },
    { v: "49,8%", l: "NG yakuniy o‘rtacha", s: "boshida 44,3% · o‘sish +5,5", c: NG },
    { v: "+13,0", l: "foiz punkt — pedagogik samaradorlik", s: "S = 62,8 − 49,8" },
    { v: "5,16", l: "t empirik  >  t kritik 2,01", s: "p < 0,001 · farq ishonchli" },
  ].map(k => `<div class="kpi">${k.c ? `<i class="kpi__dot" style="background:${k.c}"></i>` : ""}<b>${k.v}</b><span>${k.l}</span><small>${k.s}</small></div>`).join("");

  /* dumbbell: 40–70% oralig‘i (nuqtali grafik — o‘q noldan boshlanmasligi joiz) */
  const LO = 40, HI = 70, X = v => ((v - LO) / (HI - LO)) * 100;
  const rows = [...EXP.comps.map(r => ({ ...r, name: COMP[r.key].name, color: COMP[r.key].color })),
    { key: "avg", name: "O‘rtacha", base: EXP.avg.base, fin: EXP.avg.fin, avg: true }];
  const line = (r, g) => {
    const b = r.base[g], f = r.fin[g], d = f - b, who = g ? "NG" : "TG";
    return `<div class="dl dl--${who.toLowerCase()}" tabindex="0" data-a="${X(b)}" data-b="${X(f)}" style="--a:${X(b)}%;--b:${X(b)}%"
      data-tip="<b>${who} · ${r.name}</b>${fmt(b)}% → ${fmt(f)}%<em>+${fmt(d)}</em>" aria-label="${who}, ${r.name}: ${fmt(b)} dan ${fmt(f)} foizga, o‘sish ${fmt(d)}">
      <span class="dl__seg"></span><span class="dl__d0"></span><span class="dl__d1"></span><span class="dl__val">+${fmt(d)}</span></div>`;
  };
  const ticks = [40, 45, 50, 55, 60, 65, 70];
  $("#dumb").innerHTML = `
    <div class="drow drow--axis" aria-hidden="true"><span></span><div class="drow__plot">${ticks.map(t => `<span class="tick" style="left:${X(t)}%">${t}%</span>`).join("")}</div></div>
    ${rows.map(r => `<div class="drow${r.avg ? " drow--avg" : ""}">
      <div class="drow__lbl">${r.avg ? "" : `<i style="background:${r.color}"></i>`}${r.name}</div>
      <div class="drow__plot">${ticks.map(t => `<span class="grid" style="left:${X(t)}%"></span>`).join("")}${line(r, 0)}${line(r, 1)}</div>
    </div>`).join("")}`;
  $("#dumbTable").innerHTML = `<div class="tbl-scroll"><table>
    <thead><tr><th rowspan="2">Komponent</th><th colspan="3">Tajriba guruhi (TG)</th><th colspan="3">Nazorat guruhi (NG)</th><th rowspan="2">Yakuniy farq</th></tr>
    <tr><th>boshi</th><th>oxiri</th><th>o‘sish</th><th>boshi</th><th>oxiri</th><th>o‘sish</th></tr></thead>
    <tbody>${rows.map(r => `<tr${r.avg ? ' class="is-avg"' : ""}><th scope="row">${r.name}</th>
      <td>${fmt(r.base[0])}</td><td>${fmt(r.fin[0])}</td><td>+${fmt(r.fin[0] - r.base[0])}</td>
      <td>${fmt(r.base[1])}</td><td>${fmt(r.fin[1])}</td><td>+${fmt(r.fin[1] - r.base[1])}</td>
      <td><b>+${fmt(r.fin[0] - r.fin[1])}</b></td></tr>`).join("")}</tbody></table></div>
    <p class="muted small">Barcha qiymatlar foizda (100 foizlik shkala). O‘rtacha o‘sish dissertatsiyada: TG 18,4 · NG 5,5.</p>`;
  const grow = () => $$("#dumb .dl").forEach((el, i) => setTimeout(() => el.style.setProperty("--b", el.dataset.b + "%"), REDUCED ? 0 : 120 + i * 60));
  const gio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { grow(); gio.disconnect(); } }), { threshold: .35 });
  gio.observe($("#dumb"));

  const card = $("#dumbCard"), tip = $("#chTip");
  const showTip = el => {
    tip.innerHTML = el.dataset.tip; tip.hidden = false;
    const r = el.getBoundingClientRect(), c = card.getBoundingClientRect();
    const d1 = $(".dl__d1", el).getBoundingClientRect();
    tip.style.left = Math.min(c.width - tip.offsetWidth - 12, Math.max(12, d1.left - c.left - tip.offsetWidth / 2 + 6)) + "px";
    tip.style.top = (d1.top - c.top - tip.offsetHeight - 10) + "px";
  };
  $$("#dumb .dl").forEach(el => {
    el.addEventListener("mouseenter", () => showTip(el)); el.addEventListener("focus", () => showTip(el));
    el.addEventListener("mouseleave", () => tip.hidden = true); el.addEventListener("blur", () => tip.hidden = true);
  });
  $$("[data-view]", card).forEach(b => b.addEventListener("click", () => {
    const tbl = b.dataset.view === "table";
    $$("[data-view]", card).forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#dumb").hidden = tbl; $("#dumbTable").hidden = !tbl; $(".ch-legend", card).hidden = tbl; tip.hidden = true;
  }));

  /* daraja taqsimoti — 100% to‘plangan ustun */
  const LV = ["Past", "O‘rta", "Yuqori"];
  const stack = (who, arr, n) => `<div class="stk">
    <div class="stk__lbl"><i style="background:${who === "TG" ? TG : NG}"></i><b>${who}</b><small>${n} talaba</small></div>
    <div class="stk__bar">${arr.map((v, i) => { const p = v / n * 100; return `<span class="stk__seg stk__seg--${i + 1}" style="--w:${p}%" tabindex="0"
      title="${who} · ${LV[i]}: ${v} talaba (${Math.round(p)}%)" aria-label="${who}, ${LV[i]}: ${v} talaba, ${Math.round(p)} foiz">${p >= 14 ? `<em>${v}</em><small>${Math.round(p)}%</small>` : ""}</span>`; }).join("")}</div>
  </div>`;
  $("#levels").innerHTML = stack("TG", EXP.levels.tg, EXP.n.tg) + stack("NG", EXP.levels.ng, EXP.n.ng);
  $("#levelsNote").innerHTML = `TG: yuqori <b>6 (24%)</b>, o‘rta 18 (72%), past <b>1 (4%)</b>. NG: yuqori 1 (4%), o‘rta 17 (68%), past <b>7 (28%)</b>. Past darajadagilar TG’da 7 baravar kam.`;

  /* t-mezon shkalasi 0–6 */
  const T = v => v / 6 * 100;
  $("#tline").innerHTML = `
    <div class="tl__track" role="img" aria-label="t empirik 5,16 kritik qiymat 2,01 dan katta">
      <span class="tl__zone" style="left:${T(EXP.t.krit)}%"><em>ahamiyatli farq zonasi</em></span>
      ${[0, 1, 2, 3, 4, 5, 6].map(v => `<span class="tl__tick" style="left:${T(v)}%">${v}</span>`).join("")}
      <span class="tl__mk tl__mk--k" style="left:${T(EXP.t.krit)}%"><b>t<sub>krit</sub> 2,01</b></span>
      <span class="tl__mk tl__mk--e" style="left:${T(EXP.t.emp)}%"><b>t<sub>emp</sub> 5,16</b></span>
    </div>`;
})();

/* ---------- Adabiyotlar ---------- */
$("#biblio").innerHTML = BIBLIO.map((b, i) => `<li data-g="${b.g}" data-n="${String(i + 1).padStart(2, "0")}">${b.t}</li>`).join("");
$$("[data-bg]").forEach(b => b.addEventListener("click", () => {
  $$("[data-bg]").forEach(x => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); });
  $$("#biblio li").forEach(li => li.hidden = b.dataset.bg !== "all" && li.dataset.g !== b.dataset.bg);
}));

/* hero "O‘zimni baholash" → lab diag tab */
$$('a[href="#diagnostika"]').forEach(a => a.addEventListener("click", () => selectLab($("#lt-diag"))));
})();
