# Mavala — The Siege of Kondhana

**Third-person historical action adventure · PC prototype · JavaScript, WebGL, Three.js, Blender**

![Game engine render of Keshav facing the gate of Kondhana](preview.jpg)

Play as Keshav, a fictional Mavala in Tanaji Malusare’s force. Find the scout, scale the western wall, fight through the gate watch and carry the saffron standard to the courtyard. The chapter ends in free roam.

## Play offline

Download the raw **[Mavala.html](Mavala.html)** file or extract the repository ZIP. Open Mavala.html in a desktop browser with WebGL enabled. No installation, server or network connection is needed for this build. Choose High for dynamic shadows or Low for a lower rendering resolution. Progress saves locally when browser storage is available.

| Action | Input |
| --- | --- |
| Move and look | WASD and mouse, or arrow keys to look |
| Sprint and jump | Left Shift and Space |
| Talk, climb or operate gate | E |
| Sword attack | Left click or J |
| Guard | Hold right click or K |
| Field map | M |
| Pause | Esc |

## Engineering notes

- **Rendering** — Procedural gravel and basalt textures, a GLSL sky, instanced foliage, wind deformation, moving light sources and a player-centered shadow map.
- **Character animation** — Hierarchical joints blend stride, breathing, shield guard, sword strikes and climbing. The four-boss dhal uses a Blender Cycles render.
- **Gameplay** — Camera-relative acceleration, jump physics, obstacle collision, sentry pursuit and attack timing, stamina, checkpoint restoration and a field map driven by world coordinates.
- **Scope** — One compact, stylized fort and its surroundings. The layout, sunset lighting and mission choreography are artistic interpretations. There is no full historical campaign or geographically accurate reconstruction.

## Develop and test

Run these commands from the repository root. Node.js runs the smoke test and Python 3 builds the portable edition. Neither requires extra packages.

```sh
node test.cjs
python pack.py
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/) to develop with index.html and game.js. The smoke test simulates the mission and retry path with the renderer stubbed. It does not measure GPU performance. The bundled Three.js r160 classic build is deprecated upstream. See [its MIT license](THREE-LICENSE.txt).

To recreate the shield, run `blender -b -P dhal.py` using Blender 4.3, then `magick dhal.png -resize 512 -quality 83 dhal.jpg`. Rebuild with pack.py after editing source or art.

## Historical context

The Maratha capture of Kondhana in 1670 under Chhatrapati Shivaji Maharaj and the death of Tanaji Malusare anchor the story. Keshav, Bhiku, the dialogue and individual tasks are fictional. The title uses “siege” for dramatic effect. The historical action was a surprise assault.

Further reading: [Maharashtra Tourism](https://maharashtratourism.gov.in/fort/sinhagad/) · [Pune District](https://pune.gov.in/en/tourist-place/sinhagad/)
