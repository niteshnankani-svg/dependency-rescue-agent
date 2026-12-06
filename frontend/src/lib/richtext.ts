/**
 * Tiny, dependency-free parser for the "markdown-like" answers: paragraphs,
 * bullet / numbered lists, headings, **bold**, `code` and [BNS-318] citations.
 * Pure functions only, so they can be unit-tested without a DOM.
 */

export type Inline =
  | { type: "text"; value: string }
  | { type: "bold"; children: Inline[] }
  | { type: "code"; value: string }
  | { type: "cite"; id: string };

export type Block =
  | { type: "paragraph"; children: Inline[] }
  | { type: "heading"; children: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] };

const ID = String.raw`[A-Z][A-Z0-9]*-[A-Za-z0-9.()]+`;
// "[BNS-318]", also "[BNS-318, BNSS-173]" / "[BNS-318; BNS-319]"
const CITE = String.raw`\[(${ID}(?:\s*[,;]\s*${ID})*)\]`;
const INLINE_RE = new RegExp(String.raw`\*\*(.+?)\*\*|` + "`([^`\\n]+)`|" + CITE, "g");

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE_RE)) {
    const index = m.index ?? 0;
    if (index > last) out.push({ type: "text", value: text.slice(last, index) });
    if (m[1] !== undefined) {
      out.push({ type: "bold", children: parseInline(m[1]) });
    } else if (m[2] !== undefined) {
      out.push({ type: "code", value: m[2] });
    } else if (m[3] !== undefined) {
      for (const id of m[3].split(/\s*[,;]\s*/)) out.push({ type: "cite", id });
    }
    last = index + m[0].length;
  }
  if (last < text.length) out.push({ type: "text", value: text.slice(last) });
  return out;
}

const BULLET_RE = /^\s*(?:[-*•])\s+(.*)$/;
const NUMBERED_RE = /^\s*\d+[.)]\s+(.*)$/;
const HEADING_RE = /^\s*#{1,6}\s+(.*)$/;

export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", children: parseInline(paragraph.join("\n")) });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      blocks.push({
        type: "list",
        ordered: list.ordered,
        items: list.items.map(parseInline),
      });
      list = null;
    }
  };

  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (line.trim() === "") {
      flushParagraph();
      flushList();
      continue;
    }
    const heading = HEADING_RE.exec(line);
    if (heading?.[1] !== undefined) {
      flushParagraph();
      flushList();
      blocks.push({ type: "heading", children: parseInline(heading[1]) });
      continue;
    }
    const bullet = BULLET_RE.exec(line);
    const numbered = bullet ? null : NUMBERED_RE.exec(line);
    const item = bullet?.[1] ?? numbered?.[1];
    if (item !== undefined) {
      flushParagraph();
      const ordered = numbered !== null;
      if (list && list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      list.items.push(item);
      continue;
    }
    if (list && /^\s+/.test(line)) {
      // indented continuation of the previous list item
      const lastIndex = list.items.length - 1;
      list.items[lastIndex] = `${list.items[lastIndex] ?? ""} ${line.trim()}`;
      continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushParagraph();
  flushList();
  return blocks;
}
