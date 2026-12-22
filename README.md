# Theatre of Steel

A grand strategy war game in the spirit of Hearts of Iron IV, for phones and computers. Plain HTML, CSS and JavaScript with WebGL 2; no libraries.

- **Play in a browser:** https://mehmetakiftskrn.github.io/theatre-of-steel/
- **Play offline on a computer:** open `dist/theatre-of-steel.html`.
- **Play on Android:** install `theatre-of-steel.apk` from the [releases page](https://github.com/MehmetAkifTSKRN/theatre-of-steel/releases).
- **Saving:** the game saves itself every few seconds. If it is closed mid-game, it offers to continue or start over next time. There are also three save slots in the menu.
- **Languages:** Turkish by default, with English on the title screen and in the menu. Translations are in `src/lang.js`; `tests/lang.js` lists any text that has none.
- **Rebuild the offline file:** `python tools/build.py`
- **Build the Android app:** `python tools/build.py --sdk <Android SDK folder>` writes `dist/theatre-of-steel.apk` (Android 8 or newer). It signs with `android/test.keystore`, made on the first build and kept out of Git; keep that file, because updates must use the same key.
- **Work on the code:** `python tools/serve.py`, then open `http://localhost:8136/src/index.html`.
- **Test the simulation:** open `http://localhost:8136/tests/sim.html` and run `sims([{seed:1,to:'1946-01-01',ms:200000}])` in the console.

| File | What it holds |
|---|---|
| `src/data.js` | Countries, equipment, technology, focuses, laws |
| `src/lang.js` | Turkish translation and language switching |
| `src/sim.js` | Rules: economy, combat, supply, diplomacy, saves |
| `src/ai.js` | Computer-run countries |
| `src/map.js` | Map drawing |
| `src/ui.js` | Panels, touch and mouse input, game loop |
| `tools/build_map.py` | Turns `tools/provinces.txt` into `src/mapdata.js` |
