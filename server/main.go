// Tsehafi (ጸሐፊ) is a Telegram bot for writers: voice in, an Amharic or English document out.
package main

import (
	"context"
	"log"
	"os"
	"os/exec"
	"os/signal"
	"strconv"
	"strings"
	"syscall"
	"time"
)

func env(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}

func number(k string, def int) int {
	n, err := strconv.Atoi(env(k, strconv.Itoa(def)))
	if err != nil || n < 1 {
		log.Fatalf("%s must be a whole number above 0", k)
	}
	return n
}

func main() {
	token := os.Getenv("BOT_TOKEN")
	if token == "" {
		log.Fatal("Set BOT_TOKEN to the token from @BotFather")
	}
	if _, err := exec.LookPath("ffmpeg"); err != nil {
		log.Fatal("ffmpeg is not installed")
	}
	var allowed map[int64]bool
	for _, s := range strings.FieldsFunc(os.Getenv("ALLOWED_USERS"), func(r rune) bool { return r == ',' || r == ' ' }) {
		id, err := strconv.ParseInt(s, 10, 64)
		if err != nil {
			log.Fatalf("ALLOWED_USERS: %q is not a Telegram user number", s)
		}
		if allowed == nil {
			allowed = map[int64]bool{}
		}
		allowed[id] = true
	}
	st, err := NewStore(env("DATA_DIR", "data"))
	if err != nil {
		log.Fatal(err)
	}
	if f, err := os.CreateTemp(st.dir, "tmp-*"); err != nil { // better to stop now than to lose a writer's work later
		log.Fatalf("cannot write to DATA_DIR: %v", err)
	} else {
		f.Close()
		os.Remove(f.Name())
	}
	asr, err := NewTinyASR(env("MODELS_DIR", "models"), "am", "en")
	if err != nil {
		log.Fatal(err)
	}
	tg := NewTelegram(strings.TrimRight(env("TELEGRAM_API", "https://api.telegram.org"), "/"), token)
	bot := NewBot(tg, st, asr, number("PARALLEL", 2), number("MAX_MINUTES", 15), allowed)

	poll, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	work, cancel := context.WithCancel(context.Background())
	defer cancel()
	go func() { // after a stop signal, give recordings in progress two minutes
		<-poll.Done()
		time.Sleep(2 * time.Minute)
		cancel()
	}()
	log.Print("Tsehafi is running")
	bot.Run(poll, work)
	log.Print("Stopped")
}
