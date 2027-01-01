package main

import (
	"archive/zip"
	"bytes"
	"encoding/xml"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
	"unicode"
)

// Fonts with Ethiopic letters. Ebrima ships with Windows; a missing font is replaced by the reader's own.
var fonts = []string{"Ebrima", "Nyala", "Abyssinica SIL", "Noto Serif Ethiopic"}

// Exporter makes a file from a document. Register a new one in exporters and it appears in the settings.
type Exporter struct {
	Label, Ext string
	Make       func(*Doc, Settings) ([]byte, error)
}

var exporterOrder = []string{"docx", "txt", "md"}
var exporters = map[string]Exporter{
	"docx": {"Word / Google Docs", "docx", makeDocx},
	"txt":  {"Text", "txt", makeTxt},
	"md":   {"Markdown", "md", makeMd},
}

func init() { // PDF needs LibreOffice, so it is offered only where that is installed
	if _, err := exec.LookPath("soffice"); err == nil {
		exporters["pdf"] = Exporter{"PDF", "pdf", makePDF}
		exporterOrder = append(exporterOrder, "pdf")
	}
}

func fileName(title, ext string) string {
	s := strings.Map(func(r rune) rune {
		if unicode.IsLetter(r) || unicode.IsDigit(r) || unicode.IsMark(r) || r == '-' || r == '_' || r == ' ' {
			return r
		}
		return -1
	}, title)
	r := []rune(strings.Join(strings.Fields(s), " "))
	if len(r) > 60 {
		r = r[:60]
	}
	if len(r) == 0 {
		r = []rune("document")
	}
	return string(r) + "." + ext
}

func makeTxt(d *Doc, _ Settings) ([]byte, error) {
	b := bytes.NewBufferString("\ufeff" + d.Title + "\r\n")
	for _, i := range d.Items {
		fmt.Fprintf(b, "\r\n%s\r\n", strings.ReplaceAll(i.Text, "\n", "\r\n"))
	}
	return b.Bytes(), nil
}

func makeMd(d *Doc, _ Settings) ([]byte, error) {
	b := bytes.NewBufferString("# " + d.Title + "\n")
	for _, i := range d.Items {
		h := ""
		if i.Heading {
			h = "## "
		}
		fmt.Fprintf(b, "\n%s%s\n", h, i.Text)
	}
	return b.Bytes(), nil
}

func esc(s string) string {
	var b bytes.Buffer
	_ = xml.EscapeText(&b, []byte(s)) // also drops characters XML forbids
	return b.String()
}

func para(style, text string) string {
	return `<w:p><w:pPr><w:pStyle w:val="` + style + `"/></w:pPr><w:r><w:t xml:space="preserve">` + esc(text) + `</w:t></w:r></w:p>`
}

const wns = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"`

func makeDocx(d *Doc, s Settings) ([]byte, error) {
	body := para("Title", d.Title)
	for _, i := range d.Items {
		st := "Normal"
		if i.Heading {
			st = "Heading1"
		}
		for _, line := range strings.Split(i.Text, "\n") {
			if line = strings.TrimSpace(line); line != "" {
				body += para(st, line)
			}
		}
	}
	f := esc(s.Font)
	font := fmt.Sprintf(`<w:rFonts w:ascii="%s" w:hAnsi="%s" w:eastAsia="%s" w:cs="%s"/>`, f, f, f, f)
	size := func(pt int) string { return fmt.Sprintf(`<w:sz w:val="%d"/><w:szCs w:val="%d"/>`, pt*2, pt*2) }
	head := func(id, name, ppr string, pt int) string {
		return `<w:style w:type="paragraph" w:styleId="` + id + `"><w:name w:val="` + name + `"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>` + ppr + `</w:pPr><w:rPr>` + font + `<w:b/><w:bCs/>` + size(pt) + `</w:rPr></w:style>`
	}
	now := time.Now().UTC().Format(time.RFC3339)
	h := `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + "\n"
	const ct, rel = "application/vnd.openxmlformats-officedocument.wordprocessingml.", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/"
	parts := [][2]string{
		{"[Content_Types].xml", `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="` + ct + `document.main+xml"/><Override PartName="/word/styles.xml" ContentType="` + ct + `styles+xml"/><Override PartName="/word/footer1.xml" ContentType="` + ct + `footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`},
		{"_rels/.rels", `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="` + rel + `officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`},
		{"word/document.xml", `<w:document ` + wns + `><w:body>` + body + `<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`},
		{"word/_rels/document.xml.rels", `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="` + rel + `styles" Target="styles.xml"/><Relationship Id="rId2" Type="` + rel + `footer" Target="footer1.xml"/></Relationships>`},
		{"word/styles.xml", `<w:styles ` + wns + `><w:docDefaults><w:rPrDefault><w:rPr>` + font + size(s.Size) + `<w:lang w:val="am-ET" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="0" w:after="160" w:line="` + fmt.Sprint(240*s.Space/100) + `" w:lineRule="auto"/></w:pPr></w:style>` +
			head("Title", "Title", `<w:keepNext/><w:spacing w:before="0" w:after="480"/><w:jc w:val="center"/>`, s.Size+14) + head("Heading1", "heading 1", `<w:keepNext/><w:spacing w:before="480" w:after="200"/><w:outlineLvl w:val="0"/>`, s.Size+6) + `</w:styles>`},
		{"word/footer1.xml", `<w:ftr ` + wns + `><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`},
		{"docProps/core.xml", `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>` + esc(d.Title) + `</dc:title><dcterms:created xsi:type="dcterms:W3CDTF">` + now + `</dcterms:created></cp:coreProperties>`},
	}
	var out bytes.Buffer
	z := zip.NewWriter(&out)
	for _, p := range parts {
		w, err := z.Create(p[0])
		if err != nil {
			return nil, err
		}
		if _, err = w.Write([]byte(h + p[1])); err != nil {
			return nil, err
		}
	}
	err := z.Close()
	return out.Bytes(), err
}

func makePDF(d *Doc, s Settings) ([]byte, error) {
	b, err := makeDocx(d, s)
	if err != nil {
		return nil, err
	}
	dir, err := os.MkdirTemp("", "pdf-")
	if err != nil {
		return nil, err
	}
	defer os.RemoveAll(dir)
	in := filepath.Join(dir, "d.docx")
	if err = os.WriteFile(in, b, 0o600); err != nil {
		return nil, err
	}
	// its own profile folder lets several conversions run at once
	c := exec.Command("timeout", "90", "soffice", "-env:UserInstallation=file://"+dir+"/p", "--headless", "--convert-to", "pdf", "--outdir", dir, in)
	if o, err := c.CombinedOutput(); err != nil {
		return nil, fmt.Errorf("soffice: %w: %s", err, o)
	}
	return os.ReadFile(filepath.Join(dir, "d.pdf"))
}
