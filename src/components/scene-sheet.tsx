'use client';
import { Check, FileSpreadsheet, LoaderCircle, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { COURSE, STUDENTS } from '@/lib/data';
import { COMPONENTS, type ComponentId, fmtMark, isNum, round } from '@/lib/engine';
import { type SceneProps, useScript } from './demo';
import type { Guide } from './guide';

const COLS = 'ABCDEFGHI'.split(''), HEAD = ['S.No.', 'Roll No', 'Student Name', 'CP (5)', 'Project (25)', 'Quiz (15)', 'Mid Term (25)', 'End Term (30)', 'Total Marks'];
const TITLES = [COURSE.institute, COURSE.template, `Batch(s) : ${COURSE.batches}`, `Academic Year : ${COURSE.year}`, `Term : ${COURSE.term}`];
const FACTS = [['Course', COURSE.sheetName], ['Section(s)', COURSE.section], ['Professor', COURSE.professor], ['Term', COURSE.term]];
const ASKED = COMPONENTS.filter(c => c.id !== 'cp');
type Fields = Partial<Record<`${ComponentId}-${'max' | 'weight'}`, string>>;
type Step = 'sheet' | 'flying' | 'reading' | 'setup' | 'checked';

export function Sheet({ go, seen }: SceneProps) {
  const [tint, setTint] = useState(false), [step, setStep] = useState<Step>('sheet'), [read, setRead] = useState(0), [f, setF] = useState<Fields>({}), clicked = useRef(false);
  const window_ = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null), drop = useRef<HTMLElement>(null), chip = useRef<HTMLDivElement>(null);
  const finish = () => { seen(); go('marks'); };

  useScript(true, async g => {
    await g.wait(700);
    const look = { on: true }; void glideDown(g, scroller.current, look);
    await g.say('sheet', 'This is the results sheet professors already fill in. Nothing about it changes.');
    look.on = false; setTint(true); await g.wait(60);
    await g.say('empty', 'Class participation and End Term have no marks yet. That is fine, they can come later.');
    setTint(false); scroller.current?.scrollTo({ top: 0, left: 0, behavior: 'smooth' }); await g.ask('upload', 'Your turn. Upload this sheet.', 'click', () => clicked.current);
    g.quiet(); setStep('flying');
    await fly(g, window_.current!, drop.current!, chip.current!);
    setStep('reading');
    for (let i = 1; i <= 3; i++) { await g.wait(620); setRead(i); }
    await g.wait(700); setStep('setup'); await g.wait(450);
    await g.say('ask', 'It found three components with marks. It asks only two things: what each is out of, and what it is worth.');
    g.quiet();
    for (const c of ASKED) for (const [k, v] of [['max', c.max], ['weight', c.weight]] as const) {
      await g.click(`${c.id}-${k}`, [.4, .5]); await g.type(String(v), x => setF(o => ({ ...o, [`${c.id}-${k}`]: x })), 90); await g.wait(80);
    }
    await g.say('later', 'Empty columns are left alone. The platform asks about them once they have marks.');
    g.quiet(); await g.click('save'); setStep('checked'); await g.wait(400);
    await g.say('checks', 'Every row is checked against the sheet’s own totals before anything is saved.', 500);
    finish();
  });

  const inDrop = step !== 'sheet' && step !== 'flying';
  return <div className={`sheet-scene is-${step}`}>
    <div className="lead"><h1>It starts with the sheet professors already keep</h1><p className="soft">Same file, same columns, same way of working.</p></div>
    <div className="desk">
      <div ref={window_} className={`excel${tint ? ' tint' : ''}`} data-g="sheet" aria-label="The professor’s spreadsheet">
        <div className="excel-bar"><FileSpreadsheet size={18} aria-hidden /><b>{COURSE.file}</b></div>
        <div className="excel-body" ref={scroller} data-clip>
          <table><thead><tr><th />{COLS.map(c => <th key={c}>{c}</th>)}</tr></thead><tbody>
            {TITLES.map((t, i) => <tr key={t}><th>{i + 1}</th><td colSpan={9} className="title">{t}</td></tr>)}
            <tr><th>6</th><td colSpan={9} /></tr>
            {FACTS.map(([k, v], i) => <tr key={k}><th>{i + 7}</th><td className="title">{k}</td><td className="title fact">{v}</td><td colSpan={7} /></tr>)}
            <tr><th>11</th><td colSpan={9} /></tr>
            <tr><th>12</th>{HEAD.map((h, i) => <td key={h} className={`head${i === 3 || i === 7 ? ' blank' : ''}`} {...(i === 3 || i === 7 ? { 'data-g': 'empty', 'data-tall': '' } : {})}>{h}</td>)}</tr>
            {STUDENTS.map((s, i) => <tr key={s.id}><th>{i + 13}</th><td>{i + 1}</td><td>{s.roll}</td><td>{s.name.toUpperCase()}</td><td className="blank" /><td>{s.project}</td><td>{fmtMark(s.quiz)}</td><td>{s.mid}</td><td className="blank" /><td>{round(s.project + (isNum(s.quiz) ? s.quiz : 0) + s.mid, 3)}</td></tr>)}
          </tbody></table>
        </div>
        <div className="excel-foot"><span>Section {COURSE.section}</span></div>
      </div>
      <section ref={drop} className="drop" data-g="drop">
        <span className="disc"><Upload size={28} aria-hidden /></span><h2>Marks platform</h2><p>Drop the sheet here, or choose it from the computer.</p>
        <button className="btn orange big" data-g="upload" disabled={step !== 'sheet'} onClick={() => { clicked.current = true; }}><Upload size={19} aria-hidden />Upload spreadsheet</button>
      </section>
    </div>
    <div ref={chip} className="chip-file" aria-hidden><FileSpreadsheet size={30} /><b>{COURSE.file}</b><span>{STUDENTS.length} students</span></div>
    {inDrop && <div className="veil"><div className="dialog" role="dialog" aria-label="Reading the spreadsheet" data-fixed>
      {step === 'reading' && <div className="reading"><div className="scan"><FileSpreadsheet size={44} aria-hidden /><i /></div><h2>Reading {COURSE.file}</h2>
        <ul>{[`${STUDENTS.length} students with roll numbers`, `${COURSE.name}, Section ${COURSE.section}, ${COURSE.term}`, `${ASKED.length} components with marks`].map((t, i) => <li key={t} className={read > i ? 'ok' : ''}>{read > i ? <Check size={18} aria-hidden /> : <LoaderCircle size={18} className="spin" aria-hidden />}{t}</li>)}</ul></div>}
      {step === 'setup' && <><header><h2>Three components have marks</h2><p className="soft">The names came from the sheet.</p></header>
        <div className="setup" data-g="ask"><div className="setup-head"><span>Component</span><span>Maximum marks</span><span>Weightage</span></div>
          {ASKED.map(c => <div key={c.id} className="setup-row"><b>{c.name}</b>{(['max', 'weight'] as const).map(k => <span key={k} className="box" data-g={`${c.id}-${k}`}>{f[`${c.id}-${k}`] ?? ''}{k === 'weight' && <em>%</em>}</span>)}</div>)}</div>
        <p className="later" data-g="later"><span>CP</span><span>End Term</span> no marks yet, so nothing to fill in</p>
        <footer><span className="btn" data-g="save">Save the marks</span></footer></>}
      {step === 'checked' && <div className="reading checked"><span className="disc"><Check size={34} aria-hidden /></span><h2>Everything matches</h2>
        <ul data-g="checks"><li className="ok"><Check size={18} aria-hidden />{STUDENTS.length} students matched by roll number</li><li className="ok"><Check size={18} aria-hidden />{STUDENTS.length * 3 - 1} marks and 1 absence read</li><li className="ok"><Check size={18} aria-hidden />Every total agrees with the sheet</li></ul></div>}
    </div></div>}
  </div>;
}

