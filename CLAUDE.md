# Fidel (ፊደል): notes for the coding agent

Telegram Mini App and website that turns Amharic speech, audio and video into text, Word files and captioned videos.
Live: https://dagmayalew.github.io/tsehafi-bot/ (GitHub Pages, branch `main`, so **every push goes live in a minute or two**). Bot: @tsehafi_et_bot. Called Tsehafi (ጸሐፊ) before `app-17`; the address, repo and bot username keep that name. Name and logo (`icon.png`) are the same as the Fidel keyboard for Android (`et.fidel.keyboard`).

## Rules
- No server, no build step, no framework. Everything runs on the phone; nobody's voice, text or video leaves it.
- After any app change raise the number in `sw.js` (`app-13` → `app-14`) and in `README.md`, and add new files to `FILES` in `sw.js`. Users must reopen the app twice.
- Every visible string exists in both `am` and `en` in `TEXT` (`app.js`). The page opens in English; speech stays Amharic. Amharic uses the polite form and the spelling ርእስ.
- Make small edits, not rewrites. This repo is public: no tokens, no personal recordings.

## Files
- `app.js`: screens, library (books → chapters, notes → pages), speech flow, timed lines (`cues`, `place`), SRT, export sheet, `burn()` dialog.
- `worker.js`, `mic.js`, `engine/`, `models/`: TinyASR in WASM. Keep greedy search (`BEAM = 1`): the default beam drops whole Amharic sentences.
- `mp4.js`: takes AAC sound out of MP4/MOV as 16 kHz mono. `movie.js`: WebCodecs decode → draw → encode, then writes an MP4 with the **original AAC bytes copied**. `burn.js`: caption drawing, plus a slower MediaRecorder way for phones without WebCodecs.
- `cuts.js`: finds silences (no timed line and quiet next to the speech) and fits them to whole AAC frames; `Movie.make` leaves those parts out and `burn.js` shifts the captions. Not in the slower MediaRecorder way.
- `words.js`: word times on timed lines (`w`: hundredths of a second from the line's start; `o`: the text as heard, kept once edited), fillers. `shape.js`: 9:16 crop or blurred edges, for the preview and both ways of making the video.
- `sound.js`: makes the sound anew (decode, clean, cut, music, AAC through `AudioEncoder`), only when music or clean-up is on. `mix.js`: its rows in the dialog. Plug-in points: `Sound.cleaners.light` / `.strong`, `Sound.encoders`.
- `clean/rnnoise-sync.js`: RNNoise, an unchanged third-party file (960 samples late; `sound.js` makes up for it). Not in `FILES`: kept for offline use after the first time.
- `docx.js`: Word export. `server/`: optional Go bot, not used by the app.
- A timed line is an item with `at: [start, end]` in seconds. Anything that cuts the video must shift these too.

## Known limits
- Telegram on Android can't save blobs: hand over through `#w=` links or open the site in a browser. iPhone uses `navigator.share({files})`.
- Files up to 10 minutes are heard twice, 1000 samples apart, because the model can miss sentences depending on the exact start.
- Music and clean-up need `AudioEncoder` with AAC: iOS 26 or newer on iPhone. Fillers are only found when the model writes them down.
- HDR video comes out in standard colour. Mixed Amharic and English is often written wrong.
- Not yet tested on a real iPhone: video making, file picking, Done button.

## Next features, in this order (one per session, ship each before the next)
Built up to `app-16`: all six, none tested on a real phone yet. 2 has RNNoise only; DeepFilterNet (about 23 MB) is left for later.
1. **Cut silences.** Option in the "Video with captions" dialog, off by default. Use gaps between timed lines plus the sound level; keep about 0.15 s on each side. Cut the sound at AAC frame edges so it is still copied, not re-encoded. Shift captions.
2. **Voice clean-up.** Off by default, with Before / After listening. RNNoise for older phones, DeepFilterNet for newer ones; choose from a quick speed test and let the user change it. Check first: licence, a working WASM build, download size. Load it only when switched on. Cleaned sound must be encoded again, and `AudioEncoder` (AAC) is missing on many iPhones, so settle that before building.
3. **Word-by-word highlight captions.** Word times already arrive in `sink.ws` (`{t, s, e}`) but are not saved on the lines; save them and handle edited text.
4. **Remove fillers** (እ, እንትን). Show the finds and let the user choose; እንትን is often a real word. Same cutting code as 1.
5. **Background music that gets quieter under speech.** The user picks their own file. Same encoding question as 2.
6. **Landscape to vertical (9:16).** Crop with a draggable position, or blurred sides.

Not wanted: translation (needs a server), iPhone keyboard.

## Testing
`python3 -m http.server 8077`, then Chrome at phone size. Use a short H.264 clip with speech. For exported video check with ffmpeg that the sound is unchanged when it should be: `ffmpeg -i x.mp4 -map 0:a -c copy -f md5 -`.
