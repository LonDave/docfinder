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
  VIEWS[state.view](app);
  renderSidebar($("#sidebar"));
  renderChrome();
  if (settingsOpen()) renderSettings();
  app.scrollTop = keepScroll ? y : 0;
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
