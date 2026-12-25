# Monster Hunter Island — V1

A modular 3D tropical island prototype built with **Three.js (r128)**, refactored from the single-file detailed build (`MonsterHunterIsland_V1_DayNight_WaterfallRefined.html`) into clean HTML, CSS, and JavaScript modules ready for **GitHub Pages**.

## Repository Structure

```text
monster-hunter-island/
├── index.html          # Entry point, HUD, mobile touch DOM, script loader
├── README.md           # Project overview and GitHub Pages setup
├── css/
│   └── styles.css      # HUD, phase badge, and mobile touch controls styling
└── js/
    ├── scene.js        # WebGLRenderer, Scene, PerspectiveCamera, lighting
    ├── world.js        # Island heightmap, ocean, cave arch, volumetric waterfall, foliage
    ├── character.js    # Chibi hunter mesh, limbs, hair, woven basket backpack
    ├── environment.js  # 90s day-night cycle, sky/fog/light transitions, 75 night fireflies
    ├── controls.js     # Keyboard, pointer-drag orbit, wheel zoom, mobile joystick
    └── main.js         # Animation loop, physics, limb animation, camera follow, resize
```

## Features

- Deterministic island terrain with rolling hills, raised mountain bluff, sandy beach, and shallow pool basin
- Recessed cave mouth with rocky stone arch and inner tunnel
- Thickened volumetric curved waterfall with scrolling canvas foam texture, splash ripples, and mist puffs
- Lush tropical grove: palm trees, bush clusters, fern/monstera plants, rocks, purple flowers, and clouds
- Chibi hunter character with crimson tunic, woven basket backpack, spiky hair, and animated walk/run/jump
- Continuous 90-second day-night cycle with Dawn / Day / Dusk / Night badge
- 75 pulsing multi-color fireflies active strictly during night, plus cave mouth ambient glow light
- Desktop (WASD/Arrows, Shift sprint, Space jump, drag orbit, scroll zoom) & mobile touch controls

## GitHub Pages Deployment

1. Push this folder's contents to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose `main` (or your default branch) and `/ (root)`, then click **Save**.
5. Your game will be live at `https://<username>.github.io/<repo-name>/`.
