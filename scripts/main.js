const MODULE_ID = "wfrp4e-readable-fields";
const ROOT_CLASS = "wfrp4e-readable-fields";
const SEARCH_CLASS = "wfrp4e-spotlight-search-input";

// Spotlight can change the placeholder when the field receives focus.
// Mark the actual input once identified, so the styling survives that change.
function markSpotlightSearch(root = document) {
  const inputs = root.querySelectorAll?.('input[type="search"]') ?? [];
  for (const input of inputs) {
    const placeholder = (input.getAttribute("placeholder") ?? "").trim().toLowerCase();
    if (
      placeholder === "spotlight omnisearch" ||
      placeholder === "place text here"
    ) {
      input.classList.add(SEARCH_CLASS);
    }
  }
}

function applyReadableFields(enabled) {
  document.documentElement.classList.toggle(ROOT_CLASS, enabled);
  if (enabled) markSpotlightSearch();
}

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "enabled", {
    name: "Включить светлые поля ввода",
    hint: "Осветляет редактор журнала и поле Spotlight Omnisearch. Остальная тёмная тема не меняется.",
    scope: "client",
    config: true,
    type: Boolean,
    default: true,
    onChange: applyReadableFields
  });
});

Hooks.once("ready", () => {
  const enabled = game.settings.get(MODULE_ID, "enabled");
  applyReadableFields(enabled);

  if (enabled) {
    // Spotlight may create or replace its search field after the world is ready.
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "childList") {
          for (const node of record.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.matches?.('input[type="search"]')) {
                markSpotlightSearch(node.parentElement ?? document);
              } else {
                markSpotlightSearch(node);
              }
            }
          }
        } else if (
          record.type === "attributes" &&
          record.target.matches?.('input[type="search"]')
        ) {
          markSpotlightSearch(record.target.parentElement ?? document);
        }
      }
    });
    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["placeholder"]
    });
    // Retain a reference for optional future teardown/debugging.
    window[`${MODULE_ID}-observer`] = observer;
  }
});
