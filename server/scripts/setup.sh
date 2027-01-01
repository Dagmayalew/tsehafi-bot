#!/bin/sh
# Builds the TinyASR engine and unpacks the models. Needs git, cargo (Rust 1.85+) and about 400 MB.
set -e
cd "$(dirname "$0")/.."
REV=c2e03f2
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
git clone --quiet https://github.com/dkaraush/tinyasr "$T/t"
(cd "$T/t" && git checkout --quiet $REV && cargo build --release --features c-api)
mkdir -p third_party/lib third_party/include models
cp "$T/t/target/release/libtinyasr.a" third_party/lib/
cp "$T/t/include/tinyasr.h" third_party/include/
gunzip -c "$T/t/models/am.tzf.gz" > models/am.tzf
gunzip -c "$T/t/models/en-ru-uk.tzf.gz" > models/en.tzf
gunzip -c "$T/t/models/silero_vad.onnx.gz" > models/vad.onnx
