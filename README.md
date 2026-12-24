# Merge Waste Collection Routes — DSA in C

## Run online

Open the GitHub Pages site: https://sharmarishabh9134-rgb.github.io/abaactivity/

The existing dashboard now runs the C route engine directly in your browser via **WebAssembly**. No Python server, GCC installation, API endpoint, or Live Server is needed to use the published website.

Click **Calculate merged route** on the included five-location example. Expected route: 0 -> 2 -> 1 -> 3 -> 4 -> 3 -> 1 -> 2 -> 0. Total distance: **20 km**.

## How it works

- `backend.c`: C implementation of a weighted graph, adjacency matrix, Dijkstra shortest paths, greedy nearest-neighbor selection, and predecessor-based path reconstruction.
- `route.wasm`: compiled C engine. JavaScript passes graph data to its memory, calls the C algorithm and displays its results.
- `index.html`, `style.css`, `script.js`: the existing dashboard; only the backend connection has changed.
- `server.py`: optional legacy local server, not needed by GitHub Pages.
- `build-wasm.sh`, `test-wasm.cjs`, `test-frontend.cjs`: reproducible compilation and regression tests.

The graph supports 2–20 locations. Location 0 is the depot. Enter positive integer distances; zero means no road. For two-way roads enter matching weights in both directions. The greedy algorithm is not guaranteed to produce a globally optimal tour.

## Local preview

From this directory run `python -m http.server 8000` and open http://localhost:8000/. The browser loads the committed WebAssembly file; Python is only serving static files.

## Rebuild and test (developers)

With Clang and LLD installed (WebAssembly target enabled) and Node.js:

```sh
sh build-wasm.sh
node test-wasm.cjs
node test-frontend.cjs
```

Commit the updated `route.wasm` whenever the C code changes. To run the C algorithm as a standalone command-line program, compile with `gcc -std=c11 backend.c -o backend`; input is the vertex count, adjacency matrix, and selected-point flags.

For GitHub Pages, use Settings → Pages → Deploy from a branch → main → / (root).
