// Draw in chat pixels. Each palette runs from the shaded edge to the face.
const palettes = [
  ['538777', '83b7a0', 'b3d594', 'eff5d6'], // fern
  ['b85d42', 'e48b65', 'f5bd89', 'ffebc9'], // clay
  ['527ea0', '81acd0', 'b6d9ea', 'e4f5f7'], // lake
  ['bc813c', 'e3ac52', 'f4cf7c', 'fff1c9'], // straw
  ['467f82', '75b5b3', 'b6dcd1', 'eff6df'], // lichen
  ['636f80', '93a5b5', 'bdced4', 'ebf0ee'], // slate
  ['bd6961', 'e69b8d', 'f6bdab', 'fff0d3'], // rosehip
  ['42786d', '6ca391', 'a2cbb1', 'e6f2d5'], // spruce
  ['b4744d', 'db9864', 'f1c38a', 'ffebc4'], // maple
  ['486781', '7294b3', 'aacadd', 'e7f2f3'], // dusk
]

const shape = (color: string, d: string) => `<path fill="#${color}" d="${d}"/>`

// Keep both eyes on one pivot so a blink doesn't shift the direction of gaze.
function eyes(x: number, y: number, gap: number, height: number, angle = 0, width = 2.65) {
  const eye = (dx: number) => `<ellipse cx="${dx}" cy="0" rx="${width / 2}" ry="${height / 2}"/>`
  return `<g transform="translate(${x} ${y}) rotate(${angle})" fill="#203136"><g class="fc-eyes">${eye(-gap / 2)}${eye(gap / 2)}</g></g>`
}

