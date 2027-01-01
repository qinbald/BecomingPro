"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { isSafeMarkdownHref, isSafeMarkdownImageSrc } from "./policy";

function SafeInternalImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      setFailed(true);
    }
  }, [src]);

  if (failed) {
    return (
      <span className="md-missing-image" role="note">
        Gambar tidak tersedia ({alt || "ilustrasi lokal"})
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className="md-image"
      onError={() => setFailed(true)}
    />
  );
}

const ESCAPABLE_CHARS = new Set(["\\", "`", "*", "_", "{", "}", "[", "]", "(", ")", "#", "+", "-", ".", "!", "|", "~"]);

function findMatchingBracket(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\" && i + 1 < text.length) {
      i++;
      continue;
    }
    if (ch === "`") {
      const endTick = text.indexOf("`", i + 1);
      if (endTick !== -1) {
        i = endTick;
        continue;
      }
    }
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findMatchingParen(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\" && i + 1 < text.length) {
      i++;
      continue;
    }
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findClosingDelimiter(text: string, from: number, delim: string): number {
  for (let i = from; i <= text.length - delim.length; i++) {
    if (text[i] === "\\" && i + 1 < text.length) {
      i++;
      continue;
    }
    if (text[i] === "`") {
      const endTick = text.indexOf("`", i + 1);
      if (endTick !== -1) {
        i = endTick;
        continue;
      }
    }
    if (text.startsWith(delim, i)) {
      // Single asterisk cannot match a double asterisk and cannot close right after whitespace
      if (delim === "*") {
        if (text[i + 1] === "*" || (i > 0 && text[i - 1] === "*")) continue;
        if (i > from && /\s/.test(text[i - 1])) continue;
      } else if (delim === "**" || delim === "~~") {
        if (i > from && /\s/.test(text[i - 1])) continue;
      }
      return i;
    }
  }
  return -1;
}

