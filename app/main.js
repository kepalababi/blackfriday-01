// DealFinder wiring: hash routes, live search, and filters that actually
// filter. The list is a plain deal list on #/ and one deal on #/deal/<id>.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES, VERDICTS } from "./data.js";
import { heroCard, listPage, dealPage, missingPage, percentOff, saving } from "./views.js";

const app = document.getElementById("app");
const hero = document.getElementById("hero");
const stats = document.getElementById("stats");
const searchBox = document.getElementById("search");
const categoryRow = document.getElementById("categories");
const storeSelect = document.getElementById("store");
const discountSelect = document.getElementById("discount");
const verdictSelect = document.getElementById("verdict");
const sortSelect = document.getElementById("sort");

const state = {
  query: "",
  category: "",
  store: "",
  minDiscount: 0,
  verdict: "",
  sort: "discount",
};

const bestDeal = [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];

const storeCounts = STORES.map((s) => `${deals.filter((d) => d.store === s).length} at ${s}`).join(" · ");
stats.innerHTML = `<b>${deals.length} deals</b> checked today · ${storeCounts}`;

for (const store of STORES) {
  const option = document.createElement("option");
  option.value = store;
  option.textContent = store;
  storeSelect.appendChild(option);
}

function chip(label, value) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "chip";
  button.textContent = label;
  button.setAttribute("aria-pressed", String(state.category === value));
  button.addEventListener("click", () => {
    // The hash carries the category, so a filtered view has an address:
    // #/?category=TVs opens the TV deals, #/ opens them all.
    const next = state.category === value ? "" : value;
    location.hash = next ? `#/?category=${encodeURIComponent(next)}` : "#/";
  });
  return button;
}

function renderChips() {
  categoryRow.replaceChildren(chip("All", ""), ...CATEGORIES.map((c) => chip(c, c)));
}

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category && d.category !== state.category) return false;
    if (state.store && d.store !== state.store) return false;
    if (percentOff(d) < state.minDiscount) return false;
    if (state.verdict && d.verdict !== state.verdict) return false;
    if (q && !`${d.title} ${d.store} ${d.category} ${d.verdictNote}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => saving(b) - saving(a),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => VERDICTS[a.verdict].rank - VERDICTS[b.verdict].rank || percentOff(b) - percentOff(a),
  }[state.sort];
  return shown.sort(by);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (!match) {
    // The list view takes its category from the hash, so a filtered view
    // has an address (#/?category=TVs) and #/ always means "all deals".
    // Parse it before drawing the chips, or the pressed chip lags a step
    // behind the list it describes.
    if (location.hash.startsWith("#/?")) {
      const params = new URLSearchParams(location.hash.replace(/^#\/\?/, ""));
      const category = params.get("category");
      state.category = category && CATEGORIES.includes(category) ? category : "";
    } else {
      state.category = "";
    }
  }
  renderChips();
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealFinder`;
    hero.innerHTML = "";
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "Black Friday Deal Finder 2026 — Real Deals, Checked Today";
    hero.innerHTML = heroCard(bestDeal);
    app.innerHTML = listPage(applyFilters(), deals.length);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

searchBox.addEventListener("input", () => {
  state.query = searchBox.value;
  render();
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  render();
});
discountSelect.addEventListener("change", () => {
  state.minDiscount = Number(discountSelect.value);
  render();
});
verdictSelect.addEventListener("change", () => {
  state.verdict = verdictSelect.value;
  render();
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});

window.addEventListener("hashchange", render);
render();
