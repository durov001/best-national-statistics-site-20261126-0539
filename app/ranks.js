// Tally of Nations — rankings.
//
// One job: order the twelve countries by any indicator and render the
// result as a table. Every number in a table comes from data.js; the order,
// the rank numbers and the shares are computed here at render time, so a
// table can never disagree with the data file.

// The twelve countries sorted by one indicator, best first. For indicators
// where lower is better (inflation, unemployment) the sort flips. `key` is
// one of the INDICATORS keys in data.js.
export function sortedBy(countries, indicator) {
  const list = [...countries];
  if (indicator.higherBetter === false) {
    list.sort((a, b) => a[indicator.key] - b[indicator.key]);
  } else {
    list.sort((a, b) => b[indicator.key] - a[indicator.key]);
  }
  return list;
}

// 1-based rank of one country on one indicator (1 = best of 12).
export function rankOf(countries, iso, indicator) {
  const list = sortedBy(countries, indicator);
  return list.findIndex((c) => c.iso === iso) + 1;
}

// A full ranking table: rank, country (monogram + name), value, share of the
// world where the indicator has one, and the world row at the foot. `fmt`
// formats a raw value; `shareOf` returns a share string or "" for the row.
export function rankTable(countries, world, indicator, fmt, shareOf) {
  const list = sortedBy(countries, indicator);
  let rows = "";
  list.forEach((c, i) => {
    const share = shareOf ? shareOf(c, indicator) : "";
    const medal = i === 0 ? " rank-first" : "";
    rows += `<tr class="rank-row${medal}">`
      + `<td class="rank-num">${i + 1}</td>`
      + `<td><a class="country-link" href="#/country/${c.iso}"><span class="flag" aria-hidden="true">${c.iso.slice(0, 2)}</span> ${c.name}</a></td>`
      + `<td class="num">${fmt(c[indicator.key])}</td>`
      + `<td class="num muted">${share}</td></tr>`;
  });
  return `<table class="rank-table"><thead><tr><th>#</th><th>Country</th><th>${indicator.label}</th><th>Share of world</th></tr></thead>`
    + `<tbody>${rows}</tbody>`
    + `<tfoot><tr><td></td><td>World</td><td class="num">${fmt(world[indicator.key])}</td><td class="num muted">100%</td></tr></tfoot></table>`;
}

// The five best on one indicator, as short rows for the home page. The
// "See all 12" link is rendered by the caller.
export function topFive(countries, indicator, fmt) {
  const list = sortedBy(countries, indicator).slice(0, 5);
  let rows = "";
  list.forEach((c, i) => {
    const medal = i === 0 ? " rank-first" : "";
    rows += `<tr class="rank-row${medal}">`
      + `<td class="rank-num">${i + 1}</td>`
      + `<td><a class="country-link" href="#/country/${c.iso}"><span class="flag" aria-hidden="true">${c.iso.slice(0, 2)}</span> ${c.name}</a></td>`
      + `<td class="num">${fmt(c[indicator.key])}</td></tr>`;
  });
  return `<table class="rank-table compact"><thead><tr><th>#</th><th>Country</th><th>${indicator.label}</th></tr></thead><tbody>${rows}</tbody></table>`;
}
