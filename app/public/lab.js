// Claude Video Maker v2 - Styles Lab (looks, mixer, subject palettes) and Film Styles (99 Lemo-Opuscar film styles + Film Builder).
// Looks = design tokens (colours, shape, type) with live 9:16 frame previews. Film styles = how the film moves/sounds/looks as a medium.
import { themeVars, mixTokens, applySubject, subjectPalette, ILLUSTRATIONS, rgb, lum, sameColor, mixHex } from "./theme.js";

let X = null;
export const initLab = (ctx) => { X = ctx; };
const E = (s) => X.esc(s);
const looks = () => X.S.looks || [];
const subjects = () => X.S.subjects || [];
export const lookById = (id) => looks().find((l) => l.id === id);
export const subjById = (id) => subjects().find((s) => s.id === id) || null;
export const effective = (baseId, subjectId) => { const l = lookById(baseId); if (!l) return null; const s = subjById(subjectId); return s ? applySubject(l, s) : l; };
export const filmById = (id) => (X.S.film || []).find((f) => f.id === id) || (X.S.library.filmCombos || []).find((f) => f.id === id) || null;
const REPO_RAW = "https://raw.githubusercontent.com/lemomo-ai/lemo-opuscar/main/styles/";
const GALLERY = "https://lemomo-ai.github.io/lemo-opuscar/styles/";

// ---------------------------------------------------------------- look helpers
const hue = (hex) => { const c = rgb(hex); if (!c) return -1; const r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.12) return -1; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
const FAMILIES = [["red", "#E5372B", (h) => h >= 345 || h < 15], ["orange", "#F2530F", (h) => h >= 15 && h < 42], ["yellow", "#F5B800", (h) => h >= 42 && h < 70], ["green", "#22B35E", (h) => h >= 70 && h < 165], ["teal", "#14A9B8", (h) => h >= 165 && h < 200], ["blue", "#2F6BFF", (h) => h >= 200 && h < 255], ["purple", "#7B4DFF", (h) => h >= 255 && h < 300], ["pink", "#E0338F", (h) => h >= 300 && h < 345]];
const familyOf = (l) => { const h = hue(l.accent); if (h < 0) return "neutral"; return (FAMILIES.find((f) => f[2](h)) || [])[0] || "neutral"; };
const shapeTags = (l) => { const t = []; if (l.shadow && l.shadow.blur === 0 && (l.shadow.x || l.shadow.y)) t.push("hard shadow"); else if (l.shadow) t.push("soft shadow"); if (l.glow) t.push("glow"); if (l.radius === 0) t.push("sharp"); else if (l.radius >= 16) t.push("rounded"); if (l.bw >= 3) t.push("thick border"); else if (l.bw === 0) t.push("borderless"); return t; };
const fontKind = (l) => /mono|code|terminal|courier/i.test(l.head + " " + l.body) ? "mono" : /serif|playfair|cormorant|georgia|times|fraunces|lora|merri|dm serif|abril|bodoni/i.test(l.head) && !/sans/i.test(l.head) ? "serif" : "sans";
const swatches = (l, n = 6) => [l.bg, l.surface, l.text, l.accent, l.accent2, l.accent3].slice(0, n).map((c) => `<i style="background:${c}" title="${c}"></i>`).join("");
const inlineVars = (t) => Object.entries(themeVars(t)).map(([k, v]) => `${k}:${String(v).replace(/"/g, "'")}`).join(";") + ";--shadow:calc(var(--sx)*var(--u)) calc(var(--sy)*var(--u)) calc(var(--sb)*var(--u)) calc(var(--ss)*var(--u)) var(--shadowc);--bwpx:calc(var(--bw)*var(--u));--radiuspx:calc(var(--radius)*var(--u))";

// ---------------------------------------------------------------- the live preview: one 9:16 video frame drawn with the look's tokens
// opts: kicker, head, sub, caption, n ("02/08"), lower (lower-third text)
export function frameMock(t, o = {}) {
  return `<div class="fm"><div class="fmi" style="${inlineVars(t)};--u:calc(100cqw/1080)">
    <div class="fm-top"><span class="fm-logo">UDDHAR</span><span class="fm-n">${E(o.n || "02 / 08")}</span></div>
    <div class="fm-bar"><i></i></div>
    <div class="fm-kick">${E(o.kicker || "STEP 01")}</div>
    <div class="fm-h">${o.head ? E(o.head) : "Learn DSA<br>the smart way"}</div>
    <div class="fm-card"><b>${E(o.lower || "Arrays & Lists")}</b><span>${E(o.sub || "শুরুটা এখান থেকেই")}</span></div>
    <div class="fm-chips"><span class="a">Free</span><span class="b">Live</span></div>
    <div class="fm-art"><i></i><i></i><i></i></div>
    <div class="fm-cap"><span>${E(o.caption || "ডেটা স্ট্রাকচার ধাপে ধাপে শিখুন")}</span></div>
  </div></div>`;
}
export const lookMini = (t) => `<span class="lmini" style="background:${t.bg};color:${t.text};border:${Math.min(2, t.bw || 0)}px solid ${t.border};border-radius:${Math.min(8, t.radius || 0)}px;font-family:'${t.head}',sans-serif;font-weight:${t.headWeight}"><b style="background:${t.accent};color:${t.onAccent}">Aa</b>${E(t.name || "")}</span>`;

