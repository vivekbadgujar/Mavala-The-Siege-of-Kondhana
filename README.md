# Mavala — The Siege of Kondhana

**[Play Mavala in your browser](https://vivekbadgujar.github.io/Mavala-The-Siege-of-Kondhana/)** · Keyboard, mouse and touch controls. Turn your phone sideways for a wider view. No download or login needed.

**Third-person historical action adventure · Browser prototype · JavaScript, WebGL, Three.js, Blender**

![Tara and Keshav at the gorge in The Last Crossing](crossing.jpg)

## V10 · The Last Crossing

A sentry guards the only bridge out of the valley. Tara is getting the families across when she realizes her wounded brother is still on the wrong bank. Select **The Last Crossing / Hindi** from the title screen. This fictional side story has separate checkpoints and leaves your campaign save intact.

1. **Silence the drum.** Skirt the sentry’s sight cone on the left and press **E** or tap **Use** at the drum. If the alarm sounds, expect a second fighter and a stronger captain on the far bank.
2. **Carry the survivor.** Approach Tara’s brother and use the same action to lift him. Sprint north with **Shift** or push the touch stick fully forward. Get out of the red circles before the arrows land.
3. **Bring down the bridge.** Defeat the Ferryman, then cut both stays at the far end. Watch the crossing collapse behind the survivors.

The opening and ending use in-engine cameras. Ten Hindi dialogue clips for Keshav and Tara use original synthetic voices generated with Sound. English captions remain available with voices off. The portable [Mavala.html](Mavala.html) includes the dialogue for offline play.

Blender supplies sampled curves for running, hit reactions, lifting the survivor and cutting ropes. The game combines these curves with its procedural poses at runtime. Open the repository in VS Code and press **F5** to launch Chrome. **Terminal → Run Task** offers mission tests, a local preview, Blender baking and offline packaging. Use Node.js for the tests, Blender 4.3 for baking and Python 3 for packaging.

![Keshav at sunset in the V9 title screen](sunset.jpg)

## V9 · Sunset and steel

Use **X** or tap **Spin** to start a turning cut. It costs 32 stamina and needs space to wind up. Deflect a strike first to create an opening. Hold a direction and press **Q** or tap **Roll** to evade. The last defeat in a fight briefly slows the action. The browser’s reduced motion setting disables the slowdown and camera shake.

The sunset sky, clouds, ink contours and colour grading run in WebGL. The character rig samples motion curves baked in Blender for the roll, spinning cut, jump, landing and parry. The embedded samples ship with the game. To rebake them after editing motion.py, run `blender -b -t 2 -P motion.py` with Blender 4.3, then rebuild the portable page.

**Game developer and project owner · Vivek Badgujar**

## V8 · Black Rain

Choose **Black Rain** on the title screen for a standalone fictional rescue in Kondhana’s courtyard. Keshav’s brother is tied to an eastern post. A signal fire burns to the west. There is no mission countdown. The rescue creates an in-session checkpoint and leaves the main campaign save alone.

- **Infiltrate.** Watch the sentries turn. Use **E** or **Use** behind a guard for a silent strike. If spotted, defeat the guards before cutting the ropes.
- **Choose the battlefield.** Extinguish the signal to stop arrow volleys, or draw the captain into a red circle and dodge out. Arrows can stagger him, but Keshav must land the final hit.
- **Command the squad.** Press **F** or tap **Charge** to send four Mavlas in from the flanks. Calling them breaks stealth. Their first contact interrupts an attack. The command refreshes when the captain enters fury.
- **Read the captain.** Deflect normal strikes, dodge sweeps and jump when the gold ring is half full. A missed slam leaves him vulnerable.

The raid uses procedural rain, lightning, directional vision checks, conditional dialogue and camera changes. It shares the campaign’s models, terrain and combat controller. The raid and its dialogue are fictional.

## V7 · The Missing Cart

After the warning in *The Descent*, Soma discovers that one family is missing. Keshav and four Mavlas retrace the mountain road. This optional epilogue, its characters and its Marathi and Hindi dialogue are fictional. Choose **The Missing Cart** on the title screen or after warning Patil. Starting it replaces the current checkpoint.

| Mission | Objective | Limit |
| --- | --- | --- |
| The Last Light | Follow three markers uphill | 18 s |
| Cut the Cordon | Defeat two patrolmen | 48 s |
| The Narrow Road | Hold the circle for 12 seconds. Leaving costs progress. | 36 s |
| Before the Bell | Defeat the guards and captain | 85 s |

The squad pressures secondary opponents and leaves the finishing blow to the player. Blue dots track allies on the map. Each briefing saves a checkpoint. Victory brings Keshav back to the village.

The procedural rig combines weight shifts, head stabilization, knee flexion and a forward sword lunge. The village residents turn toward the player and walk near their homes. The game remains a stylized WebGL prototype.

Run `node test.cjs` and `TOUCH=1 node test.cjs` to simulate the campaign with a mock renderer. These tests cover progression, combat, timeout and retry. Check rendering and input on real devices separately. Run `python pack.py` to regenerate the portable HTML.

## The Descent · A separate mission

Choose **The Descent** on the title screen to start inside Kalyan Darwaza. Starting the mission replaces the active checkpoint. The opening letter imagines counsel from Chhatrapati Shivaji Maharaj. Its wording and the events of this chapter are fictional.

Follow the lanterns downhill. Draw the scout, swordsman and officer into separate fights along the path. Each cleared encounter saves a checkpoint. In the village, find Ganu at the kiln, Soma near the well and Patil at the bell. Get within three metres and press **E** or tap **Use**. When the warning bell rings, the lane stays open for exploration and further conversations.

## Defend Swarajya

Select **Defend Swarajya** on the title screen, or continue after raising the standard at Kondhana. Starting this mission replaces the active checkpoint.

Three in-engine scenes follow the advancing Mughal soldiers, Bhiku’s warning and Keshav’s decision to hold the road. Press Space or tap Skip to go straight to the briefing.

Intercept the first two attackers within five metres. They turn back to the doors if you retreat. Watch gate integrity and defeat both soldiers to reach the second checkpoint. Bhiku reinforces the gate before the commander attacks. Dodge his sweep and counter after a deflection.

This counterattack and the families on the steps are a fictional epilogue to the 1670 story.

## The ride to Kondhana

You are Keshav, a fictional Mavala in Tanaji Malusare’s force. Collect orders on Padmavati Machi at Rajgad and leave by the southern passage. Complete three field missions on the way to Kondhana. Find Bhiku by torchlight and climb the ladder. You have **45 seconds** from landing to defeat the watch and open Kalyan Darwaza. Survive the captain, raise the standard and explore both gates of Kondhana.

| Rajgad departure | Captain duel |
| --- | --- |
| ![Rajgad](raj.jpg) | ![Duel](duel.jpg) |

These earlier images are in-engine renders with the interface hidden. The lineup below stages the five character models together for comparison.

![Keshav, Bhiku, Rafiq, Hamid and the watch captain](cast.jpg)

## Three missions on the approach

Choose **Start from the horse mission** to skip Rajgad and begin a new run. Each mission has its own retry point. These encounters are fictional.

1. **Courier** — Mount the bay horse and pass through four gold rings in order. The 32-second clock starts when you mount.
2. **Silence** — Wait for the patrols to turn, slip past the red circles and recover the dispatch before the detection meter fills.
3. **Beacons** — Watch four flashes across three lanterns. Repeat the sequence to reach Bhiku.

On phones, steer with the left stick and drag on the scene to look around. Push the stick fully to sprint. Tap Ride to mount and Off to dismount. Hold Strike to chain cuts. Tap Guard just before impact to deflect. Phones start at lower graphics settings.

## Play offline

Download the raw **[Mavala.html](Mavala.html)** file or extract the repository ZIP. Open Mavala.html in a browser with WebGL enabled. No installation, server or network connection is needed for this build. Choose High for dynamic shadows or Low for a lower rendering resolution. Progress saves locally when browser storage is available.

| Action | Input |
| --- | --- |
| Move and look | WASD and mouse, or arrow keys to look |
| Call, mount or dismount the horse in riding areas | H |
| Repeat lantern flashes or replay the signal | 1, 2, 3 or R to replay |
| Sprint and jump | Left Shift and Space |
| Talk, climb or operate gate | E |
| Sword attack | Tap left click or J once, or hold for a four-hit combo |
| Guard | Hold right click or K |
| Deflect | Tap right click or K in the last 190 ms before impact |
| Spin | X or Spin on touch screens |
| Roll | Q with a direction, or Q alone to roll back |
| Toggle camera lock | L |
| Field map | M |
| Pause | Esc |

## Fighting the captain

Close the gap and hold J or the left mouse button. Keshav chains a cross cut, backhand, thrust and overhead attack. Each connecting strike removes at least one HP, even against a guard. The thrust has extra reach and the overhead can interrupt the captain. The captain enters the fight after Kalyan Darwaza opens.

The red bar tracks health. The gold bar shows how near an opponent is to losing their guard. A deflection creates an opening for a counter. Release guard and strike immediately. Watch for a low sweep after the first cut and dodge it. At six HP or less the captain attacks more quickly. A failed gate run restarts at the top of the climb.

## Engineering notes

- **Rendering** — Procedural gravel and basalt textures, a GLSL sky, instanced foliage, wind deformation, sunset lighting and torch halos and a player-centered shadow map.
- **Character animation** — Five parameterized facial meshes with different jaws, brows, noses, hair, clothing and equipment share an articulated rig. Hierarchical joints blend stride, breathing, shield guard, sword strikes and climbing. The four-boss dhal uses a Blender Cycles render.
- **Gameplay** — Camera-relative acceleration, jump physics, obstacle collision, sentry pursuit, timed deflections, guard breaks, active strike frames, blade trails, evasive movement, stamina, checkpoint restoration and a field map driven by world coordinates.
- **Scope** — Two compact, stylized environments with a playable approach to the fort. The buildings, sunset lighting and mission choreography are artistic interpretations. There is no full historical campaign or geographically accurate reconstruction.

## Develop and test

Run these commands from the repository root. Node.js runs the smoke test and Python 3 builds the portable edition. Neither requires extra packages.

```sh
node test.cjs
TOUCH=1 node test.cjs
python pack.py
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/) to develop with index.html and game.js. The combat tests check keyboard and mouse inputs at simulated 24, 60 and 120 FPS, distinct blade positions, misses, guarded damage and enemy defeats. The smoke test checks downhill combat, conversations and village collision as well as cinematic progression, skipping, a gate breach, both defence waves, touch gestures, mounted travel, patrol detection, lantern input, mission retries, departure, climbing, deflections, dodges, the ending, gate timeout and checkpoint recovery with the renderer stubbed. It does not measure GPU performance. The bundled Three.js r160 classic build is deprecated upstream. See [its MIT license](THREE-LICENSE.txt).

To recreate the shield, run `blender -b -P dhal.py` using Blender 4.3, then `magick dhal.png -resize 512 -quality 83 dhal.jpg`. Rebuild with pack.py after editing source or art.

## Historical context

The Maratha capture of Kondhana in 1670 under Chhatrapati Shivaji Maharaj and the death of Tanaji Malusare anchor the story. Keshav, Bhiku, the guards, the captain, the dialogue, the time limit and the individual tasks are fictional. The historical inspiration includes the departure from Rajgad, the night ascent and the opening of the gate. The playable landmarks include the Padmavati temple, Pune Darwaza, Kalyan Darwaza and Dev Take. Their dimensions and relative positions are compressed for play. The title uses “siege” for dramatic effect. The historical action was a surprise assault.

Further reading: [Maharashtra Tourism](https://maharashtratourism.gov.in/fort/sinhagad/) · [Pune District](https://pune.gov.in/en/tourist-place/sinhagad/)

Additional references include the [Poona District Gazetteer](https://www.gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/Poona/PART%20VI/Chap%20%2820%29/Places%20Of%20Interest.htm), [Incredible India](https://www.prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/pune/sinhagad-fort.html) and the [historical account hosted by IGNCA](https://ignca.gov.in/Asi_data/14085.pdf#page=84).
