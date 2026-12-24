import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { sanitize } from "../lib";
import { UploadButton } from "./shared";

/* A Word-style editor: ribbon toolbar, styles, fonts, sizes, colours, alignment, lists, indent, tables,
   images, links, undo/redo, clean paste from Word, word count and a full-screen mode.
   Built on the browser's contenteditable so there is no extra dependency. Output is sanitised HTML. */

const STYLES: [string, string][] = [["Normal text", "p"], ["Heading 1", "h2"], ["Heading 2", "h3"], ["Heading 3", "h4"], ["Quote", "blockquote"]];
const FONTS: [string, string][] = [["Default", ""], ["Serif", "Georgia, 'Times New Roman', serif"], ["Sans-serif", "Helvetica, Arial, sans-serif"], ["Monospace", "'Courier New', monospace"]];
const SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 40];
const PALETTE = ["#0C0D10", "#5B5E66", "#FF4A1C", "#D8381F", "#17905C", "#1F6FEB", "#7A3FF2", "#FFFFFF"];
const HILITE = ["#FFF3A3", "#FFD6C9", "#CFF1DE", "#CFE3FF", "#E7DBFF", "transparent"];

const Ico = ({ d }: { d: ReactNode }) => <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const I = {
  undo: <Ico d={<><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>} />,
  redo: <Ico d={<><path d="m15 14 5-5-5-5" /><path d="M20 9H10a6 6 0 0 0 0 12h3" /></>} />,
  left: <Ico d={<path d="M4 6h16M4 10h10M4 14h16M4 18h10" />} />,
  center: <Ico d={<path d="M4 6h16M7 10h10M4 14h16M7 18h10" />} />,
  right: <Ico d={<path d="M4 6h16M10 10h10M4 14h16M10 18h10" />} />,
  justify: <Ico d={<path d="M4 6h16M4 10h16M4 14h16M4 18h16" />} />,
  ul: <Ico d={<><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></>} />,
  ol: <Ico d={<><path d="M10 6h10M10 12h10M10 18h10M4 5l1-1v4M3.5 13.5c.3-1 2.5-1 2.5.3 0 1-2.5 1.7-2.5 2.7H6" /></>} />,
  outdent: <Ico d={<><path d="M4 6h16M11 10h9M11 14h9M4 18h16" /><path d="m7 9-3 3 3 3" /></>} />,
  indent: <Ico d={<><path d="M4 6h16M11 10h9M11 14h9M4 18h16" /><path d="m4 9 3 3-3 3" /></>} />,
  link: <Ico d={<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" /></>} />,
  unlink: <Ico d={<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" /><path d="m4 4 16 16" /></>} />,
  table: <Ico d={<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M3 14.5h18M9 5v14M15 5v14" /></>} />,
  hr: <Ico d={<path d="M4 12h16" />} />,
  clear: <Ico d={<><path d="M6 5h12M12 5l-3 14" /><path d="m15 14 5 5M20 14l-5 5" /></>} />,
  full: <Ico d={<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />} />,
  exit: <Ico d={<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />} />,
};

const keep = (e: React.MouseEvent) => e.preventDefault(); // buttons must not steal focus from the page
function Btn({ on, title, onClick, children }: { on?: boolean; title: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" className={`wd-btn${on ? " on" : ""}`} title={title} aria-label={title} aria-pressed={on} onMouseDown={keep} onClick={onClick}>{children}</button>;
}
function Sw({ colors, onPick, close }: { colors: string[]; onPick: (c: string) => void; close: () => void }) {
  return (
    <div className="wd-pop" onMouseDown={(e) => { if ((e.target as HTMLElement).tagName !== "INPUT") e.preventDefault(); }}>
      {colors.map((c) => <button type="button" key={c} aria-label={c === "transparent" ? "No colour" : c} className={c === "transparent" ? "none" : ""} style={{ background: c }} onClick={() => { onPick(c); close(); }} />)}
      <label title="Custom colour"><input type="color" onChange={(e) => { onPick(e.target.value); close(); }} />+</label>
    </div>
  );
}

const BLOCK = "ul,ol,table,p,h2,h3,h4,blockquote,hr,pre";
const BLOCKS = new Set(["UL", "OL", "TABLE", "P", "H2", "H3", "H4", "BLOCKQUOTE", "HR", "PRE"]);
/* execCommand can nest blocks inside a <p> (e.g. a list inside a centred paragraph). Hoist them out so the HTML stays valid,
   carrying the paragraph's alignment across, and keep the caret where it was. */
function normalize(el: HTMLElement) {
  if (![...el.querySelectorAll("p")].some((p) => p.querySelector(BLOCK))) return;
  const sel = window.getSelection(); let marker: HTMLElement | null = null;
  if (sel && sel.rangeCount && el.contains(sel.anchorNode)) {
    const r = sel.getRangeAt(0).cloneRange(); r.collapse(true);
    marker = document.createElement("span"); marker.setAttribute("data-caret", "1"); r.insertNode(marker);
  }
  for (let guard = 0; guard < 30; guard++) {
    const p = [...el.querySelectorAll("p")].find((x) => x.querySelector(BLOCK)); if (!p) break;
    const style = p.getAttribute("style"); const out: Node[] = []; let run: Node[] = [];
    const flush = () => {
      if (run.some((n) => n.nodeType === 1 || (n.textContent || "").trim() !== "")) { const np = document.createElement("p"); if (style) np.setAttribute("style", style); run.forEach((n) => np.appendChild(n)); out.push(np); }
      run = [];
    };
    [...p.childNodes].forEach((k) => {
      if (k.nodeType === 1 && BLOCKS.has((k as Element).tagName)) { flush(); if (style && (k as Element).tagName !== "TABLE" && !(k as Element).getAttribute("style")) (k as Element).setAttribute("style", style); out.push(k); } else run.push(k);
    });
    flush(); p.replaceWith(...out);
  }
  if (marker && sel) { const r = document.createRange(); r.setStartBefore(marker); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); marker.remove(); }
}

export function WordEditor({ value, onChange, label = "Content", minHeight = 520 }: { value: string; onChange: (html: string) => void; label?: string; minHeight?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const saved = useRef<Range | null>(null);
  const [fmt, setFmt] = useState<Record<string, boolean>>({});
  const [block, setBlock] = useState("p");
  const [stats, setStats] = useState({ words: 0, chars: 0 });
  const [empty, setEmpty] = useState(!value);
  const [full, setFull] = useState(false);
  const [inTable, setInTable] = useState(false);
  const [menu, setMenu] = useState<"" | "color" | "hilite">("");
  const lastColor = useRef("#FF4A1C"); const lastHi = useRef("#FFF3A3");

  const measure = useCallback(() => {
    const el = ref.current; if (!el) return;
    const t = el.innerText.replace(/\u200b/g, "").trim();
    setStats({ words: t ? t.split(/\s+/).length : 0, chars: t.length });
    setEmpty(!t && !el.querySelector("img,table,hr,li"));
  }, []);
  const sync = useCallback(() => { if (ref.current) { normalize(ref.current); onChange(ref.current.innerHTML); measure(); } }, [onChange, measure]);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = sanitize(value) || "<p><br></p>"; /* initial value only */
    try { document.execCommand("defaultParagraphSeparator", false, "p"); document.execCommand("styleWithCSS", false, "true"); } catch { /* ignore */ }
    measure();
  }, []); // eslint-disable-line

  // Track selection: remember it (so the ribbon can restore it) and reflect the formatting under the cursor.
  useEffect(() => {
    const h = () => {
      const sel = window.getSelection(); const el = ref.current;
      if (!sel || !sel.rangeCount || !el || !el.contains(sel.anchorNode)) return;
      saved.current = sel.getRangeAt(0).cloneRange();
      const q = (c: string) => { try { return document.queryCommandState(c); } catch { return false; } };
      setFmt({ bold: q("bold"), italic: q("italic"), underline: q("underline"), strike: q("strikeThrough"), ul: q("insertUnorderedList"), ol: q("insertOrderedList"),
        left: q("justifyLeft"), center: q("justifyCenter"), right: q("justifyRight"), justify: q("justifyFull") });
      let b = "p"; try { b = (document.queryCommandValue("formatBlock") || "p").toLowerCase().replace(/[<>]/g, ""); } catch { /* ignore */ }
      setBlock(STYLES.some(([, t]) => t === b) ? b : "p");
      const n = sel.anchorNode; setInTable(!!(n && (n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest("td,th")));
    };
    document.addEventListener("selectionchange", h); return () => document.removeEventListener("selectionchange", h);
  }, []);
  useEffect(() => { document.body.style.overflow = full ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [full]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setFull(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);

  const restore = () => {
    const sel = window.getSelection(); const el = ref.current; if (!el) return;
    // Prefer the live selection (it is still inside the page when a dropdown or button took focus);
    // fall back to the last remembered one only if focus really moved away (colour picker, prompt, upload).
    if (sel && sel.rangeCount && el.contains(sel.anchorNode)) { el.focus({ preventScroll: true }); return; }
    el.focus({ preventScroll: true });
    if (saved.current && sel) { sel.removeAllRanges(); sel.addRange(saved.current); }
  };
  const cmd = (c: string, v?: string) => { restore(); document.execCommand(c, false, v); sync(); };

  const setStyle = (tag: string) => cmd("formatBlock", tag);
  const setFont = (f: string) => { restore(); if (f) document.execCommand("fontName", false, f); else document.execCommand("removeFormat"); sync(); };
  const setSize = (px: number) => {
    restore(); document.execCommand("fontSize", false, "7");
    ref.current?.querySelectorAll<HTMLElement>('font[size="7"], span[style*="xxx-large"], span[style*="-webkit-xxx-large"]').forEach((n) => {
      if (n.tagName === "FONT") { const s = document.createElement("span"); s.style.fontSize = px + "px"; s.innerHTML = n.innerHTML; n.replaceWith(s); } else n.style.fontSize = px + "px";
    });
    sync();
  };
  const link = () => {
    restore(); const sel = window.getSelection();
    let u = prompt("Link address (e.g. https://example.com)"); if (!u) return;
    u = u.trim(); if (!/^(https?:|mailto:)/i.test(u)) u = "https://" + u;
    if (sel && sel.isCollapsed) document.execCommand("insertHTML", false, `<a href="${u.replace(/"/g, "")}">${u.replace(/[<>&"]/g, "")}</a>`); else document.execCommand("createLink", false, u);
    sync();
  };
  const insertTable = () => {
    const row = (c: string) => `<tr>${`<${c}>&nbsp;</${c}>`.repeat(3)}</tr>`;
    cmd("insertHTML", `<table data-new="1"><tbody>${row("th")}${row("td")}${row("td")}</tbody></table><p><br></p>`);
    const t = ref.current?.querySelector("table[data-new]"); const c = t?.querySelector("th,td");
    if (t && c) { t.removeAttribute("data-new"); const r = document.createRange(); r.selectNodeContents(c); r.collapse(true); const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(r); saved.current = r.cloneRange(); setInTable(true); }
  };
  const tableOp = (op: "row+" | "row-" | "col+" | "col-" | "del") => {
    const sel = window.getSelection(); const n = sel?.anchorNode; if (!n) return;
    const cell = (n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest("td,th") as HTMLTableCellElement | null; if (!cell) return;
    const tr = cell.parentElement as HTMLTableRowElement; const table = cell.closest("table")!; const idx = cell.cellIndex;
    if (op === "del") table.remove();
    if (op === "row+") { const r = tr.cloneNode(true) as HTMLTableRowElement; r.querySelectorAll("th,td").forEach((c) => { const t = document.createElement("td"); t.innerHTML = "&nbsp;"; c.replaceWith(t); }); tr.after(r); }
    if (op === "row-") { table.rows.length > 1 ? tr.remove() : table.remove(); }
    if (op === "col+") [...table.rows].forEach((r) => { const c = document.createElement(r.cells[idx]?.tagName.toLowerCase() === "th" ? "th" : "td"); c.innerHTML = "&nbsp;"; r.cells[idx]?.after(c); });
    if (op === "col-") { if (tr.cells.length > 1) [...table.rows].forEach((r) => r.cells[idx]?.remove()); else table.remove(); }
    sync();
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const html = e.clipboardData.getData("text/html"); const text = e.clipboardData.getData("text/plain");
    e.preventDefault();
    if (html) document.execCommand("insertHTML", false, sanitize(html));
    else document.execCommand("insertText", false, text);
    sync();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); link(); }
    if (mod && e.shiftKey && e.key.toLowerCase() === "x") { e.preventDefault(); cmd("strikeThrough"); }
    if (e.key === "Tab") {
      const n = window.getSelection()?.anchorNode; const el = n && (n.nodeType === 1 ? (n as Element) : n.parentElement);
      if (el?.closest("li")) { e.preventDefault(); cmd(e.shiftKey ? "outdent" : "indent"); }
    }
  };

  return (
    <div className={`field wd${full ? " wd--full" : ""}`}>
      <label id="wd-l">{label}</label>
      <div className="wd-shell">
        <div className="wd-ribbon" role="toolbar" aria-label="Formatting" onMouseDown={(e) => { if (!(e.target as HTMLElement).closest("select,input")) e.preventDefault(); }}>
          <div className="wd-grp"><Btn title="Undo (Ctrl+Z)" onClick={() => cmd("undo")}>{I.undo}</Btn><Btn title="Redo (Ctrl+Y)" onClick={() => cmd("redo")}>{I.redo}</Btn></div>
          <div className="wd-grp">
            <select className="wd-sel wd-sel--style" aria-label="Paragraph style" value={block} onChange={(e) => setStyle(e.target.value)}>{STYLES.map(([n, t]) => <option key={t} value={t}>{n}</option>)}</select>
            <select className="wd-sel" aria-label="Font" defaultValue="" onChange={(e) => { setFont(e.target.value); e.target.value = ""; }}>{FONTS.map(([n, f]) => <option key={n} value={f}>{n === "Default" ? "Font" : n}</option>)}</select>
            <select className="wd-sel wd-sel--sm" aria-label="Font size" defaultValue="" onChange={(e) => { if (e.target.value) setSize(+e.target.value); e.target.value = ""; }}><option value="">Size</option>{SIZES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          </div>
          <div className="wd-grp">
            <Btn on={fmt.bold} title="Bold (Ctrl+B)" onClick={() => cmd("bold")}><b>B</b></Btn>
            <Btn on={fmt.italic} title="Italic (Ctrl+I)" onClick={() => cmd("italic")}><i style={{ fontFamily: "Georgia, serif" }}>I</i></Btn>
            <Btn on={fmt.underline} title="Underline (Ctrl+U)" onClick={() => cmd("underline")}><u>U</u></Btn>
            <Btn on={fmt.strike} title="Strikethrough (Ctrl+Shift+X)" onClick={() => cmd("strikeThrough")}><s>S</s></Btn>
            <Btn title="Superscript" onClick={() => cmd("superscript")}>x<sup style={{ fontSize: ".6em" }}>2</sup></Btn>
            <Btn title="Subscript" onClick={() => cmd("subscript")}>x<sub style={{ fontSize: ".6em" }}>2</sub></Btn>
          </div>
          <div className="wd-grp wd-rel">
            <Btn title="Text colour" onClick={() => setMenu(menu === "color" ? "" : "color")}><span className="wd-a" style={{ borderColor: lastColor.current }}>A</span></Btn>
            {menu === "color" && <Sw colors={PALETTE} close={() => setMenu("")} onPick={(c) => { lastColor.current = c; cmd("foreColor", c); }} />}
            <Btn title="Highlight colour" onClick={() => setMenu(menu === "hilite" ? "" : "hilite")}><span className="wd-a wd-a--hi" style={{ background: lastHi.current === "transparent" ? "#FFF3A3" : lastHi.current }}>ab</span></Btn>
            {menu === "hilite" && <Sw colors={HILITE} close={() => setMenu("")} onPick={(c) => { lastHi.current = c; cmd("hiliteColor", c); }} />}
          </div>
          <div className="wd-grp">
            <Btn on={fmt.left} title="Align left (Ctrl+L)" onClick={() => cmd("justifyLeft")}>{I.left}</Btn>
            <Btn on={fmt.center} title="Centre (Ctrl+E)" onClick={() => cmd("justifyCenter")}>{I.center}</Btn>
            <Btn on={fmt.right} title="Align right (Ctrl+R)" onClick={() => cmd("justifyRight")}>{I.right}</Btn>
            <Btn on={fmt.justify} title="Justify (Ctrl+J)" onClick={() => cmd("justifyFull")}>{I.justify}</Btn>
          </div>
          <div className="wd-grp">
            <Btn on={fmt.ul} title="Bulleted list" onClick={() => cmd("insertUnorderedList")}>{I.ul}</Btn>
            <Btn on={fmt.ol} title="Numbered list" onClick={() => cmd("insertOrderedList")}>{I.ol}</Btn>
            <Btn title="Decrease indent" onClick={() => cmd("outdent")}>{I.outdent}</Btn>
            <Btn title="Increase indent" onClick={() => cmd("indent")}>{I.indent}</Btn>
          </div>
          <div className="wd-grp">
            <Btn title="Insert link (Ctrl+K)" onClick={link}>{I.link}</Btn>
            <Btn title="Remove link" onClick={() => cmd("unlink")}>{I.unlink}</Btn>
            <UploadButton label="Image" accept="image/*" onDone={(u) => cmd("insertImage", u)} />
            <Btn title="Insert table" onClick={insertTable}>{I.table}</Btn>
            <Btn title="Horizontal line" onClick={() => cmd("insertHorizontalRule")}>{I.hr}</Btn>
            <Btn title="Clear formatting" onClick={() => { cmd("removeFormat"); cmd("formatBlock", "p"); }}>{I.clear}</Btn>
          </div>
          <div className="wd-grp wd-grp--end"><Btn title={full ? "Exit full screen (Esc)" : "Full screen"} onClick={() => setFull(!full)}>{full ? I.exit : I.full}</Btn></div>
          {inTable && (
            <div className="wd-grp wd-table" aria-label="Table tools"><span>Table</span>
              <button type="button" onMouseDown={keep} onClick={() => tableOp("row+")}>+ Row</button><button type="button" onMouseDown={keep} onClick={() => tableOp("col+")}>+ Column</button>
              <button type="button" onMouseDown={keep} onClick={() => tableOp("row-")}>− Row</button><button type="button" onMouseDown={keep} onClick={() => tableOp("col-")}>− Column</button>
              <button type="button" className="danger" onMouseDown={keep} onClick={() => tableOp("del")}>Delete table</button>
            </div>
          )}
        </div>
        <div className="wd-desk">
          <div ref={ref} className="wd-page prose" data-empty={empty} data-placeholder="Start writing, or paste from Word…" contentEditable role="textbox" aria-multiline aria-labelledby="wd-l" suppressContentEditableWarning
            style={{ minHeight }} onInput={() => { const el = ref.current; if (el && el.firstChild?.nodeType === 3) document.execCommand("formatBlock", false, "p"); sync(); }} onBlur={sync} onPaste={onPaste} onKeyDown={onKey} spellCheck />
        </div>
        <div className="wd-status"><span>{stats.words.toLocaleString()} words</span><span>{stats.chars.toLocaleString()} characters</span><span>{Math.max(1, Math.round(stats.words / 220))} min read</span></div>
      </div>
    </div>
  );
}
