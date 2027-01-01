// A Word file made in the browser: a ZIP of XML parts, no library and no server.
"use strict";
const Docx = (() => {
  const T = new Uint32Array(256).map((_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xEDB88320 ^ (i >>> 1) : i >>> 1; return i; });
  const crc = b => { let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(files) {
    const out = [], dir = []; let at = 0;
    const head = (sig, size, set) => { const b = new DataView(new ArrayBuffer(size)); b.setUint32(0, sig, true); set(b); return new Uint8Array(b.buffer); };
    for (const [name, text] of files) {
      const n = new TextEncoder().encode(name), d = new TextEncoder().encode(text), c = crc(d);
      const common = (b, o) => { b.setUint16(o, 20, true); b.setUint16(o + 2, 0x800, true); b.setUint16(o + 8, 0x21, true); b.setUint32(o + 10, c, true); b.setUint32(o + 14, d.length, true); b.setUint32(o + 18, d.length, true); b.setUint16(o + 22, n.length, true); };
      out.push(head(0x04034b50, 30, b => common(b, 4)), n, d);
      const pos = at; dir.push(head(0x02014b50, 46, b => { b.setUint16(4, 20, true); common(b, 6); b.setUint32(42, pos, true); }), n);
      at += 30 + n.length + d.length;
    }
    const len = dir.reduce((s, b) => s + b.length, 0);
    const end = head(0x06054b50, 22, b => { b.setUint16(8, files.length, true); b.setUint16(10, files.length, true); b.setUint32(12, len, true); b.setUint32(16, at, true); });
    return new Blob([...out, ...dir, end], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  const esc = s => s.replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const para = (st, s) => `<w:p><w:pPr><w:pStyle w:val="${st}"/></w:pPr><w:r><w:t xml:space="preserve">${esc(s)}</w:t></w:r></w:p>`;
  return {
    /** doc: {title, kind, author, items: [{h, t}]}; set: {font, size, space} */
    make(doc, set) {
      const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
      const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', CT = "application/vnd.openxmlformats-officedocument.wordprocessingml.", R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/", P = "http://schemas.openxmlformats.org/package/2006/";
      const f = esc(set.font), font = `<w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:eastAsia="${f}" w:cs="${f}"/>`, size = n => `<w:sz w:val="${n * 2}"/><w:szCs w:val="${n * 2}"/>`;
      const head = (id, name, ppr, n) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${font}<w:b/><w:bCs/>${size(n)}</w:rPr></w:style>`;
      const book = doc.kind === "book", run = s => `<w:r><w:t xml:space="preserve">${esc(s)}</w:t></w:r>`, p = (ppr, inner) => `<w:p><w:pPr>${ppr}</w:pPr>${inner}</w:p>`;
      const lines = doc.items.flatMap(i => i.t.split("\n").map(s => s.trim()).filter(Boolean).map(t => ({ h: i.h, t }))), heads = lines.filter(l => l.h);
      const NEW = "<w:pageBreakBefore/>", MID = '<w:jc w:val="center"/>';
      const front = !book ? para("Title", doc.title) : p(`<w:pStyle w:val="Title"/><w:spacing w:before="4400" w:after="480"/>`, run(doc.title)) + (doc.author ? p(MID, `<w:r><w:rPr>${size(set.size + 4)}</w:rPr><w:t xml:space="preserve">${esc(doc.author)}</w:t></w:r>`) : "")
        + (heads.length > 1 ? p(`<w:pStyle w:val="Title"/>${NEW}`, `<w:r><w:rPr>${size(set.size + 6)}</w:rPr><w:t>${/[\u1200-\u135A]/.test(doc.title + lines.map(l => l.t).join("")) ? "ማውጫ" : "Contents"}</w:t></w:r>`) + heads.map((l, n) => p("", `<w:hyperlink w:anchor="c${n + 1}" w:history="1">${run(l.t)}</w:hyperlink>`)).join("") : "");
      let c = 0;
      const body = front + (!book ? lines.map(l => para(l.h ? "Heading1" : "Normal", l.t)).join("") : lines.map((l, n) => {
        if (l.h) { c++; return p('<w:pStyle w:val="Heading1"/>', `<w:bookmarkStart w:id="${c}" w:name="c${c}"/>${run(l.t)}<w:bookmarkEnd w:id="${c}"/>`); }
        return p(`${n ? "" : NEW}<w:ind w:firstLine="360"/><w:jc w:val="both"/>`, run(l.t));
      }).join(""));
      return zip([
        ["[Content_Types].xml", `${X}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${CT}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${CT}styles+xml"/><Override PartName="/word/footer1.xml" ContentType="${CT}footer+xml"/></Types>`],
        ["_rels/.rels", `${X}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}officeDocument" Target="word/document.xml"/></Relationships>`],
        ["word/document.xml", `${X}<w:document ${W}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>${book ? "<w:titlePg/>" : ""}</w:sectPr></w:body></w:document>`],
        ["word/_rels/document.xml.rels", `${X}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}footer" Target="footer1.xml"/></Relationships>`],
        ["word/styles.xml", `${X}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr>${font}${size(set.size)}<w:lang w:val="am-ET" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="0" w:after="160" w:line="${Math.round(2.4 * set.space)}" w:lineRule="auto"/></w:pPr></w:style>${head("Title", "Title", '<w:keepNext/><w:spacing w:before="0" w:after="480"/><w:jc w:val="center"/>', set.size + 14)}${head("Heading1", "heading 1", book ? `<w:keepNext/>${NEW}<w:spacing w:before="1200" w:after="480"/>${MID}<w:outlineLvl w:val="0"/>` : '<w:keepNext/><w:spacing w:before="480" w:after="200"/><w:outlineLvl w:val="0"/>', set.size + 6)}</w:styles>`],
        ["word/footer1.xml", `${X}<w:ftr ${W}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`],
      ]);
    },
  };
})();
