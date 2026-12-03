# Nora ad (Remotion)

Vertical 1080×1920, 32 s, 30 fps, English (`NoraAdEN`) and Arabic (`NoraAdAR`).

1. `npm ci`
2. Record the real site into `public/site/` (needs the Next app running on :3100):
   `node tools/siterec.js en desk public/site/en-desk.mp4` (also `en mob`, `ar desk`, `ar mob`).
3. Soundtrack (original synth + Kenney CC0 SFX from github.com/kapishdima/soundcn):
   `python3 audio/make_audio.py <soundcn>/assets public/soundtrack.wav`
4. Render: `node render.mjs NoraAdEN NoraAdAR` → `out/`.

Nora cut-outs in `public/nora/` come from the character sheet. Numbers on screen are labelled illustrative.
Remotion is free for teams of up to 3 people; larger teams need a company license.
