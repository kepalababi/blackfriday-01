// HTML for the deal finder pages, built from the deal data. Every value is
// escaped before it goes into the page, and every price is computed from
// the deal's own sale and usual prices so the discount always adds up.

import { deals, VERDICTS } from "./data.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const money = (n) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saving = (d) => d.was - d.price;

const checkedLine = (d) => {
  const when = new Date(d.checked).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  return `Checked ${when} UTC · Source: ${escape(d.source)}`;
};

const verdictBadge = (d) =>
  `<span class="verdict ${d.verdict}">${VERDICTS[d.verdict].label}</span>`;

const priceSuffix = (d) => (d.per ? ` <span class="per">/${d.per}</span>` : "");

function card(d) {
  return `<li class="card">
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store-line">${escape(d.store)} · ${escape(d.category)}</p>
  <div class="price-row">
    <span class="now">${money(d.price)}${priceSuffix(d)}</span>
    <span class="was">${money(d.was)}${priceSuffix(d)}</span>
    <span class="off-badge">−${percentOff(d)}%</span>
  </div>
  ${verdictBadge(d)}
  <p class="verdict-note">${escape(d.verdictNote)}</p>
  <p class="checked-line">${checkedLine(d)}</p>
  <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
</li>`;
}

export function heroCard(d) {
  return `<article class="hero-card">
  <div>
    <p class="eyebrow">Best deal today · ${escape(d.category)}</p>
    <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
    <p class="meta">${escape(d.store)} · ${checkedLine(d)}</p>
  </div>
  <div class="hero-price">
    <span class="now">${money(d.price)}${priceSuffix(d)}</span>
    <span class="was">usually ${money(d.was)}${priceSuffix(d)}</span>
    <span class="off">−${percentOff(d)}% · save ${money(saving(d))}</span>
  </div>
  <p class="verdict-note">${escape(d.verdictNote)}</p>
</article>`;
}

export function listPage(shown, total) {
  if (shown.length === 0) {
    return `<p class="empty">No deal matches those filters. Try clearing the search or a filter.</p>`;
  }
  return `<p class="count">Showing <b>${shown.length}</b> of ${total} deals, sorted by biggest discount.</p>
<ul class="deals">${shown.map(card).join("")}</ul>`;
}

function sameProduct(d) {
  const base = d.title;
  return deals.filter((x) => x.title === base && x.id !== d.id);
}

export function dealPage(d) {
  const others = sameProduct(d);
  const compare =
    others.length > 0
      ? `<section class="compare">
  <h3>Same product at other stores</h3>
  <table>
    <tr><th>Store</th><th>Price</th><th>Discount</th></tr>
    ${[d, ...others]
      .sort((a, b) => a.price - b.price)
      .map(
        (x) =>
          `<tr><td>${escape(x.store)}</td><td class="${x.price === Math.min(d.price, ...others.map((o) => o.price)) ? "best" : ""}">${money(x.price)}</td><td>−${percentOff(x)}%</td></tr>`,
      )
      .join("")}
  </table>
  <p>The cheapest listing wins: here it is ${money(Math.min(d.price, ...others.map((o) => o.price)))}.</p>
</section>`
      : "";
  return `<article class="detail">
  <p><a class="back" href="#/">&larr; All deals</a></p>
  <h2>${escape(d.title)}</h2>
  <p class="store-line">${escape(d.store)} · ${escape(d.category)}</p>
  <div class="price-row">
    <span class="now">${money(d.price)}${priceSuffix(d)}</span>
    <span class="was">${money(d.was)}${priceSuffix(d)}</span>
    <span class="off-badge">−${percentOff(d)}% · save ${money(saving(d))}</span>
  </div>
  ${verdictBadge(d)}
  <p class="verdict-note">${escape(d.verdictNote)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${money(d.price)}${priceSuffix(d)}</dd>
    <dt>Usual price</dt><dd>${money(d.was)}${priceSuffix(d)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — you save ${money(saving(d))}</dd>
    <dt>Checked</dt><dd>${checkedLine(d)}</dd>
    <dt>Is it really a deal?</dt><dd>${VERDICTS[d.verdict].label} — ${escape(d.verdictNote)}</dd>
  </dl>
  ${compare}
  <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View it at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function missingPage() {
  return `<article class="detail"><h2>Not found</h2>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p></article>`;
}
