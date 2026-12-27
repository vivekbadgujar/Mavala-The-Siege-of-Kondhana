"""Assemble the portable game with no server or external requests."""
from pathlib import Path
import json
from base64 import b64encode

def read(path):
    return Path(path).read_text(encoding="utf-8")

page = read("index.html").replace("game.js?v=12", "game.js")
page = page.replace('<a href="Mavala.html" download="Mavala-The-Third-Bell.html">Download offline</a>', "")
texture = "data:image/jpeg;base64," + b64encode(Path("dhal.jpg").read_bytes()).decode()
for name in ["three.min.js", "game.js"]:
    source = read(name).replace("dhal.jpg", texture).replace("</script", r"<\/script")
    if name == "game.js":
        key = "const embeddedNovel=null;"
        assert key in source
        story = json.dumps(read("Kahani.html"), ensure_ascii=False).replace("</script", r"<\/script")
        source = source.replace(key,"const embeddedNovel="+story+";")
        for role in "kt":
            for i in (2,4):
                file = Path(f"audio/{role}{i}.mp3")
                assert str(file.as_posix()) in source
                source = source.replace(file.as_posix(), "data:audio/mpeg;base64," + b64encode(file.read_bytes()).decode())
    page = page.replace(f'<script src="{name}"></script>', f"<script>{source}\n</script>")
page = page.replace("</head>", "<!--\n" + read("THREE-LICENSE.txt") + "\n-->\n</head>", 1)
assert '<script src=' not in page and texture in page
Path("Mavala.html").write_text(page, encoding="utf-8")
