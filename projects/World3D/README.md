# World3D web pages

Everything needed to view or re-host the two pages, plus the model guide.

| Path | What it is |
|---|---|
| `index.html` | Interactive comparison page (WebGL viewer, results table, renders). Same as the live artifact "Single-image 3D comparison". |
| `manifest.json` | Scene and model list used by `index.html` when served from this folder (local file paths). |
| `data/<image>/` | Per image: `input.jpg`, `grid.jpg`, `orbit_all.mp4` and one `<model>.glb` per model (the 3D data the viewer loads). |
| `blog/index.html`, `blog/figures/` | Blog draft "The Input View Lies", with its 8 figures. Same as the live artifact. |
| `METHODS.md` | Short guide to the 8 models and which to pick. Copy of `../METHODS.md`. |
| `manifest_hosted.json` | The `manifest.json` of the hosted artifact: same content, plus a `url` per model pointing at the uploaded `.glb` asset. |
| `hosted_assets.json` | Map from `<image>/<model>` to the uploaded asset URL. |
| `index_v1_original.html` | The first (dark) design of the comparison page, kept for reference. It does not have the later GPU-reset fixes. |

## View locally

```bash
cd /shared/amin/code/playground/World3D/present
python -m http.server 8000
# comparison: http://localhost:8000/        blog: http://localhost:8000/blog/
```
Opening the HTML file directly (file://) does not work, because the page fetches `manifest.json` and the `.glb` files.

## Live artifacts (private to the owner)

- Comparison page: https://claude.ai/artifact/TSNCVUaP6ahScdMsHJ3ccw (slug `d6184362-13b8-4923-a597-3106f5d030f0`)
- Blog draft: https://claude.ai/artifact/VerLjGr3qrL5q9BLQr5JH3 (slug `e808cf15-5230-4565-aef7-74c92f33bcd6`)

The hosted comparison page serves `manifest_hosted.json` as its `manifest.json`. Its `.glb` files are artifact assets (the `url` fields), not files in the artifact.

## Where things are generated

- `data/` and `manifest.json`: `../compare/export_web.py` (one run per image).
- Blog figures: `../blog/render_tiles.py` then `../blog/make_figures.py`. The originals stay in `../blog/`; `blog/` here is a copy.
- `METHODS.md`: edit `../METHODS.md` and copy it here again.
