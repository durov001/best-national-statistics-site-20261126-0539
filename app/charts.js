// Tally of Nations — charts (v2).
//
// One job: turn rows of numbers into inline SVG bar charts. No library, no
// canvas, no network — plain SVG strings the page inserts. Every bar is
// drawn from the figures in data.js, so a chart can never disagree with the
// tables beside it.
//
// v2 adds what v1 lacked: a real axis. Every chart now draws vertical
// gridlines at 0/25/50/75/100% of the longest bar with tick labels, a
// baseline, and a unit label — so a bar's length can be read, not just
// compared. Bars are coloured by the indicator's family (Scale navy,
// Living green, Prices & jobs rust, Change dark gold); the winner of a
// ranking keeps the gold #1 highlight.

// Escape text that goes into an SVG label so a country name can never break
// the markup.
export function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Horizontal bars. rows: [{ label, value, display, gold, color }]. The
// longest bar fills the track; every other bar is proportional to it.
// `gold` marks the row to highlight (the winner of a comparison, the #1 of
// a ranking). `color` (optional) colours a bar by indicator family;
// without it bars are navy. `unit` (optional) labels the axis.
// Returns an SVG string sized to its container (viewBox, width 100%).
export function barChart(rows, opts = {}) {
  const width = opts.width || 560;
  const rowH = opts.rowH || 30;
  const labelW = opts.labelW || 118;
  const valueW = opts.valueW || 92;
  const axisH = 18;
  const height = rows.length * rowH + 8 + axisH;
  const trackX = labelW + 8;
  const trackW = width - trackX - valueW - 8;
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1);
  const fmtTick = opts.tickFmt || ((v) => String(v));
  let out = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Bar chart">`;
  // Gridlines at 0/25/50/75/100% of the longest bar, with tick labels.
  for (let f = 0; f <= 4; f++) {
    const gx = trackX + (f / 4) * trackW;
    out += `<line x1="${gx.toFixed(1)}" y1="4" x2="${gx.toFixed(1)}" y2="${4 + rows.length * rowH}" stroke="${f === 0 ? "#8A97A5" : "#E3DAC5"}" stroke-width="1" />`;
    const tickVal = (max * f) / 4;
    out += `<text x="${gx.toFixed(1)}" y="${4 + rows.length * rowH + 14}" font-size="10" fill="#5A6B7D" text-anchor="middle" font-family="inherit">${esc(fmtTick(tickVal))}</text>`;
  }
  if (opts.unit) {
    out += `<text x="${trackX + trackW}" y="${4 + rows.length * rowH + 14}" font-size="10" fill="#5A6B7D" text-anchor="end" font-family="inherit">${esc(opts.unit)}</text>`;
  }
  rows.forEach((r, i) => {
    const y = 4 + i * rowH;
    const barY = y + 5;
    const barH = 16;
    const w = Math.max(2, (Math.abs(r.value) / max) * trackW);
    const fill = r.gold ? "#D9A441" : (r.color || "#1D4E79");
    const neg = r.value < 0;
    out += `<text x="0" y="${barY + 12}" font-size="13" fill="#0B1D33" font-family="inherit">${esc(r.label)}</text>`;
    out += `<rect x="${trackX}" y="${barY}" width="${trackW}" height="${barH}" rx="3" fill="#E9E2D2" />`;
    if (neg) {
      out += `<rect x="${trackX}" y="${barY}" width="${w}" height="${barH}" rx="3" fill="#A33B2E" />`;
    } else {
      out += `<rect x="${trackX}" y="${barY}" width="${w}" height="${barH}" rx="3" fill="${fill}" />`;
    }
    out += `<text x="${trackX + trackW + 8}" y="${barY + 12}" font-size="13" font-weight="700" fill="#0B1D33" font-family="inherit">${esc(r.display)}</text>`;
  });
  out += "</svg>";
  return out;
}

// A compact vertical bar set for a single country's eight indicators is not
// meaningful (the units differ), so country pages use barChart with one row
// per indicator against the world value instead: each bar shows the country,
// the track shows the world. `fmt` formats a raw value for display.
export function vsWorldRows(country, world, indicator, fmt) {
  return [
    { label: country.name, value: country[indicator.key], display: fmt(country[indicator.key]), gold: true, color: indicator.color },
    { label: "World", value: world[indicator.key], display: fmt(world[indicator.key]), gold: false, color: "#8A97A5" },
  ];
}

// A small sparkline-free trend strip is not honest without a verified
// series, so there is no sparkline here: the site shows 2024 values only
// and says so. (The World Bank API was rate-limited when the 2019–2024
// series were fetched for v2; a series belongs in a later rebuild once the
// values are in hand — never as invented points.)
