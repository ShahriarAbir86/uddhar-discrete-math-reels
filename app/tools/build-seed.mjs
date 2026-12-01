// Rebuilds the v2 seed data of Claude Video Maker from the sibling style kits (run: node app/tools/build-seed.mjs).
//  - app/seed/styles/catalog.json + public/style-thumbs + public/theme.js   <- Resource-Hub (73 looks with real design tokens)
//  - app/seed/subjects.json                                                  <- Resource-Hub brand kit (7 subject colour palettes)
//  - app/seed/film-styles.json                                               <- Styles/Lemo-Opuscar (99 film styles: style.json + STYLE.md summary)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), app = path.resolve(here, ".."), U = path.resolve(app, "..", "..");
const hub = path.join(U, "Resource-Hub"), lemo = path.join(U, "Styles", "Lemo-Opuscar");
const wj = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); };
const rj = (p) => JSON.parse(fs.readFileSync(p, "utf8").replace(/^﻿/, ""));
if (fs.existsSync(hub)) {
  fs.mkdirSync(path.join(app, "seed", "styles"), { recursive: true });
  fs.copyFileSync(path.join(hub, "seed", "styles", "catalog.json"), path.join(app, "seed", "styles", "catalog.json"));
  fs.copyFileSync(path.join(hub, "public", "theme.js"), path.join(app, "theme.mjs"));
  fs.cpSync(path.join(hub, "public", "style-thumbs"), path.join(app, "public", "style-thumbs"), { recursive: true });
  const kit = (rj(path.join(hub, "seed", "library.json")).brandKits || []).find((k) => k.id === "uddhar");
  if (kit?.subjects) wj(path.join(app, "seed", "subjects.json"), kit.subjects);
  console.log("looks + subjects copied");
}
if (fs.existsSync(path.join(lemo, "styles"))) {
  const out = [];
  for (const slug of fs.readdirSync(path.join(lemo, "styles")).sort()) {
    if (slug.startsWith("_")) continue;
    const j = path.join(lemo, "styles", slug, "style.json"), md = path.join(lemo, "styles", slug, "STYLE.md");
    if (!fs.existsSync(j) || !fs.existsSync(md)) continue;
    const s = rj(j), text = fs.readFileSync(md, "utf8");
    const bq = (text.split(/\r?\n/).find((l) => l.startsWith("> ")) || "").replace(/^>\s*/, "").replace(/\*/g, "");
    const suits = (text.match(/^Suits[^\n]*/m) || [""])[0].replace(/\*/g, "");
    out.push({ slug, name: s.en, cn: s.cn, category: s.category_en, num: s.num, film: s.film, line: s.line, uses: s.uses || [], needs: s.needs || [], frameSec: s.frame_sec, dur: s.dur, summary: bq.slice(0, 330), suits: suits.slice(0, 200) });
  }
  wj(path.join(app, "seed", "film-styles.json"), out);
  console.log("film styles:", out.length);
}
