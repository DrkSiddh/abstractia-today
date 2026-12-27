# ABSTRACTIA HQ

A single self-contained page: the day changes, and every wall, screen and room changes with it.

- `src/page.html`, `page.css`, `page.js`: the page
- `src/planes.js`: lays ABSTRACTIA onto each surface along that surface's own plane
- `src/walk.js`: the three-level walk-through (Three.js), its hotspots, the 24 Hours ring, the Vault, the wrapping arms and the three art machines
- `src/docent.json`: the docent script, one title and transcript per clip. Each key has a matching `voice/<key>.mp3` in the assets folder
- `tools/scenes.py`: corner points for every green-screen surface, and the signs that get relettered. `SIGN_FONT` and `WIDE_FONT` choose the typefaces
- `tools/greenscreen_planes.py`, then `tools/facades.py`: turn the source pictures into plates and masks
- `tools/build.py <assets>`: folds everything into `index.html`

Bundle the walk before building:

```bash
npx esbuild src/walk.js --bundle --minify --format=iife --global-name=HQWalk --outfile=<assets>/walk.min.js
```

`index.html` is not committed. It carries location photographs whose rights are not cleared, and this repository is public.
