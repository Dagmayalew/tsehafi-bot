FROM rust:1-bookworm AS engine
WORKDIR /b
COPY scripts scripts
RUN sh scripts/setup.sh

FROM golang:1.23-bookworm AS build
WORKDIR /b
COPY go.mod *.go ./
COPY --from=engine /b/third_party third_party
RUN go build -trimpath -o /tsehafi .

FROM debian:bookworm-slim
# For PDF export, add: libreoffice-writer fonts-noto-core
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/* && useradd -u 1000 bot && mkdir /data && chown bot /data
COPY --from=build /tsehafi /usr/local/bin/tsehafi
COPY --from=engine /b/models /models
COPY scripts/start.sh /start.sh
# PARALLEL=1 and MAX_MINUTES=5 fit a 512 MB server
ENV MODELS_DIR=/models DATA_DIR=/data PARALLEL=1 MAX_MINUTES=5
VOLUME /data
CMD ["sh", "/start.sh"]
