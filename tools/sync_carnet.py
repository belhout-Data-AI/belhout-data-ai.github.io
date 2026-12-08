"""Copy the Carnet de voiture demo into both portfolio sites.

Usage:  python tools/sync_carnet.py <path to the carnet-de-voiture repo>

Writes <site>/carnet/index.html, poster.png and p207.json for paris/ and frankfurt/.
The copy is the app embedded in the car logbook page:
  - three.js r128 and GLTFLoader come from cdnjs / jsDelivr (allowed by the artifact host) instead of vendor/;
  - the Peugeot 207 model p207.json (glTF, 3.4 MB) is copied as is (the artifact host does not serve .glb);
  - the yellow demo banner stays hidden, as on GitHub Pages;
  - Claude (photos, maintenance plan, diagnosis) and voice dictation are never requested in demo mode.
Run it again after changing the app, then republish.
"""
import pathlib
import shutil
import sys

PATCHES = [
    ('<script src="vendor/three.min.js"></script>\n<script src="vendor/GLTFLoader.js"></script>',
     '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n'
     '<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>'),
    ("window.claude?.use?.('sample').then(",
     "if(!S.demo)window.claude?.use?.('sample').then("),
    ("window.claude?.use?.('dictation').then(",
     "if(!S.demo)window.claude?.use?.('dictation').then("),
    ("if(!S.standalone)$('#demo').hidden=false;", ""),
]


def main():
    src = pathlib.Path(sys.argv[1])
    root = pathlib.Path(__file__).resolve().parent.parent
    html = (src / "index.html").read_text(encoding="utf-8")
    for old, new in PATCHES:
        if html.count(old) != 1:
            sys.exit(f"patch target not found exactly once: {old[:60]!r}")
        html = html.replace(old, new)
    html = html.replace("<head>", "<head>\n<!-- Copie générée par tools/sync_carnet.py : modifier l'original, pas ce fichier. -->", 1)
    for site in ("paris", "frankfurt"):
        out = root / site / "carnet"
        out.mkdir(exist_ok=True)
        (out / "index.html").write_text(html, encoding="utf-8")
        shutil.copyfile(src / "docs" / "captures" / "diagnostic.png", out / "poster.png")
        shutil.copyfile(src / "p207.json", out / "p207.json")
        print("wrote", out)


if __name__ == "__main__":
    main()
