# GuideBook Style, animated (9:16 video)

The animated version of the GuideBook look (the DSA Learning Roadmap carousel). **Full visual spec: `C:/Educational/Phitron/Uddhar/Styles/GuideBook-Style/STYLE_GUIDE.md` (sections 2-7 and 9); numbers in `tokens.json` here (same file).** This file only adds what the video needs. A video scene is a GuideBook slide that builds itself on the voiceover; nothing in the look is invented for video.

References: `reference/` (contact sheets of the carousel, key slides, the 9:16 thumbnail), the 24 s sample video `preview/media/gb.mp4`, and its source `examples/guidebook-animation-sample/` (imports the kit's `lib.mjs` components, renders with HyperFrames).

## 1. When to use
Guide-like reels: roadmaps, step-by-step topics, resource lists, "how to learn X", tips and routines: content that a viewer should read and follow. For a story with a character in a real-world setting use Animation Story (separate skill). Do not mix the two in one reel unless asked.

## 2. Canvas and chrome
- 1080 x 1920, 60 fps. Cream paper background (`paper_light.png`), light mode. Dark mode = navy-deep `#0A1033` page with cream text, orange tag pill (as the carousel end card): ask Light or Dark for every reel.
- Chrome on every frame, never animated after its first appearance: orange progress bar at the top (grows over the voiceover), logo chip top-left (navy-deep chip with the white-wordmark logo), tag pill top-right (`SERIES · 02/04` scene counter), registration marks bottom corners.
- Subtitle bar at y about 1440 (navy, white 44 px, 8 px orange left tick, at most 7 words per chunk, burned in, plus `.srt`).
- **Bottom 380 px is platform UI**: nothing meaningful below y 1540. The footer chips (`SWIPE`, dots) of the carousel are dropped.
- Content block: the carousel's content area shifted down so it sits between y 260 and y 1370 (the sample uses a 130 px offset; scenes are composed with the carousel's own coordinates).

## 3. Slide type -> video scene
| Carousel slide | Video scene | Motion (cue = spoken word) |
|---|---|---|
| Cover / hook | kicker, 2-line headline (line 2 orange), English subtitle, sun + thinking hero, floating topic cards, ground + horizon | kicker fade 0.3 s, headline line 1 then line 2 rise (24 px, 0.5 s `power2.out`), sun rises (scale .88 -> 1, 1.2 s), hero pops, each card pops on its word (`back.out(1.2)`), hero breathes (y -8 px yoyo) |
| Problem / reframe | scattered cards -> arrow -> ordered row, band | cards drift in, arrow draws (dashoffset), row pops left to right, band rises |
| Roadmap intro | 18 numbered discs in a serpentine + dotted lines | discs fill orange one by one, dotted connectors draw |
| Step slide (3 steps) | one big card per step: disc + title + chips | card rises on the step name, chips pop on each spoken sub-topic (0.28 s min gap), previous card stays |
| Platforms / Learn-Solve-Visualize | cards or 3 rows (navy label cell + white content cell) | row pops on its word, logos fade, band last |
| Routine / method | stacked cards with arrows + staircase + hero at desk | cards pop in order, arrows draw between them |
| End card | navy page, staircase, hero cheering, orange tag pill | tag turns orange, headline rises, stairs rise one by one, hero pops last |

Between scenes: 0.35 s crossfade of the scene block; chrome stays.

## 4. Build method
1. Copy `examples/guidebook-animation-sample/` to `episodes/EPxx-topic/src/` (it contains `src/lib.mjs`, `src/build-sample.mjs`, `assets/`). Replace scene markup and cue times with the real script; keep `baseCss()`, `hero()` and the chrome.
2. Every animated element: `tl.set(sel,{opacity:0},0)` first, then `fromTo(...,{immediateRender:false})` at its cue. Use element ids (not `nth-of-type`). Rotated cards: animate `rotation` rather than a CSS transform.
3. Cue times from the voiceover: scene windows from `ffmpeg silencedetect`; word cues from ASR anchors on English terms (see `examples/word-timing-DSA-roadmap-v3/`: `tools/align_asr.py` (faster-whisper), `qa/*.json`, `src/build.mjs`). Interpolate Bangla words between anchors; spot-check three scenes against the subtitle.
4. `bash tools/hf.sh lint episodes/EPxx/src`, `snapshot ... --at <times>`, fix, then `render ... --quality delivery --fps 60`.

## 5. Non-negotiables (also in CLAUDE.md)
Official logo only, top-left every frame; voiceover is the timeline (no TTS/music/SFX); no invented facts; <= 7 words per subtitle chunk; text and objects inside the safe area; deterministic timeline; one idea per scene; orange only as the accent; no gradients/glow/stock icons; keyframes reviewed before the delivery render; storyboard approved before building.

## 6. Fidelity checklist
- [ ] Looks like the carousel: paper, chrome, thick-border hard-shadow cards, pill chips, discs, sun + hero.
- [ ] Headline second line/key phrase orange; Bangla with English terms as spoken.
- [ ] Chips/cards appear on the spoken word (not early), then stay.
- [ ] Nothing below y 1540; subtitle at y 1440 inside the safe zone.
- [ ] Chrome never moves; scene changes are crossfades.
- [ ] 1080x1920, 60 fps, duration = voiceover + end card, audio = the supplied voiceover only.

## 7. Honest limits
The 24 s sample has no voiceover; its cue times are fixed numbers. The full timing method was proven on the DSA roadmap video (`word-timing-DSA-roadmap-v3`, which used an older text-only look, so use it for the timing method only, not for the look). Dark mode for this style has not been produced.