/** A slow look down the class list and back, so that nobody takes it for a picture. */
async function glideDown(g: Guide, e: HTMLElement | null, look: { on: boolean }) {
  if (!e) return;
  try { let t = 0; await g.wait(500); while (t < 1) { await g.wait(1); if (!look.on) break; t = Math.min(1, t + 1 / 235); e.scrollTop = Math.sin(t * Math.PI) ** 2 * 560; } } catch { /* skipped */ }
  e.scrollTop = 0;
}

/** The open sheet folds into a file and lands in the platform. */
async function fly(g: Guide, from: HTMLElement, to: HTMLElement, chip: HTMLElement) {
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), w = 210, h = 132, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, speed = (calm ? .1 : 1) / g.speed;
  const x1 = a.left + a.width / 2 - w / 2, y1 = Math.min(a.top + a.height / 2, innerHeight * .6) - h / 2, x2 = b.left + b.width / 2 - w / 2, y2 = b.top + b.height / 2 - h / 2;
  from.animate([{ transform: 'none', opacity: 1, borderRadius: '20px' }, { transform: `translateY(${y1 + h / 2 - a.top - a.height / 2}px) scale(${w / a.width}, ${h / a.height})`, opacity: 0, borderRadius: '80px' }], { duration: 520 * speed, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
  chip.animate([{ opacity: 0, transform: `translate(${x1}px, ${y1}px) scale(1.5)` }, { opacity: 1, transform: `translate(${x1}px, ${y1}px) scale(1)` }], { duration: 300 * speed, delay: 260 * speed, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
  await g.wait(640 * (calm ? .1 : 1));
  const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.min(90, Math.hypot(x2 - x1, y2 - y1) * .16);
  const path = Array.from({ length: 21 }, (_, i) => { const t = i / 20, u = 1 - t, x = u * u * x1 + 2 * u * t * mx + t * t * x2, y = u * u * y1 + 2 * u * t * my + t * t * y2; return { transform: `translate(${x}px, ${y}px) rotate(${Math.sin(t * Math.PI) * 7}deg) scale(${1 - t * .18})`, opacity: 1 }; });
  chip.animate(path, { duration: 900 * speed, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
  await g.wait(840 * (calm ? .1 : 1)); to.classList.add('caught');
  chip.animate([{ opacity: 1, transform: `translate(${x2}px, ${y2}px) scale(.82)` }, { opacity: 0, transform: `translate(${x2}px, ${y2}px) scale(.3)` }], { duration: 260 * speed, easing: 'ease-in', fill: 'forwards' });
  await g.wait(360 * (calm ? .1 : 1));
}
