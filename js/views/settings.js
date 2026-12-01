// Settings dialog: interface language, theme, text size and clearing saved data.
import { $, esc } from "../lib/dom.js";
import { prefs, state, t } from "../core/state.js";

const segmented = (name, current, options) =>
  `<div class="seg">${options
    .map(
      ([value, label]) =>
        `<label><input type="radio" name="${name}" value="${value}" ${current === value ? "checked" : ""}>${esc(label)}</label>`,
    )
    .join("")}</div>`;

const row = (label, desc, control) =>
  `<div class="cfg-row"><div class="k">${esc(label)}<small>${esc(desc)}</small></div>${control}</div>`;

export const settingsOpen = () => !$("#settings").hidden;

export function renderSettings() {
  const l = t();
  const clear = state.confirmClear
    ? `<div class="sec"><span class="note warn">${esc(l.confirmClearQ)}</span><div class="row">
        <button class="btn btn-primary btn-sm" type="button" data-clear-confirm>${esc(l.confirmClear)}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-clear-cancel>${esc(l.cancel)}</button></div></div>`
    : `<div><button class="btn btn-ghost btn-sm" type="button" data-clear>${esc(l.clearData)}</button></div>`;
  $("#settings-dialog").innerHTML = `<div class="dialog-head">
      <h2 id="settings-title">${esc(l.settings)}</h2>
      <button class="icon-btn" type="button" data-close-settings aria-label="${esc(l.close)}">✕</button>
    </div>
    <div class="cfg">
      ${row(
        l.sLang,
        l.sLangD,
        segmented("s-lang", prefs.ui, [
          ["it", "Italiano"],
          ["en", "English"],
        ]),
      )}
      ${row(l.sTheme, l.sThemeD, segmented("s-theme", prefs.theme, Object.entries(l.themes)))}
      ${row(l.sSize, l.sSizeD, segmented("s-size", prefs.size, Object.entries(l.sizes)))}
      ${row(l.sData, l.sDataD, clear)}
    </div>`;
}

export function openSettings() {
  state.confirmClear = false;
  $("#settings").hidden = false;
  renderSettings();
  $("#settings-dialog input:checked")?.focus();
}

export function closeSettings() {
  $("#settings").hidden = true;
  $("#settings-btn").focus();
}
