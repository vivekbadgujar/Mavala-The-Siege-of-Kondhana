"""Blender 4.3: blender -b -t 2 -P motion.py. Bake poses into the portable renderer."""
import json
from pathlib import Path
import bpy

# Each curve is a normalized motion channel in the articulated game rig.
# Turns/angles in radians, pelvis height in metres. Sample at 32 intervals.
clips = {
    "kneel": {
        "drop": [0,.04,.22,.4,.44,.41],
        "tilt": [0,.12,.46,.55,.38,.27],
        "reach": [0,.3,.57,1,.87,.66],
    },
    "evade": {
        "dip": [0,.09,.25,.32,.21,.08,0],
        "lean": [0,.32,.49,.52,.37,.16,0],
    },
    "pull": {
        "shoulder": [.24,.74,1.92,2.69,2.57,1.64,.75,.31,.24],
        "bend": [0,.04,.08,.03,.04,.18,.27,.14,0],
        "elbow": [.42,.69,.45,.29,.53,1.12,1.28,.9,.42],
    },
    "fall": {
        "roll": [0,.09,.21,.49,1.02,1.62,1.47,1.52],
        "sink": [0,.05,.33,.53,.64,.8,.77,.8],
    },
    "lift": {
        "bend": [0,.32,.51,.48,.31,.06,0],
        "raise": [0,0,.09,.38,.8,1,1],
        "reach": [0,.48,.96,1,.94,.97,1],
    },
    "sever": {
        "blade": [.3, 1.1, 2.7, 2.82, 1.25, .21, .15, .3],
        "twist": [.1, -.38, -.8, -.51, .27, .84, .35, .12],
        "dip": [0, .03, 0, .025, .16, .25, .13, 0],
    },
    "stride": {
        "knee": [0, .15, .55, .91, .56, .16, .08, .02, 0],
        "arm": [-.6, -.44, 0, .56, .7, .48, 0, -.38, -.6],
    },
    "flinch": {
        "chest": [0, .37, .49, .28, .1, 0],
        "head": [0, -.14, .22, .3, .13, 0],
    },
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
