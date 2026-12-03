// Draws the whole screen from the current state.
import { $ } from "../lib/dom.js";
import { state } from "../core/state.js";
import { renderChrome } from "../views/chrome.js";
import { renderHome } from "../views/home.js";
import { renderNotFound } from "../views/not-found.js";
import { renderPath } from "../views/path.js";
import { renderSettings, settingsOpen } from "../views/settings.js";
import { renderSetup } from "../views/setup.js";
import { renderSidebar } from "../views/sidebar.js";

const VIEWS = { home: renderHome, notfound: renderNotFound, setup: renderSetup, path: renderPath };

/**
 * Re-renders the current view.
 * @param {boolean} keepScroll keep the editor's scroll position (true for in-place updates)
 */
export function render(keepScroll = false) {
  const app = $("#app");
  const y = app.scrollTop;
  // An in-place update keeps the solutions the user opened (ticking "Done" must not close them)
  const open = keepScroll ? [...app.querySelectorAll("details")].map((d) => d.open) : null;
  VIEWS[state.view](app);
  if (open) {
    const now = app.querySelectorAll("details");
    if (now.length === open.length) now.forEach((d, i) => (d.open = open[i]));
  }
  renderSidebar($("#sidebar"));
  renderChrome();
  if (settingsOpen()) renderSettings();
  document.dispatchEvent(new Event("df:rendered")); // labels that follow the interface language
  // "instant": the editor scrolls smoothly, and an animated jump to the top would leave the next
  // render (e.g. when the known language's examples arrive) halfway down the page
  app.scrollTo({ top: keepScroll ? y : 0, behavior: "instant" });
  highlightCode(app);
}

function highlightCode(el) {
  if (!window.hljs) return;
  el.querySelectorAll("pre:not(.gutter) code").forEach((code) => {
    try {
      window.hljs.highlightElement(code);
    } catch {
      /* unknown language: leave as plain text */
    }
  });
}
