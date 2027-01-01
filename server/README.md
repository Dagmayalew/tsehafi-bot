# Tsehafi (ጸሐፊ)
A Telegram bot for writers: voice messages in, an Amharic or English document out. Speech is recognised on your own server by TinyASR.

## Run
1. In Telegram, open @BotFather, send `/newbot`, and copy the token.
2. `cp .env.example .env` and put the token in it.
3. `docker compose up -d --build`

Without Docker: `scripts/setup.sh`, then `go build -o tsehafi . && BOT_TOKEN=... ./tsehafi`. Needs Go 1.23+, Rust and ffmpeg.
The bot uses long polling: no domain, HTTPS or open port is needed. Run one copy per token.

## Extend
- Another speech engine: implement `Transcriber` (asr.go).
- Another file type: add an `Exporter` (export.go). It appears in /settings by itself. PDF appears when LibreOffice is installed.
- Words the bot says: text.go, Amharic and English side by side.

## Data
One JSON file per writer in `DATA_DIR`. Back it up: it holds people's books. Recordings are deleted after transcription.

## Test
`go test ./...`, or with real speech `TEST_AUDIO=voice.ogg go test -run RealSpeech -v .`

TinyASR: Apache-2.0 (Telegram / dkaraush). Silero VAD: MIT.
