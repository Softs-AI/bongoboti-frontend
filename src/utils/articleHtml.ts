/*
 * Cleans article HTML before it is rendered.
 *
 * Most posts were pasted from Google Docs / Word into the editor, which leaves
 * inline `font-family: Arial; font-size: 11pt` styles on every span, empty
 * `<p><br></p>` spacers, one `<ul>` per bullet (each wrapped in a `<p>`), and
 * "headings" that are only bold 15pt spans. This turns that into plain
 * semantic HTML (p, h2–h4, ul/ol, strong, em, a…) so the site typography
 * applies. It runs at render time only; stored content is untouched.
 */

const KEEP_TAGS = new Set([
  "p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "blockquote",
  "a", "img", "br", "hr", "figure", "figcaption", "table", "thead", "tbody",
  "tfoot", "tr", "th", "td", "caption", "iframe", "code", "pre", "sup", "sub",
  "strong", "em",
]);

const VOID_TAGS = new Set(["br", "hr", "img"]);

const ALLOWED_ATTRS: Record<string, string[]> = {
  a: ["href", "target", "rel", "title"],
  img: ["src", "alt", "width", "height", "loading", "title"],
  iframe: ["src", "title", "allow", "allowfullscreen", "width", "height", "frameborder"],
  td: ["colspan", "rowspan"],
  th: ["colspan", "rowspan", "scope"],
  ol: ["start", "type"],
};

const DROP_WITH_CONTENT = /<(script|style|title|xml|meta|link|o:p)\b[\s\S]*?<\/\1>|<(meta|link)\b[^>]*>/gi;

const parseAttrs = (raw: string) => {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return attrs;
};

const styleOf = (attrs: Record<string, string>) => (attrs.style ?? "").toLowerCase();

const isBoldStyle = (style: string) => {
  const m = style.match(/font-weight\s*:\s*(bold|bolder|\d+)/);
  if (!m) return false;
  return m[1] === "bold" || m[1] === "bolder" || Number(m[1]) >= 600;
};
const isNormalWeight = (style: string) => /font-weight\s*:\s*(normal|[1-4]00)\b/.test(style);
const isItalicStyle = (style: string) => /font-style\s*:\s*italic/.test(style);

/** Font size in pt from an inline style, or 0. */
const fontSizePt = (style: string) => {
  const m = style.match(/font-size\s*:\s*([\d.]+)\s*(pt|px|em|rem)/);
  if (!m) return 0;
  const n = Number(m[1]);
  if (m[2] === "pt") return n;
  if (m[2] === "px") return n * 0.75;
  return n * 12; // em/rem relative to a 16px (12pt) base
};

const escapeAttr = (value: string) => value.replace(/"/g, "&quot;");

const buildTag = (name: string, attrs: Record<string, string>) => {
  const allowed = ALLOWED_ATTRS[name] ?? [];
  let out = `<${name}`;
  for (const key of allowed) {
    if (!(key in attrs)) continue;
    const value = attrs[key];
    if ((key === "href" || key === "src") && /^\s*javascript:/i.test(value)) continue;
    out += value === "" && key === "allowfullscreen" ? ` ${key}` : ` ${key}="${escapeAttr(value)}"`;
  }
  return `${out}>`;
};

/**
 * Promote "fake headings": a paragraph whose whole text is one bold span set
 * in a large font (Google Docs headings pasted as text).
 */
const promoteFakeHeadings = (html: string) =>
  html.replace(
    /<p\b[^>]*>\s*(?:<(?:b|strong)\b[^>]*>\s*)?<span\b([^>]*)>([^<]{1,200})<\/span>\s*(?:<\/(?:b|strong)>\s*)?<\/p>/gi,
    (match, spanAttrs: string, text: string) => {
      const style = styleOf(parseAttrs(spanAttrs));
      if (!isBoldStyle(style)) return match;
      const size = fontSizePt(style);
      const clean = text.replace(/&nbsp;/g, " ").trim();
      if (!clean) return match;
      if (size >= 14) return `<h2>${clean}</h2>`;
      if (size >= 12.5) return `<h3>${clean}</h3>`;
      return match;
    },
  );

/** Walks tags once: drops styling wrappers, maps bold/italic spans to strong/em, strips attributes. */
const rewriteTags = (html: string) => {
  const stacks: Record<string, string[][]> = {};
  const push = (name: string, closers: string[]) => (stacks[name] ??= []).push(closers);
  const pop = (name: string) => stacks[name]?.pop() ?? [];

  return html.replace(/<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^>]*)>/g, (token, rawName, rawAttrs) => {
    if (!rawName) return ""; // comment
    const name = String(rawName).toLowerCase();
    const isClose = token.startsWith("</");

    // Inline wrappers whose meaning lives in the style attribute.
    if (name === "span" || name === "font" || name === "b" || name === "strong" || name === "i" || name === "em" || name === "u" || name === "mark" || name === "small") {
      if (isClose) return pop(name).join("");
      const style = styleOf(parseAttrs(rawAttrs ?? ""));
      const bold =
        ((name === "b" || name === "strong") && !isNormalWeight(style)) ||
        isBoldStyle(style);
      const italic = name === "i" || name === "em" || isItalicStyle(style);
      const open = `${bold ? "<strong>" : ""}${italic ? "<em>" : ""}`;
      push(name, [italic ? "</em>" : "", bold ? "</strong>" : ""].filter(Boolean));
      return open;
    }

    if (!KEEP_TAGS.has(name)) return "";
    if (isClose) return VOID_TAGS.has(name) ? "" : `</${name}>`;
    const attrs = parseAttrs(rawAttrs ?? "");
    // Links to our own site stay in the same tab.
    if (name === "a" && /^(https?:\/\/(www\.)?bongoboti\.com|\/)/i.test(attrs.href ?? "")) {
      delete attrs.target;
    }
    return buildTag(name, attrs);
  });
};

