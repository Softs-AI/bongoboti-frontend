import { AWS_IMAGE_URL } from "@/environment/environment";
import { cleanArticleHtml } from "./articleHtml";
import type { AuthorDetails, BlogDescription } from "@/services/blogServices";

/* Formatting and content helpers for blog pages (server-safe). */

export const SITE_URL = "https://bongoboti.com";

export const blogImage = (key?: string | null) => {
  if (!key) return "";
  return /^https?:\/\//.test(key) ? key : `${AWS_IMAGE_URL}/${key.replace(/^\/+/, "")}`;
};

export const authorImage = (author?: Pick<AuthorDetails, "imageUrl"> | null) =>
  author?.imageUrl ? blogImage(author.imageUrl) : "";

export const authorHref = (author?: Pick<AuthorDetails, "slug" | "_id"> | null) =>
  author ? `/blogs/author/${author.slug || author._id}` : "/blogs";

export const formatBlogDate = (value?: string | Date | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Dhaka",
      }).format(new Date(value))
    : "";

export const initials = (name?: string) =>
  String(name ?? "G")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "G";

export const stripHtml = (html?: string) =>
  String(html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const slugifyHeading = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9ঀ-৿]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "section";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Give every h2/h3 in the article an id (for the table of contents and
 * shareable #links) and collect them. An h1 inside content is demoted to h2:
 * the page already has its own h1.
 */
export const prepareArticle = (sections: BlogDescription[]) => {
  const toc: TocItem[] = [];
  const used = new Map<string, number>();

  const html = sections.map((section) => {
    const content = cleanArticleHtml(String(section?.content ?? ""))
      .replace(/<h1(\s[^>]*)?>/gi, "<h2$1>")
      .replace(/<\/h1>/gi, "</h2>")
      .replace(
        /<h([23])((?:\s[^>]*)?)>([\s\S]*?)<\/h\1>/gi,
        (_match, level: string, attrs: string, inner: string) => {
          const text = stripHtml(inner);
          if (!text) return `<h${level}${attrs}>${inner}</h${level}>`;
          const base = slugifyHeading(text);
          const n = used.get(base) ?? 0;
          used.set(base, n + 1);
          const id = n ? `${base}-${n + 1}` : base;
          toc.push({ id, text, level: Number(level) as 2 | 3 });
          const cleanAttrs = String(attrs ?? "").replace(/\sid="[^"]*"/i, "");
          return `<h${level} id="${id}"${cleanAttrs}>${inner}</h${level}>`;
        },
      )
      // Links to other sites open in a new tab and pass no ranking signal.
      .replace(
        /<a\s+([^>]*href="https?:\/\/(?!(?:www\.)?bongoboti\.com)[^"]*"[^>]*)>/gi,
        (match, attrs: string) =>
          /\brel=/.test(attrs) ? match : `<a ${attrs} target="_blank" rel="noopener nofollow">`,
      )
      // Images inside content: lazy-load.
      .replace(/<img(?![^>]*\sloading=)/gi, '<img loading="lazy" decoding="async"');
    return { ...section, content };
  });

  return { sections: html, toc };
};

export const discountPercent = (price: number, discountPrice: number) =>
  price > discountPrice && price > 0
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

export const taka = (value: number) =>
  `৳${Math.round(Number(value) || 0).toLocaleString("en-US")}`;
