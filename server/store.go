package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"time"
)

// Item is one passage or chapter heading of a document.
type Item struct {
	Heading bool   `json:"heading,omitempty"`
	Text    string `json:"text"`
	Msg     int    `json:"msg,omitempty"`  // the bot's message that shows it: reply to that message to edit
	Src     int    `json:"src,omitempty"`  // the writer's voice message
	File    string `json:"file,omitempty"` // Telegram file id, to hear it again in another language
}

type Doc struct {
	ID      int       `json:"id"`
	Title   string    `json:"title"`
	Items   []Item    `json:"items"`
	Updated time.Time `json:"updated"`
}

type Settings struct {
	UI     string `json:"ui"`     // am, en
	Speech string `json:"speech"` // am, en
	Format string `json:"format"` // an Exporter's key
	Font   string `json:"font"`
	Size   int    `json:"size"`  // points
	Space  int    `json:"space"` // line spacing in percent
	Split  bool   `json:"split"` // new paragraph at long pauses
}

type User struct {
	ID       int64    `json:"id"`
	Next     int      `json:"next"`
	Active   int      `json:"active"`
	Docs     []*Doc   `json:"docs"`
	Settings Settings `json:"settings"`
	Wait     string   `json:"wait,omitempty"` // the command whose text we are waiting for
}

func (u *User) doc(id int) *Doc {
	for _, d := range u.Docs {
		if d.ID == id {
			return d
		}
	}
	return nil
}

// active returns the open document, creating the first one when there is none.
func (u *User) active() *Doc {
	if d := u.doc(u.Active); d != nil {
		return d
	}
	return u.add(tr(u.Settings.UI, "untitled"))
}

func (u *User) add(title string) *Doc {
	u.Next++
	d := &Doc{ID: u.Next, Title: title, Updated: time.Now()}
	u.Docs = append(u.Docs, d)
	u.Active = d.ID
	return d
}

// byMsg finds the passage shown in one of the bot's messages.
func (u *User) byMsg(msg int) (*Doc, int) {
	for _, d := range u.Docs {
		for i := range d.Items {
			if msg != 0 && d.Items[i].Msg == msg {
				return d, i
			}
		}
	}
	return nil, -1
}

// Store keeps one JSON file per user.
type Store struct {
	dir string
	mu  sync.Mutex
}

func NewStore(dir string) (*Store, error) { return &Store{dir: dir}, os.MkdirAll(dir, 0o700) }

func (s *Store) path(id int64) string { return filepath.Join(s.dir, fmt.Sprintf("%d.json", id)) }

func (s *Store) Load(id int64) (*User, error) {
	u := &User{ID: id, Settings: Settings{UI: "am", Speech: "am", Format: "docx", Font: fonts[0], Size: 12, Space: 150, Split: true}}
	b, err := os.ReadFile(s.path(id))
	if errors.Is(err, os.ErrNotExist) {
		return u, nil
	}
	if err != nil {
		return nil, err
	}
	return u, json.Unmarshal(b, u)
}

// Save writes to a temporary file first, so a crash never leaves half a book behind.
func (s *Store) Save(u *User) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	b, err := json.Marshal(u)
	if err != nil {
		return err
	}
	f, err := os.CreateTemp(s.dir, "tmp-*")
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	if _, err = f.Write(b); err == nil {
		err = f.Sync()
	}
	if e := f.Close(); err == nil {
		err = e
	}
	if err != nil {
		return err
	}
	return os.Rename(f.Name(), s.path(u.ID))
}

func (s *Store) Delete(id int64) error {
	if err := os.Remove(s.path(id)); err != nil && !errors.Is(err, os.ErrNotExist) {
		return err
	}
	return nil
}
