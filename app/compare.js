// Tally of Nations — compare.
//
// One job: put two or three countries side by side across all eight
// indicators and mark the winner of each row. The winner is the best value
// on that indicator (lowest wins for inflation and unemployment); the gold
// cell is the only decoration — the numbers do the talking. Each row also
// carries its indicator family's colour dot (Scale navy, Living green,
// Prices & jobs rust, Change dark gold), the same dot the stat cards and
// the ranking pages use.

// Compare table for the given countries (2 or 3). `fmtFor` formats a value
// for one indicator. The best cell in each row gets the "winner" class.
export function compareTable(countries, indicators, fmtFor) {
  const heads = countries
    .map((c) => `<th><a class="country-link" href="#/country/${c.iso}"><span class="flag" aria-hidden="true">${c.iso.slice(0, 2)}</span> ${c.name}</a></th>`)
    .join("");
  let rows = "";
  for (const ind of indicators) {
    let best = null;
    for (const c of countries) {
      const v = c[ind.key];
      if (best === null) best = v;
      else if (ind.higherBetter === false) best = Math.min(best, v);
      else best = Math.max(best, v);
    }
    const cells = countries
      .map((c) => {
        const win = c[ind.key] === best ? " winner" : "";
        return `<td class="num${win}">${fmtFor(ind, c[ind.key])}</td>`;
      })
      .join("");
    rows += `<tr><td><span class="family-dot" style="background:${ind.color}"></span>${ind.label} <span class="muted small">(${ind.unit})</span></td>${cells}</tr>`;
  }
  return `<table class="compare-table"><thead><tr><th>Indicator · 2024</th>${heads}</tr></thead><tbody>${rows}</tbody></table>`;
}

// Three <select> controls for picking the compared countries. The caller
// wires the change event; this only renders the controls with the current
// picks selected. `all` is the full country list, `picked` the three ISOs.
export function comparePickers(all, picked) {
  const opts = (sel) => all
    .map((c) => `<option value="${c.iso}"${c.iso === sel ? " selected" : ""}>${c.name}</option>`)
    .join("");
  return [0, 1, 2]
    .map((i) => `<label class="picker">Country ${i + 1} <select data-slot="${i}">${opts(picked[i])}</select></label>`)
    .join("");
}
