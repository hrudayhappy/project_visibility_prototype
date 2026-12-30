import { ArrowRight, EyeOff } from 'lucide-react';
import { STUDENTS } from '@/lib/data';
import { bins, isNum } from '@/lib/engine';
import { Logo } from './logo';

const some = STUDENTS.slice(24, 32), me = STUDENTS.find(s => s.name === 'Kabir Thakkar')!;

/** The whole story in three pictures: the sheet everyone could read, no sheet at all, and one private mail each. */
export function Intro({ start }: { start: () => void }) {
  const b = bins(STUDENTS.map(s => s.quiz), 15), mine = isNum(me.quiz) ? b.at(me.quiz) : -1, top = Math.max(...b.counts);
  return <div className="intro">
    <header className="intro-top"><Logo size={34} dark /><b>Marks platform</b><span className="soft">Prototype for IIM Lucknow</span></header>
    <div className="intro-head">
      <h1>Know where you stand, without showing your marks to anyone.</h1>
      <div className="intro-say"><p>Professors used to email the whole class one Excel sheet with everyone’s marks. Some students were not comfortable with that, so the sheets stopped. Grading is relative, so now nobody can tell where they stand.</p>
        <p><b>We keep the sheet and change what happens next.</b> The professor uploads it, and every student gets a private email.</p>
        <div className="intro-go"><button className="btn orange big" onClick={start}>Start the demo<ArrowRight size={20} aria-hidden /></button><span className="soft">Two minutes. It plays by itself and tells you when to click.</span></div></div>
    </div>
    <div className="story">
      <figure><div className="pane"><table><tbody>{some.map(s => <tr key={s.id}><td>{s.name}</td><td>{s.quiz}</td><td>{s.mid}</td></tr>)}</tbody></table></div>
        <figcaption><h2>Before</h2><p>One sheet for the whole class. Everyone could read everyone’s marks.</p></figcaption></figure>
      <figure><div className="pane gone"><table aria-hidden><tbody>{some.map(s => <tr key={s.id}><td><i style={{ width: `${46 + s.name.length * 3 % 40}%` }} /></td><td><i /></td><td><i /></td></tr>)}</tbody></table><span><EyeOff size={20} aria-hidden />Not shared any more</span></div>
        <figcaption><h2>Now</h2><p>Privacy is safe, but nobody knows how they are doing.</p></figcaption></figure>
      <figure className="ours"><div className="pane"><p className="soft">Your Quiz mark</p><p className="mine">{me.quiz} <span>out of 15</span></p>
        <div className="mini" role="img" aria-label="The spread of the class, with your own place marked">{b.counts.map((n, i) => <div key={i} style={{ '--h': n / top, '--i': i } as React.CSSProperties} className={i === mine ? 'me' : ''}>{i === mine && <b>You</b>}<i /></div>)}</div></div>
        <figcaption><h2>With the platform</h2><p>Each student gets their own mark and their place in the class. Nothing about anyone else.</p></figcaption></figure>
    </div>
    <p className="soft small intro-foot">Every student, roll number and mark in this prototype is made up.</p>
  </div>;
}
