import toast from "react-hot-toast";

/**
 * Copies text to the clipboard. `navigator.clipboard` exists only on secure
 * origins and can be refused, so a hidden textarea + `execCommand` covers the
 * rest.
 */
export const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
};

/**
 * The device's own share sheet (WhatsApp, Messenger… on phones); browsers
 * without one get the link copied instead.
 */
export const shareOrCopyLink = async (url: string, title: string) => {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text: title, url });
      return;
    } catch (error) {
      // The visitor closed the sheet — nothing to do.
      if ((error as DOMException)?.name === "AbortError") return;
    }
  }

  if (await copyText(url)) {
    toast.success("Product link copied!");
  } else {
    toast.error("Couldn't copy the link. Please copy it from the address bar.");
  }
};
