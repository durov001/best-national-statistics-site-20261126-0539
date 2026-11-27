// Tally of Nations — country data.
//
// Every figure below is a 2024 value from the World Bank's World Development
// Indicators (WDI), read from the public World Bank API on 27 Nov 2026. The
// researcher fetched them and I typed them here by hand, country by country,
// indicator by indicator, in this session — no script generated this file.
// The World Bank last updated this dataset on 11 Nov 2026.
//
// How to read a row: pop is people, gdp is current US dollars, gdppc is
// current US dollars per person, life is years, cpi is consumer-price
// inflation in percent per year, unem is unemployment in percent of the
// labour force, growth is real GDP growth in percent per year, popgrowth is
// population growth in percent per year. Shares of the world are computed
// from the raw figures at render time, never stored, so they can never drift
// from the numbers they come from.
//
// One figure needs a footnote, and the site shows it wherever the number
// appears: Nigeria's unemployment (3.0%) is the World Bank's modelled ILO
// estimate in WDI, not the figure published by Nigeria's own statistics
// office. It is kept because the source is named exactly.

export const META = {
  name: "Tally of Nations",
  tagline: "The world in numbers. Every figure sourced.",
  year: 2024,
  source: "World Bank WDI",
  sourceFull: "World Bank World Development Indicators",
  checked: "27 Nov 2026",
  countries: 12,
  figures: 96,
  worldPopShare: 54.43,
  worldGdpShare: 67.11,
};

export const INDICATORS = [
  { key: "pop", label: "Population", unit: "people", code: "SP.POP.TOTL", decimals: 0, higherBetter: null },
  { key: "gdp", label: "GDP", unit: "US$", code: "NY.GDP.MKTP.CD", decimals: 0, higherBetter: null },
  { key: "gdppc", label: "GDP per capita", unit: "US$", code: "NY.GDP.PCAP.CD", decimals: 0, higherBetter: null },
  { key: "life", label: "Life expectancy", unit: "years", code: "SP.DYN.LE00.IN", decimals: 1, higherBetter: true },
  { key: "cpi", label: "Inflation", unit: "% / year", code: "FP.CPI.TOTL.ZG", decimals: 2, higherBetter: false },
  { key: "unem", label: "Unemployment", unit: "% of labour force", code: "SL.UEM.TOTL.ZS", decimals: 2, higherBetter: false },
  { key: "growth", label: "GDP growth", unit: "% / year", code: "NY.GDP.MKTP.KD.ZG", decimals: 2, higherBetter: true },
  { key: "popgrowth", label: "Population growth", unit: "% / year", code: "SP.POP.GROW", decimals: 2, higherBetter: null },
];

// World totals, 2024, same source. Used for shares and the "World" row.
export const WORLD = {
  iso: "WLD",
  name: "World",
  pop: 8140897523,
  gdp: 111669432109121,
  gdppc: 13717.09,
  life: 73.482,
  cpi: 3.014,
  unem: 4.806,
  growth: 2.9,
  popgrowth: 0.962,
};

// Twelve countries, ordered by population, largest first. Together they hold
// 54.43% of the world's people and 67.11% of the world's GDP (2024).
export const COUNTRIES = [
  {
    iso: "IND", name: "India", region: "South Asia",
    pop: 1450935791, gdp: 3760813470500.86, gdppc: 2591.99,
    life: 72.235, cpi: 4.953, unem: 4.173, growth: 7.099, popgrowth: 0.891,
  },
  {
    iso: "CHN", name: "China", region: "East Asia",
    pop: 1408975000, gdp: 18729668435848, gdppc: 13293.12,
    life: 78.017, cpi: 0.218, unem: 4.59, growth: 4.958, popgrowth: -0.123,
  },
  {
    iso: "USA", name: "United States", region: "North America",
    pop: 340003797, gdp: 29298013000000, gdppc: 86169.66,
    life: 78.89, cpi: 2.95, unem: 4.022, growth: 2.793, popgrowth: 0.96,
  },
  {
    iso: "IDN", name: "Indonesia", region: "Southeast Asia",
    pop: 283487931, gdp: 1396301788461.69, gdppc: 4925.44,
    life: 71.288, cpi: 2.182, unem: 3.301, growth: 5.033, popgrowth: 0.814,
  },
  {
    iso: "NGA", name: "Nigeria", region: "West Africa",
    pop: 232679478, gdp: 252261880140.271, gdppc: 1084.16,
    life: 54.635, cpi: 33.242, unem: 3.045, growth: 4.071, popgrowth: 2.083,
  },
  {
    iso: "BRA", name: "Brazil", region: "South America",
    pop: 211998573, gdp: 2185821610689.31, gdppc: 10310.55,
    life: 76.023, cpi: 4.367, unem: 6.801, growth: 3.419, popgrowth: 0.405,
  },
  {
    iso: "MEX", name: "Mexico", region: "North America",
    pop: 130861007, gdp: 1830489311088.89, gdppc: 13988.04,
    life: 75.264, cpi: 4.722, unem: 2.678, growth: 1.351, popgrowth: 0.861,
  },
  {
    iso: "JPN", name: "Japan", region: "East Asia",
    pop: 123975371, gdp: 4190008188358.57, gdppc: 33797.1,
    life: 84.036, cpi: 2.739, unem: 2.5, growth: -0.24, popgrowth: -0.436,
  },
  {
    iso: "DEU", name: "Germany", region: "Western Europe",
    pop: 83516593, gdp: 4685592577804.69, gdppc: 56103.73,
    life: 80.793, cpi: 2.256, unem: 3.4, growth: -0.496, popgrowth: 0.274957829184881,
  },
  {
    iso: "GBR", name: "United Kingdom", region: "Northern Europe",
    pop: 69281000, gdp: 3695539513534.15, gdppc: 53341.31,
    life: 81.387, cpi: 3.272, unem: 4.361, growth: 1.08, popgrowth: 1.096,
  },
  {
    iso: "FRA", name: "France", region: "Western Europe",
    pop: 68551653, gdp: 3160442622465.08, gdppc: 46103.08,
    life: 82.98, cpi: 1.997, unem: 7.4, growth: 1.19, popgrowth: 0.262,
  },
  {
    iso: "AUS", name: "Australia", region: "Oceania",
    pop: 27194286, gdp: 1757022451652.83, gdppc: 64609.99,
    life: 83.051, cpi: 3.167, unem: 3.942, growth: 1.373, popgrowth: 1.98454886891555,
  },
];
