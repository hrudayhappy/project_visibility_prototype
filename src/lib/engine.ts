// Every figure the prototype shows or mails comes from here.
import { STUDENTS, type Student } from './data.ts';

export type Mark = number | 'AB';
export type ComponentId = 'project' | 'quiz' | 'mid' | 'cp';
export interface Component { id: ComponentId; name: string; short: string; max: number; weight: number }
export const COMPONENTS: Component[] = [
  { id: 'project', name: 'Project', short: 'Project', max: 25, weight: 25 },
  { id: 'quiz', name: 'Quiz', short: 'Quiz', max: 15, weight: 15 },
  { id: 'mid', name: 'Mid Term', short: 'Mid Term', max: 25, weight: 25 },
  // Added live in the demo. Marked out of 10 but worth 5, so the scaling can be seen.
  { id: 'cp', name: 'Class participation', short: 'CP', max: 10, weight: 5 },
];
export const component = (id: ComponentId) => COMPONENTS.find(c => c.id === id)!;

export const isNum = (v: unknown): v is number => typeof v === 'number';
export const round = (x: number, places = 2) => { const f = 10 ** places; return Math.round((x + Math.sign(x) * 1e-9) * f) / f; };
/** A worked-out figure: two decimals at most. */
export const fmt = (x: number) => String(round(x));
/** A mark exactly as it was entered. */
export const fmtMark = (m: Mark) => (isNum(m) ? String(round(m, 4)) : m);
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What a mark is worth towards the 100. An absence earns nothing. */
export const scaled = (m: Mark, c: Component) => (isNum(m) ? m / c.max * c.weight : 0);
export const total = (s: Student, ids: ComponentId[]) => ids.reduce((t, id) => t + scaled(s[id], component(id)), 0);
export const assessed = (ids: ComponentId[]) => ids.reduce((t, id) => t + component(id).weight, 0);

export interface Stats { n: number; mean: number; median: number; sd: number; min: number; max: number }
/** Absent students are not part of any figure. The class is the whole group, so the spread is STDEV.P in Excel. */
export function stats(values: Mark[]): Stats {
  const a = values.filter(isNum).sort((x, y) => x - y), n = a.length, mean = a.reduce((s, x) => s + x, 0) / n;
  return { n, mean, median: quantile(a, .5), sd: Math.sqrt(a.reduce((s, x) => s + (x - mean) ** 2, 0) / n), min: a[0], max: a[n - 1] };
}
export function quantile(sorted: number[], q: number) { const i = (sorted.length - 1) * q, lo = Math.floor(i); return sorted[lo] + ((sorted[lo + 1] ?? sorted[lo]) - sorted[lo]) * (i - lo); }

export interface Bins { from: number; step: number; counts: number[]; at: (v: number) => number }
/** Equal bars from just under the lowest mark up to the maximum. A full mark falls in the last bar. */
export function bins(values: Mark[], max: number, most = 14): Bins {
  const a = values.filter(isNum), low = Math.min(...a);
  const start = (s: number) => Math.max(0, max - Math.ceil((max - low) / s + 1 - 1e-9) * s);
  const step = [.5, 1, 2, 2.5, 5, 10, 20].find(s => (max - start(s)) / s <= most) ?? max / 10, from = start(step), size = Math.round((max - from) / step);
  const at = (v: number) => Math.min(size - 1, Math.max(0, Math.floor((v - from) / step + 1e-9))), counts: number[] = Array(size).fill(0);
  for (const v of a) counts[at(v)]++;
  return { from, step, counts, at };
}

export interface Ranked { student: Student; value: number; rank: number }
/** Best first. Equal marks share a rank. */
export function ranking(value: (s: Student) => Mark): Ranked[] {
  const a = STUDENTS.map(student => ({ student, value: value(student) })).filter((e): e is { student: Student; value: number } => isNum(e.value)).sort((x, y) => y.value - x.value);
  const out: Ranked[] = [];
  a.forEach((e, i) => out.push({ ...e, rank: i && Math.abs(a[i - 1].value - e.value) < 1e-6 ? out[i - 1].rank : i + 1 }));
  return out;
}
/** The lowest `percent`, worst first. Anyone level with the last one in is included. */
export function lowest(order: Ranked[], percent: number): Ranked[] {
  const a = [...order].reverse(), cut = a[Math.max(1, Math.ceil(percent / 100 * a.length)) - 1].value;
  return a.filter(e => e.value <= cut + 1e-6);
}
