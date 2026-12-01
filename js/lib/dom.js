// Small DOM and text helpers shared by every view.

/** First element matching a CSS selector. */
export const $ = (selector, el = document) => el.querySelector(selector);

/** Escapes text before it goes into an HTML string. */
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

/** Host name of a URL without "www.", or "" when the URL is invalid. */
export const host = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** Shows a short message at the bottom of the screen. */
export function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (el.hidden = true), 1800);
}

/** Copies text to the clipboard; if that fails, selects `fallbackEl` so the user can copy by hand. */
export async function copyText(text, fallbackEl, messages) {
  try {
    await navigator.clipboard.writeText(text);
    toast(messages.copied);
  } catch {
    if (fallbackEl) {
      const range = document.createRange();
      range.selectNodeContents(fallbackEl);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    toast(messages.copyFail);
  }
}
