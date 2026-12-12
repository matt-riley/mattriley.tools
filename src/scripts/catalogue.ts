import { gsap } from "gsap";

const one = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = <T extends HTMLElement = HTMLElement>(s: string) => [
  ...document.querySelectorAll<T>(s),
];
const media = gsap.matchMedia();
media.add("(prefers-reduced-motion: no-preference)", () => {
  gsap.from(".catalogue-cover h1 span", { x: -16, rotation: -2, duration: 0.35, stagger: 0.08 });
});
all("[data-enhance]").forEach((el) => {
  el.hidden = false;
});

const groups = all("[data-group]");
const search = one<HTMLInputElement>("#search"),
  filter = one<HTMLSelectElement>("#collection");
function filterIndex() {
  let count = 0;
  const term = search.value.trim().toLowerCase();
  for (const group of groups) {
    const rows = [...group.querySelectorAll<HTMLElement>(".index-row")];
    let visible = 0;
    for (const row of rows) {
      row.hidden = !(row.textContent ?? "").toLowerCase().includes(term);
      if (!row.hidden) visible++;
    }
    group.hidden =
      Boolean(filter.value && filter.value !== group.id) ||
      (visible === 0 && (!!term || rows.length > 0));
    if (!group.hidden) count += visible;
  }
  one(".no-results").hidden = count !== 0;
  one("#result-count").textContent = count + " matching works";
}
for (const shortcut of all<HTMLAnchorElement>("[data-collection]")) {
  shortcut.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    search.value = "";
    filter.value = shortcut.dataset.collection ?? "";
    filterIndex();
    if (location.hash === "#index") one("#index").scrollIntoView();
    else location.hash = "index";
    search.focus({ preventScroll: true });
  });
}
search.addEventListener("input", filterIndex);
filter.addEventListener("change", filterIndex);
one("#clear-search").addEventListener("click", () => {
  search.value = "";
  filter.value = "";
  filterIndex();
  search.focus();
});
