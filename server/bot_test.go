package main

import (
	"archive/zip"
	"bytes"
	"context"
	"encoding/json"
	"encoding/xml"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"strings"
	"sync"
	"testing"
	"time"
)

// fakeTelegram answers like the Bot API and records what the bot did.
type fakeTelegram struct {
	*httptest.Server
	mu      sync.Mutex
	in      []Update
	next    int
	texts   map[int]string
	buttons map[int]string
	log     []string
	files   map[string][]byte
	audio   []byte
}

func newFake(t *testing.T, audio []byte) *fakeTelegram {
	f := &fakeTelegram{next: 1000, texts: map[int]string{}, buttons: map[int]string{}, files: map[string][]byte{}, audio: audio}
	f.Server = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		f.mu.Lock()
		defer f.mu.Unlock()
		if strings.HasPrefix(r.URL.Path, "/file/") {
			w.Write(f.audio)
			return
		}
		m := r.URL.Path[strings.LastIndex(r.URL.Path, "/")+1:]
		var b map[string]any
		var res any = true
		if m == "sendDocument" {
			p, h, _ := r.FormFile("document")
			d, _ := io.ReadAll(p)
			f.files[h.Filename] = d
			f.log = append(f.log, "file "+h.Filename+" | "+r.FormValue("caption"))
		} else {
			json.NewDecoder(r.Body).Decode(&b)
		}
		switch m {
		case "getUpdates":
			us := f.in
			f.in = nil
			if len(us) == 0 {
				f.mu.Unlock()
				time.Sleep(10 * time.Millisecond)
				f.mu.Lock()
			}
			if us == nil {
				us = []Update{}
			}
			res = us
		case "sendMessage", "editMessageText":
			id := f.next
			if m == "editMessageText" {
				id = int(b["message_id"].(float64))
			} else {
				f.next++
			}
			s := b["text"].(string)
			if n := len([]rune(s)); n == 0 || n > 4096 {
				t.Errorf("message of %d characters", n)
			}
			f.texts[id] = s
			k, _ := json.Marshal(b["reply_markup"])
			f.buttons[id] = string(k)
			f.log = append(f.log, m+": "+s)
			res = map[string]any{"message_id": id}
		case "deleteMessage":
			delete(f.texts, int(b["message_id"].(float64)))
		case "getFile":
			res = map[string]any{"file_path": "voice/a.oga"}
		}
		json.NewEncoder(w).Encode(map[string]any{"ok": true, "result": res})
	}))
	t.Cleanup(f.Close)
	return f
}

type harness struct {
	*fakeTelegram
	t   *testing.T
	b   *Bot
	uid int64
	mid int
}

func (h *harness) msg(m Message) {
	h.mid++
	m.ID = h.mid
	m.From = &struct{ ID int64 }{h.uid}
	h.b.handle(context.Background(), h.uid, Update{Message: &m})
}
func (h *harness) text(s string) { h.msg(Message{Text: s}) }
func (h *harness) press(msg int, data string) {
	c := &Callback{ID: "1", Message: &Message{ID: msg}, Data: data}
	h.b.handle(context.Background(), h.uid, Update{Callback: c})
}
func (h *harness) last() int { return h.next - 1 }
func (h *harness) user() *User {
	u, err := h.b.store.Load(h.uid)
	if err != nil {
		h.t.Fatal(err)
	}
	return u
}

type fakeASR struct {
	words map[string][]Word
	err   error
}

func (f *fakeASR) Transcribe(_ context.Context, pcm []float32, lang string) ([]Word, error) {
	if len(pcm) == 0 {
		return nil, errors.New("no audio")
	}
	return f.words[lang], f.err
}

func tone(t *testing.T) []byte {
	b, err := exec.Command("ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=d=1", "-c:a", "libopus", "-f", "ogg", "pipe:1").Output()
	if err != nil {
		t.Skip("needs ffmpeg with opus")
	}
	return b
}

