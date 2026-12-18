# Single-image 3D models: which one should you use?

All eight models below take **one photo** and return **3D in a single forward pass**, in about a second to under a minute. There is no per-scene optimisation and no extra views. They differ in what they return, how they handle the camera and scale, and what happens when you move away from the original viewpoint.

The numbers come from our own runs on 7 test images (indoor, outdoor, aerial, street, anime, a stylised render), on one H200 GPU. See [../README.md](../README.md) for the setup and [index.html](index.html) in this folder for the interactive viewer.

## Two families

**Point maps** (Pi3, Pi3X, VGGT-1B, VGGT-Ω, Depth Anything 3, MoGe) give one 3D point per pixel. You get exactly what the camera saw, placed in 3D. They are fast and geometrically honest. The catch: anything the camera did not see is missing, so when you orbit the result you see holes and stretched edges.

**3D Gaussians** (ML-Sharp, InfiniSplat) give a 3D Gaussian splat scene you can render from new viewpoints. They also fill in some of what was hidden, so a moved camera shows a more complete picture. The catch: the files are much bigger, the models are slower, and the hidden parts are guesses.

## At a glance

| Model | Output | Scale | Time (s) | Output file | Best at | Licence (weights) |
|---|---|---|---|---|---|---|
| Pi3 | point map | relative | 0.7–0.9 | ~3–4 MB | solid all-rounder, clean geometry | non-commercial (CC BY-NC 4.0) |
| Pi3X | point map | metric (approx.) | 0.9–1.1 | ~3–4 MB | Pi3 plus a rough metric scale | non-commercial (CC BY-NC 4.0) |
| VGGT-1B | point map | relative | 0.7–1.1 | ~2–3 MB | landscape photos; large ecosystem | VGGT License (check terms) |
| VGGT-Ω | point map | relative | **0.6–0.7** | ~4 MB | fastest, lowest memory of the multi-view models | non-commercial, gated access |
| DA3-Nested | point map | **metric** | 1.0–1.1 | ~2–3 MB | real-world metres | non-commercial (CC BY-NC 4.0) |
| MoGe-L | point map | affine-invariant | 1.4–2.3 | 2–41 MB | full-resolution detail | MIT (code; check weights card) |
| ML-Sharp | 3D Gaussians | metric (approx.) | 4.6–6.0 | 66 MB | **best novel views** near the input | Apple research-only |
| InfiniSplat | 3D Gaussians | metric (approx.) | 30–49* | 83 MB | 3DGS with a fixed, large input size | free; organisations must register (PRL) |

Times are inference on an H200, including the first-call warm-up. *InfiniSplat is wall-clock time including model load, because it runs through its own command line. Check each licence yourself before commercial use; this table is a summary, not legal advice.

---

## Pi3 and Pi3X

