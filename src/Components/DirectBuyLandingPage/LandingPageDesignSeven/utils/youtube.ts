export interface YouTubeEmbedInfo {
  id: string;
  embedUrl: string;
  thumbnailUrl: string;
}

const YOUTUBE_ID_PATTERNS = [
  /(?:youtube\.com|youtube-nocookie\.com)\/embed\/([a-zA-Z0-9_-]{11})/,
  /(?:youtube\.com)\/watch\?(?:.*&)?v=([a-zA-Z0-9_-]{11})/,
  /youtu\.be\/([a-zA-Z0-9_-]{11})/,
  /(?:youtube\.com)\/shorts\/([a-zA-Z0-9_-]{11})/,
  /(?:youtube\.com)\/live\/([a-zA-Z0-9_-]{11})/,
];

/**
 * Accepts any YouTube URL shape (watch, share, shorts, live, or an
 * already-formed embed URL) and normalizes it into a privacy-enhanced
 * embed URL + thumbnail. Returns null when the string isn't a
 * recognizable YouTube URL so callers can fall through to the next
 * media tier instead of rendering a broken player.
 */
export const getYouTubeEmbedInfo = (
  url?: string | null,
): YouTubeEmbedInfo | null => {
  const trimmed = url?.trim();
  if (!trimmed) return null;

  for (const pattern of YOUTUBE_ID_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match?.[1]) {
      const id = match[1];
      return {
        id,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      };
    }
  }

  return null;
};
