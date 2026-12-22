# Theatre of Steel

A grand strategy war game in the spirit of Hearts of Iron IV, for phones and computers. Plain HTML, CSS and JavaScript with WebGL 2; no libraries.

- **Play on a computer:** open `dist/theatre-of-steel.html`.
- **Saving:** the game saves itself every few seconds. If it is closed mid-game, it offers to continue or start over next time. There are also three save slots in the menu.
- **Rebuild that file:** `python tools/build.py`
- **Build the Android app:** `python tools/build.py --sdk <Android SDK folder>` writes `dist/theatre-of-steel.apk` (Android 8 or newer).
- **Work on the code:** `python tools/serve.py`, then open `http://localhost:8136/src/index.html`.
- **Test the simulation:** open `http://localhost:8136/tests/sim.html` and run `sims([{seed:1,to:'1946-01-01',ms:200000}])` in the console.

| File | What it holds |
|---|---|
| `src/data.js` | Countries, equipment, technology, focuses, laws |
| `src/sim.js` | Rules: economy, combat, supply, diplomacy, saves |
| `src/ai.js` | Computer-run countries |
| `src/map.js` | Map drawing |
| `src/ui.js` | Panels, touch and mouse input, game loop |
| `tools/build_map.py` | Turns `tools/provinces.txt` into `src/mapdata.js` |
