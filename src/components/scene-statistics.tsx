'use client';
import { Download, LifeBuoy, Trophy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { COURSE, STUDENTS, type Student, addressOf } from '@/lib/data';
import { COMPONENTS, type ComponentId, type Mark, assessed, component, fmt, fmtMark, isNum, lowest, plural, quantile, ranking, round, stats, total } from '@/lib/engine';
import { savePicture } from '@/lib/picture';
import { Histogram } from './charts';
import { type SceneProps, useScript } from './demo';

const ALL = COMPONENTS.map(c => c.id);
type Pick = ComponentId | 'total';

/** Counts up to a figure once, the way a till does. */
function Count({ to, exact }: { to: number; exact?: boolean }) {
  const text = exact ? fmtMark(to) : fmt(to);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const e = ref.current; if (!e || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = Number(e.dataset.now ?? 0), start = performance.now(); let id = 0;
    const step = (now: number) => { const t = Math.min(1, (now - start) / 700), v = from + (to - from) * (1 - (1 - t) ** 4); e.textContent = t < 1 ? v.toFixed(2) : text; if (t < 1) id = requestAnimationFrame(step); else e.dataset.now = String(to); };
    id = requestAnimationFrame(step); return () => { cancelAnimationFrame(id); e.textContent = text; };
  }, [to, text]);
  return <span ref={ref}>{text}</span>;
}

/** Plays a part's entrance when it first scrolls into view. */
function Seen({ children, className, ...rest }: React.ComponentProps<'section'>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const e = ref.current!, o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { e.classList.add('in-view'); o.disconnect(); } }, { threshold: .18 });
    o.observe(e); return () => o.disconnect();
  }, []);
  return <section ref={ref} className={`card ${className ?? ''}`} {...rest}>{children}</section>;
}

export function Statistics({ guided }: SceneProps) {
  const [pick, setPick] = useState<Pick>('quiz'), svg = useRef<SVGSVGElement>(null);
  const max = pick === 'total' ? assessed(ALL) : component(pick).max, name = pick === 'total' ? 'Total so far' : component(pick).name, value = (s: Student): Mark => (pick === 'total' ? total(s, ALL) : s[pick]);
  const values = STUDENTS.map(value), s = stats(values), sorted = values.filter(isNum).sort((a, b) => a - b), order = ranking(value), low = lowest(order, 10), away = STUDENTS.length - s.n;

  useScript(guided, async g => {
    await g.wait(700);
    await g.say('tiles', 'The class at a glance, the moment the marks are in. Nobody wrote a formula.');
    const bottom = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 60;
    if (!bottom()) await g.ask(null, 'Your turn. Scroll down to see the rest.', 'scroll', bottom);
    g.quiet(); await g.wait(2600);
    await g.ask('tab-send', 'Last step. Open Send out emails.');
  });

  const save = () => { if (svg.current) void savePicture(svg.current, `${name}, Section ${COURSE.section}`, [`${COURSE.name}. ${plural(s.n, 'student')}, out of ${max}.`, `Mean ${fmt(s.mean)}, median ${fmt(s.median)}, standard deviation ${fmt(s.sd)}, highest ${fmtMark(s.max)}, lowest ${fmtMark(s.min)}`]); };
  return <>
    <div className="pills" role="group" aria-label="Component">{[...COMPONENTS.map(c => [c.id, c.name] as const), ['total', 'Total so far'] as const].map(([id, n]) => <button key={id} aria-pressed={pick === id} onClick={() => setPick(id)}>{n}</button>)}</div>
    <div className="tiles" data-g="tiles">
      <div className="card dark lead-tile"><h2>Mean</h2><p><span className="figure"><Count to={s.mean} /></span> out of {max}</p><div className="meter" aria-hidden><i style={{ scale: `${s.mean / max} 1` }} /></div></div>
      {([['Median', s.median], ['Std. deviation', s.sd], ['Highest', s.max], ['Lowest', s.min]] as const).map(([k, v]) => <div key={k} className="card"><h2>{k}</h2><p className="figure"><Count to={v} exact={k !== 'Std. deviation'} /></p></div>)}
    </div>
    <div className="split">
      <Seen className="spread"><div className="card-head"><div><h2>How the marks are spread</h2><p className="soft">{name}. {plural(s.n, 'student')} marked{away > 0 && `, ${away} absent`}.</p></div><button className="btn light" onClick={save}><Download size={17} aria-hidden />Save picture</button></div>
        <Histogram key={pick} svgRef={svg} values={values} max={max} stats={s} label={name} />
        <p className="legend"><span><i />Number of students</span><span><i className="line" />Normal curve with this mean and spread</span></p></Seen>
      <Seen className="percentiles"><h2>Percentiles</h2><p className="soft">The mark that this share of the class is at or below.</p>
        <ol>{[90, 75, 50, 25, 10].map(p => { const v = quantile(sorted, p / 100); return <li key={p}><span>{p}th</span><i aria-hidden><b style={{ scale: `${v / max} 1` }} /></i><strong>{fmtMark(round(v, 3))}</strong></li>; })}</ol></Seen>
    </div>
    <div className="split even">
      <Seen><div className="card-head"><div><h2>Top 10</h2><p className="soft">Equal marks share a rank.</p></div><Trophy size={24} aria-hidden /></div>
        <ol className="people">{order.slice(0, 10).map(r => <li key={r.student.id}><span className="rank">{r.rank}</span><span className="who"><b>{r.student.name}</b><small>{r.student.roll}</small></span><strong>{fmtMark(r.value)}</strong></li>)}</ol></Seen>
      <Seen className="orange"><div className="card-head"><div><h2>Students who may need help</h2><p>The lowest 10%, with their email IDs, so the professor can reach out early. Equal marks stay together.</p></div><LifeBuoy size={24} aria-hidden /></div>
        <ol className="people">{low.map(r => <li key={r.student.id}><span className="who"><b>{r.student.name}</b><small>{addressOf(r.student.roll)}</small></span><strong>{fmtMark(r.value)}</strong></li>)}</ol></Seen>
    </div>
  </>;
}
