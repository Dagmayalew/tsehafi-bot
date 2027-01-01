package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"time"
)

type Update struct {
	ID       int       `json:"update_id"`
	Message  *Message  `json:"message"`
	Callback *Callback `json:"callback_query"`
}
type Message struct {
	ID   int                 `json:"message_id"`
	From *struct{ ID int64 } `json:"from"`
	Chat struct {
		ID   int64
		Type string
	} `json:"chat"`
	Text      string   `json:"text"`
	ReplyTo   *Message `json:"reply_to_message"`
	Voice     *Media   `json:"voice"`
	Audio     *Media   `json:"audio"`
	Video     *Media   `json:"video"`
	VideoNote *Media   `json:"video_note"`
}
type Media struct {
	FileID   string `json:"file_id"`
	Duration int    `json:"duration"`
	Size     int64  `json:"file_size"`
}
type Callback struct {
	ID      string             `json:"id"`
	From    struct{ ID int64 } `json:"from"`
	Message *Message           `json:"message"`
	Data    string             `json:"data"`
}
type Button struct {
	Text string `json:"text"`
	Data string `json:"callback_data"`
}
type Keys [][]Button

type Telegram struct {
	base, token string
	http        *http.Client
}

func NewTelegram(base, token string) *Telegram {
	return &Telegram{base, token, &http.Client{Timeout: 90 * time.Second}}
}

// do sends a request. Errors never carry the address, because the address holds the bot's token.
func (t *Telegram) do(r *http.Request) (*http.Response, error) {
	res, err := t.http.Do(r)
	var u *url.Error
	if errors.As(err, &u) {
		err = u.Err
	}
	return res, err
}

func (t *Telegram) call(ctx context.Context, method, ctype string, body []byte, out any) error {
	for try := 0; ; try++ {
		r, err := http.NewRequestWithContext(ctx, "POST", t.base+"/bot"+t.token+"/"+method, bytes.NewReader(body))
		if err != nil {
			return errors.New("bad API address")
		}
		r.Header.Set("Content-Type", ctype)
		res, err := t.do(r)
		if err != nil {
			return fmt.Errorf("%s: %w", method, err)
		}
		var a struct {
			OK     bool            `json:"ok"`
			Desc   string          `json:"description"`
			Result json.RawMessage `json:"result"`
			Params struct {
				Retry int `json:"retry_after"`
			} `json:"parameters"`
		}
		err = json.NewDecoder(res.Body).Decode(&a)
		res.Body.Close()
		if err != nil {
			return fmt.Errorf("%s: status %d: %w", method, res.StatusCode, err)
		}
		if a.OK {
			if out != nil {
				return json.Unmarshal(a.Result, out)
			}
			return nil
		}
		if a.Params.Retry > 0 && a.Params.Retry <= 60 && try < 3 { // Telegram asked us to slow down
			select {
			case <-time.After(time.Duration(a.Params.Retry) * time.Second):
				continue
			case <-ctx.Done():
				return ctx.Err()
			}
		}
		return fmt.Errorf("%s: %s", method, a.Desc)
	}
}

func (t *Telegram) json(ctx context.Context, method string, in map[string]any, out any) error {
	b, err := json.Marshal(in)
	if err != nil {
		return err
	}
	return t.call(ctx, method, "application/json", b, out)
}

func (t *Telegram) Updates(ctx context.Context, offset int) ([]Update, error) {
	var u []Update
	err := t.json(ctx, "getUpdates", map[string]any{"offset": offset, "timeout": 50, "allowed_updates": []string{"message", "callback_query"}}, &u)
	return u, err
}

func (t *Telegram) Send(ctx context.Context, chat int64, text string, keys Keys) (int, error) {
	m := map[string]any{"chat_id": chat, "text": text, "link_preview_options": map[string]bool{"is_disabled": true}}
	if keys != nil {
		m["reply_markup"] = map[string]any{"inline_keyboard": keys}
	}
	var r Message
	err := t.json(ctx, "sendMessage", m, &r)
	return r.ID, err
}

func (t *Telegram) Edit(ctx context.Context, chat int64, msg int, text string, keys Keys) error {
	m := map[string]any{"chat_id": chat, "message_id": msg, "text": text}
	if keys != nil {
		m["reply_markup"] = map[string]any{"inline_keyboard": keys}
	}
	return t.json(ctx, "editMessageText", m, nil)
}

func (t *Telegram) Remove(ctx context.Context, chat int64, msg int) error {
	return t.json(ctx, "deleteMessage", map[string]any{"chat_id": chat, "message_id": msg}, nil)
}

func (t *Telegram) Answer(ctx context.Context, id, text string) error {
	return t.json(ctx, "answerCallbackQuery", map[string]any{"callback_query_id": id, "text": text}, nil)
}

func (t *Telegram) SendFile(ctx context.Context, chat int64, name string, data []byte, caption string) error {
	var b bytes.Buffer
	w := multipart.NewWriter(&b)
	_ = w.WriteField("chat_id", strconv.FormatInt(chat, 10))
	_ = w.WriteField("caption", caption)
	p, err := w.CreateFormFile("document", name)
	if err != nil {
		return err
	}
	_, _ = p.Write(data)
	_ = w.Close()
	return t.call(ctx, "sendDocument", w.FormDataContentType(), b.Bytes(), nil)
}

const maxFile = 20 << 20 // the most that Telegram lets a bot download

// Download saves a file to a temporary path. The caller removes it.
func (t *Telegram) Download(ctx context.Context, fileID string) (string, error) {
	var f struct {
		Path string `json:"file_path"`
	}
	if err := t.json(ctx, "getFile", map[string]any{"file_id": fileID}, &f); err != nil {
		return "", err
	}
	r, err := http.NewRequestWithContext(ctx, "GET", t.base+"/file/bot"+t.token+"/"+f.Path, nil)
	if err != nil {
		return "", errors.New("bad file address")
	}
	res, err := t.do(r)
	if err != nil {
		return "", fmt.Errorf("download: %w", err)
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return "", fmt.Errorf("download: status %d", res.StatusCode)
	}
	o, err := os.CreateTemp("", "voice-*")
	if err != nil {
		return "", err
	}
	_, err = io.Copy(o, io.LimitReader(res.Body, maxFile))
	if e := o.Close(); err == nil {
		err = e
	}
	if err != nil {
		os.Remove(o.Name())
		return "", err
	}
	return o.Name(), nil
}
