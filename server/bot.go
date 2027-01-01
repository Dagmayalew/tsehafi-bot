package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"
)

const maxDocs, maxItems, queueLen = 50, 5000, 30

type Bot struct {
	tg      *Telegram
	store   *Store
	asr     Transcriber
	slots   chan struct{} // limits how many recordings are heard at once
	maxMin  int
	allowed map[int64]bool // nil: everyone
	mu      sync.Mutex
	queues  map[int64]chan Update
	wg      sync.WaitGroup
}

func NewBot(tg *Telegram, st *Store, asr Transcriber, parallel, maxMin int, allowed map[int64]bool) *Bot {
	return &Bot{tg: tg, store: st, asr: asr, slots: make(chan struct{}, parallel), maxMin: maxMin, allowed: allowed, queues: map[int64]chan Update{}}
}

// Run reads updates until poll is cancelled, then finishes the work already received.
func (b *Bot) Run(poll, work context.Context) {
	offset := 0
	for poll.Err() == nil {
		us, err := b.tg.Updates(poll, offset)
		if err != nil {
			if poll.Err() == nil {
				log.Print(err)
				select {
				case <-time.After(3 * time.Second):
				case <-poll.Done():
				}
			}
			continue
		}
		for _, u := range us {
			offset = u.ID + 1
			b.dispatch(work, u)
		}
	}
	b.mu.Lock()
	for _, q := range b.queues {
		close(q)
	}
	b.queues = map[int64]chan Update{}
	b.mu.Unlock()
	b.wg.Wait()
}