func setup(t *testing.T, a Transcriber, audio []byte) *harness {
	f := newFake(t, audio)
	st, err := NewStore(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	return &harness{fakeTelegram: f, t: t, uid: 7, b: NewBot(NewTelegram(f.URL, "SECRET"), st, a, 2, 15, nil)}
}

func want(t *testing.T, ok bool, what string, got any) {
	t.Helper()
	if !ok {
		t.Errorf("%s; got %v", what, got)
	}
}

func TestWriterSession(t *testing.T) {
	asr := &fakeASR{words: map[string][]Word{"am": {{Text: "ሰላም", Start: 0, End: 1}, {Text: "ለሁሉ።", Start: 1.1, End: 2}, {Text: "ቀጣይ", Start: 5, End: 6}}, "en": {{Text: "Hello", Start: 0, End: 1}}}}
	h := setup(t, asr, tone(t))
	h.text("/start")
	h.text("/new")
	h.text("የእኔ መጽሐፍ / 1")
	h.text("/chapter ምዕራፍ አንድ")
	h.msg(Message{Voice: &Media{FileID: "F1", Duration: 6}})
	d := h.user().active()
	want(t, d.Title == "የእኔ መጽሐፍ / 1" && len(d.Items) == 3 && d.Items[1].Text == "ሰላም ለሁሉ።" && d.Items[2].Text == "ቀጣይ", "a long pause splits paragraphs", d)
	h.text("የተተየበ & <ጽሑፍ>")
	first := d.Items[1].Msg
	h.msg(Message{Text: "የታረመ", ReplyTo: &Message{ID: first}})
	want(t, h.user().active().Items[1].Text == "የታረመ" && h.texts[first] == "የታረመ", "reply corrects a passage", h.user().active())

	h.press(d.Items[2].Msg, "re:en")
	d = h.user().active()
	want(t, len(d.Items) == 3 && d.Items[1].Text == "Hello" && d.Items[2].Text == "የተተየበ & <ጽሑፍ>", "hearing again replaces every passage of that recording, in place", d)
	_, still := h.texts[first]
	want(t, !still, "the replaced message is removed", still)

	asr.err = errors.New("boom")
	h.press(d.Items[1].Msg, "re:am")
	want(t, h.user().active().Items[1].Text == "Hello", "a failed retry keeps the text", h.user().active())
	h.msg(Message{Voice: &Media{FileID: "F2", Duration: 6}})
	want(t, len(h.user().active().Items) == 3, "a failed recording adds nothing", h.user().active())
	asr.err = nil
	h.msg(Message{Voice: &Media{FileID: "F3", Duration: 60 * 60}})
	h.msg(Message{Voice: &Media{FileID: "F3", Duration: 6, Size: 30 << 20}})
	want(t, len(h.user().active().Items) == 3, "long and big recordings are refused", nil)

	h.text("/settings")
	m := h.last()
	for _, s := range []string{"ui", "speech", "font", "size", "space", "split"} {
		h.press(m, "set:"+s)
	}
	s := h.user().Settings
	want(t, s.UI == "en" && s.Speech == "en" && s.Font == "Nyala" && s.Size == 13 && s.Space == 200 && !s.Split, "options are saved", s)
	want(t, strings.Contains(h.buttons[m], "Line spacing: 2") && h.texts[m] == texts["settings"][1], "the options message updates", h.buttons[m])
	for range exporterOrder {
		h.text("/export")
		h.press(m, "set:format")
	}
	for _, k := range exporterOrder {
		want(t, len(h.files["የእኔ መጽሐፍ 1."+k]) > 50, k+" export", len(h.files))
	}
	z, err := zip.NewReader(bytes.NewReader(h.files["የእኔ መጽሐፍ 1.docx"]), int64(len(h.files["የእኔ መጽሐፍ 1.docx"])))
	if err != nil {
		t.Fatal(err)
	}
	for _, f := range z.File {
		r, _ := f.Open()
		dec := xml.NewDecoder(r)
		for {
			if _, err := dec.Token(); err == io.EOF {
				break
			} else if err != nil {
				t.Fatalf("%s: %v", f.Name, err)
			}
		}
	}

	h.text("/new Second")
	h.press(d.Items[2].Msg, "export")
	want(t, h.user().active().Title == d.Title, "a passage's button exports its own document", h.user().active().Title)
	h.text("/undo")
	want(t, len(h.user().active().Items) == 2, "undo", h.user().active())
	h.text("/docs")
	h.press(h.last(), "ask:2")
	want(t, len(h.user().Docs) == 2, "deleting asks first", nil)
	h.press(h.last(), "drop:2")
	want(t, len(h.user().Docs) == 1, "delete", nil)
	h.text("/forget")
	h.press(h.last(), "forget")
	_, err = os.Stat(h.b.store.path(7))
	want(t, os.IsNotExist(err), "forget removes the writer's file", err)
}

func TestPassagesFitMessages(t *testing.T) {
	var w []Word
	for i := range 3000 {
		w = append(w, Word{Text: "ቃላት", Start: float64(i), End: float64(i) + .9})
	}
	p, n := passages(w, true), 0
	for _, s := range p {
		n += len(strings.Fields(s))
		want(t, len([]rune(s)) <= maxPassage+10, "short enough", len([]rune(s)))
	}
	want(t, n == 3000, "no word is lost", n)
}

func TestErrorsHideToken(t *testing.T) {
	_, err := NewTelegram("http://127.0.0.1:1", "SECRET").Updates(context.Background(), 0)
	want(t, err != nil && !strings.Contains(err.Error(), "SECRET"), "token stays out of errors", err)
}

func TestManyWritersAtOnce(t *testing.T) {
	h := setup(t, &fakeASR{words: map[string][]Word{"am": {{Text: "ሀ", End: 1}}}}, tone(t))
	id := 0
	for n := range 10 {
		for u := range 5 {
			id++
			m := &Message{ID: id, From: &struct{ ID int64 }{int64(u + 1)}, Text: fmt.Sprint(n)}
			if n%3 == 0 {
				m.Text, m.Voice = "", &Media{FileID: "F", Duration: 1}
			}
			m.Chat.Type = "private"
			h.in = append(h.in, Update{ID: id, Message: m})
		}
	}
	poll, stop := context.WithCancel(context.Background())
	done := make(chan bool)
	go func() { h.b.Run(poll, context.Background()); close(done) }()
	time.Sleep(300 * time.Millisecond)
	stop()
	<-done // work already received is finished before stopping
	for u := range 5 {
		h.uid = int64(u + 1)
		s := ""
		for _, i := range h.user().active().Items {
			s += i.Text
		}
		want(t, s == "ሀ12ሀ45ሀ78ሀ", "each writer's order is kept", s)
	}
}

// Real speech, real engine: TEST_AUDIO=/path/to/speech go test -run RealSpeech -v
func TestRealSpeech(t *testing.T) {
	path := os.Getenv("TEST_AUDIO")
	if path == "" {
		t.Skip("set TEST_AUDIO")
	}
	audio, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	a, err := NewTinyASR("models", "am", "en")
	if err != nil {
		t.Fatal(err)
	}
	h := setup(t, a, audio)
	h.text("/new የሙከራ መጽሐፍ")
	h.text("/chapter ምዕራፍ 1፦ መጀመሪያ")
	t0 := time.Now()
	h.msg(Message{Voice: &Media{FileID: "F", Duration: 16}})
	t.Logf("heard in %v", time.Since(t0))
	want(t, len(h.user().active().Items) > 1, "compressed speech becomes text", h.log)
	for _, lang := range []string{"am", "en"} {
		w, err := a.Transcribe(context.Background(), make([]float32, 16000*5), lang)
		want(t, err == nil && len(w) == 0, "silence stays empty", w)
	}
	if t.Failed() {
		return
	}
	h.press(h.user().active().Items[1].Msg, "re:en")
	h.text("ይህ አንቀጽ በእጅ የተተየበ ነው። ድምፅ እና ጽሑፍ በአንድ ሰነድ ውስጥ ይቀላቀላሉ።")
	h.text("/export")
	for _, l := range h.log {
		t.Log(l)
	}
	for n, b := range h.files {
		if o := os.Getenv("TEST_OUT"); o != "" {
			os.WriteFile(o+"/"+n, b, 0o600)
		}
	}
}
