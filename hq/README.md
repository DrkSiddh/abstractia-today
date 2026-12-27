# ABSTRACTIA HQ

A single self-contained page: the day changes, and every wall, screen and room changes with it.

- `src/page.html`, `page.css`, `page.js`: the page
- `src/planes.js`: lays ABSTRACTIA onto each surface along that surface's own plane
- `src/walk.js`: the three-level walk-through (Three.js)
- `tools/scenes.py`: corner points for every green-screen surface
- `tools/greenscreen_planes.py`, then `tools/facades.py`: turn the source pictures into plates and masks
- `tools/build.py <assets>`: folds everything into `index.html`

Bundle the walk before building:

```bash
npx esbuild src/walk.js --bundle --minify --format=iife --global-name=HQWalk --outfile=<assets>/walk.min.js
```

`index.html` is not committed. It carries location photographs whose rights are not cleared, and this repository is public.