// ---------------------------------------------------------------- filters (gallery + picker)
const F = { q: "", mode: "", group: "", fam: "", shape: "", font: "", subject: "" };
const LF0 = () => ({ q: "", mode: "", group: "", fam: "", shape: "", font: "" });
const filterLooks = (f = F) => {
  const q = f.q.trim().toLowerCase();
  return looks().filter((l) => {
    if (q && !(l.name + " " + l.group + " " + (l.vibe || "") + " " + l.head + " " + l.body + " " + shapeTags(l).join(" ")).toLowerCase().includes(q)) return false;
    if (f.mode && l.mode !== f.mode) return false; if (f.group && l.group !== f.group) return false;
    if (f.fam && familyOf(l) !== f.fam) return false; if (f.shape && !shapeTags(l).includes(f.shape)) return false; if (f.font && fontKind(l) !== f.font) return false;
    return true;
  });
};
const groups = () => [...new Set(looks().map((l) => l.group))];
function filterBar(f, act) {
  const chip = (k, v, label, on) => `<button class="tc ${on ? "on" : ""}" data-act="${act}" data-k="${k}" data-v="${v}">${label}</button>`;
  return `<div class="lfilters"><input type="search" class="lf-q" placeholder="Search a look: neon, serif, rounded, dark…" value="${E(f.q)}">
    <div class="frow"><span class="flabel">Mode</span>${chip("mode", "", "All", !f.mode)}${chip("mode", "light", "Light", f.mode === "light")}${chip("mode", "dark", "Dark", f.mode === "dark")}</div>
    <div class="frow"><span class="flabel">Group</span>${chip("group", "", "All", !f.group)}${groups().map((g) => chip("group", g, E(g), f.group === g)).join("")}</div>
    <div class="frow"><span class="flabel">Palette</span>${chip("fam", "", "Any", !f.fam)}${FAMILIES.map(([n, c]) => `<button class="tc fam ${f.fam === n ? "on" : ""}" data-act="${act}" data-k="fam" data-v="${n}" title="${n}"><i style="background:${c}"></i></button>`).join("")}${chip("fam", "neutral", "mono", f.fam === "neutral")}</div>
    <div class="frow"><span class="flabel">Shape</span>${chip("shape", "", "Any", !f.shape)}${["hard shadow", "soft shadow", "glow", "sharp", "rounded", "thick border", "borderless"].map((s) => chip("shape", s, s, f.shape === s)).join("")}</div>
    <div class="frow"><span class="flabel">Type</span>${chip("font", "", "Any", !f.font)}${["sans", "serif", "mono"].map((s) => chip("font", s, s, f.font === s)).join("")}</div></div>`;
}
const subjectBar = (act, cur) => `<div class="frow subjrow"><span class="flabel">Preview with subject</span><button class="tc ${cur ? "" : "on"}" data-act="${act}" data-v="">None</button>${subjects().map((s) => `<button class="tc subj ${cur === s.id ? "on" : ""}" data-act="${act}" data-v="${s.id}"><i style="background:${s.accent}"></i>${E(s.short)}</button>`).join("")}</div>`;

function lookCard(l, subjectId, opts = {}) {
  const t = subjectId ? effective(l.id, subjectId) : l;
  return `<div class="lcard ${opts.on ? "on" : ""}" data-act="${opts.act || "lookdetail"}" data-id="${E(l.id)}">
    <div class="lpwrap">${frameMock(t, { kicker: (l.name || "").toUpperCase().slice(0, 18) })}</div>
    <div class="lmeta"><b>${E(l.name)}</b><span class="muted xs">${E(l.group)} · ${l.mode}${l.custom ? " · mix" : ""}</span><div class="swa">${swatches(t)}</div><div class="muted xs">${E(t.head)} · ${E(t.body)}</div></div>
    ${opts.actions === false ? "" : `<div class="acts"><button class="btn sm pri" data-act="uselook" data-id="${E(l.id)}">Use</button><button class="btn sm" data-act="mixfrom" data-id="${E(l.id)}">Mix…</button></div>`}</div>`;
}

// ---------------------------------------------------------------- STYLES LAB
let LAB = { tab: "gallery" };
export function renderLab(top, view, sub) {
  if (["gallery", "mix", "subjects"].includes(sub)) LAB.tab = sub;
  top.innerHTML = `<div class="grow"><h1>Styles Lab</h1><div class="muted sm">${looks().length} looks with live 9:16 frame previews. A look sets the colours, shape and typography of the reel; mix parts of several looks, or lay a subject colour over any of them.</div></div>`;
  view.innerHTML = `<div class="seg" style="margin-bottom:16px">${[["gallery", "Looks"], ["mix", "Mixer"], ["subjects", "Subject colours"]].map(([k, l]) => `<button class="${LAB.tab === k ? "on o" : ""}" data-act="labtab" data-v="${k}">${l}</button>`).join("")}</div><div id="labpane"></div>`;
  paintLab();
}
function paintLab() { const el = document.getElementById("labpane"); if (!el) return; if (LAB.tab === "gallery") paintGallery(el); else if (LAB.tab === "mix") paintMixer(el); else paintSubjects(el); }
function paintGallery(el) {
  const list = filterLooks();
  el.innerHTML = `${filterBar(F, "lfset")}${subjectBar("lsubj", F.subject)}<div class="row wrap" style="margin:10px 0"><span class="muted sm"><b id="lcount">${list.length}</b> of ${looks().length} looks</span><button class="btn sm ghost" data-act="lfreset">Reset filters</button><button class="btn sm" data-act="aiopen">${X.ic("star")} Generate a look with Claude…</button></div>
    <div class="lgrid" id="lgrid">${list.map((l) => lookCard(l, F.subject)).join("") || `<div class="muted">No look matches these filters.</div>`}</div>`;
  bindQ(F, () => paintGrid());
}
function paintGrid() { const g = document.getElementById("lgrid"); if (!g) return; const list = filterLooks(); g.innerHTML = list.map((l) => lookCard(l, F.subject)).join("") || `<div class="muted">No look matches these filters.</div>`; const c = document.getElementById("lcount"); if (c) c.textContent = list.length; }
function bindQ(f, redraw) { document.querySelectorAll(".lf-q").forEach((q) => (q.oninput = (e) => { f.q = e.target.value; redraw(); })); }

