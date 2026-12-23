// Small pixel glyphs shared by the printed and animated cards.
export const ink = '#191722'
export const cream = '#fffdf3'
export const mark =
  '<path d="M4 0h2v2H4zm12 0h2v2h-2zM6 2h2v2H6zm8 0h2v2h-2zM4 4h14v2H4zM2 6h18v2H2zM0 8h6v2H0zm8 0h6v2H8zm8 0h6v2h-6zM0 10h22v2H0zm0 2h2v2H0zm4 0h14v2H4zm16 0h2v2h-2zM4 14h2v2H4zm12 0h2v2h-2zM6 16h4v2H6zm6 0h4v2h-4z"/>'
export const heart =
  '<path d="M2 0h5v2h2V0h5v2h2v7h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V2h2Z"/><path fill="#ff547f" d="M2 2h4v2h4V2h4v6h-2v2h-2v2H6v-2H4V8H2Z"/><path fill="#fff" d="M3 3h2v2H3Z"/>'
export const star =
  '<path d="M9 0h4v5h2v2h2v2h5v4h-5v2h-2v2h-2v5H9v-5H7v-2H5v-2H0V9h5V7h2V5h2Z"/><path d="M10 3h2v5h2v2h5v2h-5v2h-2v5h-2v-5H8v-2H3v-2h5V8h2Z" fill="#ffdb46"/>'
export const moon =
  '<path d="M10 1h5v2h-3v3h-2v5h2v3h3v2h5v-2h3v4h-2v3h-4v2H8v-2H5v-2H3v-4H1V9h2V6h2V3h5Z"/><path fill="#9370ff" d="M6 7h2v6h2v3h3v2h5v1H9v-2H6v-3H4V9h2Z"/><path d="M18 2h2v2h2v2h-2v2h-2V6h-2V4h2Z"/>'
export const flame =
  '<path d="M10 0h3v3h3v4h2v3h2V8h2v11h-3v3H6v-2H3V10h3v2h2V7h2Z"/><path fill="#ff734f" d="M12 5h2v4h2v4h4v5h-3v2H8v-2H5v-4h5v-4h2Z"/><path fill="#ffe269" d="M12 13h2v3h2v4H9v-3h3Z"/>'
export const folder =
  '<path d="M1 4h9v2h12v15H1Z"/><path fill="#ffce43" d="M3 6h6v2h11v11H3Z"/><path d="M3 10h17v2H3Z"/>'
export const bolt =
  '<path d="M11 0h10l-6 9h6L6 24l3-11H3Z"/><path fill="#ffcf42" d="M12 2h5l-6 9h5l-6 6 2-6H6Z"/>'
export const icons = {
  X: mark,
  H: moon,
  S: flame,
  P: folder,
  B: bolt,
  T: star,
  F: star,
  A: flame,
  N: folder,
  M: bolt,
  C: bolt,
}
export const glyph = (symbol, w = 22, h = 22) =>
  `<svg viewBox="0 0 ${w} ${h}" fill="currentColor" aria-hidden="true">${symbol}</svg>`
