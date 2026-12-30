'use client';
import { ArrowDown, ArrowRight, MousePointerClick } from 'lucide-react';
import { createContext, use, useEffect, useMemo, useRef, useState } from 'react';

// The guide plays the prototype by itself: it lights up a part of the page, says one thing about it,
// and moves a pointer that clicks and types as a professor would. Parts of the page are named with
// data-g="name"; a name can sit on several elements, and the light then covers all of them.

export class Stopped extends Error {}
export type Mode = 'watch' | 'turn';
export interface Note { text: string; mode: Mode; hint?: 'click' | 'scroll' }
interface Box { x: number; y: number; w: number; h: number }

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const glide = (t: number) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const find = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-g~="${name}"]`)].filter(e => e.offsetParent || e.getClientRects().length);

/** Where a scrolling area really starts: past a column that is pinned to its left edge (data-pin), if it is pinned right now. */
function edgeOf(e: HTMLElement, inner: HTMLElement) {
  const c = inner.getBoundingClientRect(), pin = inner.querySelector<HTMLElement>('[data-pin]');
  if (!pin || pin === e || getComputedStyle(pin).left === 'auto') return { now: c.left, pinned: c.left };
  const r = pin.getBoundingClientRect(); return { now: r.left - c.left < 2 ? r.right : c.left, pinned: c.left + r.width };
}

/** The box around everything with this name, cut to the scrolling area it sits in. */
function boxOf(name: string): Box | null {
  const all = find(name);
  if (!all.length) return null;
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  for (const e of all) {
    const r = e.getBoundingClientRect(), inner = e.closest<HTMLElement>('[data-clip]'), clip = inner?.getBoundingClientRect();
    const bottom = e.dataset.tall != null && clip ? clip.bottom : r.bottom;
    const box = inner && clip ? [Math.max(r.left, edgeOf(e, inner).now), Math.max(r.top, clip.top), Math.min(r.right, clip.right), Math.min(bottom, clip.bottom)] : [r.left, r.top, r.right, bottom];
    if (box[2] <= box[0] || box[3] <= box[1]) continue;
    x1 = Math.min(x1, box[0]); y1 = Math.min(y1, box[1]); x2 = Math.max(x2, box[2]); y2 = Math.max(y2, box[3]);
  }
  return x2 > x1 ? { x: x1, y: y1, w: x2 - x1, h: y2 - y1 } : null;
}

export class Guide {
  paused = false;
  speed = 1;
  private root: HTMLElement | null = null; private onNote: (n: Note | null) => void = () => {};
  private part(name: string) { return this.root?.querySelector<HTMLElement>(name) ?? null; }
  private get spot() { return this.part('.spot'); } private get pointer() { return this.part('.pointer'); } private get bubble() { return this.part('.bubble'); }
  private lit: string | null = null; private box: Box | null = null; private bubbleAt: { x: number; y: number } | null = null; private side = '';
  private at: { x: number; y: number } | null = null; private ticks = new Set<(dt: number) => void>(); private frame = 0; private last = 0; private skipWait: (() => void) | null = null;
  private stop: AbortController | null = null;

  /** Runs one script. Whatever was running before stops first. */
  async run(script: (g: Guide) => Promise<void>) {
    this.end();
    const stop = this.stop = new AbortController();
    this.paused = false;
    try { await script(this); } catch (e) { if (!(e instanceof Stopped)) throw e; } finally { if (this.stop === stop) this.end(); }
  }
  end() { this.stop?.abort(); this.stop = null; this.ticks.clear(); this.skipWait = null; this.lit = null; this.hidePointer(); this.onNote(null); }
  pause(on: boolean) { this.paused = on; }
  /** Go on to the next thing without waiting. */
  next() { this.skipWait?.(); }

  private every(tick: (dt: number) => boolean) {
    const signal = this.stop?.signal;
    return new Promise<void>((done, fail) => {
      if (!signal || signal.aborted) return fail(new Stopped());
      const f = (dt: number) => { if (tick(dt)) { this.ticks.delete(f); done(); } };
      signal.addEventListener('abort', () => { this.ticks.delete(f); fail(new Stopped()); }, { once: true });
      this.ticks.add(f);
    });
  }
  wait(ms: number) { let left = ms; return this.every(dt => (left -= dt) <= 0); }
  until(ok: () => boolean) { return this.every(() => ok()); }

  /** Lights up a part of the page and says something about it for as long as it takes to read. */
  async say(spot: string | null, text: string, extra = 0) {
    this.hidePointer(); this.light(spot); this.onNote({ text, mode: 'watch' });
    if (spot) await this.show(spot);
    const time = 1300 + text.length * 48 + extra; let left = time, go = false;
    this.skipWait = () => { go = true; };
    await this.every(dt => { left -= dt; this.part('.bubble-bar i')?.style.setProperty('scale', `${Math.min(1, 1 - left / time)} 1`); return go || left <= 0; });
    this.skipWait = null;
  }
  /** Hands over to the visitor, and waits for as long as they like. */
  async ask(spot: string | null, text: string, hint: Note['hint'] = 'click', ok: () => boolean = () => false) {
    this.hidePointer(); this.light(spot); this.onNote({ text, mode: 'turn', hint });
    if (spot) await this.show(spot);
    await this.until(ok);
  }
  quiet() { this.light(null); this.onNote(null); }
  light(spot: string | null) { this.lit = spot; this.side = ''; }

  /** Scrolls the page, and any scrolling area inside it, until the part can be seen. */
  async show(name: string) {
    const e = find(name)[0];
    if (!e) return;
    const phone = innerWidth < 760, inner = e.closest<HTMLElement>('[data-clip]'), smooth = still() ? 'instant' as const : 'smooth' as const;
    if (inner) {
      const all = find(name), r = e.getBoundingClientRect(), c = inner.getBoundingClientRect(), x1 = r.left, x2 = Math.max(...all.map(x => x.getBoundingClientRect().right));
      const start = inner.scrollLeft ? edgeOf(e, inner).pinned : edgeOf(e, inner).now, from = x1 - edgeOf(e, inner).pinned - 10;
      const left = x1 < start - 1 ? Math.max(-inner.scrollLeft, from) : x2 > c.right + 1 ? Math.min(x2 - c.right + 10, from) : 0;
      const top = e.closest('thead, tfoot') ? 0 : r.top < c.top + 90 || r.bottom > c.bottom - 60 ? r.top - c.top - (e.dataset.tall != null ? 60 : c.height / 2) : 0;
      if (Math.abs(left) > 1 || top) { inner.scrollBy({ left, top, behavior: smooth }); await this.wait(still() ? 40 : 550); }
    }
    const b = boxOf(name), head = document.querySelector('[data-head]')?.getBoundingClientRect().bottom ?? 0;
    if (!b || e.closest('[data-fixed]')) return;
    const low = innerHeight - (phone ? 190 : 24), by = b.y < head + 12 ? b.y - head - 24 : b.y + Math.min(b.h, low - head - 60) > low ? b.y + Math.min(b.h, low - head - 60) - low + 12 : 0;
    if (Math.abs(by) > 2) { scrollBy({ top: by, behavior: smooth }); await this.wait(still() ? 40 : 520); }
  }

  private hidePointer() { this.pointer?.style.setProperty('opacity', '0'); }
  /** The pointer travels to a part of the page. It follows if the page moves meanwhile. */
  async move(name: string, pos: [number, number] = [.5, .5]) {
    await this.show(name);
    const goal = () => { const b = boxOf(name); return b ? { x: b.x + b.w * pos[0], y: b.y + b.h * pos[1] } : null; };
    const first = goal(); if (!first) return;
    this.at ??= { x: Math.min(innerWidth - 40, first.x + 220), y: Math.min(innerHeight - 40, first.y + 180) }; this.pointer?.style.setProperty('opacity', '1');
    const from = { ...this.at }, far = Math.hypot(first.x - from.x, first.y - from.y), time = still() ? 1 : Math.min(1000, 380 + far * .75); let t = 0;
    await this.every(dt => {
      t = Math.min(1, t + dt / time); const to = goal() ?? first, k = glide(t), bow = Math.sin(k * Math.PI) * Math.min(46, far * .1);
      this.at = { x: mix(from.x, to.x, k) + bow * .4, y: mix(from.y, to.y, k) - bow }; return t >= 1;
    });
  }
  async click(name: string, pos?: [number, number]) {
    await this.move(name, pos); await this.wait(140);
    const e = find(name)[0]; this.pointer?.classList.remove('press'); void this.pointer?.offsetWidth; this.pointer?.classList.add('press'); e?.classList.add('pressed');
    await this.wait(190); e?.classList.remove('pressed');
  }
  async type(text: string, set: (v: string) => void, each = 62) { for (let i = 1; i <= text.length; i++) { set(text.slice(0, i)); await this.wait(each); } }

  /** Draws into the overlay from now on. Returns the way to stop. */
  start(root: HTMLElement, onNote: (n: Note | null) => void, speed: number) { this.root = root; this.onNote = onNote; this.speed = speed; this.last = performance.now(); const loop = (now: number) => { this.draw(Math.min(64, now - this.last)); this.last = now; this.frame = requestAnimationFrame(loop); }; this.frame = requestAnimationFrame(loop); return () => cancelAnimationFrame(this.frame); }
  private draw(dt: number) {
    if (!this.paused) for (const f of [...this.ticks]) f(dt * this.speed);
    const goal = this.lit ? boxOf(this.lit) : null, k = still() ? 1 : 1 - Math.exp(-dt * this.speed / 85), pad = 8;
    const spot = this.spot, pointer = this.pointer;
    if (spot) {
      if (goal) {
        const g = { x: goal.x - pad, y: goal.y - pad, w: goal.w + pad * 2, h: goal.h + pad * 2 }, b = this.box;
        this.box = b ? { x: mix(b.x, g.x, k), y: mix(b.y, g.y, k), w: mix(b.w, g.w, k), h: mix(b.h, g.h, k) } : g;
        const s = spot.style; s.transform = `translate(${this.box.x}px, ${this.box.y}px)`; s.width = `${this.box.w}px`; s.height = `${this.box.h}px`; s.opacity = '1';
      } else { spot.style.opacity = '0'; this.box = null; }
    }
    if (pointer && this.at) { pointer.style.transform = `translate(${this.at.x}px, ${this.at.y}px)`; pointer.classList.toggle('flip', this.at.x > innerWidth - 116); }
    this.place(goal, k);
  }
  /** Beside the lit part, on whichever side has room. On a phone it stays at the edge of the screen, out of the way. */
  private place(goal: Box | null, k: number) {
    const e = this.bubble; if (!e) { this.bubbleAt = null; return; }
    const inDialog = !!goal && !!find(this.lit!)[0]?.closest('.dialog'); e.classList.toggle('slim', inDialog && innerWidth >= 760);
    const w = e.offsetWidth, h = e.offsetHeight, W = innerWidth, H = innerHeight, gap = 22, edge = 16, head = document.querySelector('[data-head]')?.getBoundingClientRect().bottom ?? 0;
    let to = { x: (W - w) / 2, y: H - h - 28 }, side = 'none';
    if (goal && W < 760) { const covered = goal.y + Math.min(goal.h, 120) > H - h - 40; to = { x: (W - w) / 2, y: covered ? Math.max(edge, Math.min(goal.y - h - gap, H * .4)) : H - h - 14 }; }
    else if (goal) {
      const x = Math.min(Math.max(edge, goal.x + Math.min(goal.w / 2, 220) - w / 2), W - w - edge), y = Math.min(Math.max(head + 8, goal.y + Math.min(goal.h / 2, 130) - h / 2), H - h - edge);
      const sides: Record<string, { fits: boolean; x: number; y: number }> = {
        below: { fits: goal.y + goal.h + gap + h < H - 12, x, y: goal.y + goal.h + gap }, above: { fits: goal.y - gap - h > 12, x, y: goal.y - gap - h },
        right: { fits: goal.x + goal.w + gap + w < W - 12, x: goal.x + goal.w + gap, y }, left: { fits: goal.x - gap - w > 12, x: goal.x - gap - w, y },
      };
      const beside = goal.h > H * .42 || inDialog, order = beside ? ['right', 'left', 'below', 'above'] : ['below', 'above', 'right', 'left'];
      if (!this.side || !sides[this.side]?.fits) this.side = order.find(s => sides[s].fits) ?? '';
      const s = sides[this.side]; if (s) { to = s; side = this.side; } else to = { x: Math.min(W - w - edge, goal.x + goal.w - w - 24), y: Math.min(H - h - edge, goal.y + goal.h - h - 24) };
    }
    const b = this.bubbleAt; this.bubbleAt = b ? { x: mix(b.x, to.x, k), y: mix(b.y, to.y, k) } : { x: to.x, y: to.y };
    e.style.transform = `translate(${this.bubbleAt.x}px, ${this.bubbleAt.y}px)`; e.dataset.side = side;
    if (!goal) return;
    e.style.setProperty('--tip-x', `${Math.min(w - 28, Math.max(28, goal.x + Math.min(goal.w / 2, 220) - this.bubbleAt.x))}px`); e.style.setProperty('--tip-y', `${Math.min(h - 24, Math.max(24, goal.y + Math.min(goal.h / 2, 130) - this.bubbleAt.y))}px`);
  }
}

const Context = createContext<Guide | null>(null);
export const useGuide = () => use(Context)!;

export function GuideProvider({ children }: { children: React.ReactNode }) {
  const guide = useMemo(() => new Guide(), []);
  return <Context value={guide}>{children}<Overlay guide={guide} /></Context>;
}

function Overlay({ guide }: { guide: Guide }) {
  const [note, setNote] = useState<Note | null>(null), root = useRef<HTMLDivElement>(null);
  // ?speed=8 plays the tour faster, for tests.
  useEffect(() => guide.start(root.current!, setNote, Number(new URLSearchParams(location.search).get('speed')) || 1), [guide]);
  const turn = note?.mode === 'turn';
  return <div ref={root} className={`guide${turn ? ' turn' : ''}`}>
    {/* While the guide plays, a click anywhere just moves it on, so nothing underneath is set off by accident. */}
    {note && !turn && <button className="shield" tabIndex={-1} aria-hidden onClick={() => guide.next()} />}
    <div className="spot" />
    {note && <div className="bubble">
      <div key={note.text} className="bubble-in" role="status">
        {turn && (note.hint === 'scroll' ? <ArrowDown size={22} className="nod" aria-hidden /> : <MousePointerClick size={22} aria-hidden />)}<p>{note.text}</p>
        {!turn && <button className="bubble-next" onClick={() => guide.next()}>Next<ArrowRight size={16} aria-hidden /></button>}
      </div>
      {!turn && <span className="bubble-bar" aria-hidden><i /></span>}
    </div>}
    <div className="pointer" aria-hidden><i /><svg width="26" height="28" viewBox="0 0 26 28"><path d="M3 2.5 22.5 13l-8.6 2.6-4.3 8.6z" fill="#141414" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" /></svg><span>Professor</span></div>
  </div>;
}
