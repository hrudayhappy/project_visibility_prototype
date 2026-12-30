// Turns the chart on screen into a PNG with its title and figures, ready for a slide.
const esc = (s: string) => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
let font: Promise<string> | null = null;
/** A picture cannot reach the page's fonts, so the font travels inside it. */
const fontCss = () => (font ??= (async () => {
  const rule = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } }).find(r => r instanceof CSSFontFaceRule && /Figtree/.test(r.cssText) && /U\+(20-7E|0+-0*FF)/i.test(r.cssText)) as CSSFontFaceRule | undefined;
  const src = rule?.style.getPropertyValue('src').match(/url\("?([^")]+)"?\)/)?.[1];
  if (!src) return '';
  const buffer = await (await fetch(new URL(src, rule!.parentStyleSheet?.href ?? location.href))).arrayBuffer();
  let s = ''; new Uint8Array(buffer).forEach(b => { s += String.fromCharCode(b); });
  return `@font-face{font-family:'Figtree Variable';font-weight:300 900;src:url(data:font/woff2;base64,${btoa(s)}) format('woff2')}`;
})().catch(() => ''));

export async function savePicture(svg: SVGSVGElement, title: string, lines: string[]) {
  const [, , w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number), pad = 40, top = 54 + lines.length * 22 + 14, W = w + pad * 2, H = h + top + pad, copy = svg.cloneNode(true) as SVGSVGElement;
  for (const [k, v] of Object.entries({ x: pad, y: top, width: w, height: h })) copy.setAttribute(k, String(v));
  copy.removeAttribute('class'); copy.querySelectorAll('[class]').forEach(e => e.removeAttribute('class'));
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Figtree Variable', 'Segoe UI', Helvetica, Arial, sans-serif"><style>${await fontCss()}</style><rect width="${W}" height="${H}" fill="#fff"/><text x="${pad}" y="50" font-size="24" font-weight="600" fill="#141414">${esc(title)}</text>${lines.map((l, i) => `<text x="${pad}" y="${76 + i * 22}" font-size="15" fill="#5a5a5a">${esc(l)}</text>`).join('')}${new XMLSerializer().serializeToString(copy)}</svg>`;
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const canvas = document.createElement('canvas'); canvas.width = W * 2; canvas.height = H * 2; canvas.getContext('2d')!.drawImage(img, 0, 0, W * 2, H * 2);
    const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
    if (blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${title.replace(/[\\/:*?"<>|]+/g, '-')}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10_000); }
  } finally { URL.revokeObjectURL(url); }
}