**What it is.** π³ ("Permutation-Equivariant Visual Geometry Learning", [arXiv 2507.13347](https://arxiv.org/abs/2507.13347)) is a multi-view model that does not pick a reference frame: every input image is treated the same way. With one image it predicts a point map, the camera and a confidence map. **Pi3X** is the authors' engineering update. It adds a metric-scale head and optional conditioning on known camera or depth.

**Good at.** Clean, consistent geometry on every image we tried, at about 1 second. A good default if you just want points.

**Watch out for.** Pi3X's "metric" scale from a single photo is rough. Its scale factor stayed between 0.281 and 0.287 on all 7 images, so it is close to a fixed rescale of Pi3. For example, it put the aerial canyon only about 6 m deep. Treat it as a ballpark figure. The weights are non-commercial.

## VGGT-1B

**What it is.** VGGT ("Visual Geometry Grounded Transformer", Meta and Oxford, [arXiv 2503.11651](https://arxiv.org/abs/2503.11651)) is a 1B-parameter transformer that predicts cameras, depth, point maps and tracks from one to hundreds of views. It is the most widely used model in this group.

**Good at.** Landscape photos, and anything where you might later add more views of the same scene.

**Watch out for.** **Portrait photos.** By default its preprocessing crops portrait images to a square. Without the crop, it predicts the same field of view horizontally and vertically (fy/fx ≈ 1.33), so the reconstruction comes out about a third too wide. It also used the most memory in our runs (7.3 GB).

## VGGT-Ω

**What it is.** The successor to VGGT (Oxford and Meta, [arXiv 2605.15195](https://arxiv.org/abs/2605.15195)). We used the 1B model at 512 px.

**Good at.** Speed and memory: it was the fastest point-map model in our runs (0.6–0.7 s, 4.8 GB). It also does **not** have VGGT-1B's portrait problem.

**Watch out for.** The weights are gated (you request access on Hugging Face) and the licence is non-commercial research only.

## Depth Anything 3 (Nested Giant-Large 1.1)

**What it is.** DA3 ("Recovering the Visual Space from Any Views", [arXiv 2511.10647](https://arxiv.org/abs/2511.10647)) predicts depth and camera rays from any number of views. The "Nested" model pairs a giant model for geometry with a large model for metric scale. It also gives a sky mask. 1.4B parameters.

**Good at.** **Real-world scale.** Its output is in metres, from a model trained specifically for metric depth. Use it if distances matter, for example robotics, measurement or placing objects.

**Watch out for.** Different metric models disagree by 1.4–2.9× on indoor depth, so check against something you know. The default GLB exporter's confidence threshold cuts large holes in single-image results; we used a plain 2% cut instead. Weights are non-commercial.

## MoGe (ViT-L, v1)

**What it is.** Microsoft's monocular geometry model ([arXiv 2410.19115](https://arxiv.org/abs/2410.19115)). It predicts an affine-invariant point map (shape correct up to scale and shift) plus the camera's focal length. A newer MoGe-2 adds metric scale.

**Good at.** **Detail.** It works at full image resolution, so a 12-megapixel photo gives millions of points. It also used the least GPU memory (2.5 GB), and the code is MIT-licensed.

**Watch out for.** The output size depends on the image: from 1.7 MB on a small frame to 41 MB on a large photo, and up to 2.7M points. You may need to subsample before displaying it on the web. No metric scale in v1.

## ML-Sharp (Apple)

**What it is.** "Sharp Monocular View Synthesis in Less Than a Second" ([arXiv 2512.10685](https://arxiv.org/abs/2512.10685)). It turns one photo into about 1.2M 3D Gaussians, in approximately metric scale.

**Good at.** **Moving the camera.** It covered 85–97% of the view after a 30° orbit, against 60–84% for the point-map models. If the goal is "turn my photo into something I can look around in", start here.

**Watch out for.** It does not estimate the field of view. It reads the focal length from EXIF, or else assumes a 30 mm lens (about 47° on portrait images, 62–64° on landscape). On wide shots such as the bedroom (where other models found 96–111°), the scene comes out squeezed. Large floaters appear once you move far from the input view. Files are about 66 MB, and the licence is research-only.

## InfiniSplat

**What it is.** "Implicit Gaussian Decoding for Large-Baseline Monocular View Synthesis" (ZJU3DV, [arXiv 2608.02437](https://arxiv.org/abs/2608.02437)). One photo, optionally with a depth-sensor map, becomes about 1.5M 3D Gaussians. It is designed for larger camera moves.

**Good at.** Gaussian output with an optional depth input, if you have a depth sensor.

**Watch out for.** It resizes every image to 1536×1152 landscape, even portrait ones, and assumes a fixed field of view, like ML-Sharp. It was the slowest in our setup (30–49 s including model load) and has the biggest files (83 MB). In our tests it filled less of the moved view than ML-Sharp (68–89%). The licence is free, but a company or organisation must register its project before using it.

---

## Which one should I pick?

- **I want to look around my photo, or make a short 3D clip of it:** ML-Sharp. Try InfiniSplat if you have a depth map too.
- **I need real distances (metres):** Depth Anything 3 Nested. Check it against one known length.
- **I need geometry fast, at scale:** VGGT-Ω if you can get access, otherwise Pi3.
- **I need maximum detail from a high-resolution photo:** MoGe.
- **My photos are portrait and I'm using VGGT-1B:** keep its default square crop, or switch to VGGT-Ω or Pi3.
- **I will add more views of the same scene later:** Pi3, VGGT or DA3. All three accept many images, not just one.
- **I need it in a commercial product:** check the licences first. Of the models here, only MoGe has MIT-licensed code. InfiniSplat is usable after free registration. The rest are research or non-commercial only.

## Making a video or blog from this

- Show each model's input view first. They all reproduce the photo, so the first shot looks identical; then orbit 30° and the differences appear. The viewer's "Swing" button does this.
- Use the bedroom image for the field-of-view story (Gaussian models about 62°, point models about 100°+) and the living room for VGGT-1B's portrait stretch.
- Use the depth colouring to show scale disagreements; the RGB view hides them.
- Put the "Output file" column on screen when you talk about 3D Gaussians: 66–83 MB against 3 MB for points is easy to grasp.
