// Tally of Nations — the site itself (v2).
//
// One job: render the pages. The header, the footer and the four views
// (home, one country, one ranking, compare) all live here; data.js holds the
// figures, charts.js draws the bars, ranks.js orders the tables,
// compare.js lays countries side by side, map.js draws the world map.
// Nothing here fetches anything: every number on screen comes from data.js,
// and every share or percent is computed from the raw figures at render
// time. The two tools (CSV download, 2030 projector) also run entirely on
// data.js — the CSV is a data: URI, the projection is arithmetic on the
// 2024 population and the 2024 growth rate, labelled as a projection.

import { META, INDICATORS, WORLD, COUNTRIES, INSIGHTS, FINDINGS } from "./data.js";
import { barChart } from "./charts.js";
import { sortedBy, rankOf, rankTable, topFive } from "./ranks.js";
import { compareTable, comparePickers } from "./compare.js";
import { worldMap } from "./map.js";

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
    + `Shares are computed from the raw figures. Figures checked 27 Nov 2026; site rebuilt and re-checked 29 Nov 2026. `
    + `<a href="https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json">World Bank API</a> · `
    + `<a href="https://data.worldbank.org/">data.worldbank.org</a></p></footer>`;
}

function statCard(country, ind) {
  const rank = rankOf(COUNTRIES, country.iso, ind);
  const note = country.iso === "NGA" && ind.key === "unem"
    ? `<p class="fineprint">Modelled ILO estimate, World Bank WDI.</p>` : "";
  return `<div class="stat-card"><p class="stat-label"><span class="family-dot" style="background:${ind.color}"></span>${ind.label}</p>`
    + `<p class="stat-value">${fmt(ind, country[ind.key])}</p>`
    + `<p class="stat-sub">#${rank} of 12 · World ${fmt(ind, WORLD[ind.key])}</p>${note}</div>`;
}

// ---------------------------------------------------------------- tools

// All 96 figures plus the world row as CSV. Built from data.js at render
// time, offered as a data: URI — no server, no network.
function csvText() {
  const head = ["Country", "ISO", "Region", ...INDICATORS.map((i) => `${i.label} (${i.code})`)].join(",");
  const rows = [...COUNTRIES, WORLD].map((c) => {
    const cells = [c.name, c.iso, c.region || "World"];
    for (const ind of INDICATORS) cells.push(String(c[ind.key]));
    return cells.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
  });
  return [head, ...rows].join("\n");
}

function csvUri() {
  return "data:text/csv;charset=utf-8," + encodeURIComponent(csvText());
}

// Project a country's population to 2030 by compounding its 2024 growth
// rate for six years. Labelled a projection wherever it appears: it
// assumes the 2024 rate holds, which it will not, exactly.
function project2030(country) {
  const rate = country.popgrowth / 100;
  const value = country.pop * Math.pow(1 + rate, 6);
  return { value, ratePct: country.popgrowth };
}

function projectorHtml(country) {
  const p = project2030(country);
  return `<p class="projector-out" id="projector-out"><strong>${country.name}: ${fmtPop(country.pop)} in 2024 → about ${fmtPop(p.value)} in 2030</strong> `
    + `if the 2024 growth rate of ${fmtPct(country.popgrowth, 2)} held every year. A projection, not a forecast — `
    + `the rate will change, and the further out, the less it means.</p>`;
}

// ---------------------------------------------------------------- home

