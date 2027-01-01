package main

import (
	"bytes"
	"context"
	"encoding/binary"
	"fmt"
	"math"
	"os/exec"
	"strconv"
	"strings"
)

// decode converts any audio or video file to 16 kHz mono samples, stopping at maxSec.
// -protocol_whitelist keeps a crafted file from making ffmpeg open network addresses.
func decode(ctx context.Context, path string, maxSec int) ([]float32, error) {
	var out, errb bytes.Buffer
	c := exec.CommandContext(ctx, "ffmpeg", "-v", "error", "-nostdin", "-protocol_whitelist", "file,pipe", "-i", path,
		"-map", "0:a:0", "-t", strconv.Itoa(maxSec), "-ar", "16000", "-ac", "1", "-f", "f32le", "pipe:1")
	c.Stdout, c.Stderr = &out, &errb
	if err := c.Run(); err != nil {
		return nil, fmt.Errorf("ffmpeg: %w: %s", err, strings.TrimSpace(errb.String()))
	}
	b := out.Bytes()
	pcm := make([]float32, len(b)/4)
	for i := range pcm {
		pcm[i] = math.Float32frombits(binary.LittleEndian.Uint32(b[i*4:]))
	}
	return pcm, nil
}

const maxPassage = 2500 // characters; keeps each passage inside one Telegram message

// passages joins words into text. With split on, a pause of two seconds or more starts a new paragraph.
func passages(words []Word, split bool) []string {
	var out []string
	var b strings.Builder
	n := 0
	flush := func() {
		if s := strings.TrimSpace(b.String()); s != "" {
			out = append(out, s)
		}
		b.Reset()
		n = 0
	}
	for i, w := range words {
		ended := i > 0 && strings.ContainsAny(lastRune(words[i-1].Text), "።.?!፧")
		if i > 0 && (split && w.Start-words[i-1].End >= 2 || n > maxPassage*8/10 && ended || n > maxPassage) {
			flush()
		}
		if n > 0 && !w.Join {
			b.WriteByte(' ')
		}
		b.WriteString(w.Text)
		n += len([]rune(w.Text)) + 1
	}
	flush()
	return out
}

func lastRune(s string) string {
	r := []rune(s)
	if len(r) == 0 {
		return " "
	}
	return string(r[len(r)-1])
}
