// A neutral mark for this study: five bars, one per block, at the modelled heights. Not the developer's logo.
export const bars = [[0, 59], [1, 55], [2.6, 59], [4.2, 59], [5.2, 54]];
export const mark = `<svg viewBox="0 0 31 30" aria-hidden="true">${bars.map(([x, h]) => `<rect x="${x * 5}" y="${(30 - h / 2).toFixed(1)}" width="4.2" height="${h / 2}" fill="currentColor"/>`).join('')}</svg>`;
