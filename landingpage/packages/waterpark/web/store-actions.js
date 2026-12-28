// "View metadata", "Visualise" and "Notebook" for the results of the Data
// Browser and the items of the STAC Browser.
//
// Neither has a hook for actions of the site yet
// (https://github.com/freva-org/freva-web-nextgen/issues/178), so the buttons
// are added as rows and pages render. They are placed by the class names of
// the pinned versions; if an update renames those, the buttons disappear and
// nothing else breaks.
import { globeTarget, isItemPath, itemPlace, metadataUrl, parseStore } from "./stores.js";

const ICONS = {
  metadata: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  notebook: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 8h3M3 12h3M3 16h3"/>',
};

function button(icon, label, title, run) {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "wp-action";
  element.title = title;
  element.setAttribute("aria-label", title);
  element.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[icon]}</svg><span>${label}</span>`;
  // A row of the Data Browser reacts to clicks and Enter itself.
  element.addEventListener("keydown", (event) => event.stopPropagation());
  element.addEventListener("click", (event) => {
    event.stopPropagation();
    run(element);
  });
  return element;
}

/** Buttons for what `open` can do: metadata of `inspect`, globe of `show`, notebook of the store. */
function actions({ inspect, show, className }, open) {
  const bar = document.createElement("div");
  bar.className = `wp-actions ${className}`;
  const name = (place) => (place.group ? `${place.name} ${place.group}` : place.name);
  if (open.inspector) bar.append(button("metadata", "View metadata", `View metadata of ${name(inspect)}`, async () => open.inspector(await metadataUrl(inspect))));
  if (open.globe) {
    // Opened before the address is known, so that the click gets an answer at once.
    bar.append(button("globe", "Visualise", `Visualise ${name(show)} on a 3D globe`, (element) => open.globe(globeTarget(show), name(show), element)));
  }
  if (open.notebook) bar.append(button("notebook", "Notebook", `Open ${inspect.name} in a notebook`, () => open.notebook({ dataset: inspect.dataset })));
  return bar;
}

function watch(host, update) {
  const observer = new MutationObserver(update);
  observer.observe(host, { childList: true, subtree: true });
  update();
  return () => observer.disconnect();
}

/** On each result row and card, next to its menu. */
export function addResultActions(hosts, endpoint, open) {
  const update = () => {
    for (const host of hosts) {
      for (const row of host.querySelectorAll(":is(.row, .gcard)[data-file]")) {
        const menu = row.querySelector(".kebab");
        const place = parseStore(row.dataset.file, endpoint);
        if (!menu || !place || row.querySelector(".wp-actions")) continue;
        menu.before(actions({ inspect: place, show: place, className: "wp-actions--row" }, open));
      }
      // Until issue 178 is released. It is not ncdump.
      for (const label of host.querySelectorAll(".pop-item div")) {
        if (label.textContent === "Inspect (ncdump)") label.textContent = "View metadata";
      }
    }
  };
  const stops = hosts.map((host) => watch(host, update));
  return () => stops.forEach((stop) => stop());
}

/** On the page of an item, above its description. */
export function addItemActions(host, catalogUrl, endpoint, open) {
  const items = new Map();
  const load = (path) => {
    if (!items.has(path)) {
      items.set(path, fetch(new URL(path, catalogUrl))
        .then((response) => (response.ok ? response.json() : null))
        .then((item) => (item?.type === "Feature" ? itemPlace(item, endpoint) : null))
        .catch(() => null));
    }
    return items.get(path);
  };
  const current = () => window.location.hash.replace(/^#\/?/, "").split("?")[0];
  const update = async () => {
    const path = current();
    const old = host.querySelector(".wp-actions--item");
    if (old && old.dataset.path !== path) old.remove();
    // An address like #/external/... is somebody else's catalogue.
    if (!isItemPath(path) || path.startsWith("external/") || !host.querySelector(".item .right")) return;
    const place = await load(path);
    const column = host.querySelector(".item .right");
    if (!place || !column || current() !== path || column.querySelector(".wp-actions--item")) return;
    const bar = actions({ inspect: place.store, show: place.overview, className: "wp-actions--item" }, open);
    bar.dataset.path = path;
    column.prepend(bar);
  };
  const stop = watch(host, update);
  window.addEventListener("hashchange", update);
  return () => {
    stop();
    window.removeEventListener("hashchange", update);
  };
}
