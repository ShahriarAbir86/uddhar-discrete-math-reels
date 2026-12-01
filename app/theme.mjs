// Shared theme maths (used by the browser UI AND by server.mjs, no DOM here).
// A "look" is a set of tokens: bg surface text muted accent accent2 accent3 onAccent border bw radius shadow glow
// head headWeight headTransform headLs body bodyWeight mode.  Mixes combine parts of several looks;
// a subject palette (DSA, Database, ...) can then be laid over any look.

export const hexRe = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
export function rgb(c) {
  if (!c || typeof c !== "string") return null; c = c.trim();
  let m = /^#([0-9a-f]{3,8})$/i.exec(c);
  if (m) { let x = m[1]; if (x.length === 3) x = x.split("").map((d) => d + d).join(""); if (x.length < 6) return null; return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16) }; }
  m = /^rgba?\(([^)]+)\)$/i.exec(c);
  if (m) { const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return p.length >= 3 ? { r: p[0], g: p[1], b: p[2] } : null; }
  return null;
}
const h2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
export const toHex = (c) => "#" + h2(c.r) + h2(c.g) + h2(c.b);
export function lum(c) { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
export function contrast(a, b) { const A = lum(a) + 0.05, B = lum(b) + 0.05; return A > B ? A / B : B / A; }
export const mixHex = (a, b, t) => { const x = rgb(a), y = rgb(b); if (!x || !y) return a; return toHex({ r: x.r + (y.r - x.r) * t, g: x.g + (y.g - x.g) * t, b: x.b + (y.b - x.b) * t }); };
export const sameColor = (a, b) => { const x = rgb(a), y = rgb(b); return !!x && !!y && Math.abs(x.r - y.r) + Math.abs(x.g - y.g) + Math.abs(x.b - y.b) < 24; };
// readable text colour on a background
export function readable(bg, light = "#FFFFFF", dark = "#101B49") { const c = rgb(bg); if (!c) return dark; return contrast(c, rgb(light)) >= contrast(c, rgb(dark)) ? light : dark; }

// ---- subject palettes (from the Book-Cover-Subjects identity) ----
export function subjectPalette(s) {
  if (!s) return null;
  const accent = s.accent, deep = s.deep || s.dark || "#101B49";
  return {
    id: s.id, name: s.name, short: s.short || s.id.toUpperCase(),
    accent, accentDark: s.accentDark || mixHex(accent, "#000000", 0.24), tint: s.tint || mixHex(accent, "#FFFFFF", 0.9), soft: mixHex(accent, "#FFFFFF", 0.72),
    deep, highlight: s.highlight || "#FFD000",
  };
}

// lay a subject palette over a look: the accent colours follow the subject, structure stays the same
export function applySubject(t, subj) {
  const p = subjectPalette(subj); if (!p) return t;
  const o = { ...t }, dark = t.mode === "dark";
  o.accent = p.accent; o.accent2 = dark ? p.highlight : p.accentDark; o.accent3 = dark ? mixHex(p.accent, "#FFFFFF", 0.35) : p.soft;
  o.onAccent = readable(p.accent);
  if (dark) { o.bg = p.deep; o.surface = mixHex(p.deep, "#FFFFFF", 0.07); o.text = "#FFFFFF"; o.muted = mixHex(p.deep, "#FFFFFF", 0.62); }
  else { if (sameColor(t.bg, "#FFFFFF") || (rgb(t.bg) && lum(rgb(t.bg)) > 0.9)) o.bg = mixHex(p.accent, "#FFFFFF", 0.93); }
  if (t.border && !sameColor(t.border, t.text) && t.bw > 0 && !dark) o.border = p.accentDark;
  if (t.shadow) o.shadow = { ...t.shadow, color: sameColor(t.shadow.color, t.accent) ? p.accent : (dark ? p.accent : t.shadow.color) };
  if (t.glow) o.glow = typeof t.glow === "string" ? p.accent : t.glow;
  o.subject = p.id;
  return o;
}

// ---- mixes ----
// parts: { palette: <look>, design: <look>, type: <look>, mode?: "light"|"dark" }  (each a full look from the catalog)
export function mixTokens({ palette, design, type }) {
  const P = palette, D = design || palette, T = type || palette;
  const o = { id: "", name: "", group: "My mixes", mode: P.mode };
  for (const k of ["bg", "surface", "text", "muted", "accent", "accent2", "accent3", "onAccent"]) o[k] = P[k];
  o.bw = D.bw; o.radius = D.radius;
  // border colour: follow the design's intent (ink border / accent border / hairline) but in the palette's colours
  o.border = D.bw === 0 ? P.text : sameColor(D.border, D.text) ? P.text : sameColor(D.border, D.accent) ? P.accent : sameColor(D.border, D.muted) ? P.muted : (rgb(D.border) && lum(rgb(D.border)) > 0.6) === (P.mode === "dark") ? mixHex(P.bg, P.text, 0.22) : P.text;
  if (D.shadow) { const c = D.shadow.color; o.shadow = { ...D.shadow, color: sameColor(c, D.accent) ? P.accent : sameColor(c, D.text) || sameColor(c, D.border) ? (P.mode === "dark" ? P.accent : P.text) : sameColor(c, D.accent2) ? P.accent2 : (D.shadow.blur > 0 ? c : P.text) }; } else o.shadow = null;
  o.glow = D.glow ? (typeof D.glow === "string" ? P.accent : D.glow) : null;
  for (const k of ["head", "headWeight", "headTransform", "headLs", "body", "bodyWeight"]) o[k] = T[k];
  return o;
}

// ---- illustration styles (text rules for the generator; independent of colours) ----
export const ILLUSTRATIONS = [
  { id: "uddhar-hero", name: "Uddhar faceless student", vibe: "Faceless student hero with graduation cap in flat navy/orange, thick outlines, no gradients." },
  { id: "flat-geo", name: "Flat geometric shapes", vibe: "Flat geometric illustration: circles, triangles, bars; no outlines, 3-4 brand colours, no gradients." },
  { id: "line-art", name: "Line art / outline", vibe: "Monoline outline illustration, 3px strokes, one accent fill spot, lots of white space." },
  { id: "isometric", name: "Isometric blocks", vibe: "Isometric 30-degree blocks and platforms, soft flat shading in 3 tones of the accent." },
  { id: "clay-3d", name: "Soft 3D clay", vibe: "Soft rounded 3D clay objects with gentle shadows and pastel highlights." },
  { id: "doodle", name: "Hand-drawn doodle", vibe: "Loose hand-drawn doodles, wobbly marker lines, scribble underlines and arrows." },
  { id: "paper-cut", name: "Paper-cut collage", vibe: "Layered paper-cut shapes with halftone dots and subtle drop shadows (Animation Story world)." },
  { id: "pixel", name: "Pixel art", vibe: "Chunky pixel icons on a visible grid, limited palette, no anti-aliasing." },
  { id: "duotone-photo", name: "Duotone photo blocks", vibe: "Photographic cut-outs in a duotone of the brand colours inside geometric frames." },
  { id: "type-only", name: "Typography only (no illustration)", vibe: "No illustration. Large expressive typography, numbers and simple rules/shapes carry the design." },
];

// ---- tokens -> CSS custom properties (the contract every generated slides.html follows) ----
const q = (s) => `'${String(s).replace(/'/g, "")}'`;
const fontStack = (name, fallback) => `${q(name)}, ${fallback}`;
export function themeVars(t) {
  const sh = t.shadow || null;
  const dark = t.mode === "dark";
  return {
    "--bg": t.bg, "--surface": t.surface, "--text": t.text, "--muted": t.muted, "--accent": t.accent, "--accent2": t.accent2 || t.accent, "--accent3": t.accent3 || t.accent,
    "--on-accent": t.onAccent || readable(t.accent), "--border": t.border || t.text, "--bw": String(t.bw ?? 0), "--radius": String(t.radius ?? 0),
    "--sx": String(sh ? sh.x : 0), "--sy": String(sh ? sh.y : 0), "--sb": String(sh ? sh.blur : 0), "--ss": String(sh ? sh.spread || 0 : 0), "--shadowc": sh ? sh.color : "transparent",
    "--glow": t.glow ? (typeof t.glow === "string" ? t.glow : t.glow.color || t.accent) : "transparent",
    "--font-head": fontStack(t.head || "Hind Siliguri", "'Hind Siliguri', 'Plus Jakarta Sans', sans-serif"),
    "--font-body": fontStack(t.body || "Plus Jakarta Sans", "'Hind Siliguri', 'Plus Jakarta Sans', sans-serif"),
    "--head-weight": String(t.headWeight || 700), "--body-weight": String(t.bodyWeight || 500), "--head-transform": t.headTransform || "none", "--head-ls": (t.headLs ?? -0.01) + "em",
    "--mode": dark ? "dark" : "light",
  };
}
export function themeCss(t) {
  const v = themeVars(t), dark = t.mode === "dark";
  const body = Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
  return `/* Uddhar Resource Hub theme (generated, edit through the Hub) - look: ${t.name || t.id || "custom"}${t.subject ? " / subject: " + t.subject : ""} */\n:root{${body};` +
    `--shadow:calc(var(--sx)*var(--u,1px)) calc(var(--sy)*var(--u,1px)) calc(var(--sb)*var(--u,1px)) calc(var(--ss)*var(--u,1px)) var(--shadowc);--bwpx:calc(var(--bw)*var(--u,1px));--radiuspx:calc(var(--radius)*var(--u,1px))}\n` +
    `html,body{background:var(--bg)}\n.logo-on-dark{display:${dark ? "block" : "none"}!important}.logo-on-light{display:${dark ? "none" : "block"}!important}\n`;
}
// full text spec for the generator brief
export function tokenSpec(t) {
  const s = t.shadow;
  return [`mode ${t.mode}`, `background ${t.bg}, surface/cards ${t.surface}, text ${t.text}, muted ${t.muted}`, `accent ${t.accent}, accent2 ${t.accent2}, accent3 ${t.accent3}, text-on-accent ${t.onAccent}`,
    `border ${t.bw}px ${t.border}, corner radius ${t.radius}px, ${s ? `shadow ${s.x}px ${s.y}px ${s.blur}px ${s.color}` : "no shadow"}${t.glow ? ", glow effect in the accent" : ""}`,
    `headings ${t.head} ${t.headWeight} ${t.headTransform || "none"}, body ${t.body} ${t.bodyWeight}`].join("; ");
}
