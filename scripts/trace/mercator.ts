// EPSG:3857 (Web Mercator, spherical, R = 6378137) and the map fit.
// Pixel coordinates are continuous, y down: pixel (i, j) covers [i, i+1) × [j, j+1), so its centre is (i+0.5, j+0.5)
// and ring vertices (pixel corners) are integers. The fit is x = x0 + s·X, y = y0 − s·Y (north-up, no rotation).
export const R = 6378137;
const DEG = Math.PI / 180;

export interface Fit {
  s: number;
  x0: number;
  y0: number;
}

export function toMercator(lon: number, lat: number): [number, number] {
  return [R * lon * DEG, R * Math.log(Math.tan(Math.PI / 4 + (lat * DEG) / 2))];
}

export function fromMercator(X: number, Y: number): [number, number] {
  return [X / R / DEG, (2 * Math.atan(Math.exp(Y / R)) - Math.PI / 2) / DEG];
}

export function mercatorToPixel(fit: Fit, X: number, Y: number): [number, number] {
  return [fit.x0 + fit.s * X, fit.y0 - fit.s * Y];
}

export function pixelToMercator(fit: Fit, x: number, y: number): [number, number] {
  return [(x - fit.x0) / fit.s, (fit.y0 - y) / fit.s];
}

/** The pixel holding a 3857 point. */
export function pixelOf(fit: Fit, X: number, Y: number): [number, number] {
  const [x, y] = mercatorToPixel(fit, X, Y);
  return [Math.floor(x), Math.floor(y)];
}
