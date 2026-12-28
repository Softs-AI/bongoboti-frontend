/**
 * Whether videos should not start by themselves: the visitor prefers reduced
 * motion or saves data, or the connection is slow.
 */
export const shouldHoldVideos = () => {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    Boolean(connection?.saveData) ||
    ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "")
  );
};

/**
 * Gives back the decoder and the memory a video holds. Taking the element off
 * the page is not enough: browsers keep both until they collect garbage.
 */
export const releaseVideo = (video: HTMLVideoElement) => {
  video.pause();
  video.removeAttribute("src");
  video
    .querySelectorAll("source")
    .forEach((source) => source.removeAttribute("src"));
  video.load();
};
