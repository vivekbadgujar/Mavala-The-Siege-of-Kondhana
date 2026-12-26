"""Blender 4.3: blender -b -t 2 -P motion.py. Bake poses into the portable renderer."""
import json
from pathlib import Path
import bpy

# Each curve is a normalized motion channel in the articulated game rig.
# Turns/angles in radians, pelvis height in metres. Sample at 32 intervals.
clips = {
    "roll": {
        "turn": [0, -.19, -1.32, -2.48, -3.51, -4.79, -5.85, -6.19, -6.28318],
        "lift": [.95, .68, .55, .69, .76, .63, .5, .66, .95],
        "tuck": [0, .48, .88, 1, 1, .94, .81, .43, 0],
    },
    "spin": {
        "turn": [0, .58, .24, -1.46, -4.14, -6.22, -7.08, -6.79, -6.28318],
        "lift": [.94, .81, .73, .92, 1.09, .94, .71, .8, .94],
        "extend": [0, .33, .21, .4, .78, 1, .86, .43, 0],
    },
    "land": {
        "bend": [0, .96, .77, .35, .07, 0],
    },
    "jump": {
        "lead": [0, 1.2, 1.39, 1.22, .95, .53, .19],
        "trail": [0, -.58, -.44, -.12, .19, .35, .17],
    },
    "counter": {
        "brace": [0, .77, 1, .48, .17, 0],
    },
}
out = {}
for name, channels in clips.items():
    action = bpy.data.actions.new('Mavala_' + name)
    out[name] = {}
    for channel, values in channels.items():
        curve = action.fcurves.new(data_path='["' + channel + '"]')
        for i, v in enumerate(values):
            key = curve.keyframe_points.insert(32 * i / (len(values) - 1), v)
            key.interpolation = "BEZIER"
            key.handle_left_type = key.handle_right_type = "AUTO_CLAMPED"
        curve.update()
        out[name][channel] = [round(curve.evaluate(i), 5) for i in range(33)]
path = Path(__file__).resolve().with_name('game.js')
src = path.read_text()
start, end = '// Baked motion start', '// Baked motion end'
assert start in src and end in src
path.write_text(src.split(start)[0] + start + '\n// prettier-ignore\nconst baked = ' +
                json.dumps(out, separators=(',', ':')) + ';\n' + end + src.split(end)[1])
