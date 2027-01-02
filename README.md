# ጸሐፊ (Tsehafi)
Speak, and it becomes an Amharic or English document. A Telegram Mini App and website that runs entirely on the writer's phone: no server, and no sound or text leaves the device.

- `index.html`, `app.js`: the app. `worker.js`: speech recognition. `docx.js`: makes the Word file. `mp4.js`: takes the sound out of a video. `burn.js`, `movie.js`: draw captions onto a video and keep its original sound. `cuts.js`: finds the silences to cut. `words.js`: word times and fillers. `shape.js`: upright 9:16 video. `sound.js`, `mix.js`: background music and voice clean-up. `sw.js`: opens offline.
- `engine/`, `models/`: TinyASR (WebAssembly, commit c2e03f2) and its Amharic and English models, Apache-2.0. Silero VAD: MIT. `fonts/`: Noto Serif Ethiopic, OFL.
- `clean/`: RNNoise 0.2 (BSD) as built by `@jitsi/rnnoise-wasm` 0.2.1 (Apache-2.0), unchanged. Loaded only when voice clean-up is on.
- `server/`: an optional bot in Go that does the same through voice messages. It needs a server of its own. The app doesn't use it.

## Publish
Any static host with HTTPS works. On GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)`.
Then in @BotFather: the bot, Bot Settings, Menu Button, and give it the page's address.

After changing `index.html`, `app.js` or other app files, raise the number in `sw.js` (now `app-16`).

## Try it locally
`python3 -m http.server` and open http://localhost:8000
