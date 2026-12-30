'use client';
import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { STUDENTS } from '@/lib/data';
import { COMPONENTS, type ComponentId, assessed, component, fmtMark, plural, scaled, total } from '@/lib/engine';
import { type SceneProps, useScript } from './demo';
import { useGuide } from './guide';

const FIRST: ComponentId[] = ['project', 'quiz', 'mid'], ALL: ComponentId[] = [...FIRST, 'cp'], cp = component('cp'), absent = STUDENTS.find(s => s.quiz === 'AB')!;

/** `added`: the column exists. `filled`: how many students have a mark in it. `typing`: what is being typed into the next cell. */
interface Column { added: boolean; filled: number; typing: string | null }
const NONE: Column = { added: false, filled: 0, typing: null }, FULL: Column = { added: true, filled: STUDENTS.length, typing: null };

export function Marks({ go, guided, seen }: SceneProps) {
  const [col, setCol] = useState<Column>(NONE), [dialog, setDialog] = useState(false), [f, setF] = useState({ name: '', max: '', weight: '' }), [replay, setReplay] = useState(false);
  const guide = useGuide(), clip = useRef<HTMLDivElement>(null), c = guided || replay ? col : FULL, ids = c.added ? ALL : FIRST;

  const addCp = async (g: typeof guide) => {
    await g.click('add'); setF({ name: '', max: '', weight: '' }); setDialog(true); await g.wait(420);
    await g.click('cp-name', [.3, .5]); await g.type('Class participation', name => setF(o => ({ ...o, name })), 48);
    await g.click('cp-max', [.4, .5]); await g.type('10', max => setF(o => ({ ...o, max })), 130);
    await g.click('cp-weight', [.4, .5]); await g.type('5', weight => setF(o => ({ ...o, weight })), 130);
    await g.say('cp-form', 'Marked out of 10, worth 5 of the final 100. The platform does the scaling.');
    g.quiet(); await g.click('cp-save'); setDialog(false); setCol({ added: true, filled: 0, typing: null }); await g.wait(700);
    for (let i = 0; i < 3; i++) {
      if (!i) await g.click('cell-0'); else await g.move(`cell-${i}`);
      setCol({ added: true, filled: i, typing: '' }); await g.type(fmtMark(STUDENTS[i].cp), typing => setCol({ added: true, filled: i, typing }), 110); await g.wait(170);
      setCol({ added: true, filled: i + 1, typing: null });
    }
    g.light('col-cp'); void g.say('col-cp', 'The rest of the class goes in the same way, typed or pasted.', 900).catch(() => {});
    for (let n = 3; n < STUDENTS.length; n++) { await g.wait(n < 16 ? 70 : 24); setCol({ added: true, filled: n + 1, typing: null }); }
    await g.wait(1900);
  };

  useScript(guided, async g => {
    setCol(NONE); setDialog(false); await g.wait(900);
    await g.say('col-who', `All ${STUDENTS.length} students are here, straight from the sheet. Nobody typed a name.`);
    await g.say('heads', 'Each component shows what it is out of and what it is worth.');
    await g.say('absent', `AB means absent. It earns 0 in ${absent.name.split(' ')[0]}’s total, and stays out of the class average.`);
    clip.current?.scrollTo({ top: 0, behavior: 'smooth' }); await g.wait(300);
    await g.say('col-total', 'The total adds itself up, scaled by weightage.');
    await g.say('add', 'Now the professor wants to add class participation marks. Watch.');
    g.quiet(); await addCp(g);
    await g.say('col-total', 'Every total has already moved. It is now out of 70.');
    await g.ask('tab-statistics', 'Your turn. Open Statistics.');
  });
  const again = () => { setReplay(true); setCol(NONE); void guide.run(addCp).then(() => { setReplay(false); setDialog(false); }); };

  const top = assessed(ids);
  return <>
    <div className="bar"><button className="btn" data-g="add" onClick={again}><Plus size={19} aria-hidden />Add component</button>
      <span className="soft">{plural(ids.length, 'component')} so far</span>
      <span className="worth"><span>{top} of the 100 marks assessed</span><i><b style={{ scale: `${top / 100} 1` }} /></i></span></div>
    <div className="grid-card"><div className="grid-scroll" ref={clip} data-clip>
      <table className={`grid${guided ? ' arrive' : ''}`}><caption className="sr">Marks of every student</caption>
        <thead><tr><th className="no">No.</th><th className="roll" data-g="col-who" data-tall="">Roll no.</th><th className="name" data-g="col-who" data-tall="" data-pin>Student</th>
          {ids.map(id => { const x = component(id); return <th key={id} className={`m${id === 'cp' ? ' fresh' : ''}`} data-g={`heads col-${id}`} {...(id === 'cp' ? { 'data-tall': '' } : {})}>{x.short}<small>out of {x.max} · {x.weight}%</small></th>; })}
          <th className="tot" data-g="col-total" data-tall="">Total so far<small>out of {top}</small></th></tr></thead>
        <tbody>{STUDENTS.map((s, i) => { const has = c.added && i < c.filled, typing = c.added && c.typing != null && i === c.filled;
          return <tr key={s.id} style={{ '--i': Math.min(i, 18) } as React.CSSProperties}><td className="no">{i + 1}</td><td className="roll">{s.roll}</td><td className="name">{s.name}</td>
            {FIRST.map(id => <td key={id} className={`m${s[id] === 'AB' ? ' ab' : ''}`} data-g={s[id] === 'AB' ? 'absent' : undefined}>{fmtMark(s[id])}</td>)}
            {c.added && <td className={`m fresh${typing ? ' typing' : ''}${has ? ' in' : ''}`} data-g={i < 3 ? `cell-${i}` : undefined}>{typing ? c.typing : has ? <>{fmtMark(s.cp)}<small>{fmtMark(scaled(s.cp, cp))}</small></> : ''}</td>}
            <td className="tot"><span key={has ? 'b' : 'a'} className={has && (guided || replay) ? 'moved' : ''}>{fmtMark(total(s, has ? ALL : FIRST))}</span></td></tr>; })}</tbody>
      </table></div>
      <p className="grid-foot"><span><b>AB</b> is absent</span>{c.added && <span>Under each CP mark: what it adds to the total</span>}<span className="soft">{COMPONENTS.length > ids.length ? '' : 'All marks saved'}</span></p></div>
    {guided || replay || <p className="onward"><button className="link" onClick={() => { seen(); go('statistics'); }}>Go on to Statistics</button></p>}

    {dialog && (guided || replay) && <div className="veil"><div className="dialog small" role="dialog" aria-label="Add a component" data-fixed><header><h2>Add a component</h2><p className="soft">It becomes a new column in the marksheet.</p></header>
      <div className="form" data-g="cp-form"><label>Name<span className="box wide" data-g="cp-name">{f.name || <em>Quiz, project, viva…</em>}</span></label>
        <div className="two"><label>Maximum marks<span className="box wide" data-g="cp-max">{f.max}</span></label><label>Weightage<span className="box wide" data-g="cp-weight">{f.weight}<em>%</em></span></label></div></div>
      <footer><span className="btn" data-g="cp-save">Add component</span></footer></div></div>}
  </>;
}
