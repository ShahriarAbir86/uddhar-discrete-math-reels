---
name: guidebook-style
description: Produce Uddhar 9:16 Reels in the "GuideBook" style - the animated version of the DSA Learning Roadmap carousel look (cream paper, progress bar, logo chip, tag pill, thick-border hard-shadow cards, pill chips, numbered discs, sun + faceless student hero, Bangla headlines with English terms, navy end card) with items appearing on the spoken word. Use when the user says /guidebook-style, "GuideBook style", or gives a script for a roadmap / step-by-step / resource-list / how-to-learn reel.
---

# GuideBook Style, animated (Uddhar 9:16)

Always follow this skill when the user asks for the GuideBook style in video. The animation follows the carousel look; do not invent a different look. Animation Story is a separate skill (`animation-story-style`): never mix them in one reel unless asked.

## 0. Ask first (every reel)
Ask **Light or Dark?** with AskUserQuestion (Light = cream paper, Dark = navy-deep page, no default, no recommendation), unless the request already says. Record the choice in `qa/intake.md` and `qa/run_meta.json`. Dark has not been produced before: show a keyframe before the full render.

## 1. Load first (in order)
1. `styles/guidebook/STYLE_GUIDE.md` (video rules) and the full look spec `C:/Educational/Phitron/Uddhar/Styles/GuideBook-Style/STYLE_GUIDE.md` (sections 2-7, 9); `styles/guidebook/tokens.json`.
2. `styles/guidebook/reference/` (carousel contact sheets, key slides, 9:16 thumbnail) and `preview/media/gb.mp4`.
3. `examples/guidebook-animation-sample/` (src/build-sample.mjs, src/lib.mjs): the working pattern. `examples/word-timing-DSA-roadmap-v3/` for the word-level timing method only.
4. `brand/BRAND_GUIDELINE.md`, `series/AUDIO_AND_SUBTITLE_RULES.md`, `series/QUALITY_CHECKLIST.md`, `series/PRODUCTION_PIPELINE.md`.
5. Episode inputs: script, `voiceover.mp3` (ElevenLabs, exact), brief.

## 2. Non-negotiables
- 1080x1920, 60 fps. Subtitles at y 1440, nothing important below y 1540.
- Official logo/icon only, top-left on every frame (the navy-deep chip). Never redraw.
- Colours: cream/navy + one orange accent; no gradients, glow, stock icons, 3D.
- Voiceover = timeline; no TTS, music or SFX unless asked. Items appear on the spoken word.
- Show only topics/facts from the script; unsourced additions are flagged in the QA report.
- Deterministic GSAP timeline; render only through `bash tools/hf.sh ...`.

## 3. Workflow
1. **Intake**: audio + script check, Light/Dark answer; `python tools/run_summary.py start EPxx` (optional).
2. **Storyboard** (scene, time, which carousel-style layout, what appears on which word) -> `storyboard/storyboard.md`. **Stop and wait for approval.**
3. **Timing**: silence-based scene windows + ASR word anchors (`examples/word-timing-DSA-roadmap-v3/tools/align_asr.py`).
4. **Build**: copy `examples/guidebook-animation-sample` into `episodes/EPxx/src/`, replace scenes and cue times; reuse `baseCss`, `hero`, chrome.
5. **Check**: `bash tools/hf.sh lint episodes/EPxx/src`, `snapshot` per scene, contact sheet, fix.
6. **Render**: `bash tools/hf.sh render episodes/EPxx/src --quality delivery --fps 60 -o episodes/EPxx/renders/final.mp4`.
7. **QA + deliver**: ffprobe checks, `qa/qa_report.md`, SRT; deliver to `deliverables/EPxx/`.

## 4. If something is missing
Missing logo, fonts, voiceover or script: say which and use a documented placeholder; do not fake it. If the script is a story with a character in a real-world setting, propose Animation Story instead.