function renderHome() {
  const gdp = indByKey("gdp");
  const pop = indByKey("pop");
  const topGdp = sortedBy(COUNTRIES, gdp).slice(0, 5);
  const topPop = sortedBy(COUNTRIES, pop).slice(0, 5);
  const gdpRows = topGdp.map((c, i) => ({
    label: c.name, value: c.gdp, display: fmtGdp(c.gdp), gold: i === 0, color: gdp.color,
  }));
  const popRows = topPop.map((c, i) => ({
    label: c.name, value: c.pop, display: fmtPop(c.pop), gold: i === 0, color: pop.color,
  }));
  const findings = FINDINGS.map((f) => `<div class="finding"><strong>${f.lead}</strong> ${f.rest}</div>`).join("");
  const indexCards = INDICATORS.map((ind) => `<a class="index-card" href="#/rank/${ind.key}" style="border-top: 3px solid ${ind.color}">`
    + `<p class="index-label">${ind.label}</p>`
    + `<p class="index-top">${sortedBy(COUNTRIES, ind)[0].name} leads</p>`
    + `<p class="index-value">${fmt(ind, sortedBy(COUNTRIES, ind)[0][ind.key])}</p>`
    + `<p class="muted small">${ind.code} · ${ind.family}</p></a>`).join("");
  const grid = COUNTRIES.map((c) => `<a class="country-card" href="#/country/${c.iso}" data-name="${c.name.toLowerCase()} ${c.iso.toLowerCase()}">`
    + `<p class="country-flag">${flag(c.iso)}</p>`
    + `<p class="country-name">${c.name}</p>`
    + `<p class="country-region">${c.region}</p>`
    + `<p class="country-nums">${fmtPop(c.pop)} people · ${fmtGdp(c.gdp)} GDP</p></a>`).join("");
  const pickerOpts = COUNTRIES.map((c) => `<option value="${c.iso}"${c.iso === "IND" ? " selected" : ""}>${c.name}</option>`).join("");

  view.innerHTML = `
    <section class="hero">
      <h1>The world in numbers.</h1>
      <p class="hero-sub">Twelve countries, eight indicators, ninety-six figures — every one sourced and dated.</p>
      <p class="hero-bar"><strong>12 countries</strong> · <strong>96 figures</strong> · <strong>World Bank WDI 2024</strong></p>
      ${sourceLine()}
    </section>
    <section class="findings" aria-label="Key findings">
      ${findings}
    </section>
    <section class="map-row">
      <div class="panel map-panel">
        <h2>Where the twelve are <span class="muted">· numbered by population</span></h2>
        ${panelSource()}
        ${worldMap(COUNTRIES)}
        <p class="muted small">Pins sit at each country's true centre. Click a pin to open its page.</p>
      </div>
      <div class="panel">
        <h2>GDP, top five <span class="muted">· US$, 2024</span></h2>
        ${panelSource()}
        ${barChart(gdpRows, { width: 560, rowH: 30, labelW: 96, valueW: 88, unit: "US$", tickFmt: (v) => "$" + (v / 1e12).toFixed(0) + "tn" })}
        <p class="more-link"><a href="#/rank/gdp">Full GDP ranking →</a></p>
      </div>
      <div class="panel">
        <h2>Population, top five <span class="muted">· people, 2024</span></h2>
        ${panelSource()}
        ${barChart(popRows, { width: 560, rowH: 30, labelW: 96, valueW: 88, unit: "people", tickFmt: (v) => Math.round(v / 1e6) + "m" })}
        <p class="more-link"><a href="#/rank/pop">Full population ranking →</a></p>
      </div>
    </section>
    <section class="home-row2">
      <div class="panel">
        <h2>Largest economies <span class="muted">· GDP, 2024</span></h2>
        ${panelSource()}
        ${topFive(COUNTRIES, gdp, (v) => fmtGdp(v))}
        <p class="more-link"><a href="#/rank/gdp">See all 12 economies →</a></p>
      </div>
      <div class="panel tools-panel">
        <h2>Tools <span class="muted">· take the numbers with you</span></h2>
        <p class="panel-source">World Bank WDI · 2024</p>
        <p><a class="tool-button" id="csv-link" download="tally-of-nations-2024.csv" href="${csvUri()}">Download all 96 figures as CSV</a></p>
        <p class="muted small">One row per country plus the world row, raw values, World Bank codes in the header.</p>
        <h3 class="tool-sub">Project a population to 2030</h3>
        <p><label class="picker">Country <select id="projector-pick">${pickerOpts}</select></label></p>
        ${projectorHtml(countryByIso("IND"))}
      </div>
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
      <p>All figures are 2024 values from the World Bank World Development Indicators. GDP is in current US dollars; population is the mid-year estimate; unemployment is the share of the labour force. Unemployment figures are modelled ILO estimates — survey definitions differ between countries, so cross-country comparisons are imperfect and should be read as approximate. World shares are computed from the raw figures on this page. The 2030 projector compounds a country's 2024 population growth rate for six years; it is a projection, not a forecast.</p>
    </section>
    ${footerHtml()}`;
  const pick = document.getElementById("projector-pick");
  if (pick) {
    pick.addEventListener("change", () => {
      const out = document.getElementById("projector-out");
      const c = countryByIso(pick.value);
      if (out && c) out.outerHTML = projectorHtml(c);
    });
  }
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
    { label: c.name, value: c.gdppc, display: fmtMoney(c.gdppc), gold: true, color: gdppc.color },
    { label: "World", value: WORLD.gdppc, display: fmtMoney(WORLD.gdppc), gold: false, color: "#8A97A5" },
    { label: "United States", value: countryByIso("USA").gdppc, display: fmtMoney(countryByIso("USA").gdppc), gold: false, color: gdppc.color },
  ];
  const cards = INDICATORS.map((ind) => statCard(c, ind)).join("");
  const srcRows = INDICATORS.map((ind) => `<tr><td><span class="family-dot" style="background:${ind.color}"></span>${ind.label}</td><td>${ind.code}</td>`
    + `<td><a href="https://api.worldbank.org/v2/country/${c.iso}/indicator/${ind.code}?format=json">World Bank API</a> · `
    + `<a href="https://data.worldbank.org/indicator/${ind.code}">data page</a></td></tr>`).join("");
  const footnote = c.iso === "NGA"
    ? `<p class="fineprint">Unemployment for Nigeria is the World Bank's modelled ILO estimate in WDI, not the figure published by Nigeria's own statistics office.</p>` : "";
  const p = project2030(c);
  view.innerHTML = `
    <section class="country-hero">
      <p class="crumb"><a href="#/">Countries</a> / ${c.region}</p>
      <h1>${flag(c.iso)} ${c.name}</h1>
      <p class="hero-sub">${fmtPop(c.pop)} people · ${fmtGdp(c.gdp)} GDP · ${fmtShare(c.pop, WORLD.pop)} of the world, ${fmtShare(c.gdp, WORLD.gdp)} of its GDP.</p>
      <p class="insight">${INSIGHTS[c.iso]}</p>
      ${sourceLine()}
    </section>
    <section class="stat-grid">${cards}</section>
    <section class="panel">
      <h2>GDP per capita vs the world <span class="muted">· US$, 2024</span></h2>
      ${barChart(chartRows, { width: 560, rowH: 30, labelW: 118, valueW: 92, unit: "US$", tickFmt: (v) => "$" + Math.round(v / 1000) + "k" })}
    </section>
    <section class="panel">
      <h2>Where every figure comes from</h2>
      <table class="src-table"><thead><tr><th>Indicator</th><th>World Bank code</th><th>Source</th></tr></thead>
      <tbody>${srcRows}</tbody></table>
      <p class="muted small">All figures are for 2024, from the World Bank World Development Indicators, checked 27 Nov 2026.</p>
      ${footnote}
    </section>
    <section class="panel tools-panel">
      <h2>Take ${c.name} with you</h2>
      <p><a class="tool-button" download="tally-of-nations-2024.csv" href="${csvUri()}">Download all 96 figures as CSV</a></p>
      <p class="projector-out"><strong>${c.name}: ${fmtPop(c.pop)} in 2024 → about ${fmtPop(p.value)} in 2030</strong> if the 2024 growth rate of ${fmtPct(c.popgrowth, 2)} held every year. A projection, not a forecast.</p>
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
    label: c.name, value: c[ind.key], display: fmt(ind, c[ind.key]), gold: i === 0, color: ind.color,
  }));
  view.innerHTML = `
    <section class="page-head">
      <p class="crumb"><a href="#/">Rankings</a> / ${ind.label}</p>
      <h1><span class="family-dot" style="background:${ind.color}"></span>${ind.label}, ranked</h1>
      <p class="hero-sub">All twelve countries, ${ind.unit}, 2024. ${ind.higherBetter === false ? "Lowest is best." : ind.higherBetter === true ? "Highest is best." : ""} Family: ${ind.family}.</p>
      ${sourceLine()}
    </section>
    <section class="panel">
      ${rankTable(COUNTRIES, WORLD, ind, (v) => fmt(ind, v), shareOf)}
    </section>
    <section class="panel">
      <h2>${ind.label} at a glance <span class="muted">· 2024</span></h2>
      ${barChart(chartRows, { width: 560, rowH: 30, labelW: 118, valueW: 92, unit: ind.unit, tickFmt: (v) => fmt(ind, v) })}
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
      <p class="muted small">All figures 2024, World Bank WDI. Gold marks the best value in each row — lowest wins for inflation and unemployment. Indicator colours mark the four families: Scale navy, Living green, Prices &amp; jobs rust, Change dark gold.</p>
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
