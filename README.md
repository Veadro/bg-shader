# bg-shader

Fullscreen WebGL shader background (fog drift + refraction + glow) using `bg.png`.

## Run locally
From this folder:

```bash
python -m http.server 8000
```

Then open:
http://localhost:8000

## Notes
- DPR is capped at 1.5 for mobile/tablet performance.
- To cap at 30fps, set `TARGET_DT = 1000/30` in `index.html`.
