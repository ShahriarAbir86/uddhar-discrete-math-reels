# Claude Video Maker v2

A desktop app for building Uddhar reels as **projects**. Glassmorphism + neumorphism UI in the Uddhar palette (Deep Navy `#101B49`, Orange `#F2530F`, Cream `#FEEEE7`).

Generation runs the **Claude Code CLI** inside this repo (the "engine"), so every project uses the same styles, skills, HyperFrames pipeline and GPU rules as the hand-made episodes.

## Install (any Windows PC)
1. Needs Node.js LTS, Git for Windows (gives `bash`), FFmpeg, and the Claude Code CLI signed in. The installer tells you what is missing.
2. Double-click `Install-Claude-Video-Maker.cmd` (inside a clone of this repo), or build the one-file setup with `app/installer/build-setup-exe.ps1` (writes `dist/Claude-Video-Maker-Setup.exe`, it clones the repo into `Documents\Claude Video Maker\engine` and runs the same installer). The exe is unsigned, so Windows SmartScreen may warn.
3. Open **Claude Video Maker** from the Desktop or Start Menu. Each launch pulls the latest version from GitHub, then opens the app window.

## New in v2
- **Styles Lab** (rail): 73 looks (colour + shape + type tokens) with live 9:16 frame previews, filters (mode, group, palette, shape, type), a **Mixer** (colours from one look, shape from another, type from a third, plus an illustration style), and **Subject colours** (DSA, Database, DM, OS, CA, CN, SD palettes laid over any look). Saved mixes are shared with Carousel Studio and the Resource Hub (`%APPDATA%\UddharStyles\custom-styles.json`).
- **Look & Colour** section in every project: pick a look and a subject; the app writes `theme.css` (CSS variables) into the project and puts the exact tokens in the brief, so Claude uses only those colours.
- **Film Styles** (rail): the 99 code-rendered film styles of github.com/lemomo-ai/lemo-opuscar (library cloned to `Styles\Lemo-Opuscar`, tools installed with Settings > Film engine). Browse by category, and use the **Film Builder** to combine one base style with motion, sound, typography and colour borrowed from other styles, or describe the video in words and let Claude design the look + recipe. Combos are saved in the library and chosen like any style.
- **Frame sheet approval**: every reel first produces `frames.json` (6-14 key frames with narration, on-screen text, visual, camera, sound, optional real stills). You see them as a sheet of 9:16 frames drawn in your look, comment on or remove frames, then **Approve & build** or **Redraft** with your comments. Nothing is rendered before approval.
- Project templates (explainer, roadmap, story, news, YouTube), subject colour per project, subject filter on the dashboard, cost/time estimate in Brief Review from earlier runs, Quick jump (Ctrl+K).
- Seed data is rebuilt with `node app/tools/build-seed.mjs` (looks and subjects from the Resource Hub, film styles from the Lemo-Opuscar clone).

## Screens
- **Projects**: cards with thumbnail, date and status (Draft / Generating / Generated / Exported), search, style and status filters, New Project, Duplicate, Lock, Delete.
- **Composer** (per project): Content, Style (with Light/Dark mode for Animation Story, required), References (each with a "what to take" note), Brand Kit, Special Assets (with "where to use"), Audio, Output, Engine & Render, Extra Instructions. Everything is saved in `project.json`.
- **Brief Review**: before Generate, lists every file and choice, flags missing or moved files, missing notes, missing voiceover, GPU problems and a locked project.
- **Results**: player, Log (live tool/decision/error stream), Versions (side-by-side compare), Revise (scene or timestamp feedback, only that changes), Export (Deliverables + Drive), Save as Style.
- **Library**: Styles (built-in Whiteboard and Animation Story, your own, "New style from reference" with optional *Analyze with Claude*), Brand Kits, References, Assets.
- **Review Desk**: the earlier preview app (run summaries, style comparison) embedded.
- **Settings**: GPU (NVIDIA RTX / Auto / CPU only), render quality, Claude model, thinking effort, permission mode, max run time, storyboard approval gate, log keeping, auto-export, folders, environment check, update, quit.

## How a generation works
1. The app writes `brief.md` (from `project.json` + library) and starts `claude -p` in the repo with `UDDHAR_GPU` and the other settings in its environment. `tools/hf.sh` reads `UDDHAR_GPU` (default `nvidia`).
2. With the storyboard gate on (the repo rule), step 1 produces only the storyboard; you approve it in the app, then step 2 builds, renders and runs QA.
3. Claude writes `versions/vN/DONE.json` and `final.mp4`; the app records tokens, cost, time, GPU and quality for the version.
4. A **lock file** (`locks/<project>.lock`) exists while a run is active: the project cannot be edited or started twice and only one generation runs at a time. Locks left by a crash are cleared on the next start. `locks/app.lock` marks the running app.

## Data
Default `Documents\Claude Video Maker\`: `settings.json`, `library/library.json`, `projects/<id>/{project.json, brief.md, uploads/, versions/vN/}`. Deleting a project moves it to a hidden `.trash-*` folder.

## Safety
The server listens on 127.0.0.1 only, checks the Host header, and API calls need a session cookie that only the app page receives. "Bypass all prompts" permission mode is off by default.

## Run from source
`node app/server.mjs --open` (port 4180, `CVM_PORT` / `CVM_DATA` environment variables override port and data folder).

## Why this exists
Built to automate and smooth a marketing and content team's video workflow. Reel production used to mean manual briefs, scattered references and repeated renders. The app turns each reel into a project (brief, style, references, brand kit, audio), runs the generation through the Claude Code CLI with the same pipeline and GPU rules every time, keeps versions and revisions, and exports to the delivery folders, so a reel can be produced, revised and shipped without re-explaining the process. Companion app: [Uddhar Resource Hub](https://github.com/ShahriarAbir86/uddhar-resource-hub).