// mixer
let MX = { palette: "uddhar-guidebook", design: "neobrutalist", type: "uddhar-guidebook", illustration: "uddhar-hero", subject: "", name: "", editId: "" };
const mixOf = () => { const P = lookById(MX.palette), D = lookById(MX.design), T = lookById(MX.type); if (!P || !D || !T) return null; let t = mixTokens({ palette: P, design: D, type: T }); t.name = MX.name || `${P.name} + ${D.name} + ${T.name}`; t.id = MX.editId || "mix-preview"; if (MX.subject) t = applySubject(t, subjById(MX.subject)); return t; };
const SLOTS = [["palette", "Colour palette", "background, cards, text, accents"], ["design", "Design style", "borders, corner radius, shadows, glow"], ["type", "Typography", "heading + body fonts, weight, case"]];
function slotCard(k, label, hint) {
  const l = lookById(MX[k]); if (!l) return "";
  const body = k === "palette" ? `<div class="swa big">${swatches(l, 6)}</div>` : k === "design" ? `<div class="dshape" style="background:${l.surface};border:${Math.max(1, l.bw)}px solid ${l.border};border-radius:${Math.min(l.radius, 22)}px;box-shadow:${l.shadow ? `${Math.min(l.shadow.x, 8)}px ${Math.min(l.shadow.y, 8)}px ${Math.min(l.shadow.blur, 14)}px ${l.shadow.color}` : "none"}"></div><span class="muted xs">${shapeTags(l).join(" · ") || "plain"}</span>` : `<div class="tsamp" style="font-family:'${l.head}',sans-serif;font-weight:${l.headWeight};text-transform:${l.headTransform || "none"}">Aa আ Heading</div><div class="muted xs">${E(l.head)} + ${E(l.body)}</div>`;
  return `<div class="slot glass"><div class="muted xs">${label}</div><b>${E(l.name)}</b>${body}<div class="muted xs">${hint}</div><div class="acts"><button class="btn sm" data-act="pickslot" data-k="${k}">Change…</button><button class="btn sm ghost" data-act="slotsame" data-k="${k}">= palette</button></div></div>`;
}
function paintMixer(el) {
  const t = mixOf(); const mixes = looks().filter((l) => l.custom); const ill = ILLUSTRATIONS.find((i) => i.id === MX.illustration);
  el.innerHTML = `<div class="mixgrid"><div class="col"><p class="muted sm" style="margin:0">Colours from one look, shape from another, typography from a third; add an illustration style and (optionally) a subject colour. The preview updates instantly. Saved mixes also appear in Carousel Studio and the Resource Hub.</p>
    <div class="slots">${SLOTS.map(([k, l, h]) => slotCard(k, l, h)).join("")}<div class="slot glass"><div class="muted xs">Illustration style</div><b>${E(ill?.name || "")}</b><div class="muted sm" style="min-height:54px">${E(ill?.vibe || "")}</div><select id="mx-ill">${ILLUSTRATIONS.map((i) => `<option value="${i.id}" ${i.id === MX.illustration ? "selected" : ""}>${E(i.name)}</option>`).join("")}</select></div></div>
    ${subjectBar("mxsubj", MX.subject)}<div class="field"><label>Name of this mix</label><input type="text" id="mx-name" value="${E(MX.name)}" placeholder="${E(t?.name || "")}"></div>
    <div class="row wrap"><button class="btn pri" data-act="mxsave">${MX.editId ? "Update mix" : "Save mix"}</button><button class="btn" data-act="mxuse">Save + use in a project…</button><button class="btn ghost" data-act="mxrandom">Surprise me</button>${MX.editId ? `<button class="btn ghost" data-act="mxnew">New mix</button>` : ""}</div></div>
    <div class="col"><div class="lpbig">${t ? frameMock(t, { kicker: "MIX PREVIEW" }) : ""}</div><div class="swa big">${t ? swatches(t, 6) : ""}</div><div class="muted xs">${t ? `${E(t.head)} · ${E(t.body)} · ${shapeTags(t).join(" · ")}` : ""}</div></div></div>
    <h3 style="margin:26px 0 10px">My mixes (${mixes.length})</h3><div class="lgrid">${mixes.map((l) => `<div class="lcard"><div class="lpwrap" data-act="lookdetail" data-id="${E(l.id)}">${frameMock(l, { kicker: l.name.slice(0, 16).toUpperCase() })}</div><div class="lmeta"><b>${E(l.name)}</b><span class="muted xs">${E(Object.values(l.mix || {}).join(" + "))}</span></div><div class="acts"><button class="btn sm pri" data-act="uselook" data-id="${E(l.id)}">Use</button><button class="btn sm" data-act="mxedit" data-id="${E(l.id)}">Edit</button><button class="btn sm danger" data-act="mxdel" data-id="${E(l.id)}">${X.ic("trash")}</button></div></div>`).join("") || `<div class="muted sm">Nothing saved yet.</div>`}</div>`;
  const sel = document.getElementById("mx-ill"); if (sel) sel.onchange = () => { MX.illustration = sel.value; paintMixer(el); };
  const nm = document.getElementById("mx-name"); if (nm) nm.oninput = () => { MX.name = nm.value; };
}
async function saveMix() {
  const t = mixOf(); if (!t) return null; const ill = ILLUSTRATIONS.find((i) => i.id === MX.illustration);
  const id = MX.editId || "mix-" + Math.random().toString(36).slice(2, 8);
  const P = lookById(MX.palette), D = lookById(MX.design), T = lookById(MX.type);
  const base = mixTokens({ palette: P, design: D, type: T }); const name = (MX.name || "").trim() || `${P.name} + ${D.name} + ${T.name}`;
  const mix = { ...base, id, name, group: "My mixes", custom: true, mix: { palette: MX.palette, design: MX.design, type: MX.type }, illustration: MX.illustration, vibe: `Colours of ${P.name}, shape of ${D.name}, type of ${T.name}. Illustration: ${ill?.name || "none"}.` };
  await X.api("/api/mixes", "PUT", { mixes: [...looks().filter((l) => l.custom && l.id !== id), mix] }); MX.editId = id; MX.name = name; return id;
}
// subject palettes
let SUBJ_BASE = "uddhar-guidebook";
function paintSubjects(el) {
  const subs = subjects(), base = lookById(SUBJ_BASE) || looks()[0];
  el.innerHTML = `<p class="muted sm">Each subject has its own colour identity (from the book covers). Choose a subject in a project and its palette is laid over <b>any</b> look: accents change, structure stays. Edit the colours here.</p>
    <div class="row wrap" style="margin:10px 0 16px"><span class="flabel">Preview on</span><select id="sb-base" style="width:auto">${looks().map((l) => `<option value="${E(l.id)}" ${l.id === base.id ? "selected" : ""}>${E(l.name)}</option>`).join("")}</select><button class="btn sm ghost" data-act="subjreset">Reset to Uddhar defaults</button></div>
    <div class="lgrid subjgrid">${subs.map((s, i) => { const p = subjectPalette(s); const t = applySubject(base, s); return `<div class="lcard"><div class="lpwrap">${frameMock(t, { kicker: s.short, head: s.name })}</div><div class="lmeta"><b>${E(s.name)}</b><div class="swa big">${[p.accent, p.accentDark, p.soft, p.tint, p.deep, p.highlight].map((c) => `<i style="background:${c}" title="${c}"></i>`).join("")}</div><div class="row wrap" style="gap:10px"><label class="cpick">Accent <input type="color" data-subj="${i}" data-f="accent" value="${p.accent}"></label><label class="cpick">Deep <input type="color" data-subj="${i}" data-f="deep" value="${p.deep}"></label></div></div></div>`; }).join("")}</div>`;
  const b = document.getElementById("sb-base"); if (b) b.onchange = () => { SUBJ_BASE = b.value; paintSubjects(el); };
  el.querySelectorAll("[data-subj]").forEach((inp) => (inp.onchange = async () => { const list = subjects().map((s) => ({ ...s })); list[+inp.dataset.subj][inp.dataset.f] = inp.value; delete list[+inp.dataset.subj].accentDark; await X.api("/api/subjects", "PUT", { subjects: list }); await X.refresh(); paintSubjects(el); }));
}

