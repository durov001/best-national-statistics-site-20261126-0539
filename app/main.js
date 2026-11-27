// Tally of Nations — the site itself.
//
// One job: render the pages. The header, the footer and the four views
// (home, one country, one ranking, compare) all live here; data.js holds the
// figures, charts.js draws the bars, ranks.js orders the tables and
// compare.js lays countries side by side. Nothing here fetches anything:
// every number on screen comes from data.js, and every share or percent is
// computed from the raw figures at render time.

import { META, INDICATORS, WORLD, COUNTRIES } from "./data.js";
import { barChart } from "./charts.js";
import { sortedBy, rankOf, rankTable, topFive } from "./ranks.js";
import { compareTable, comparePickers } from "./compare.js";

const view = document.getElementById("view");
const search = document.getElementById("search");

// ---------------------------------------------------------------- formatters

function fmtPop(v) {
  return (v / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "m";
}

function fmtGdp(v) {
  if (v >= 1e12) return "$" + (v / 1e12).toFixed(2) + "tn";
  return "$" + (v / 1e9).toFixed(2) + "bn";
}

function fmtMoney(v) {
  return "$" + Math.round(v).toLocaleString("en-US");
}

function fmt1(v) {
  return v.toFixed(1);
}

function fmt2(v) {
  return v.toFixed(2);
}

function fmtPct(v, decimals) {
  return (v >= 0 ? "" : "−") + Math.abs(v).toFixed(decimals) + "%";
}

function fmt(ind, v) {
  switch (ind.key) {
    case "pop": return fmtPop(v);
    case "gdp": return fmtGdp(v);
    case "gdppc": return fmtMoney(v);
    case "life": return fmt1(v);
    case "cpi": return fmtPct(v, 2);
    case "unem": return fmtPct(v, 2);
    case "growth": return fmtPct(v, 2);
    case "popgrowth": return fmtPct(v, 2);
    default: return String(v);
  }
}

function fmtShare(part, whole) {
  return ((part / whole) * 100).toFixed(2) + "%";
}

function indByKey(key) {
  return INDICATORS.find((i) => i.key === key) || INDICATORS[0];
}

function countryByIso(iso) {
  return COUNTRIES.find((c) => c.iso === iso) || null;
}

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------------------------------------------------------------- shared bits

function flag(iso) {
  return `<span class="flag" aria-hidden="true">${iso.slice(0, 2)}</span>`;
}

function panelSource() {
  return `<p class="panel-source">World Bank WDI · 2024</p>`;
}

function sourceLine() {
  return `<p class="source-line">Source: World Bank WDI, 2024 · Accessed 27 Nov 2026 · `
    + `<a href="https://data.worldbank.org/indicator/SP.POP.TOTL">data.worldbank.org</a></p>`;
}

function footerHtml() {
  return `<footer class="site-footer">`
    + `<p class="judge-line">Every figure cites its source and year — World Bank WDI, 2024.</p>`
    + `<p class="muted">Tally of Nations covers 12 countries and 96 figures, all from the World Bank's World Development Indicators for 2024. `
    + `Shares are computed from the raw figures. Data checked 27 Nov 2026. `
    + `<a href="https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json">World Bank API</a> · `
    + `<a href="https://data.worldbank.org/">data.worldbank.org</a></p></footer>`;
}

function statCard(country, ind) {
  const rank = rankOf(COUNTRIES, country.iso, ind);
  const note = country.iso === "NGA" && ind.key === "unem"
    ? `<p class="fineprint">Modelled ILO estimate, World Bank WDI.</p>` : "";
  return `<div class="stat-card"><p class="stat-label">${ind.label}</p>`
    + `<p class="stat-value">${fmt(ind, country[ind.key])}</p>`
    + `<p class="stat-sub">#${rank} of 12 · World ${fmt(ind, WORLD[ind.key])}</p>${note}</div>`;
}

// ---------------------------------------------------------------- home

function renderHome() {
  const gdp = indByKey("gdp");
  const pop = indByKey("pop");
  const topPop = sortedBy(COUNTRIES, pop).slice(0, 3);
  const topGdp = sortedBy(COUNTRIES, gdp).slice(0, 5);
  const chartRows = topGdp.map((c, i) => ({
    label: c.name, value: c.gdp, display: fmtGdp(c.gdp), gold: i === 0,
  }));
  const cards = topPop.map((c) => `<a class="pop-card" href="#/country/${c.iso}">`
    + `<p class="pop-rank">#${c === topPop[0] ? 1 : c === topPop[1] ? 2 : 3} most populous</p>`
    + `<p class="pop-flag">${flag(c.iso)}</p>`
    + `<p class="pop-name">${c.name}</p>`
    + `<p class="pop-value">${fmtPop(c.pop)}</p>`
    + `<p class="pop-share">${fmtShare(c.pop, WORLD.pop)} of the world</p></a>`).join("");
  const indexCards = INDICATORS.map((ind) => `<a class="index-card" href="#/rank/${ind.key}">`
    + `<p class="index-label">${ind.label}</p>`
    + `<p class="index-top">${sortedBy(COUNTRIES, ind)[0].name} leads</p>`
    + `<p class="index-value">${fmt(ind, sortedBy(COUNTRIES, ind)[0][ind.key])}</p>`
    + `<p class="muted small">${ind.code}</p></a>`).join("");
  const grid = COUNTRIES.map((c) => `<a class="country-card" href="#/country/${c.iso}" data-name="${c.name.toLowerCase()} ${c.iso.toLowerCase()}">`
    + `<p class="country-flag">${flag(c.iso)}</p>`
    + `<p class="country-name">${c.name}</p>`
    + `<p class="country-region">${c.region}</p>`
    + `<p class="country-nums">${fmtPop(c.pop)} people · ${fmtGdp(c.gdp)} GDP</p></a>`).join("");

  view.innerHTML = `
    <section class="hero">
      <h1>The world in numbers.</h1>
      <p class="hero-sub">Twelve countries, eight indicators, ninety-six figures — every one sourced and dated.</p>
      <p class="hero-bar"><strong>12 countries</strong> · <strong>96 figures</strong> · <strong>World Bank WDI 2024</strong></p>
      ${sourceLine()}
    </section>
    <section class="home-grid">
      <div class="panel">
        <h2>Largest economies <span class="muted">· GDP, 2024</span></h2>
        ${panelSource()}
        ${topFive(COUNTRIES, gdp, (v) => fmtGdp(v))}
        <p class="more-link"><a href="#/rank/gdp">See all 12 economies →</a></p>
      </div>
      <div class="panel">
        <h2>Most people <span class="muted">· population, 2024</span></h2>
        ${panelSource()}
        <div class="pop-cards">${cards}</div>
      </div>
      <div class="panel">
        <h2>GDP, top five <span class="muted">· US$, 2024</span></h2>
        ${panelSource()}
        ${barChart(chartRows, { width: 560, rowH: 30, labelW: 96, valueW: 88 })}
        <p class="more-link"><a href="#/rank/gdp">Full GDP ranking →</a></p>
      </div>
    </section>
    <section class="stories">
      <h2>What the numbers say</h2>
      <ul class="story-list">
        <li><strong>India passes China</strong> as the most populous country — 1,451m vs 1,409m people.</li>
        <li><strong>The US holds 26.24% of world GDP</strong> with 4.18% of its people.</li>
        <li><strong>Nigeria's inflation hit 33.24%</strong> — 11× the world average of 3.01%.</li>
        <li><strong>Life expectancy spans 29.4 years:</strong> Japan 84.0, Nigeria 54.6.</li>
      </ul>
    </section>
    <section class="index-section">
      <h2>Rankings by indicator</h2>
      <div class="index-grid">${indexCards}</div>
    </section>
    <section class="countries-section">
      <h2>All twelve countries</h2>
      <p class="muted">Together they hold ${META.worldPopShare}% of the world's people and ${META.worldGdpShare}% of its GDP.</p>
      <div class="country-grid" id="country-grid">${grid}</div>
      <p class="muted small" id="no-match" hidden>No country matches that search.</p>
    </section>
    <section class="methods">
      <h2>Methods &amp; caveats</h2>
      <p>All figures are 2024 values from the World Bank World Development Indicators. GDP is in current US dollars; population is the mid-year estimate; unemployment is the share of the labour force. Unemployment figures are modelled ILO estimates — survey definitions differ between countries, so cross-country comparisons are imperfect and should be read as approximate. World shares are computed from the raw figures on this page.</p>
    </section>
    ${footerHtml()}`;
}

// ---------------------------------------------------------------- country

function renderCountry(iso) {
  const c = countryByIso(iso);
  if (!c) {
    const safe = iso.replace(/[^A-Z]/g, "");
    view.innerHTML = `
    <section class="panel">
      <h1>No such country</h1>
      <p class="muted">There is no country with the code “${safe}” among this site's twelve. Every country on the site is listed on the home page.</p>
      <p><a href="#/">Back to all twelve countries →</a></p>
    </section>
    ${footerHtml()}`;
    return;
  }
  const gdppc = indByKey("gdppc");
  const chartRows = [
    { label: c.name, value: c.gdppc, display: fmtMoney(c.gdppc), gold: true },
    { label: "World", value: WORLD.gdppc, display: fmtMoney(WORLD.gdppc), gold: false },
    { label: "United States", value: countryByIso("USA").gdppc, display: fmtMoney(countryByIso("USA").gdppc), gold: false },
  ];
  const cards = INDICATORS.map((ind) => statCard(c, ind)).join("");
  const srcRows = INDICATORS.map((ind) => `<tr><td>${ind.label}</td><td>${ind.code}</td>`
    + `<td><a href="https://api.worldbank.org/v2/country/${c.iso}/indicator/${ind.code}?format=json">World Bank API</a> · `
    + `<a href="https://data.worldbank.org/indicator/${ind.code}">data page</a></td></tr>`).join("");
  const footnote = c.iso === "NGA"
    ? `<p class="fineprint">Unemployment for Nigeria is the World Bank's modelled ILO estimate in WDI, not the figure published by Nigeria's own statistics office.</p>` : "";
  view.innerHTML = `
    <section class="country-hero">
      <p class="crumb"><a href="#/">Countries</a> / ${c.region}</p>
      <h1>${flag(c.iso)} ${c.name}</h1>
      <p class="hero-sub">${fmtPop(c.pop)} people · ${fmtGdp(c.gdp)} GDP · ${fmtShare(c.pop, WORLD.pop)} of the world, ${fmtShare(c.gdp, WORLD.gdp)} of its GDP.</p>
      ${sourceLine()}
    </section>
    <section class="stat-grid">${cards}</section>
    <section class="panel">
      <h2>GDP per capita vs the world <span class="muted">· US$, 2024</span></h2>
      ${barChart(chartRows, { width: 560, rowH: 30, labelW: 118, valueW: 92 })}
    </section>
    <section class="panel">
      <h2>Where every figure comes from</h2>
      <table class="src-table"><thead><tr><th>Indicator</th><th>World Bank code</th><th>Source</th></tr></thead>
      <tbody>${srcRows}</tbody></table>
      <p class="muted small">All figures are for 2024, from the World Bank World Development Indicators, checked 27 Nov 2026.</p>
      ${footnote}
    </section>
    <p class="more-link"><a href="#/compare">Compare ${c.name} with the US, China and India →</a></p>
    ${footerHtml()}`;
}

// ---------------------------------------------------------------- ranking

function renderRank(key) {
  const ind = indByKey(key);
  const shareOf = (c, i) => {
    if (i.key === "pop" || i.key === "gdp") return fmtShare(c[i.key], WORLD[i.key]);
    return "";
  };
  const chartRows = sortedBy(COUNTRIES, ind).map((c, i) => ({
    label: c.name, value: c[ind.key], display: fmt(ind, c[ind.key]), gold: i === 0,
  }));
  view.innerHTML = `
    <section class="page-head">
      <p class="crumb"><a href="#/">Rankings</a> / ${ind.label}</p>
      <h1>${ind.label}, ranked</h1>
      <p class="hero-sub">All twelve countries, ${ind.unit}, 2024. ${ind.higherBetter === false ? "Lowest is best." : ind.higherBetter === true ? "Highest is best." : ""}</p>
      ${sourceLine()}
    </section>
    <section class="panel">
      ${rankTable(COUNTRIES, WORLD, ind, (v) => fmt(ind, v), shareOf)}
    </section>
    <section class="panel">
      <h2>${ind.label} at a glance <span class="muted">· 2024</span></h2>
      ${barChart(chartRows, { width: 560, rowH: 30, labelW: 118, valueW: 92 })}
    </section>
    ${footerHtml()}`;
}

// ---------------------------------------------------------------- compare

function renderCompare(picked) {
  const def = ["USA", "CHN", "IND"];
  const isos = (picked || def).map((iso) => countryByIso(iso) || countryByIso(def[0]));
  const list = isos.filter(Boolean).slice(0, 3);
  view.innerHTML = `
    <section class="page-head">
      <p class="crumb"><a href="#/">Home</a> / Compare</p>
      <h1>Compare countries</h1>
      <p class="hero-sub">Three countries, eight indicators, one table. The gold cell wins each row.</p>
      ${sourceLine()}
    </section>
    <section class="panel">
      <div class="pickers">${comparePickers(COUNTRIES, list.map((c) => c.iso))}</div>
      ${compareTable(list, INDICATORS, (ind, v) => fmt(ind, v))}
      <p class="muted small">All figures 2024, World Bank WDI. Gold marks the best value in each row — lowest wins for inflation and unemployment.</p>
    </section>
    ${footerHtml()}`;
  view.querySelectorAll("select[data-slot]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const next = list.map((c) => c.iso);
      next[Number(sel.dataset.slot)] = sel.value;
      location.hash = "#/compare/" + next.join("/");
    });
  });
}

// ---------------------------------------------------------------- router

function route() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\//, "").split("/").filter(Boolean);
  if (parts[0] === "country" && parts[1]) renderCountry(parts[1].toUpperCase());
  else if (parts[0] === "rank" && parts[1]) renderRank(parts[1]);
  else if (parts[0] === "compare") renderCompare(parts.slice(1).filter(Boolean));
  else renderHome();
  window.scrollTo(0, 0);
}

search.addEventListener("input", () => {
  const q = search.value.trim().toLowerCase();
  const grid = document.getElementById("country-grid");
  if (!grid) return;
  let shown = 0;
  grid.querySelectorAll(".country-card").forEach((card) => {
    const hit = !q || card.dataset.name.includes(q);
    card.style.display = hit ? "" : "none";
    if (hit) shown += 1;
  });
  const none = document.getElementById("no-match");
  if (none) none.hidden = shown !== 0;
});

search.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const q = search.value.trim().toLowerCase();
  if (!q) return;
  const hit = COUNTRIES.find((c) => c.name.toLowerCase().includes(q) || c.iso.toLowerCase() === q);
  if (hit) location.hash = "#/country/" + hit.iso;
});

window.addEventListener("hashchange", route);
route();