const characters: ((c: string[]) => string)[] = [
  // Pip — two leaves growing in different directions.
  ([edge, body, leaf, mask]) =>
    shape(edge, 'M14 12C13 8 7 11 5 4.8Q4.6 3.3 6.1 3.5C11 3.8 14 5.4 14.7 9L15.3 11Z') +
    shape(leaf, 'M14.7 9C15 5 18 2 23.5 1.6Q25 1.5 24.6 3C23 9 18 9.7 15 9.9Z') +
    shape(body, 'M2.5 19.3C2.5 14.1 9 9 14.9 9C21.3 9 27.5 14.6 27.5 20C27.5 25.8 22.8 28 15.2 28C7 28 2.5 25.3 2.5 19.3Z') +
    shape(edge, 'M3.4 15.9C2.8 23 9 26 16.7 26C21.3 26 25.1 24.9 27 22.8C25.6 26.6 21.2 28 15.2 28C7 28 2.5 25.3 2.5 19.3Q2.5 17.6 3.4 15.9Z') +
    shape(mask, 'M7.6 20.8C7.6 17 12.4 13.4 17.8 13.4C22.7 13.4 26 16.5 26 20.3C26 24.3 22.4 26 16.7 26C11 26 7.6 24.1 7.6 20.8Z') +
    eyes(18.2, 19.5, 6.8, 4.6, -4),

  // Morel — a wide, sloping cap with two flecks.
  ([edge, body, brim, mask]) =>
    shape(edge, 'M1 15Q1 9 14 9T29 14C29 19 21 20 15 20C7 20 1 19 1 15Z') +
    shape(brim, 'M8.8 13H22C21.5 17.4 24.6 20.4 24.6 23.2C24.6 26.8 20.4 28 15 28C9.4 28 6.2 26.6 6.2 23.8C6.2 21 9 18.3 8.8 13Z') +
    shape(mask, 'M10.5 14H21C21 17.7 23.6 20.1 23.6 22.9C23.6 25.1 20.6 26.3 16.2 26.3C11.9 26.3 8.6 25.1 8.9 22.6C9.2 20.4 10.5 18.6 10.5 14Z') +
    shape(body, 'M1 15C1 10.7 6.8 2.5 14 2.5C20.3 2.5 29 9 29 14C29 16.5 24 14.4 17 15.4C10 16.4 1 19.6 1 15Z') +
    shape(mask, 'M6.1 11.8C4.5 10.1 9.3 5.6 11.1 7.2C13 9 7.7 13.6 6.1 11.8ZM14 6C14 4.3 17.8 4.6 17.8 6.3C17.8 8.1 14 7.8 14 6Z') +
    eyes(16.8, 20.6, 6.5, 4.1),

  // Skiff — a forked tail and one tucked fin.
  ([edge, body, fin, mask]) =>
    shape(edge, 'M10 16C7 12 4.1 10.4 2 10Q.4 9.7 1 11.6L2.9 16L.9 20.2Q.3 22 2 21.8Q6.2 21 10 16ZM11 10Q12.2 5 18.5 3.8Q20.6 3.5 20 5.1L18 10Z') +
    shape(body, 'M5.5 16C5.5 14.2 10 7 18.2 7C24.9 7 29.2 12 29.2 16.5C29.2 21.7 24.8 25 18.3 25C11.2 25 5.5 18.2 5.5 16Z') +
    shape(mask, 'M10.8 19.1C10.8 15.2 16.3 10.7 21.3 10.7C25.3 10.7 28 13.7 28 16.6C28 20.6 23.9 23.5 18.4 23.5C14.4 23.5 10.8 21.8 10.8 19.1Z') +
    shape(fin, 'M13.5 17.3C10.8 17.1 6.9 21.6 6.9 24.6C6.9 27.2 15.5 23.5 15.5 19.5Q15.5 17.5 13.5 17.3Z') +
    eyes(21.5, 16.5, 6.1, 4.2, -5),

  // Burr — short, uneven lobes and a heart-shaped opening.
  ([, body, tip, mask]) =>
    shape(body, 'M6 9Q4.7 3 10.4 6Q14 -1.4 17.1 5.5Q24.3 .5 23.3 8Q30.5 7.2 27 13.5Q32.6 17 26.3 19.9Q29.4 26.2 22 24.5Q20.7 30.9 15.6 26.5Q10.9 31.6 8.9 25Q1.3 27 4.3 20.9Q-2.6 19.1 3.4 14.5Q-2.2 9.1 6 9Z') +
    shape(tip, 'M6 9Q4.7 3 10.4 6Q14 -1.4 17.1 5.5Q24.3 .5 23.3 8Q19.9 8.4 17.1 9.9Q12 7.7 6 9Z') +
    shape(mask, 'M16.8 12.6C21.5 8.3 25.8 12 25.4 16.8C25 21.7 19.2 24.2 16.5 24.2C13.5 24.2 8 21.5 7.8 16.7C7.6 11.8 12.7 9 16.8 12.6Z') +
    eyes(17, 16.9, 8, 3.4, 4, 2.9),

  // Loom — paired, overlapping wings.
  ([edge, body, light, mask]) =>
    `<path fill="none" stroke="#${edge}" stroke-linecap="round" stroke-width="1.8" d="M14 11Q14 6 10 3M17 11Q17 6 21 3"/>` +
    shape(edge, 'M15 16C-1.2 10 2.1 31 9 25.9Q12.3 23.6 15 20Q21 29.2 24.4 25.5C29 21 24 13 15 16Z') +
    shape(body, 'M15 15C10.2 7.5 4.2 4.7 2 6.4C-.9 8.7 1.3 21.9 11.6 19L15 18L19 19C29 21 31.2 7.9 28 6.4C25.4 5.1 20 8.1 15 15Z') +
    shape(light, 'M4.4 10.1C3 11.5 5.9 16.2 10.3 16C9.7 13 5.7 8.8 4.4 10.1ZM20.8 15.4C24.3 15.7 27.4 10.9 26 10.1C24.6 9.3 21.4 12.9 20.8 15.4Z') +
    shape(mask, 'M9 16C9 11.2 12.1 8.7 15.4 8.7C18.8 8.7 21.7 11.3 21.7 15.5C21.7 19 18.3 23.6 15.4 23.6C12.3 23.6 9 19 9 16Z') +
    eyes(15.7, 15.3, 5.6, 4.6),

  // Cairn — three river stones, slightly off balance.
  ([edge, body, light, mask]) =>
    shape(edge, 'M4.4 24C4.4 21 10 19 16 19S26 21.3 26 24.9C26 27.2 21 27.7 14 27.7S4.4 26.6 4.4 24Z') +
    shape(body, 'M1.6 17.2C1.6 11 10 8.4 17.3 8.4C23.8 8.4 28.4 12.9 28.4 17.7C28.4 21.5 24 22.5 16 22.5C8.4 22.5 1.6 21.3 1.6 17.2Z') +
    shape(mask, 'M8.4 16.7C8.4 13.3 14.2 12.6 19.2 12.6C23.1 12.6 26.4 14 26.4 17.4C26.4 20.4 22.3 20.9 17.6 20.9C12.7 20.9 8.4 20.2 8.4 16.7Z') +
    shape(light, 'M6.7 8C6.2 4.7 11.2 2 14.9 2C18.1 2 20.4 4.5 20.4 6.9C20.4 9.3 15.3 10.4 11.8 10.4C8.7 10.4 7 9.8 6.7 8Z') +
    eyes(18.3, 16.6, 7.4, 3.6, 2),

  // Sorrel — five broad, cupped petals.
  ([edge, body, light, mask]) =>
    shape(body, 'M8.8 9C8 1 19.9 -1 21 8C30 5.4 32 18 24 19.5C29 27.7 17.7 31.7 15 24.4C10.9 32.4 .5 26.1 6 19.8C-2 18.5 .7 5.9 8.8 9Z') +
    shape(light, 'M8.8 9C8 1 19.9 -1 21 8Q17 9 15.8 14Q13.2 9.8 8.8 9Z') +
    shape(edge, 'M6 19.8Q10.7 19.6 13 16L18 16Q19.6 19.5 24 19.5Q14.2 26.5 6 19.8Z') +
    shape(mask, 'M8.4 15.1C8.4 10.6 12.6 8 16.7 8C21.4 8 24.1 11.7 23.6 15.4C23.1 19.6 19 22 15.1 22C11.2 22 8.4 19.5 8.4 15.1Z') +
    eyes(16.5, 14.6, 6.3, 4.4, -8),

  // Bristle — layered, swept boughs.
  ([edge, body, light, mask]) =>
    shape(edge, 'M8 14Q6 20 2.5 23.7C.1 26.7 7 27.7 11.2 26.8C12.3 29.4 20.2 29.1 21 26.6C29 27.6 29.3 25.5 26.9 22.7L21 14Z') +
    shape(body, 'M13 7Q9 12 4.5 16.3C1.4 19.4 6.7 20.7 11.2 19.8L21 20C26.7 20.8 27.5 18.9 25.7 16.9Q21.3 12.1 19 7Z') +
    shape(light, 'M17.9 1.4C14 1.4 10.7 6.9 7.3 9.9C4 12.7 11 13.8 16.3 10.3C22.1 12.5 25.5 11.8 23.7 9.6Q20.5 5.4 19.7 2.9Q19.2 1.4 17.9 1.4Z') +
    shape(mask, 'M9.7 20.8C9.7 17.3 14 12.3 16.8 12.3C19.8 12.3 23.6 17.8 23.6 21C23.6 23.9 20 24.6 16.3 24.6C12.5 24.6 9.7 23.6 9.7 20.8Z') +
    eyes(17, 19.3, 6.1, 4.2),

  // Coil — a single curling band on the shell.
  ([edge, body, light, mask]) =>
    shape(body, 'M1 16C1 9.1 5.7 4.6 12.1 4.6C18 4.6 22.5 9.3 22.5 15.4C22.5 21.5 18 25 11 25C5.5 25 1 21.4 1 16Z') +
    `<path fill="none" stroke="#${light}" stroke-width="2.6" stroke-linecap="round" d="M16.3 20C14 23 5.2 22.7 5.2 15.5C5.2 8 16 7 16 13.8C16 17.9 10.6 18.4 10.6 15.2"/>` +
    `<path fill="none" stroke="#${edge}" stroke-linecap="round" stroke-width="2.1" d="M21.3 14L19.8 8.7M25 14L27 6.5"/>` +
    shape(light, 'M4 23C10 23.4 14 20.6 15.8 15.7C18.7 8.7 29.5 9.6 29.5 17.6C29.5 24.6 24 26.4 15 26.4C8.7 26.4 2.4 24.8 4 23Z') +
    shape(mask, 'M14 23.9C19.2 21.6 15 12.8 23 12.8C26.1 12.8 28.2 15 28.2 17.6C28.2 22.4 24.2 25.1 15 25Q12 24.9 14 23.9Z') +
    eyes(23, 17.9, 5.4, 4.1, -3, 2.5),

  // Vesper — folded wings and a small amber bill.
  ([edge, body, light, mask]) =>
    shape(body, 'M3 5.2Q2.8 2 5.5 3.4L11.3 6.3Q15.1 5.3 19.3 6.3L25 3.3Q27.9 1.9 27.3 5.3L26.4 11C29.1 21 24.5 28 15.3 28C5.8 28 1.3 21.5 3.6 11Z') +
    shape(edge, 'M3.6 11Q8 14.5 8.8 19C9.7 23.6 11.5 26.8 15.3 28C5.8 28 1.3 21.5 3.6 11ZM26.4 11C29.1 21 24.5 28 15.3 28Q21 26.9 22.3 19Q23 14 26.4 11Z') +
    shape(light, 'M10.4 16H21.5C21.5 22 19 26 15.9 26C12.8 26 10.4 22 10.4 16Z') +
    shape(mask, 'M15.9 12.3C21 6.6 26.8 10.8 25.4 16.1C24.4 20.4 20.1 21.1 15.9 21.1C11.3 21.1 6.5 20.2 6.1 15.4C5.7 10.1 11.5 7.2 15.9 12.3Z') +
    shape('e4a348', 'M13.9 18.6Q15.9 17.4 17.9 18.6Q16 23.9 13.9 18.6Z') +
    eyes(16, 15.1, 8.7, 4, 0, 3),
]

/** The character of one agent, always the same one, as SVG text. Made only from the shapes above, never from user text. */
export function face(id: number, size = 30) {
  const n = Number.isSafeInteger(id) && id > 0 ? id - 1 : 0
  const px = Number.isFinite(size) && size > 0 ? size : 30
  const index = n % characters.length
  const round = Math.floor(n / characters.length)
  // Each repeat turns around and advances three palettes, cycling through all ten.
  const colors = palettes[(index + 3 * round) % palettes.length]
  const art = characters[index](colors)
  const pose = round % 2 ? `<g transform="translate(30 0) scale(-1 1)">${art}</g>` : art
  const period = (58 + ((n % 31) * 13) % 31) / 10
  const delay = (((n % 19) * 7) % 19) / 4
  return `<svg class="fc-face" aria-hidden="true" width="${px}" height="${px}" viewBox="0 0 30 30" style="--fc-period:${period}s;--fc-delay:-${delay}s">${pose}</svg>`
}
