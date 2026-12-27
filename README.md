# Mavala — The Third Bell

**[Play in your browser](https://vivekbadgujar.github.io/Mavala-The-Siege-of-Kondhana/?v=11)** · [Portable edition](Mavala.html) · A third-person historical fiction short by Vivek Badgujar

The first bell wakes the village. The second tells everyone to wait. The third brings the families up the mountain. Tonight, Keshav hears two bells from a tower that has stood empty since his father died.

![Keshav approaching the first gate in the rain](bell.jpg)

This short, continuous story replaces the earlier mission selector and campaign. Two duels, a captive and a decision at the bell lead to three endings. The Sahyadri setting inspires the fictional fort, characters and events. The geography and dialogue are imagined. Some lines use synthetic Hindi voices for Tara and Keshav with English captions. Other dialogue is text only.

## Play

Choose **Begin story**. Follow the torchlight through the first arch. After the duel, look for the brass wheel to the left of the next gate. Lost a fight? Retry at that encounter. Closing the tab ends the session.

| Action | Desktop | Touch |
| --- | --- | --- |
| Move or run | WASD, hold Shift to run | Push the stick farther to run |
| Chain four strikes | Tap J or left click | Cut |
| Deflect | Press K or right click just before impact | Guard |
| Evade a low sweep | Q with A or D | Evade with the stick |
| Interact or decide | E or X, or click the choice | Tap a choice |
| Skip opening or ending | Space or Enter | Skip |
| Pause | Escape | Pause |

## Development

Run **F5** in VS Code to open the local build in Chrome. Alternatively run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000). The project uses a vendored Three.js build under the license in THREE-LICENSE.txt.

- `node test.cjs` simulates the story at 30, 60 and 120 updates per second. It covers failure, retries, pause, both duels, the gate, rescue and all endings. Set TOUCH=1 to run with the touch layout flag. These are simulation checks, not frame-rate benchmarks.
- `blender -b -t 2 -P motion.py` bakes Bézier curves into game.js with Blender 4.3. The runtime combines these with articulated poses, attack keyframes, cloth deformation and camera movement. The shield texture is derived from dhal.py.
- `python pack.py` rebuilds Mavala.html with the engine, shield and four dialogue clips embedded. Save the raw HTML and open it in a WebGL-capable browser for offline play.

The renderer uses procedural stone, wet surfaces, rain, torch lights, shadows and a transition to dawn. Low graphics reduces pixel count and disables shadow maps. This is a stylized WebGL short with hand-built models.
