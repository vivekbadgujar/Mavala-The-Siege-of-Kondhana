# Mavala — Chauthi Ghanti

**[Play the 3D game](https://vivekbadgujar.github.io/Mavala-The-Siege-of-Kondhana/?v=14)** · [Portable build](Mavala.html) · A third-person historical adventure by Vivek Badgujar

Two bells sound from an abandoned tower. A third will send the village into an ambush. As Keshav, fight up the rampart, find the missing families and discover who has been collecting their wages.

![Keshav entering the village at dawn](village.jpg)

## Play

Choose **New game** for the full campaign. **Skip fort · Start in village** opens the new areas immediately and assumes Keshav helped the watchman and sounded the all-clear. If a saved checkpoint exists, choose **Continue game**. The game stays in 3D through the final bell.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Look around | Click the scene, then move the mouse. Drag if capture is blocked. R or middle click centres the view. Esc frees the cursor. | Automatic camera |
| Move and sprint | WASD and Shift | Push the stick farther |
| Chain strikes | Tap J or hold left mouse | Cut |
| Guard and deflect | Hold right mouse or K. Press just before impact to deflect | Guard |
| Dodge a sweep | Q with A or D | Evade with stick |
| Interact and choose | E or X, or left and right mouse while locked | Tap the highlighted action |
| Pause | P or Esc when the cursor is free | Pause |
| Skip opening or fort transition | Space or Enter | Skip |

Follow the gold markers. Watch the patrol’s sight cone as you steal the ledger. In the mine, sprint under the shutters on green and use the valve markings. In the flood, avoid the moving logs while getting families to the well. Face Ramaji, choose which channel to open and alternate pulls on the winch. Decide who or what to carry back to dry ground.

Checkpoints are saved locally from the village onward when browser storage is available. Completing the game clears the checkpoint. For offline play, use **Download offline** on the title screen and open the saved HTML in a WebGL-capable browser. On phones, landscape orientation gives the controls more room.

## Development

Use F5 in VS Code or run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000).

- `node test.cjs` simulates progression, combat, retries, branching decisions, rescues and endings at 30, 60 and 120 updates per second. Set TOUCH=1 for the touch layout flag. These are functional checks, not FPS measurements.
- `blender -b -t 2 -P motion.py` bakes Bézier curves into game.js with Blender 4.3. The runtime blends articulated poses, combat keyframes, cloth deformation and camera movement.
- `python pack.py` rebuilds Mavala.html with the engine, texture and four voice clips embedded. The build works without the separate story reader.

The fort, village and characters are fictional interpretations inspired by the Sahyadris. The campaign adapts the main plot into six playable sections. Some scenes use synthetic Hindi dialogue created with Sound, with English text for other dialogue. Three.js is bundled under THREE-LICENSE.txt.