// dispatch gives each writer a queue, so passages keep their order while other writers don't wait.
func (b *Bot) dispatch(ctx context.Context, u Update) {
	var id int64
	switch {
	case u.Message != nil && u.Message.From != nil && u.Message.Chat.Type == "private":
		id = u.Message.From.ID
	case u.Callback != nil && u.Callback.Message != nil:
		id = u.Callback.From.ID
	default:
		return
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	q := b.queues[id]
	if q == nil {
		q = make(chan Update, queueLen)
		b.queues[id] = q
		b.wg.Add(1)
		go b.serve(ctx, id, q)
	}
	select {
	case q <- u:
	default:
		go b.tg.Send(ctx, id, tr("am", "busy")+"\n"+tr("en", "busy"), nil)
	}
}

func (b *Bot) serve(ctx context.Context, id int64, q chan Update) {
	defer b.wg.Done()
	for {
		select {
		case u, ok := <-q:
			if !ok {
				return
			}
			b.handle(ctx, id, u)
		case <-time.After(10 * time.Minute): // an idle writer costs nothing
			b.mu.Lock()
			if len(q) == 0 && b.queues[id] == q {
				delete(b.queues, id)
				b.mu.Unlock()
				return
			}
			b.mu.Unlock()
		}
	}
}

// turn is one update being handled for one writer.
type turn struct {
	*Bot
	ctx    context.Context
	u      *User
	forget bool
}

func (t *turn) tr(k string, a ...any) string {
	s := tr(t.u.Settings.UI, k)
	if len(a) > 0 {
		s = fmt.Sprintf(s, a...)
	}
	return s
}

func (t *turn) say(text string, keys Keys) int {
	id, err := t.tg.Send(t.ctx, t.u.ID, text, keys)
	if err != nil {
		log.Print(err)
	}
	return id
}

func (b *Bot) handle(ctx context.Context, id int64, up Update) {
	defer func() { // one bad update must not stop the bot
		if r := recover(); r != nil {
			log.Printf("panic: %v", r)
		}
	}()
	if b.allowed != nil && !b.allowed[id] {
		if up.Message != nil {
			b.tg.Send(ctx, id, tr("am", "private")+"\n"+tr("en", "private"), nil)
		}
		return
	}
	u, err := b.store.Load(id)
	if err != nil {
		log.Printf("load: %v", err)
		b.tg.Send(ctx, id, tr("am", "failed"), nil)
		return
	}
	t := &turn{Bot: b, ctx: ctx, u: u}
	if up.Callback != nil {
		t.callback(up.Callback)
	} else {
		t.message(up.Message)
	}
	if t.forget {
		err = b.store.Delete(id)
	} else {
		err = b.store.Save(u)
	}
	if err != nil {
		log.Printf("save: %v", err)
		t.say(t.tr("failed"), nil)
	}
}

func (t *turn) message(m *Message) {
	for _, f := range []*Media{m.Voice, m.Audio, m.VideoNote, m.Video} {
		if f != nil {
			t.u.Wait = ""
			t.voice(m.ID, f)
			return
		}
	}
	s := strings.TrimSpace(m.Text)
	if s == "" {
		t.say(t.tr("kind"), nil)
		return
	}
	if strings.HasPrefix(s, "/") {
		cmd, arg, _ := strings.Cut(s, " ")
		cmd, _, _ = strings.Cut(strings.ToLower(cmd[1:]), "@")
		t.u.Wait = ""
		t.command(cmd, strings.TrimSpace(arg))
		return
	}
	if w := t.u.Wait; w != "" {
		t.u.Wait = ""
		t.command(w, s)
		return
	}
	if m.ReplyTo != nil {
		if d, i := t.u.byMsg(m.ReplyTo.ID); d != nil {
			d.Items[i].Text, d.Updated = s, time.Now()
			if err := t.tg.Edit(t.ctx, t.u.ID, m.ReplyTo.ID, s, t.passageKeys(d.Items[i])); err != nil {
				log.Print(err)
			}
			t.say(t.tr("fixed"), nil)
			return
		}
	}
	if d := t.u.active(); t.room(d) {
		d.Items = append(d.Items, Item{Text: s})
		d.Updated = time.Now()
		d.Items[len(d.Items)-1].Msg = t.say(t.tr("added"), Keys{{{t.tr("bExport"), "export"}, {t.tr("bDel"), "del"}}})
	}
}

func (t *turn) room(d *Doc) bool {
	if len(d.Items) < maxItems {
		return true
	}
	t.say(t.tr("full"), nil)
	return false
}

func oneLine(s string, n int) string {
	r := []rune(strings.Join(strings.Fields(s), " "))
	if len(r) > n {
		return string(r[:n]) + "…"
	}
	return string(r)
}

func (t *turn) command(cmd, arg string) {
	ask := func(key string) bool { // no text yet: ask, and take the next message as the answer
		if arg != "" {
			arg = oneLine(arg, 100)
			return false
		}
		t.u.Wait = cmd
		t.say(t.tr(key), nil)
		return true
	}
	switch cmd {
	case "new":
		if len(t.u.Docs) >= maxDocs {
			t.say(t.tr("full"), nil)
		} else if !ask("askNew") {
			t.say(t.tr("made", t.u.add(arg).Title), nil)
		}
	case "chapter":
		if d := t.u.active(); !ask("askChap") && t.room(d) {
			d.Items = append(d.Items, Item{Heading: true, Text: arg})
			d.Updated = time.Now()
			d.Items[len(d.Items)-1].Msg = t.say(t.tr("chapter", arg), nil)
		}
	case "rename":
		if !ask("askName") {
			t.u.active().Title = arg
			t.say(t.tr("renamed", arg), nil)
		}
	case "export":
		t.export()
	case "view":
		t.view()
	case "docs":
		t.docs()
	case "settings":
		t.say(t.tr("settings"), t.settingsKeys())
	case "undo":
		if d := t.u.active(); len(d.Items) == 0 {
			t.say(t.tr("empty"), nil)
		} else {
			last := d.Items[len(d.Items)-1]
			d.Items = d.Items[:len(d.Items)-1]
			t.say(t.tr("undone", oneLine(last.Text, 80)), nil)
		}
	case "privacy":
		t.say(t.tr("privacy"), nil)
	case "forget":
		t.say(t.tr("forgetask"), Keys{{{t.tr("yes"), "forget"}, {t.tr("no"), "keep"}}})
	default:
		t.say(t.tr("help"), nil)
	}
}

func (t *turn) passageKeys(i Item) Keys {
	row := []Button{{t.tr("bExport"), "export"}, {t.tr("bDel"), "del"}}
	if i.File == "" {
		return Keys{row}
	}
	return Keys{{{t.tr("bAgainAm"), "re:am"}, {t.tr("bAgainEn"), "re:en"}}, row}
}

func (t *turn) voice(src int, f *Media) {
	if f.Duration > t.maxMin*60 {
		t.say(t.tr("long", t.maxMin), nil)
		return
	}
	if f.Size > maxFile {
		t.say(t.tr("big"), nil)
		return
	}
	if d := t.u.active(); t.room(d) {
		t.hear(d, len(d.Items), src, f.FileID, t.u.Settings.Speech)
	}
}

// hear transcribes a recording and puts its passages into d at position at. It reports whether it found any.
func (t *turn) hear(d *Doc, at, src int, file, lang string) bool {
	wait := t.say(t.tr("working"), nil)
	parts, err := t.listen(file, lang)
	if wait != 0 {
		t.tg.Remove(t.ctx, t.u.ID, wait)
	}
	if err != nil {
		log.Printf("hear: %v", err)
		t.say(t.tr("failed"), nil)
		return false
	}
	if len(parts) == 0 {
		t.say(t.tr("none"), nil)
		return false
	}
	var items []Item
	for _, p := range parts {
		i := Item{Text: p, Src: src, File: file}
		i.Msg = t.say(p, t.passageKeys(i))
		items = append(items, i)
	}
	d.Items = slices.Insert(d.Items, at, items...)
	d.Updated = time.Now()
	return true
}

func (t *turn) listen(file, lang string) ([]string, error) {
	select {
	case t.slots <- struct{}{}:
		defer func() { <-t.slots }()
	case <-t.ctx.Done():
		return nil, t.ctx.Err()
	}
	ctx, cancel := context.WithTimeout(t.ctx, 15*time.Minute)
	defer cancel()
	path, err := t.tg.Download(ctx, file)
	if err != nil {
		return nil, err
	}
	defer os.Remove(path)
	pcm, err := decode(ctx, path, t.maxMin*60)
	if err != nil {
		return nil, err
	}
	words, err := t.asr.Transcribe(ctx, pcm, lang)
	return passages(words, t.u.Settings.Split), err
}

func (t *turn) export() {
	d := t.u.active()
	if len(d.Items) == 0 {
		t.say(t.tr("empty"), nil)
		return
	}
	e, ok := exporters[t.u.Settings.Format]
	if !ok {
		e = exporters["docx"]
	}
	b, err := e.Make(d, t.u.Settings)
	if err == nil {
		words := 0
		for _, i := range d.Items {
			words += len(strings.Fields(i.Text))
		}
		err = t.tg.SendFile(t.ctx, t.u.ID, fileName(d.Title, e.Ext), b, t.tr("caption", d.Title, words))
	}
	if err != nil {
		log.Printf("export: %v", err)
		t.say(t.tr("failed"), nil)
	}
}

// view sends the document in message-sized pieces, or as a file when it is long.
func (t *turn) view() {
	d := t.u.active()
	if len(d.Items) == 0 {
		t.say(t.tr("empty"), nil)
		return
	}
	s := "📄 " + d.Title
	for _, i := range d.Items {
		if i.Heading {
			s += "\n\n📑 " + i.Text
		} else {
			s += "\n\n" + i.Text
		}
	}
	r := []rune(s)
	if len(r) > 10000 {
		t.export()
		return
	}
	for len(r) > 0 {
		n := min(len(r), 2000) // an emoji can count twice, and Telegram allows 4096
		t.say(string(r[:n]), nil)
		r = r[n:]
	}
}

func (t *turn) docs() {
	if len(t.u.Docs) == 0 {
		t.say(t.tr("nodocs"), nil)
		return
	}
	ds := slices.Clone(t.u.Docs)
	slices.SortFunc(ds, func(a, b *Doc) int { return b.Updated.Compare(a.Updated) })
	var k Keys
	for _, d := range ds {
		mark := ""
		if d.ID == t.u.Active {
			mark = "✅ "
		}
		k = append(k, []Button{{mark + oneLine(d.Title, 40), "open:" + strconv.Itoa(d.ID)}, {"🗑", "ask:" + strconv.Itoa(d.ID)}})
	}
	t.say(t.tr("docs"), k)
}

func (t *turn) settingsKeys() Keys {
	s := t.u.Settings
	split := "sSplitOff"
	if s.Split {
		split = "sSplitOn"
	}
	return Keys{{{t.tr("sUI"), "set:ui"}}, {{t.tr("sSpeech", t.tr(s.Speech)), "set:speech"}}, {{t.tr("sFormat", exporters[s.Format].Label), "set:format"}},
		{{t.tr("sFont", s.Font), "set:font"}}, {{t.tr("sSize", s.Size), "set:size"}, {t.tr("sSpace", float64(s.Space)/100), "set:space"}}, {{t.tr(split), "set:split"}}}
}

func next[T comparable](all []T, v T) T { return all[(slices.Index(all, v)+1)%len(all)] }

func (t *turn) callback(c *Callback) {
	note := ""
	defer func() {
		if err := t.tg.Answer(t.ctx, c.ID, note); err != nil {
			log.Print(err)
		}
	}()
	act, arg, _ := strings.Cut(c.Data, ":")
	id, _ := strconv.Atoi(arg)
	msg := c.Message.ID
	switch act {
	case "export":
		// the button belongs to a passage: export the document that holds it
		if d, _ := t.u.byMsg(msg); d != nil {
			t.u.Active = d.ID
		}
		t.export()
	case "del":
		d, i := t.u.byMsg(msg)
		if d == nil {
			note = t.tr("gone")
			return
		}
		d.Items = slices.Delete(d.Items, i, i+1)
		d.Updated = time.Now()
		t.tg.Remove(t.ctx, t.u.ID, msg)
		note = t.tr("deleted")
	case "re":
		d, i := t.u.byMsg(msg)
		if d == nil || d.Items[i].File == "" || (arg != "am" && arg != "en") {
			note = t.tr("gone")
			return
		}
		// the recording may have become several passages: replace them together, and only once the new text is ready
		old, file := d.Items[i].Src, d.Items[i].File
		at := slices.IndexFunc(d.Items, func(x Item) bool { return x.Src == old })
		var gone []Item
		keep := d.Items[:0:0]
		for _, x := range d.Items {
			if x.Src == old {
				gone = append(gone, x)
			} else {
				keep = append(keep, x)
			}
		}
		before := d.Items
		d.Items = keep
		if !t.hear(d, at, old, file, arg) {
			d.Items = before
			return
		}
		for _, x := range gone {
			t.tg.Remove(t.ctx, t.u.ID, x.Msg)
		}
	case "open":
		if d := t.u.doc(id); d != nil {
			t.u.Active = id
			t.say(t.tr("made", d.Title), nil)
		}
	case "ask":
		if d := t.u.doc(id); d != nil {
			t.say(t.tr("delask", d.Title), Keys{{{t.tr("yes"), "drop:" + arg}, {t.tr("no"), "keep"}}})
		}
	case "drop":
		t.u.Docs = slices.DeleteFunc(t.u.Docs, func(d *Doc) bool { return d.ID == id })
		t.tg.Edit(t.ctx, t.u.ID, msg, t.tr("deleted"), nil)
	case "forget":
		t.forget = true
		t.tg.Edit(t.ctx, t.u.ID, msg, t.tr("deleted"), nil)
	case "keep":
		t.tg.Edit(t.ctx, t.u.ID, msg, t.tr("kept"), nil)
	case "set":
		s := &t.u.Settings
		switch arg {
		case "ui":
			s.UI = next([]string{"am", "en"}, s.UI)
		case "speech":
			s.Speech = next([]string{"am", "en"}, s.Speech)
		case "format":
			s.Format = next(exporterOrder, s.Format)
		case "font":
			s.Font = next(fonts, s.Font)
		case "size":
			s.Size = next([]int{11, 12, 13, 14, 16}, s.Size)
		case "space":
			s.Space = next([]int{100, 115, 150, 200}, s.Space)
		case "split":
			s.Split = !s.Split
		}
		if err := t.tg.Edit(t.ctx, t.u.ID, msg, t.tr("settings"), t.settingsKeys()); err != nil && !errors.Is(err, context.Canceled) {
			log.Print(err)
		}
	}
}
