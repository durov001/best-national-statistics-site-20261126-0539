// Tally of Nations — world map.
//
// One job: an inline SVG world map with the twelve countries pinned at
// their true longitude and latitude. Equirectangular projection: x grows
// with longitude, y falls with latitude, so a pin's position is honest —
// Wellington is where Wellington is, not where a designer felt like
// putting it. The land is deliberately simplified: rough continent
// outlines, no borders, no fake detail. What the map claims is the pin
// positions, and those are the countries' real centres from data.js.
//
// The map is a schematic, not a survey: coastlines are smoothed to
// ~20–50 points per landmass. Inland seas (Caspian, Great Lakes) are
// omitted. Antarctica is outside the frame (the view ends at 75°S).
//
// Every pin is a link: <a href="#/country/ISO"> opens that country's page.
// Pins are numbered by population rank, 1 (India) to 12 (Australia).

const W = 720;
const H = 330;

// lon -180..180 -> x 0..720; lat 90..-75 -> y 0..330.
function project(lon, lat) {
  return [Math.round((lon + 180) * 2), Math.round((90 - lat) * 2)];
}

// Simplified coastlines, as [lon, lat] rings. Order: trace the coast and
// close back at the start. Each ring is ONE landmass only — the North
// America ring must never wander into South America (an early draft did:
// its closing edge cut diagonally across the Atlantic and drew the
// continent as a wedge).
const LAND = [
  { name: "North America", pts: [
    // West coast, Alaska down to Panama.
    [-168, 66], [-158, 58], [-145, 60], [-135, 58], [-129, 52], [-125, 49],
    [-124, 40], [-117, 33], [-110, 24], [-105, 20], [-97, 16], [-94, 16],
    [-92, 15], [-90, 14], [-87, 13], [-83, 9], [-79, 8],
    // Caribbean side back up: Panama, Central America, Yucatan, the Gulf,
    // Florida, the Atlantic coast, Newfoundland, Labrador, Hudson Bay,
    // and the Arctic coast back to Alaska.
    [-79, 9], [-82, 9], [-83, 15], [-86, 16], [-88, 17], [-87, 21],
    [-90, 21], [-91, 19], [-94, 19], [-97, 26], [-93, 30], [-89, 30],
    [-84, 30], [-81, 26], [-80, 32], [-76, 35], [-74, 39], [-70, 42],
    [-68, 44], [-65, 45], [-60, 46], [-55, 47], [-60, 52], [-65, 58],
    [-68, 62], [-78, 62], [-85, 66], [-92, 66], [-95, 69], [-110, 68],
    [-125, 70], [-140, 70], [-155, 71], [-165, 68],
  ] },
  { name: "South America", pts: [
    // North coast, then the east coast down to Patagonia, then the west
    // coast back up to Colombia.
    [-79, 9], [-76, 11], [-72, 12], [-68, 11], [-64, 10], [-61, 9],
    [-57, 6], [-52, 5], [-50, 0], [-44, -3], [-38, -5], [-35, -8],
    [-37, -13], [-39, -17], [-41, -23], [-48, -28], [-53, -33],
    [-58, -38], [-62, -41], [-66, -47], [-69, -52], [-71, -54],
    [-68, -55], [-65, -50], [-66, -44], [-65, -40], [-68, -35],
    [-70, -30], [-71, -22], [-70, -18], [-75, -15], [-77, -12],
    [-80, -6], [-81, -3], [-80, 1], [-77, 4],
  ] },
  { name: "Africa", pts: [
    [-6, 35], [-10, 31], [-15, 27], [-17, 21], [-17, 15], [-15, 11],
    [-13, 9], [-8, 5], [-4, 5], [2, 6], [6, 4], [9, 4], [9, 0], [9, -1],
    [12, -5], [13, -10], [12, -17], [14, -22], [16, -28], [19, -34],
    [26, -34], [32, -29], [35, -24], [40, -16], [40, -11], [44, -2],
    [51, 2], [51, 11], [48, 11], [44, 13], [43, 12], [40, 15], [38, 18],
    [37, 22], [35, 28], [32, 31], [30, 31], [22, 33], [19, 32], [11, 34],
    [10, 37], [6, 37], [0, 36],
  ] },
  { name: "Eurasia", pts: [
    [-10, 36], [-9, 43], [-2, 48], [0, 51], [5, 53], [8, 57], [12, 61],
    [18, 69], [25, 71], [35, 68], [45, 68], [55, 69], [65, 72], [75, 72],
    [90, 75], [105, 77], [120, 73], [135, 72], [150, 70], [162, 67],
    [170, 66], [178, 65], [170, 62], [162, 58], [158, 52], [150, 59],
    [142, 55], [140, 46], [135, 43], [128, 38], [126, 35], [122, 38],
    [120, 32], [115, 28], [110, 21], [108, 18], [105, 10], [103, 8],
    [100, 7], [98, 10], [95, 16], [92, 21], [89, 22], [86, 20], [82, 16],
    [80, 13], [77, 8], [74, 15], [72, 20], [68, 23], [66, 25], [61, 25],
    [58, 26], [56, 27], [52, 28], [50, 29], [48, 29], [49, 30], [51, 28],
    [54, 26], [57, 25], [58, 22], [56, 19], [54, 17], [51, 16], [48, 14],
    [44, 13], [42, 15], [40, 16], [39, 21], [38, 24], [37, 28], [36, 31],
    [34, 31], [30, 31], [27, 36], [26, 38], [23, 36], [20, 39], [19, 41],
    [16, 38], [14, 42], [12, 44], [8, 44], [4, 43], [0, 39], [-4, 36],
    [-9, 37],
  ] },
  { name: "United Kingdom", pts: [
    [-5, 50], [-3, 53], [-5, 56], [-3, 58], [-1, 57], [0, 53], [1, 51],
  ] },
  { name: "Japan", pts: [
    [130, 31], [132, 33], [134, 34], [137, 35], [139, 35], [141, 39],
    [141, 41], [143, 42], [145, 44], [141, 45], [139, 42], [137, 37],
    [134, 35], [131, 33], [129, 32],
  ] },
  { name: "Sumatra", pts: [
    [95, 5], [98, 3], [100, 0], [102, -3], [104, -5], [106, -6], [104, -4],
    [101, 0], [98, 2], [96, 5],
  ] },
  { name: "Java", pts: [
    [105, -6], [108, -7], [111, -7], [114, -8], [114, -7], [110, -7], [106, -6],
  ] },
  { name: "Borneo", pts: [
    [109, 1], [112, 3], [116, 5], [117, 2], [117, -2], [114, -3], [110, -1],
  ] },
  { name: "New Guinea", pts: [
    [131, -1], [134, -3], [138, -4], [141, -5], [145, -7], [147, -8],
    [146, -8], [142, -8], [138, -8], [134, -7], [131, -4],
  ] },
  { name: "Australia", pts: [
    [114, -22], [114, -30], [115, -33], [118, -35], [124, -33], [129, -32],
    [132, -32], [135, -35], [138, -35], [140, -38], [145, -38], [150, -37],
    [153, -32], [153, -27], [150, -23], [146, -19], [142, -15], [142, -11],
    [137, -12], [136, -15], [135, -12], [132, -11], [130, -13], [127, -14],
    [124, -16], [122, -18], [118, -20],
  ] },
  { name: "Madagascar", pts: [
    [44, -16], [47, -15], [50, -16], [50, -20], [47, -25], [45, -25],
    [43, -21], [43, -17],
  ] },
  { name: "Greenland", pts: [
    [-55, 60], [-52, 64], [-48, 60], [-43, 60], [-40, 64], [-32, 68],
    [-22, 70], [-20, 74], [-25, 76], [-35, 77], [-45, 76], [-55, 74],
    [-58, 70], [-55, 64], [-53, 60],
  ] },
];

