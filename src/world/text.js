/* Words on signs, posters and boards, sized to fit. In the browser the text is measured in the real font with a
   canvas; elsewhere (tools/check.mjs runs in Node) a generous estimate stands in. Every piece of text that has to
   stay inside a shape records that shape in data-box, so tools/selftest.html can check that it does. */
import { escapeHtml } from '../core/util.js';

let measurer = null;
const FONT = 'Recursive, sans-serif';
const SAFE = 1.04;   // room for the small difference between measured and drawn text

/** The width of s in pixels at a font size, in Recursive. */
export function textWidth(s, size, { weight = 700, ls = 0 } = {}) {
  const str = String(s), n = [...str].length;
  if (typeof document !== 'undefined') {
    measurer = measurer || document.createElement('canvas').getContext('2d');
    measurer.font = `${weight} ${size}px ${FONT}`;
    return measurer.measureText(str).width + ls * Math.max(0, n - 1);
  }
  let w = 0;
  for (const c of str) w += (/[A-Z0-9%@#&→←↘×✓✗]/.test(c) ? 0.72 : /[ .,:;'·!|ilj()]/.test(c) ? 0.34 : 0.6) * size;
  return w + ls * Math.max(0, n - 1);
}

/** The largest font size, up to size and down to min, at which s fits in maxW. */
export function fitSize(s, size, maxW, min = 7, opts) {
  let fs = size;
  while (fs > min && textWidth(s, fs, opts) * SAFE > maxW) fs = Math.max(min, Math.round((fs - 0.5) * 2) / 2);
  return fs;
}

/** How wide a box must be to hold s at this size, with pad on each side. */
export const boxWidthFor = (s, size, pad = 8, opts) => textWidth(s, size, opts) * SAFE + 2 * pad;

const n1 = (v) => Math.round(v * 10) / 10;

/** Text inside the box [x0, y0, x1, y1]: shrunk until it fits (squeezed only if it can't fit even at the smallest
    size), aligned to the start, middle or end, and placed on the box's middle line unless a baseline is given. */
export function boxText(s, [x0, y0, x1, y1], { size = 12, min = 7, fill = '#ffffff', align = 'center', pad = 6, baseline = null, weight = 700, ls = 0, extra = '' } = {}) {
  const maxW = x1 - x0 - 2 * pad;
  const fs = fitSize(s, size, maxW, min, { weight, ls });
  const squeeze = textWidth(s, fs, { weight, ls }) * SAFE > maxW;
  const x = align === 'center' ? (x0 + x1) / 2 : align === 'end' ? x1 - pad : x0 + pad;
  const y = baseline ?? (y0 + y1) / 2 + fs * 0.35;
  const anchor = align === 'center' ? 'middle' : align === 'end' ? 'end' : 'start';
  return `<text x="${n1(x)}" y="${n1(y)}" font-size="${fs}" fill="${fill}" font-family="${FONT}" font-weight="${weight}" text-anchor="${anchor}"` +
    (ls ? ` letter-spacing="${ls}"` : '') + (squeeze ? ` textLength="${n1(maxW)}" lengthAdjust="spacingAndGlyphs"` : '') +
    ` data-box="${n1(x0)} ${n1(y0)} ${n1(x1)} ${n1(y1)}"${extra ? ' ' + extra : ''}>${escapeHtml(s)}</text>`;
}

/** One line if it fits, otherwise the two most even lines; smaller type only if a single word is still too wide. */
export function wrapText(s, size, maxW, min = 7) {
  if (textWidth(s, size) * SAFE <= maxW) return { lines: [s], size };
  const words = String(s).split(' ');
  if (words.length < 2) return { lines: [s], size: fitSize(s, size, maxW, min) };
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const w = Math.max(...lines.map((l) => textWidth(l, size)));
    if (!best || w < best.w) best = { lines, w };
  }
  return { lines: best.lines, size: Math.min(...best.lines.map((l) => fitSize(l, size, maxW, min))) };
}
