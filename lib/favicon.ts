export const FAVICON_COLORS: Record<string, { fg: string; bg: string }> = {
  green: { fg: "#4ade80", bg: "#0b0d0c" },
  amber: { fg: "#ffb454", bg: "#0e0a05" },
  mono:  { fg: "#ffffff", bg: "#000000" },
  vapor: { fg: "#00f6ff", bg: "#0b0218" },
};

// Same character grid as the banner shown on the site (just the "E").
const GRID = [
  "███████╗",
  "██╔════╝",
  "█████╗  ",
  "██╔══╝  ",
  "███████╗",
  "╚══════╝",
];

// Each cell is 7 wide x 10 tall to mirror monospace character aspect (chars are
// taller than wide), so the rendered E reads taller-than-wide like the banner.
function tile(ch: string, cx: number, cy: number): string {
  const r = (x: number, y: number, w: number, h: number) =>
    `<rect x="${cx + x}" y="${cy + y}" width="${w}" height="${h}"/>`;
  switch (ch) {
    case "█":
      return r(0, 0, 7, 10);
    case "═":
      return r(0, 2, 7, 2) + r(0, 6, 7, 2);
    case "╗":
      return r(0, 2, 7, 2) + r(5, 2, 2, 8) + r(0, 6, 3, 2) + r(2, 6, 2, 4);
    case "╝":
      return r(0, 6, 7, 2) + r(5, 0, 2, 8) + r(0, 2, 3, 2) + r(2, 0, 2, 4);
    case "╔":
      return r(0, 2, 7, 2) + r(0, 2, 2, 8) + r(4, 6, 3, 2) + r(3, 6, 2, 4);
    case "╚":
      return r(0, 6, 7, 2) + r(0, 0, 2, 8) + r(4, 2, 3, 2) + r(3, 0, 2, 4);
    default:
      return "";
  }
}

export function faviconDataUri(theme: string = "green"): string {
  const { fg, bg } = FAVICON_COLORS[theme] ?? FAVICON_COLORS.green;
  const CELL_W = 7;
  const CELL_H = 10;
  const COLS = 8;
  const ROWS = 6;
  const VIEW = 64;
  const PAD_X = (VIEW - COLS * CELL_W) / 2;
  const PAD_Y = (VIEW - ROWS * CELL_H) / 2;

  let cells = "";
  for (let row = 0; row < GRID.length; row++) {
    const line = GRID[row];
    for (let col = 0; col < line.length; col++) {
      cells += tile(line[col], PAD_X + col * CELL_W, PAD_Y + row * CELL_H);
    }
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW} ${VIEW}" shape-rendering="crispEdges">` +
    `<g fill="${fg}">${cells}</g>` +
    `</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
