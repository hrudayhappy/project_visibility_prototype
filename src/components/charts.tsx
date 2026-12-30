'use client';
import { type Ref, useState } from 'react';
import { type Mark, type Stats, bins, fmt, plural } from '@/lib/engine';

// Colours sit in the marks themselves, not in the page's styles, so a saved picture looks like the one on screen.
const INK = '#141414', SOFT = '#5a5a5a', GRID = '#e6e6e6', ORANGE = '#ff6b1a';
const FONT = "'Figtree Variable', Figtree, 'Segoe UI', Helvetica, Arial, sans-serif";

/** How many students scored in each range, with the normal curve of the same mean and spread over it. */
export function Histogram({ values, max, stats: s, label, svgRef }: { values: Mark[]; max: number; stats: Stats; label: string; svgRef?: Ref<SVGSVGElement> }) {
  const [tip, setTip] = useState<number | null>(null), W = 760, H = 340, L = 36, R = 14, T = 38, B = 48;
  const b = bins(values, max), size = b.counts.length, end = b.from + b.step * size, x = (v: number) => L + (v - b.from) / (end - b.from) * (W - L - R);
  const curve = (v: number) => s.n * b.step / (s.sd * Math.sqrt(2 * Math.PI)) * Math.exp(-((v - s.mean) ** 2) / (2 * s.sd ** 2));
  const peak = Math.max(...b.counts, curve(s.mean)), tick = [1, 2, 5, 10, 20].find(t => peak / t <= 5) ?? 20, top = Math.ceil(peak / tick) * tick, y = (n: number) => H - B - n / top * (H - B - T), band = (W - L - R) / size;
  const range = (i: number) => `${fmt(b.from + i * b.step)} to ${i === size - 1 ? fmt(end) : `under ${fmt(b.from + (i + 1) * b.step)}`}`;
  const bar = (i: number, n: number) => { const x0 = L + i * band + 3, w = band - 6, y0 = y(n), r = Math.min(12, w / 2, H - B - y0); return `M${x0} ${H - B}V${y0 + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${H - B}Z`; };
  const line = Array.from({ length: 121 }, (_, i) => b.from + i / 120 * (end - b.from)).map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)} ${y(curve(v)).toFixed(1)}`).join('');
  return <div className="plot" onMouseLeave={() => setTip(null)}>
    <svg ref={svgRef} className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}. ${plural(s.n, 'student')}, mean ${fmt(s.mean)}, median ${fmt(s.median)}, standard deviation ${fmt(s.sd)}.`} fontFamily={FONT} fontSize="14">
      {Array.from({ length: top / tick + 1 }, (_, i) => i * tick).map(t => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={t ? GRID : SOFT} /><text x={L - 10} y={y(t) + 5} textAnchor="end" fill={SOFT}>{t}</text></g>)}
      {b.counts.map((n, i) => <g key={i} onMouseEnter={() => setTip(i)}><rect x={L + i * band} y={T} width={band} height={H - B - T} fill="transparent" />{n > 0 && <path className="grow" style={{ '--i': i } as React.CSSProperties} d={bar(i, n)} fill={INK} />}</g>)}
      {[...b.counts, 0].map((_, i) => <text key={i} x={L + i * band} y={H - B + 21} textAnchor={i === size ? 'end' : i ? 'middle' : 'start'} fill={SOFT}>{fmt(b.from + i * b.step)}</text>)}
      <text x={(L + W - R) / 2} y={H - 5} textAnchor="middle" fill={SOFT}>Marks</text>
      <line x1={x(s.mean)} x2={x(s.mean)} y1={T - 8} y2={H - B} stroke={SOFT} strokeWidth="1.5" strokeDasharray="6 4" className="late" />
      <text x={x(s.mean) + (x(s.mean) > W - 130 ? -8 : 8)} y={T - 14} textAnchor={x(s.mean) > W - 130 ? 'end' : 'start'} fill={INK} fontWeight="600" className="late">Mean {fmt(s.mean)}</text>
      <path d={line} pathLength={1} className="draw" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" pointerEvents="none" /><path d={line} pathLength={1} className="draw" fill="none" stroke={ORANGE} strokeWidth="3" strokeLinejoin="round" pointerEvents="none" />
    </svg>
    {tip != null && <div className="tip" style={{ left: `${(L + (tip + .5) * band) / W * 100}%`, top: `${y(b.counts[tip]) / H * 100}%` }}><b>{plural(b.counts[tip], 'student')}</b> scored {range(tip)}</div>}
  </div>;
}
