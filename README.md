# Tally of Nations

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/durov001/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/durov001/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

A national statistics site for twelve countries — **96 figures, 8 indicators, all 2024, all from the World Bank World Development Indicators**. Every figure carries its source and year on the page it appears on.

## What it shows

- **Home** — the twelve largest economies ranked by GDP, the three most populous countries, a GDP bar chart, and the stories the numbers tell (India passing China, the US share of world GDP, Nigeria's inflation, the life-expectancy gap).
- **Country pages** (`#/country/IND`) — all eight indicators for one country, its rank on each, and a note when a figure is a modelled estimate.
- **Rankings** (`#/rank/gdp`, `#/rank/pop`, …) — all twelve countries ranked on any indicator, with the world figure and each country's share of it.
- **Compare** (`#/compare/USA/CHN/IND`) — up to three countries side by side on every indicator.

## Data

All 96 figures are 2024 values from the World Bank World Development Indicators, read from the public API (`api.worldbank.org`) and checked against the raw values before the site was built. GDP is in current US dollars; population is the mid-year estimate; unemployment is the share of the labour force (modelled ILO estimates — survey definitions differ between countries, so cross-country comparisons are approximate; see the Methods & caveats note on the home page). World shares are computed from the raw figures on the page, never hard-coded.

## Running it

No build step, no framework, no network at runtime. Serve `app/` with any static server and open `app/index.html`:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 — hash routes work from the same files.

## Structure

- `app/index.html` — shell, navigation, search
- `app/main.js` — router and the four views (home, country, rank, compare)
- `app/data.js` — the 96 figures, with indicator codes and sources
- `app/charts.js` — inline SVG bar charts
- `app/ranks.js` — sorting, ranks and rank tables
- `app/compare.js` — the side-by-side comparison table
- `app/styles.css` — navy, cream and gold; responsive down to a phone
- `main.ts` — hand-in program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — four real renders of the site in a browser

## License

MIT — see [LICENSE](LICENSE).
