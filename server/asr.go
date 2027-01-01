package main

/*
#cgo CFLAGS: -I${SRCDIR}/third_party/include
#cgo LDFLAGS: -L${SRCDIR}/third_party/lib -ltinyasr -lm -ldl -lpthread
#include <stdlib.h>
#include "tinyasr.h"
*/
import "C"

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"path/filepath"
	"unsafe"
)

// Word is one recognised word with its time in seconds.
type Word struct {
	Text  string  `json:"text"`
	Start float64 `json:"start"`
	End   float64 `json:"end"`
	Join  bool    `json:"join"`
}

// Transcriber turns 16 kHz mono audio into words. Add a cloud engine by implementing it.
type Transcriber interface {
	Transcribe(ctx context.Context, pcm []float32, lang string) ([]Word, error)
}

// TinyASR runs on this machine's CPU. Loaded models are shared by all recognitions.
type TinyASR struct{ models map[string]*C.tinyasr_models }

func NewTinyASR(dir string, langs ...string) (*TinyASR, error) {
	t := &TinyASR{models: map[string]*C.tinyasr_models{}}
	vad := C.CString(filepath.Join(dir, "vad.onnx"))
	defer C.free(unsafe.Pointer(vad))
	for _, l := range langs {
		p := C.CString(filepath.Join(dir, l+".tzf"))
		buf := (*C.char)(C.calloc(1, 512))
		m := C.tinyasr_load_file(p, vad, buf, 512)
		msg := C.GoString(buf)
		C.free(unsafe.Pointer(p))
		C.free(unsafe.Pointer(buf))
		if m == nil {
			return nil, fmt.Errorf("load %s model: %s", l, msg)
		}
		t.models[l] = m
	}
	return t, nil
}

// Transcribe listens twice. TinyASR's default beam search is a little more accurate on clean sound, but on
// compressed or noisy Amharic (so, on Telegram voice messages) it can drop whole sentences and return nothing.
// The greedy search keeps them, so its result is used whenever the beam search lost a quarter of the words.
func (t *TinyASR) Transcribe(ctx context.Context, pcm []float32, lang string) ([]Word, error) {
	greedy, err := t.run(ctx, pcm, lang, 1)
	if err != nil || len(greedy) == 0 {
		return greedy, err
	}
	beam, err := t.run(ctx, pcm, lang, 0)
	if err != nil || len(beam)*4 < len(greedy)*3 {
		return greedy, err
	}
	return beam, nil
}

func (t *TinyASR) run(ctx context.Context, pcm []float32, lang string, beam int) ([]Word, error) {
	m := t.models[lang]
	if m == nil {
		return nil, fmt.Errorf("no model for %q", lang)
	}
	cl := C.CString(lang)
	defer C.free(unsafe.Pointer(cl))
	buf := (*C.char)(C.calloc(1, 512))
	defer C.free(unsafe.Pointer(buf))
	f := C.tinyasr_file_new(m, cl, C.uint32_t(beam), buf, 512)
	if f == nil {
		return nil, errors.New(C.GoString(buf))
	}
	defer C.tinyasr_file_free(f)
	var out []Word
	drain := func() error {
		for {
			s := C.tinyasr_file_next(f)
			if s == nil {
				return nil
			}
			var w []Word
			if err := json.Unmarshal([]byte(C.GoString(s)), &w); err != nil {
				return fmt.Errorf("tinyasr output: %w", err)
			}
			out = append(out, w...)
		}
	}
	for len(pcm) > 0 {
		if err := ctx.Err(); err != nil {
			return nil, err
		}
		n := min(len(pcm), 16000*5)
		C.tinyasr_file_push(f, (*C.float)(unsafe.Pointer(&pcm[0])), C.size_t(n))
		pcm = pcm[n:]
		if err := drain(); err != nil {
			return nil, err
		}
	}
	C.tinyasr_file_finish(f)
	err := drain() // before reading out: drain appends to it
	return out, err
}