const BLOCK = "p|ul|ol|h[1-6]|blockquote|table|figure|pre|hr";

const tidy = (input: string) => {
  let html = input;
  for (let pass = 0; pass < 3; pass++) {
    const before = html;
    html = html
      // <p> around block elements (invalid; browsers make empty paragraphs).
      .replace(new RegExp(`<p>\\s*(?=<(?:${BLOCK})\\b)`, "gi"), "")
      .replace(new RegExp(`(<\\/(?:${BLOCK})>|<hr>)\\s*<\\/p>`, "gi"), "$1")
      // Inline text stranded between a block and a stray </p> → its own paragraph.
      .replace(
        /(<\/(?:ul|ol|h[1-6]|blockquote|table|figure|pre)>)((?:(?!<\/?(?:p|ul|ol|li|h[1-6]|blockquote|table|figure|pre)\b)[\s\S])+?)<\/p>/gi,
        (m, closer: string, inline: string) => (inline.trim() ? `${closer}<p>${inline.trim()}</p>` : `${closer}`),
      )
      // Empty inline tags.
      .replace(/<(strong|em)>(\s*)<\/\1>/gi, "$2")
      // Line breaks at the start/end of blocks and between blocks.
      .replace(/(<(?:p|li|h[1-6]|blockquote|td|th)>)(?:\s|&nbsp;|<br>)+/gi, "$1")
      .replace(/(?:\s|&nbsp;|<br>)+(<\/(?:p|li|h[1-6]|blockquote|td|th)>)/gi, "$1")
      .replace(new RegExp(`(<\\/(?:${BLOCK}|li)>|<hr>)(?:\\s|<br>)+`, "gi"), "$1")
      .replace(/^(?:\s|<br>)+|(?:\s|<br>)+$/g, "")
      // Empty paragraphs / headings / list items.
      .replace(/<(p|h[1-6]|li)>(?:\s|&nbsp;|<br>)*<\/\1>/gi, "")
      // One list per bullet → one list.
      .replace(/<\/ul>\s*<ul>/gi, "")
      .replace(/<\/ol>\s*<ol>/gi, "")
      // <li><p>text</p></li> → <li>text</li>
      .replace(/<li>\s*<p>([\s\S]*?)<\/p>\s*<\/li>/gi, (m, inner: string) =>
        /<p>/i.test(inner) ? m : `<li>${inner}</li>`,
      );
    if (html === before) break;
  }

  return (
    html
      // Headings carry their own weight.
      .replace(/<(h[1-6])>([\s\S]*?)<\/\1>/gi, (_m, tag: string, inner: string) =>
        `<${tag}>${inner.replace(/<\/?(?:strong|em)>/gi, "").replace(/&nbsp;/g, " ").trim()}</${tag}>`,
      )
      // A short paragraph that is entirely bold reads as a sub-heading.
      .replace(/<p>\s*<strong>([^<]{2,120})<\/strong>\s*<\/p>/gi, "<h4>$1</h4>")
      .replace(/&nbsp;/g, " ")
      .replace(/[ \t]{2,}/g, " ")
      // Wide tables scroll inside their own box on phones.
      .replace(/<table>/gi, '<div class="article-table"><table>')
      .replace(/<\/table>/gi, "</table></div>")
  );
};

export const cleanArticleHtml = (raw: string) => {
  if (!raw) return "";
  let html = String(raw).replace(DROP_WITH_CONTENT, "");
  html = promoteFakeHeadings(html);
  html = rewriteTags(html);
  return tidy(html);
};