// The world map as an inline SVG string. `countries` is COUNTRIES from
// data.js, in population order — so pin n is the nth most populous country.
export function worldMap(countries) {
  const land = LAND.map((m) => {
    const d = m.pts.map(([lo, la], i) => {
      const [x, y] = project(lo, la);
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    }).join(" ") + " Z";
    return `<path d="${d}" fill="#E7DCC3" stroke="#C9BFA6" stroke-width="1" />`;
  }).join("");
  const equator = `<line x1="0" y1="${project(0, 0)[1]}" x2="${W}" y2="${project(0, 0)[1]}" stroke="#9DB0C4" stroke-width="1" stroke-dasharray="5 4" />`;
  const tropicN = `<line x1="0" y1="${project(0, 23.5)[1]}" x2="${W}" y2="${project(0, 23.5)[1]}" stroke="#C4D2DE" stroke-width="1" stroke-dasharray="3 4" />`;
  const tropicS = `<line x1="0" y1="${project(0, -23.5)[1]}" x2="${W}" y2="${project(0, -23.5)[1]}" stroke="#C4D2DE" stroke-width="1" stroke-dasharray="3 4" />`;
  const pins = countries.map((c, i) => {
    const [x, y] = project(c.lon, c.lat);
    return `<a href="#/country/${c.iso}"><g class="map-pin"><circle cx="${x}" cy="${y}" r="10" fill="#0B1D33" stroke="#D9A441" stroke-width="2" />`
      + `<text x="${x}" y="${y + 4}" font-size="11" font-weight="800" fill="#F7F3EA" text-anchor="middle" font-family="inherit">${i + 1}</text>`
      + `<title>${c.name} — ${i + 1} of 12 by population</title></g></a>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="World map with the twelve countries pinned by population rank">`
    + `<rect x="0" y="0" width="${W}" height="${H}" fill="#DCE8F2" />`
    + tropicN + equator + tropicS + land + pins + `</svg>`;
}