// ---------------------------------------------------------------- pickers + detail
let PK = { f: LF0(), cb: null, current: "" };
export function openLookPicker({ title = "Choose a look", current = "", subject = "", onPick }) { PK = { f: LF0(), cb: onPick, current, subject }; X.modal(`<div class="row sp"><h2>${E(title)}</h2><button class="btn sm ghost" data-act="closeModal">${X.ic("x")}</button></div><div id="pkbody"></div>`, "wide pk"); paintPicker(); }
function paintPicker(keep) {
  const body = document.getElementById("pkbody"); if (!body) return; const list = filterLooks(PK.f);
  const grid = list.map((l) => lookCard(l, PK.subject, { act: "pickpick", on: l.id === PK.current, actions: false })).join("") || `<div class="muted">No look matches.</div>`;
  if (keep && document.getElementById("pkgrid")) { document.getElementById("pkgrid").innerHTML = grid; return; }
  body.innerHTML = `${filterBar(PK.f, "pkset")}<div class="lgrid pkgrid" id="pkgrid">${grid}</div>`; bindQ(PK.f, () => paintPicker(true));
}
function lookDetail(id) {
  const l = lookById(id); if (!l) return; const t = F.subject ? effective(id, F.subject) : l;
  X.modal(`<div class="col"><div class="lpbig">${frameMock(t, { kicker: l.name.toUpperCase().slice(0, 20) })}</div></div><div class="col" style="min-width:0"><div class="row sp"><h2>${E(l.name)}</h2><button class="btn sm ghost" data-act="closeModal">${X.ic("x")}</button></div><div class="muted sm">${E(l.group)} · ${l.mode} · ${shapeTags(l).join(", ") || "plain"}</div><p class="sm">${E(l.vibe || "")}</p><div class="swa big">${swatches(t, 6)}</div>
    <table class="ftable"><tr><td class="muted">Background / cards</td><td>${t.bg} / ${t.surface}</td></tr><tr><td class="muted">Text / muted</td><td>${t.text} / ${t.muted}</td></tr><tr><td class="muted">Accents</td><td>${t.accent} · ${t.accent2} · ${t.accent3}</td></tr><tr><td class="muted">Border / radius</td><td>${t.bw}px ${t.border} / ${t.radius}px</td></tr><tr><td class="muted">Shadow</td><td>${t.shadow ? `${t.shadow.x}px ${t.shadow.y}px ${t.shadow.blur}px ${t.shadow.color}` : "none"}</td></tr><tr><td class="muted">Fonts</td><td>${E(t.head)} ${t.headWeight} / ${E(t.body)} ${t.bodyWeight}</td></tr></table>
    <div class="muted xs" style="margin-top:6px">Take only part of it</div><div class="acts"><button class="btn sm" data-act="mixpart" data-id="${E(id)}" data-k="palette">Colours →</button><button class="btn sm" data-act="mixpart" data-id="${E(id)}" data-k="design">Shape →</button><button class="btn sm" data-act="mixpart" data-id="${E(id)}" data-k="type">Typography →</button></div>
    <div class="row wrap" style="margin-top:8px"><button class="btn pri" data-act="uselook" data-id="${E(id)}">Use in a project…</button><button class="btn" data-act="mixfrom" data-id="${E(id)}">Mix with others…</button></div></div>`, "wide");
}

