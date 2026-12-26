"""Assemble the portable game with no server or external requests."""
from pathlib import Path
from base64 import b64encode

def read(path):
    return Path(path).read_text(encoding="utf-8")

page = read("index.html").replace("game.js?v=5", "game.js")
texture = "data:image/jpeg;base64," + b64encode(Path("dhal.jpg").read_bytes()).decode()
for name in ["three.min.js", "game.js"]:
    source = read(name).replace("dhal.jpg", texture).replace("</script", r"<\/script")
    page = page.replace(f'<script src="{name}"></script>', f"<script>{source}\n</script>")
page = page.replace("</head>", "<!--\n" + read("THREE-LICENSE.txt") + "\n-->\n</head>")
assert '<script src=' not in page and texture in page
Path("Mavala.html").write_text(page, encoding="utf-8")
