// Minimal, safe Markdown for the path chapters: everything is escaped first, then only these are recognised:
// paragraphs, ### headings, - / 1. lists (one nested level), | tables |, ``` code ```, > callouts, ---,
// `code`, **bold**, *italic*, [links](https://…) and in-app links [text](#mod:<module id>).
import { esc } from "./dom.js";

/** Callout style from the emoji the quote starts with (the manual's conventions). */
const CALLOUTS = [
  ["🧠", "key"],
  ["⚠", "warn"],
  ["🚩", "danger"],
  ["💡", "tip"],
  ["🐛", "bug"],
  ["✅", "ok"],
  ["❌", "bad"],
];

/** Placeholder for code spans while the rest of the line is processed (a private-use character). */
const MARK = String.fromCharCode(0xe000);

/** Inline Markdown on one line of text (already split from code blocks). */
export function inline(text) {
  const codes = [];
  // Code spans first, so nothing inside them is touched: `a | b`, ``a `b` c``
  let s = String(text).replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, (_, _ticks, code) => {
    codes.push(`<code class="ic">${esc(code.trim())}</code>`);
    return `${MARK}${codes.length - 1}${MARK}`;
  });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, href) => {
    if (/^https:\/\//.test(href)) return `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
    const mod = href.match(/^#mod:([\w-]+)$/);
    if (mod) return `<button type="button" class="md-link" data-file="${mod[1]}">${label}</button>`;
    return label;
  });
  s = s
    .replace(/\*\*([^*]+?)\*\*/g, "<b>$1</b>")
    .replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>")
    .replace(/(^|[\s(])_([^_\s][^_]*?)_(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>");
  return s.replace(new RegExp(`${MARK}(\\d+)${MARK}`, "g"), (_, i) => codes[+i]);
}

/** Splits a table row on "|" outside code spans ("`a | b`" stays one cell). */
function cells(row) {
  const out = [];
  let cur = "";
  let tick = false;
  const line = row.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "`") tick = !tick;
    if (ch === "\\" && line[i + 1] === "|") {
      cur += "|";
      i++;
    } else if (ch === "|" && !tick) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function table(lines) {
  const [head, , ...rows] = lines.map(cells);
  const th = head.map((c) => `<th>${inline(c)}</th>`).join("");
  const tr = rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("");
  return `<div class="md-table"><table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
}

function list(lines) {
  const ordered = /^\s*\d+\.\s/.test(lines[0]);
  const items = [];
  for (const line of lines) {
    const m = line.match(/^(\s*)(?:[-*]|\d+\.)\s+(.*)$/);
    if (m && m[1].length < 2) items.push({ text: m[2], sub: [] });
    else if (m && items.length) items[items.length - 1].sub.push(line.replace(/^\s{2,}/, ""));
    else if (items.length) items[items.length - 1].text += " " + line.trim();
  }
  const tag = ordered ? "ol" : "ul";
  return `<${tag} class="md-list">${items
    .map((it) => `<li>${inline(it.text)}${it.sub.length ? list(it.sub) : ""}</li>`)
    .join("")}</${tag}>`;
}

/** Removes HTML comments outside fenced code blocks: inside a block they are part of the example. */
const stripComments = (s) =>
  s
    .split(/(^[ \t]*```[^\n]*\n[\s\S]*?^[ \t]*```[ \t]*$)/m)
    .map((part, i) => (i % 2 ? part : part.replace(/<!--[\s\S]*?-->/g, "")))
    .join("");

/**
 * Renders Markdown to HTML.
 * @param {string} text
 * @param {(code: string, lang: string) => string} codeBlock renders a fenced block
 */
export function markdown(text, codeBlock) {
  const lines = stripComments(String(text || "").replace(/\r\n/g, "\n")).split("\n");
  const out = [];
  let para = [];
  const flush = () => {
    if (para.length) out.push(`<p>${para.map(inline).join(" ")}</p>`);
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^\s*```(\S*)/);
    if (fence) {
      flush();
      const body = [];
      while (++i < lines.length && !/^\s*```\s*$/.test(lines[i])) body.push(lines[i]);
      out.push(codeBlock(body.join("\n"), fence[1].toLowerCase()));
      continue;
    }
    if (!line.trim()) {
      flush();
      continue;
    }
    const h = line.match(/^(#{2,6})\s+(.*)$/);
    if (h) {
      flush();
      const level = Math.min(4, h[1].length);
      out.push(`<h${level} class="md-h">${inline(h[2])}</h${level}>`);
      continue;
    }
    if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) {
      flush();
      out.push("<hr>");
      continue;
    }
    if (/^\s*\|/.test(line) && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] || "")) {
      flush();
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      i--;
      out.push(table(rows));
      continue;
    }
    if (/^\s*>/.test(line)) {
      flush();
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ""));
      i--;
      const first = quote.join("").trim();
      const kind = (CALLOUTS.find(([emoji]) => first.startsWith(emoji)) || [null, "note"])[1];
      out.push(`<div class="callout ${kind}">${markdown(quote.join("\n"), codeBlock)}</div>`);
      continue;
    }
    if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
      flush();
      const items = [];
      // Top-level items of the same kind (a "1." after "-" items starts a new list)
      const ordered = /^\s*\d+\./.test(line);
      const sameKind = (l) => /^\S/.test(l) && /^\d+\./.test(l) === ordered;
      while (
        i < lines.length &&
        lines[i].trim() &&
        ((/^\s*(?:[-*]|\d+\.)\s+/.test(lines[i]) && (/^\s/.test(lines[i]) || sameKind(lines[i]))) ||
          /^\s{2,}\S/.test(lines[i]))
      )
        items.push(lines[i++]);
      i--;
      out.push(list(items));
      continue;
    }
    para.push(line.trim());
  }
  flush();
  return out.join("");
}
