# Mavala — Chauthi Ghanti

**[Play in your browser](https://vivekbadgujar.github.io/Mavala-The-Siege-of-Kondhana/?v=12)** · [Portable edition](Mavala.html) · Historical fiction in two formats by Vivek Badgujar

The first bell wakes the village. The second tells everyone to wait. The third brings the families up the mountain. Tonight, Keshav hears two bells from a tower that has stood empty since his father died.

![Keshav approaching the first gate in the rain](bell.jpg)

## [Read Chauthi Ghanti in Roman Hindi](https://vivekbadgujar.github.io/Mavala-The-Siege-of-Kondhana/Kahani.html)

A woman asks for bread. Keshav’s mother drops her slate. The woman has been dead for eight years, at least according to the village ledger.

**The Third Bell** is the playable 3D prologue. The two duels and the decision at the bell lead into **Chauthi Ghanti**, an illustrated, interactive story. Choose Continue at dawn to carry both decisions into chapter five. Alternatively open the reader and play the first four chapters in text form. The full story spans 22 chapters with six decisions and three puzzles. Choices change scenes and relationships within a shared storyline. The story and fort are fictional.

The reader stores your chapter and choices in this browser when local storage is available. The chapter menu reopens visited pages. Changing a decision clears later choices. Print Kahani assembles your reading path and defaults to the first option for any decisions you have yet to make. The 3D prologue includes selected Hindi voice clips generated with Sound and English captions. The continuation is written in Roman Hindi.

## Play

Choose **Play 3D prologue**. Follow the torchlight through the first arch. After the duel, look for the brass wheel to the left of the next gate. Lost a fight? Retry at that encounter. Closing the tab ends the 3D session.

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

- `node test.cjs` simulates the story at 30, 60 and 120 updates per second. It covers failure, retries, pause, both duels, the gate, rescue and all three prologue outcomes. Set TOUCH=1 to run with the touch layout flag. These are simulation checks, not frame-rate benchmarks.
- `blender -b -t 2 -P motion.py` bakes Bézier curves into game.js with Blender 4.3. The runtime combines these with articulated poses, attack keyframes, cloth deformation and camera movement. The shield texture is derived from dhal.py.
- `python pack.py` rebuilds Mavala.html with the engine, shield four dialogue clips and the reader embedded. Save the raw HTML and open it in a WebGL-capable browser for offline play.

The renderer uses procedural stone, wet surfaces, rain, torch lights, shadows and a transition to dawn. Low graphics reduces pixel count and disables shadow maps. This is a stylized WebGL short with hand-built models.
