# CHAKRA CORE: The Shinobi Trial of the AI PC

**Play Live Now (Open Anytime):**
- **GitHub Pages:** [https://mohammed-sohail-1151.github.io/ChakraCore-Game/](https://mohammed-sohail-1151.github.io/ChakraCore-Game/)
- **Netlify Mirror:** [https://chimerical-douhua-727109.netlify.app](https://chimerical-douhua-727109.netlify.app)

> Tip: Works on both desktop and mobile browsers — no install, login, or build step required.

**Intel x CMRIT 1 Million Minds – Fan-made Competition Demo**

A polished, anime-inspired web game teaching Gen-Z retail shoppers how to choose the right Intel AI PC. Play time: 2.5–3 minutes.

## Quickstart (local)

```
# No build step needed — it's a pure static site
npx serve .          # or python -m http.server 8080
# Open http://localhost:3000 (or 8080) in your browser
```

## Deploy to Netlify

1. Drag the `chakra-core/` folder to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Or connect this repo and set **Publish directory** to `.` (root)

## Deploy to GitHub Pages

```
git init && git add . && git commit -m "CHAKRA CORE v1"
git branch -M main
git remote add origin https://github.com/YOUR_USER/chakra-core.git
git push -u origin main
# Then enable GitHub Pages → Source: main branch / (root)
```

## Project structure

```
index.html          Entry point
css/
  theme.css         Design tokens (colours, fonts, spacing)
  ui.css            Component styles (HUD, seal buttons, layout)
js/
  config.js         IP/theme layer & safe claim strings
  main.js           Boot, scene manager, HUD wiring
  core/
    engine.js       rAF game loop, pointer/key input
    audio.js        Web Audio synth, SFX, voice, music
    fx.js           Particles, screen shake, transitions
    perf.js         Device tier detection (full/medium/lite)
  arenas/           Procedural arena backgrounds
  stages/           Gameplay stage logic
  ui/               Screen scenes (intro, path, briefing, result)
  data/             Tasks, laptops, recommendations, voice lines
assets/
  voice/            Optional recorded voice files (.mp3)
  fonts/            Self-hosted font fallbacks
netlify.toml        Netlify deploy config
```

## Disclaimer

Fan-made competition demo. Illustrations, not real models. Not an official Intel product. Features vary by chip, laptop and software.
