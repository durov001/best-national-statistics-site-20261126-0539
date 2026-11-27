// Tally of Nations — charts.
//
// One job: turn rows of numbers into inline SVG bar charts. No library, no
// canvas, no network — plain SVG strings the page inserts. Every bar is
// drawn from the figures in data.js, so a chart can never disagree with the
// tables beside it.

// Escape text that goes into an SVG label so a country name can never break
// the markup.
export function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Horizontal bars. rows: [{ label, value, display, gold }]. The longest bar
// fills the track; every other bar is proportional to it. `gold` marks the
// row to highlight (the winner of a comparison, the #1 of a ranking).
// Returns an SVG string sized to its container (viewBox, width 100%).
export function barChart(rows, opts = {}) {
  const width = opts.width || 560;
  const rowH = opts.rowH || 30;
  const labelW = opts.labelW || 118;
  const valueW = opts.valueW || 92;
  const height = rows.length * rowH + 8;
  const trackX = labelW + 8;
  const trackW = width - trackX - valueW - 8;
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1);
  let out = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Bar chart">`;
  rows.forEach((r, i) => {
    const y = 4 + i * rowH;
    const barY = y + 5;
    const barH = 16;
    const w = Math.max(2, (Math.abs(r.value) / max) * trackW);
    const fill = r.gold ? "#D9A441" : "#1D4E79";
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
    { label: country.name, value: country[indicator.key], display: fmt(country[indicator.key]), gold: true },
    { label: "World", value: world[indicator.key], display: fmt(world[indicator.key]), gold: false },
  ];
}
