# 3d-website

**Orbit** — an interactive 3D website built with [Three.js](https://threejs.org/).

## Features

- Spinning 3D hero shape with three switchable geometries (Knot, Crystal, Ring)
- Drag to orbit, scroll to zoom (OrbitControls with damping)
- Click the shape to randomize its color
- Starfield background, ground grid, fog, and dynamic lighting
- Live FPS meter

## Run locally

No build step needed — serve the folder and open it in a browser:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then visit http://localhost:8000.