function renderInline(text: string, keyPrefix: string, depth = 0): ReactNode[] {
  if (!text) return [];
  if (depth > 8) return [<Fragment key={`${keyPrefix}-max`}>{text}</Fragment>];

  const nodes: ReactNode[] = [];
  let buf = "";
  let tokenIdx = 0;
  let i = 0;

  const flush = () => {
    if (buf) {
      nodes.push(<Fragment key={`${keyPrefix}-t-${tokenIdx++}`}>{buf}</Fragment>);
      buf = "";
    }
  };

  while (i < text.length) {
    const ch = text[i];

    // Backslash escape
    if (ch === "\\" && i + 1 < text.length && ESCAPABLE_CHARS.has(text[i + 1])) {
      buf += text[i + 1];
      i += 2;
      continue;
    }

    // Inline code (`...` or ``...``)
    if (ch === "`") {
      let ticks = 1;
      while (text[i + ticks] === "`") ticks++;
      const marker = "`".repeat(ticks);
      const end = text.indexOf(marker, i + ticks);
      if (end !== -1) {
        flush();
        let codeText = text.slice(i + ticks, end);
        if (ticks > 1 && codeText.startsWith(" ") && codeText.endsWith(" ") && codeText.trim().length > 0) {
          codeText = codeText.slice(1, -1);
        }
        nodes.push(
          <code key={`${keyPrefix}-c-${tokenIdx++}`} className="md-inline-code">
            {codeText}
          </code>,
        );
        i = end + ticks;
        continue;
      }
    }

    // Image ![alt](src)
    if (ch === "!" && text[i + 1] === "[") {
      const closeBracket = findMatchingBracket(text, i + 1);
      if (closeBracket !== -1 && text[closeBracket + 1] === "(") {
        const closeParen = findMatchingParen(text, closeBracket + 1);
        if (closeParen !== -1) {
          flush();
          const alt = text.slice(i + 2, closeBracket);
          const rawSrc = text.slice(closeBracket + 2, closeParen).trim();
          const key = `${keyPrefix}-img-${tokenIdx++}`;
          if (isSafeMarkdownImageSrc(rawSrc)) {
            nodes.push(<SafeInternalImage key={key} src={rawSrc} alt={alt} />);
          } else {
            nodes.push(
              <span key={key} className="md-blocked-image" role="note">
                [Gambar jarak jauh diblokir: {alt || "tanpa teks alternatif"}]
              </span>,
            );
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Link [label](href)
    if (ch === "[") {
      const closeBracket = findMatchingBracket(text, i);
      if (closeBracket !== -1 && text[closeBracket + 1] === "(") {
        const closeParen = findMatchingParen(text, closeBracket + 1);
        if (closeParen !== -1) {
          flush();
          const label = text.slice(i + 1, closeBracket);
          const href = text.slice(closeBracket + 2, closeParen).trim();
          const key = `${keyPrefix}-a-${tokenIdx++}`;
          const children = renderInline(label, `${key}-lbl`, depth + 1);
          if (isSafeMarkdownHref(href)) {
            const external = href.startsWith("http://") || href.startsWith("https://");
            nodes.push(
              <a
                key={key}
                href={href}
                className="md-link"
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
              </a>,
            );
          } else {
            nodes.push(<span key={key}>{children}</span>);
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Bold **...**
    if (text.startsWith("**", i) && i + 2 < text.length && !/\s/.test(text[i + 2])) {
      const end = findClosingDelimiter(text, i + 2, "**");
      if (end !== -1 && end > i + 2) {
        flush();
        const key = `${keyPrefix}-b-${tokenIdx++}`;
        nodes.push(<strong key={key}>{renderInline(text.slice(i + 2, end), `${key}-in`, depth + 1)}</strong>);
        i = end + 2;
        continue;
      }
    }

    // Strikethrough ~~...~~
    if (text.startsWith("~~", i) && i + 2 < text.length && !/\s/.test(text[i + 2])) {
      const end = findClosingDelimiter(text, i + 2, "~~");
      if (end !== -1 && end > i + 2) {
        flush();
        const key = `${keyPrefix}-del-${tokenIdx++}`;
        nodes.push(<del key={key}>{renderInline(text.slice(i + 2, end), `${key}-in`, depth + 1)}</del>);
        i = end + 2;
        continue;
      }
    }

    // Italic *...* (must not open right before whitespace, avoiding math like `2 * 3 * 4`)
    if (ch === "*" && text[i + 1] !== "*" && i + 1 < text.length && !/\s/.test(text[i + 1])) {
      const end = findClosingDelimiter(text, i + 1, "*");
      if (end !== -1 && end > i + 1) {
        flush();
        const key = `${keyPrefix}-em-${tokenIdx++}`;
        nodes.push(<em key={key}>{renderInline(text.slice(i + 1, end), `${key}-in`, depth + 1)}</em>);
        i = end + 1;
        continue;
      }
    }

    buf += ch;
    i++;
  }

  flush();
  return nodes;
}

type FenceOpen = { char: "`" | "~"; len: number; lang: string };

function matchFenceOpen(trimmed: string): FenceOpen | null {
  const m = /^(`{3,}|~{3,})(.*)$/.exec(trimmed);
  if (!m) return null;
  const marker = m[1];
  const lang = m[2].trim();
  // CommonMark: backtick fence info string cannot contain backticks
  if (marker[0] === "`" && lang.includes("`")) return null;
  return { char: marker[0] as "`" | "~", len: marker.length, lang };
}

function isFenceClose(trimmed: string, fence: FenceOpen): boolean {
  const m = /^([`~]{3,})\s*$/.exec(trimmed);
  return Boolean(m && m[1][0] === fence.char && m[1].length >= fence.len);
}

function isHorizontalRule(trimmed: string): boolean {
  return /^(?:\*(?:\s*\*){2,}|-(?:\s*-){2,}|_(?:\s*_){2,})$/.test(trimmed);
}

type CellAlign = "left" | "center" | "right";

function isTableSeparator(line: string): boolean {
  if (!line.includes("|") && !/^\s*:?-{3,}:?\s*$/.test(line)) return false;
  return /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)+\|?\s*$/.test(line);
}

function parseTableAlignments(line: string): CellAlign[] {
  return splitTableRow(line).map((cell) => {
    const t = cell.trim();
    const left = t.startsWith(":");
    const right = t.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    return "left";
  });
}

function splitTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|") && !trimmed.endsWith("\\|")) trimmed = trimmed.slice(0, -1);

  const cells: string[] = [];
  let current = "";
  let inCode = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === "\\" && trimmed[i + 1] === "|") {
      current += "|";
      i++;
      continue;
    }
    if (ch === "`") {
      inCode = !inCode;
      current += ch;
      continue;
    }
    if (ch === "|" && !inCode) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

const BOX_DRAWING_RE = /[┌┐└┘├┤┬┴┼─│═║╔╗╚╝]/;

function isDiagramCodeBlock(lang: string, code: string): boolean {
  const normalizedLang = lang.toLowerCase();
  if (normalizedLang === "diagram" || normalizedLang === "ascii") return true;
  if ((!normalizedLang || normalizedLang === "text" || normalizedLang === "txt") && (BOX_DRAWING_RE.test(code) || /[→←]/.test(code))) {
    return true;
  }
  return false;
}

function isUnorderedItem(line: string): boolean {
  return /^[-*+]\s+/.test(line.trim());
}

function isOrderedItem(line: string): boolean {
  return /^\d+\.\s+/.test(line.trim());
}

function getIndent(line: string): number {
  let count = 0;
  for (const ch of line) {
    if (ch === " ") count += 1;
    else if (ch === "\t") count += 2;
    else break;
  }
  return count;
}

function startsBlock(lines: string[], index: number): boolean {
  const line = lines[index];
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (matchFenceOpen(trimmed)) return true;
  if (/^(#{1,6})\s+/.test(trimmed)) return true;
  if (isHorizontalRule(trimmed)) return true;
  if (trimmed.startsWith(">")) return true;
  if (isUnorderedItem(line) || isOrderedItem(line)) return true;
  if (trimmed.includes("|") && index + 1 < lines.length && isTableSeparator(lines[index + 1])) return true;
  return false;
}

type ListItemNode = {
  text: string;
  children: ListNode[];
};

type ListNode = {
  ordered: boolean;
  items: ListItemNode[];
};

function parseList(lines: string[], startIndex: number): { node: ListNode; nextIndex: number } {
  const baseIndent = getIndent(lines[startIndex]);
  const ordered = isOrderedItem(lines[startIndex]);
  const items: ListItemNode[] = [];
  let i = startIndex;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) break;

    const indent = getIndent(raw);
    const sameOrdered = isOrderedItem(raw);
    const sameUnordered = isUnorderedItem(raw);

    if (indent < baseIndent) break;

    if (indent > baseIndent && (sameOrdered || sameUnordered)) {
      if (items.length === 0) break;
      const sub = parseList(lines, i);
      items[items.length - 1].children.push(sub.node);
      i = sub.nextIndex;
      continue;
    }

    if (indent === baseIndent && ((ordered && sameOrdered) || (!ordered && sameUnordered))) {
      const content = ordered
        ? trimmed.replace(/^\d+\.\s+/, "")
        : trimmed.replace(/^[-*+]\s+/, "");
      items.push({ text: content, children: [] });
      i++;
      continue;
    }

    // Continuation line indented under current list item
    if (indent > baseIndent && items.length > 0 && !startsBlock(lines, i)) {
      items[items.length - 1].text += ` ${trimmed}`;
      i++;
      continue;
    }

    break;
  }

  return { node: { ordered, items }, nextIndex: i };
}

function renderListNode(list: ListNode, keyPrefix: string): ReactNode {
  const Tag = list.ordered ? "ol" : "ul";
  const className = list.ordered ? "md-list md-ol" : "md-list";
  return (
    <Tag key={keyPrefix} className={className}>
      {list.items.map((item, idx) => (
        <li key={`${keyPrefix}-li-${idx}`}>
          {renderInline(item.text, `${keyPrefix}-li-${idx}`)}
          {item.children.map((child, cIdx) => renderListNode(child, `${keyPrefix}-li-${idx}-sub-${cIdx}`))}
        </li>
      ))}
    </Tag>
  );
}

export function SafeMarkdown({ content }: { content: string }) {
  return <div className="safe-markdown">{renderMarkdown(content).blocks}</div>;
}

export function renderMarkdown(content: string) {
  const lines = content.replaceAll("\r\n", "\n").split("\n");
  const blocks: ReactNode[] = [];
  const headings: { title: string; offset: number }[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block (``` or ~~~)
    const fence = matchFenceOpen(trimmed);
    if (fence) {
      const startIdx = i;
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !isFenceClose(lines[i].trim(), fence)) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const codeText = codeLines.join("\n");
      const isDiagram = isDiagramCodeBlock(fence.lang, codeText);
      const label = isDiagram
        ? "Diagram Teks"
        : fence.lang && fence.lang.toLowerCase() !== "text" && fence.lang.toLowerCase() !== "txt"
          ? fence.lang
          : null;

      blocks.push(
        <div key={`code-${startIdx}`} className={isDiagram ? "md-code-block md-code-diagram" : "md-code-block"}>
          {label && <div className="md-code-label">{label}</div>}
          <pre
            className={isDiagram ? "md-pre md-pre-diagram" : "md-pre"}
            data-lang={fence.lang || undefined}
          >
            <code>{codeText}</code>
          </pre>
        </div>,
      );
      continue;
    }

    // Headings (H1–H6)
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].replace(/\s+#+\s*$/, "");
      const key = `h-${i}`;
      if (level <= 2) {
        headings.push({ title: text, offset: blocks.length });
        blocks.push(<h2 key={key} className="md-h2">{renderInline(text, key)}</h2>);
      }
      else if (level === 3) blocks.push(<h3 key={key} className="md-h3">{renderInline(text, key)}</h3>);
      else if (level === 4) blocks.push(<h4 key={key} className="md-h4">{renderInline(text, key)}</h4>);
      else blocks.push(<h5 key={key} className="md-h5">{renderInline(text, key)}</h5>);
      i++;
      continue;
    }

    // Horizontal rule
    if (isHorizontalRule(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="md-hr" />);
      i++;
      continue;
    }

    // Table
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const startIdx = i;
      const headers = splitTableRow(line);
      const alignments = parseTableAlignments(lines[i + 1]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim() !== "" && lines[i].trim().includes("|") && !matchFenceOpen(lines[i].trim())) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={`tbl-${startIdx}`} className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                {headers.map((cell, ci) => (
                  <th
                    key={`th-${ci}`}
                    className={alignments[ci] && alignments[ci] !== "left" ? `md-align-${alignments[ci]}` : undefined}
                  >
                    {renderInline(cell, `th-${startIdx}-${ci}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={`tr-${ri}`}>
                  {headers.map((_, ci) => (
                    <td
                      key={`td-${ci}`}
                      className={alignments[ci] && alignments[ci] !== "left" ? `md-align-${alignments[ci]}` : undefined}
                    >
                      {renderInline(row[ci] ?? "", `td-${startIdx}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const startIdx = i;
      const quoteParagraphs: string[][] = [[]];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        const inner = lines[i].trim().replace(/^>\s?/, "");
        if (!inner) {
          if (quoteParagraphs[quoteParagraphs.length - 1].length > 0) {
            quoteParagraphs.push([]);
          }
        } else {
          quoteParagraphs[quoteParagraphs.length - 1].push(inner);
        }
        i++;
      }
      const nonEmpty = quoteParagraphs.filter((p) => p.length > 0);
      blocks.push(
        <blockquote key={`bq-${startIdx}`} className="md-blockquote">
          {nonEmpty.map((para, pIdx) => (
            <p key={`bqp-${pIdx}`}>{renderInline(para.join(" "), `bq-${startIdx}-${pIdx}`)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    // Unordered or Ordered list (with nesting support)
    if (isUnorderedItem(line) || isOrderedItem(line)) {
      const startIdx = i;
      const parsed = parseList(lines, i);
      i = parsed.nextIndex;
      blocks.push(renderListNode(parsed.node, `list-${startIdx}`));
      continue;
    }

    // Paragraph
    const startIdx = i;
    const paraLines: string[] = [];
    while (i < lines.length && !startsBlock(lines, i)) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push(
        <p key={`p-${startIdx}`} className="md-p">
          {renderInline(paraLines.join(" "), `p-${startIdx}`)}
        </p>,
      );
    } else {
      // Safety guard: always advance on unrecognized single line
      blocks.push(
        <p key={`p-${startIdx}`} className="md-p">
          {renderInline(trimmed, `p-${startIdx}`)}
        </p>,
      );
      i++;
    }
  }

  return { blocks, headings };
}