// ---------------------------------------------------------------- the Look pane inside a project
export function lookPane(P) {
  const base = P.look?.base || "", t = base ? effective(base, P.look?.subject) : null, l = lookById(base);
  const quick = ["uddhar-light", "uddhar-dark", "uddhar-guidebook", "uddhar-dm-geo", "uddhar-carstyle3", "neobrutalist", "swiss", "bento", "dark-neon", "glassmorphism", "soft-modern", "luxury"].map(lookById).filter(Boolean);
  const mixes = looks().filter((x) => x.custom);
  return `<h2>Look &amp; subject colour</h2><p class="lead">The colour theme of this reel, applied on top of the style. Pick a look, then a subject: its colours are laid over the look. The preview is a 9:16 frame; the same tokens are handed to Claude as a CSS file.</p>
  <div class="lookpane"><div class="lookbig">${t ? frameMock(t, { kicker: (l?.name || "").toUpperCase().slice(0, 22) }) : `<div class="fm empty muted">No look chosen<br><span class="sm">The style's own colours are used</span></div>`}</div>
  <div class="col" style="min-width:0"><div><div class="muted xs">Current look</div><h3 style="margin:2px 0">${E(l?.name || "None (style's own colours)")}</h3><div class="muted sm">${E(l?.vibe || "")}</div>${t ? `<div class="swa big" style="margin-top:8px">${swatches(t, 6)}</div>` : ""}</div>
    <div class="row wrap"><button class="btn pri" data-act="plook">Browse all ${looks().length} looks…</button><button class="btn" data-act="go" data-to="lab/mix">Mix a custom look</button>${base ? `<button class="btn ghost" data-act="plookclear">No look</button>` : ""}</div>
    <div><div class="muted xs" style="margin-bottom:6px">One-click looks</div><div class="quicklooks">${quick.map((q) => `<button class="ql ${q.id === base ? "on" : ""}" data-act="psetlook" data-id="${E(q.id)}" title="${E(q.name)}">${lookMini(q)}</button>`).join("")}${mixes.map((q) => `<button class="ql ${q.id === base ? "on" : ""}" data-act="psetlook" data-id="${E(q.id)}">${lookMini(q)}</button>`).join("")}</div></div>
    <div><div class="muted xs" style="margin-bottom:6px">Subject colour (laid over the look)</div><div class="subjchips"><button class="tc ${P.look?.subject ? "" : "on"}" data-act="psubject" data-v="">No subject</button>${subjects().map((s) => `<button class="tc subj ${P.look?.subject === s.id ? "on" : ""}" data-act="psubject" data-v="${s.id}"><i style="background:${s.accent}"></i><i style="background:${s.deep}"></i>${E(s.short)}</button>`).join("")}</div></div>
    <div class="field"><label>Illustration style</label><select id="p-ill"><option value="">Follow the style / content</option>${ILLUSTRATIONS.map((i) => `<option value="${i.id}" ${P.look?.illustration === i.id ? "selected" : ""}>${E(i.name)}</option>`).join("")}</select></div></div></div>`;
}
export function bindLookPane(P, saved) { const s = document.getElementById("p-ill"); if (s) s.onchange = () => { P.look = P.look || {}; P.look.illustration = s.value; saved(); }; }

// ---------------------------------------------------------------- FILM STYLES (Lemo-Opuscar) + Film Builder
const FF = { q: "", cat: "", only: "" };
const filmList = (mine = true) => [...(mine ? (X.S.library.filmCombos || []).map((c) => ({ ...c, kind: "film", group: "My combos", combo: true })) : []), ...(X.S.film || [])];
const filmMatch = (f, q = FF) => { const s = q.q.trim().toLowerCase(); if (s && !`${f.name} ${f.cn || ""} ${f.group} ${f.rules || ""} ${f.line || ""} ${(f.uses || []).join(" ")} ${f.slug || ""}`.toLowerCase().includes(s)) return false; if (q.cat && f.group !== q.cat) return false; if (q.only === "combo" && !f.combo) return false; return true; };
export function filmCard(f, opts = {}) {
  const poster = f.combo ? "" : `<img src="${REPO_RAW}${f.slug}/poster.jpg" loading="lazy" alt="" onerror="this.remove()">`;
  const base = f.combo ? (X.S.film || []).find((x) => x.slug === f.base) : null;
  return `<div class="fcard glass ${opts.on ? "on" : ""}" data-act="${opts.act || "filmdetail"}" data-id="${E(f.id)}"><div class="fthumb">${poster}<span class="fgroup">${E(f.group)}</span>${(f.needs || []).length ? `<span class="fneeds" title="needs an image generator">✦</span>` : ""}${f.combo ? `<span class="fcombo">combo</span>` : ""}</div>
    <div class="fmeta"><b>${E(f.name)}</b>${f.cn && !f.combo ? `<span class="muted xs" style="text-transform:none;letter-spacing:0">${E(f.cn)}</span>` : ""}<span class="muted sm">${E((f.combo ? `Base: ${base?.name || f.base}${Object.entries(f.borrow || {}).filter(([, v]) => v).map(([k, v]) => ` · ${k}: ${(X.S.film.find((x) => x.slug === v) || {}).name || v}`).join("")}` : f.rules || "").slice(0, 150))}</span></div>
    ${opts.actions === false ? "" : `<div class="acts"><button class="btn sm pri" data-act="usefilm" data-id="${E(f.id)}">Use</button>${f.combo ? `<button class="btn sm" data-act="fbedit" data-id="${E(f.id)}">Edit</button>` : `<button class="btn sm" data-act="fbfrom" data-id="${E(f.id)}">Combine…</button>`}</div>`}</div>`;
}
const cats = () => X.S.filmCats || [];
function filmFilterBar(f, act) {
  const chip = (k, v, label, on) => `<button class="tc ${on ? "on" : ""}" data-act="${act}" data-k="${k}" data-v="${v}">${label}</button>`;
  return `<div class="lfilters"><input type="search" class="lf-q" placeholder="Search 99 film styles: whiteboard, news, neon, paper, 3D, data map…" value="${E(f.q)}"><div class="frow"><span class="flabel">Category</span>${chip("cat", "", "All", !f.cat)}${(X.S.library.filmCombos || []).length ? chip("cat", "My combos", "My combos", f.cat === "My combos") : ""}${cats().map((c) => chip("cat", c, E(c), f.cat === c)).join("")}</div></div>`;
}
let FILM = { tab: "browse" };
export function renderFilm(top, view, sub) {
  if (["browse", "builder"].includes(sub)) FILM.tab = sub;
  const lm = X.S.env?.lemo || {};
  top.innerHTML = `<div class="grow"><h1>Film Styles</h1><div class="muted sm">${(X.S.film || []).length} code-rendered film styles from Lemo-Opuscar. Browse them, or combine several into your own in the Builder.</div></div><span class="chip ${lm.ready ? (lm.deps ? "exported" : "generated") : ""}">${lm.ready ? (lm.deps ? "Engine ready" : "Engine found · tools not installed") : "Engine not found"}</span>`;
  view.innerHTML = `<div class="seg" style="margin-bottom:16px">${[["browse", "Browse"], ["builder", "Film Builder"]].map(([k, l]) => `<button class="${FILM.tab === k ? "on o" : ""}" data-act="filmtab" data-v="${k}">${l}</button>`).join("")}</div><div id="filmpane"></div>`;
  paintFilm();
}
function paintFilm() { const el = document.getElementById("filmpane"); if (!el) return; if (FILM.tab === "browse") paintFilmBrowse(el); else paintBuilder(el); }
const filmGridHtml = (list, opts) => list.map((f) => filmCard(f, opts)).join("") || `<div class="muted">No film style matches.</div>`;
function paintFilmBrowse(el) {
  const list = filmList().filter((f) => filmMatch(f));
  el.innerHTML = `${filmFilterBar(FF, "ffset")}<div class="row wrap" style="margin:10px 0"><span class="muted sm"><b id="fcount">${list.length}</b> film styles · ✦ = needs an image generator you bring · posters load from GitHub</span></div><div class="fgrid" id="fgrid">${filmGridHtml(list)}</div>`;
  bindQ(FF, () => { const l = filmList().filter((f) => filmMatch(f)); document.getElementById("fgrid").innerHTML = filmGridHtml(l); document.getElementById("fcount").textContent = l.length; });
}
export function openFilmPicker({ title = "Choose a film style", current = "", allowNone = false, onPick }) {
  window._fpk = { cb: onPick }; FP = { q: "", cat: "", only: "" };
  X.modal(`<div class="row sp"><h2>${E(title)}</h2><button class="btn sm ghost" data-act="closeModal">${X.ic("x")}</button></div><div id="fpbody"></div>`, "wide pk");
  paintFP(current, allowNone);
}
let FP = { q: "", cat: "", only: "" };
function paintFP(current, allowNone) { const b = document.getElementById("fpbody"); if (!b) return; const list = filmList(false).filter((f) => filmMatch(f, FP)); b.innerHTML = `${filmFilterBar(FP, "fpset")}${allowNone ? `<button class="btn sm" data-act="fppick" data-id="" style="margin:8px 0">No style (leave empty)</button>` : ""}<div class="fgrid" id="fpgrid">${filmGridHtml(list, { act: "fppick", actions: false })}</div>`; b.dataset.cur = current; bindQ(FP, () => { document.getElementById("fpgrid").innerHTML = filmGridHtml(filmList(false).filter((f) => filmMatch(f, FP)), { act: "fppick", actions: false }); }); }
function filmDetail(id) {
  const f = filmList().find((x) => x.id === id); if (!f) return; const lm = X.S.env?.lemo || {};
  X.modal(`<div class="col"><div class="fthumb big">${f.combo ? "" : `<img src="${REPO_RAW}${f.slug}/poster.jpg" alt="" onerror="this.remove()">`}</div></div><div class="col" style="min-width:0"><div class="row sp"><h2>${E(f.name)}</h2><button class="btn sm ghost" data-act="closeModal">${X.ic("x")}</button></div>
    <div class="muted sm">${E(f.group)}${f.cn && !f.combo ? " · " + E(f.cn) : ""}</div><p class="sm">${E(f.rules || "")}</p>${f.suits ? `<p class="muted sm">${E(f.suits)}</p>` : ""}${f.line ? `<div class="hint"><b>Demo film: ${E(f.film || "")}</b><br>${E(f.line)}</div>` : ""}
    ${(f.uses || []).length ? `<div class="row wrap" style="gap:6px">${f.uses.map((u) => `<span class="chip">${E(u)}</span>`).join("")}</div>` : ""}${(f.needs || []).length ? `<div class="warnbox w">✦ This style draws its characters with an image generator you bring (${E(f.needs.join(", "))}).</div>` : ""}
    <div class="muted sm">Spec on this PC: ${lm.ready ? "found" : "not found"} <span class="muted xs" style="text-transform:none;letter-spacing:0;word-break:break-all">${E(f.spec || "")}</span></div>
    <div class="row wrap" style="margin-top:8px"><button class="btn pri" data-act="usefilm" data-id="${E(f.id)}">Use in a project…</button>${f.combo ? `<button class="btn" data-act="fbedit" data-id="${E(f.id)}">Edit combo</button>` : `<button class="btn" data-act="fbfrom" data-id="${E(f.id)}">Combine with others…</button><button class="btn ghost" data-act="openurl" data-url="${GALLERY}${f.slug}/">Watch the demo film ↗</button>`}</div></div>`, "wide");
}

// Film Builder: one base film style + up to four aspects borrowed from other styles + notes. Saved to the library, usable like any style.
let FB = { base: "whiteboard", borrow: { motion: "", sound: "", type: "", color: "" }, name: "", notes: "", editId: "", ai: "", aiRes: null };
const ASPECTS = [["motion", "Motion & camera", "how things move, transitions, camera grammar"], ["sound", "Sound palette", "music instruments, foley, silence"], ["type", "Typography & captions", "title cards, subtitles, lettering"], ["color", "Colour & materials", "palette, textures, rendering"]];
const fnm = (slug) => (X.S.film || []).find((f) => f.slug === slug)?.name || slug;
function paintBuilder(el) {
  const base = (X.S.film || []).find((f) => f.slug === FB.base); const combos = X.S.library.filmCombos || [];
  const parts = [`<b>${E(base?.name || "")}</b> as the base`, ...ASPECTS.filter(([k]) => FB.borrow[k]).map(([k, l]) => `${l.split(" ")[0].toLowerCase()} of <b>${E(fnm(FB.borrow[k]))}</b>`)];
  el.innerHTML = `<div class="mixgrid"><div class="col"><p class="muted sm" style="margin:0">Pick one film style as the <b>base</b> (its essence stays), then borrow single aspects from other styles. The saved combo works like any style: choose it in a project, Claude reads the base STYLE.md and only the borrowed aspects of the others.</p>
    <div class="slot glass"><div class="muted xs">Base film style</div><b>${E(base?.name || "")}</b><div class="muted sm">${E((base?.rules || "").slice(0, 180))}</div><div class="acts"><button class="btn sm" data-act="fbpick" data-k="base">Change…</button></div></div>
    <div class="slots">${ASPECTS.map(([k, l, h]) => `<div class="slot glass"><div class="muted xs">${l}</div><b>${FB.borrow[k] ? E(fnm(FB.borrow[k])) : "— from the base —"}</b><div class="muted xs">${h}</div><div class="acts"><button class="btn sm" data-act="fbpick" data-k="${k}">Take from…</button>${FB.borrow[k] ? `<button class="btn sm ghost" data-act="fbclear" data-k="${k}">${X.ic("x")}</button>` : ""}</div></div>`).join("")}</div>
    <div class="field"><label>Extra direction (optional)</label><textarea id="fb-notes" rows="4" placeholder="e.g. slow and calm, long holds, no screen shake, captions bottom, Bangla first">${E(FB.notes)}</textarea></div>
    <div class="field"><label>Name</label><input type="text" id="fb-name" value="${E(FB.name)}" placeholder="${E(base?.name || "")} remix"></div>
    <div class="hint">Recipe: ${parts.join(" + ")}.</div>
    <div class="row wrap"><button class="btn pri" data-act="fbsave">${FB.editId ? "Update combo" : "Save combo"}</button><button class="btn" data-act="fbuse">Save + use in a project…</button><button class="btn ghost" data-act="fbrandom">Surprise me</button>${FB.editId ? `<button class="btn ghost" data-act="fbnew">New combo</button>` : ""}</div></div>
    <div class="col"><div class="glass pane col"><h3>${X.ic("star")} Describe it, Claude builds it</h3><p class="muted sm" style="margin:0">Write the video you imagine in your own words (Bangla or English). Claude picks the base film style and borrowed aspects and designs matching colours and fonts. Takes about a minute.</p>
      <textarea id="fb-ai" rows="5" placeholder="e.g. calm night-time explainer for Operating Systems, dark navy and teal, hand-drawn feel, soft piano, slow camera moves">${E(FB.ai)}</textarea><div class="row wrap"><button class="btn pri" data-act="fbai">Generate</button><span class="muted sm" id="fb-aistat"></span></div>
      ${FB.aiRes ? aiResult(FB.aiRes) : ""}</div></div></div>
    <h3 style="margin:26px 0 10px">My combos (${combos.length})</h3><div class="fgrid">${combos.map((c) => filmCard({ ...c, kind: "film", group: "My combos", combo: true })).join("") || `<div class="muted sm">Nothing saved yet.</div>`}</div>`;
  const n = document.getElementById("fb-notes"); if (n) n.oninput = () => { FB.notes = n.value; }; const nm = document.getElementById("fb-name"); if (nm) nm.oninput = () => { FB.name = nm.value; }; const ai = document.getElementById("fb-ai"); if (ai) ai.oninput = () => { FB.ai = ai.value; };
}
function aiResult(r) { const t = { ...r.look, id: "ai-preview", name: r.name }; return `<div class="hint"><b>${E(r.name)}</b><br>${E(r.why || "")}</div><div class="row wrap" style="align-items:flex-start"><div style="width:150px">${frameMock(t, { kicker: r.name.toUpperCase().slice(0, 16) })}</div><div class="col" style="flex:1;min-width:160px"><div class="swa big">${swatches(t, 6)}</div><div class="muted sm">${E(t.head)} · ${E(t.body)}</div><div class="muted sm">Film: <b>${E(fnm(r.film.base))}</b>${Object.entries(r.film.borrow || {}).map(([k, v]) => ` · ${k}: ${E(fnm(v))}`).join("")}</div><div class="muted sm">${E(r.film.notes || "")}</div></div></div><div class="row wrap"><button class="btn" data-act="aisavelook">Save look as mix</button><button class="btn" data-act="aisavefilm">Load recipe into builder</button><button class="btn pri" data-act="aiboth">Save both + use in a project…</button></div>`; }
async function saveCombo() {
  const base = (X.S.film || []).find((f) => f.slug === FB.base); const id = FB.editId || "combo-" + Math.random().toString(36).slice(2, 8);
  const c = { id, name: (FB.name || "").trim() || `${base?.name || "Film"} remix`, base: FB.base, borrow: { ...FB.borrow }, notes: FB.notes.trim(), createdAt: new Date().toISOString() };
  const list = [...(X.S.library.filmCombos || []).filter((x) => x.id !== id), c]; await X.api("/api/library", "PUT", { filmCombos: list }); FB.editId = id; FB.name = c.name; await X.refresh(); return id;
}
async function saveAiLook() { const r = FB.aiRes; const id = "mix-" + Math.random().toString(36).slice(2, 8); const mix = { ...r.look, id, name: r.name, group: "My mixes", custom: true, mix: {}, vibe: r.why || "Generated by Claude from a description." }; await X.api("/api/mixes", "PUT", { mixes: [...looks().filter((l) => l.custom), mix] }); await X.refresh(); return id; }

// ---------------------------------------------------------------- actions (merged into app.js `act`)
export const labActions = {
  labtab: (el) => { LAB.tab = el.dataset.v; X.go("lab/" + LAB.tab); },
  lfset: (el) => { F[el.dataset.k] = el.dataset.v; paintLab(); }, lfreset: () => { Object.assign(F, LF0()); paintLab(); }, lsubj: (el) => { F.subject = el.dataset.v; paintLab(); },
  pkset: (el) => { PK.f[el.dataset.k] = el.dataset.v; paintPicker(); },
  pickpick: (el) => { const id = el.dataset.id, cb = PK.cb; X.closeModal(); cb && cb(id); },
  lookdetail: (el) => lookDetail(el.dataset.id), uselook: (el) => X.useIn("look", el.dataset.id),
  mixfrom: (el) => { X.closeModal(); MX.palette = MX.design = MX.type = el.dataset.id; MX.editId = ""; LAB.tab = "mix"; X.go("lab/mix"); },
  mixpart: (el) => { X.closeModal(); MX[el.dataset.k] = el.dataset.id; LAB.tab = "mix"; X.go("lab/mix"); },
  pickslot: (el) => { const k = el.dataset.k; openLookPicker({ title: `Take the ${k === "palette" ? "colour palette" : k === "design" ? "design style" : "typography"} from…`, current: MX[k], onPick: (id) => { MX[k] = id; paintLab(); } }); },
  slotsame: (el) => { MX[el.dataset.k] = MX.palette; paintLab(); }, mxsubj: (el) => { MX.subject = el.dataset.v; paintLab(); },
  mxrandom: () => { const pick = (a) => a[Math.floor(Math.random() * a.length)].id; const L = looks().filter((l) => !l.custom); MX.palette = pick(L); MX.design = pick(L); MX.type = pick(L); MX.illustration = pick(ILLUSTRATIONS); paintLab(); },
  mxnew: () => { MX.editId = ""; MX.name = ""; paintLab(); },
  mxedit: (el) => { const l = lookById(el.dataset.id); if (!l) return; MX = { ...MX, ...(l.mix || {}), illustration: l.illustration || MX.illustration, subject: "", name: l.name, editId: l.id }; paintLab(); document.querySelector(".view")?.scrollTo({ top: 0, behavior: "smooth" }); },
  mxdel: async (el) => { if (!confirm("Delete this mix?")) return; await X.api("/api/mixes", "PUT", { mixes: looks().filter((l) => l.custom && l.id !== el.dataset.id) }); await X.refresh(); if (MX.editId === el.dataset.id) MX.editId = ""; paintLab(); },
  mxsave: async () => { const id = await saveMix(); if (id) { await X.refresh(); X.toast("Mix saved: it is now in the gallery, in projects and in Carousel Studio"); paintLab(); } },
  mxuse: async () => { const id = await saveMix(); if (id) { await X.refresh(); X.useIn("look", id); } },
  subjreset: async () => { if (!confirm("Reset all subject colours to the Uddhar defaults?")) return; await X.api("/api/subjects", "PUT", { reset: true }); await X.refresh(); paintLab(); },
  // project look pane
  plook: () => openLookPicker({ title: "Choose a look for this reel", current: X.P().look?.base, subject: X.P().look?.subject, onPick: (id) => X.setLook({ base: id }) }),
  psetlook: (el) => X.setLook({ base: el.dataset.id }), plookclear: () => X.setLook({ base: "", subject: "", illustration: "" }), psubject: (el) => X.setLook({ subject: el.dataset.v }),
  // film
  filmtab: (el) => { FILM.tab = el.dataset.v; X.go("film/" + FILM.tab); },
  ffset: (el) => { FF[el.dataset.k] = el.dataset.v; paintFilm(); }, fpset: (el) => { FP[el.dataset.k] = el.dataset.v; paintFP(document.getElementById("fpbody")?.dataset.cur || "", false); },
  fppick: (el) => { const cb = window._fpk?.cb; X.closeModal(); cb && cb(el.dataset.id); },
  filmdetail: (el) => filmDetail(el.dataset.id), usefilm: (el) => X.useIn("film", el.dataset.id), openurl: (el) => X.api("/api/openurl", "POST", { url: el.dataset.url }),
  fbfrom: (el) => { X.closeModal(); const f = filmById(el.dataset.id); FB = { ...FB, base: f.slug, borrow: { motion: "", sound: "", type: "", color: "" }, name: "", notes: "", editId: "" }; FILM.tab = "builder"; X.go("film/builder"); },
  fbedit: (el) => { X.closeModal(); const c = filmById(el.dataset.id); FB = { ...FB, base: c.base, borrow: { motion: "", sound: "", type: "", color: "", ...(c.borrow || {}) }, name: c.name, notes: c.notes || "", editId: c.id }; FILM.tab = "builder"; X.go("film/builder"); },
  fbpick: (el) => { const k = el.dataset.k; openFilmPicker({ title: k === "base" ? "Base film style" : `Take the ${k} from…`, onPick: (id) => { const f = filmById(id); if (!f || !f.slug) return; if (k === "base") FB.base = f.slug; else FB.borrow[k] = f.slug; paintFilm(); } }); },
  fbclear: (el) => { FB.borrow[el.dataset.k] = ""; paintFilm(); }, fbnew: () => { FB = { ...FB, borrow: { motion: "", sound: "", type: "", color: "" }, name: "", notes: "", editId: "" }; paintFilm(); },
  fbrandom: () => { const L = X.S.film; const pick = () => L[Math.floor(Math.random() * L.length)].slug; FB.base = pick(); FB.borrow = { motion: pick(), sound: pick(), type: "", color: pick() }; paintFilm(); },
  fbsave: async () => { await saveCombo(); X.toast("Combo saved: choose it in any project under Style"); paintFilm(); },
  fbuse: async () => { const id = await saveCombo(); X.useIn("film", id); },
  fbai: async () => { const txt = FB.ai.trim(); if (!txt) return X.toast("Describe the video first", true); const st = document.getElementById("fb-aistat"); if (st) st.textContent = "Claude is designing… about a minute."; try { FB.aiRes = await X.api("/api/ai/style", "POST", { prompt: txt }); paintFilm(); } catch (e) { if (st) st.textContent = "Failed: " + e.message; X.toast(e.message, true); } },
  aisavelook: async () => { await saveAiLook(); X.toast("Look saved to the Mixer / Looks"); },
  aisavefilm: () => { const r = FB.aiRes; FB = { ...FB, base: r.film.base, borrow: { motion: "", sound: "", type: "", color: "", ...(r.film.borrow || {}) }, notes: r.film.notes || "", name: r.name, editId: "" }; paintFilm(); },
  aiboth: async () => { const lid = await saveAiLook(); const r = FB.aiRes; FB = { ...FB, base: r.film.base, borrow: { motion: "", sound: "", type: "", color: "", ...(r.film.borrow || {}) }, notes: r.film.notes || "", name: r.name, editId: "" }; const cid = await saveCombo(); X.useIn("both", cid, lid); },
  aiopen: () => { FB.ai = ""; FILM.tab = "builder"; X.go("film/builder"); },
};
