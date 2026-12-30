import { Compass, FileOutput, Layers, ListChecks, Mail, RotateCcw } from 'lucide-react';
import { Logo } from './logo';

export function Done({ again, explore }: { again: () => void; explore: () => void }) {
  return <div className="done">
    <section className="done-main"><Logo size={56} /><h1>Upload, check, send.<br />That is all a professor has to do.</h1>
      <p>The sheet stays the same. Every student finally knows where they stand, and nobody sees anyone else’s marks.</p>
      <div className="row"><button className="btn orange big" onClick={explore}><Compass size={20} aria-hidden />Look around on your own</button><button className="btn ghost big" onClick={again}><RotateCcw size={19} aria-hidden />Watch it again</button></div></section>
    <section className="done-more"><h2>What the full platform adds</h2><ul>
      <li><Layers size={22} aria-hidden /><div><h3>All sections together</h3><p>Compare sections side by side when a professor teaches more than one.</p></div></li>
      <li><Mail size={22} aria-hidden /><div><h3>Cumulative standing</h3><p>One click tells each student where they stand across every component so far, in all the sections graded together.</p></div></li>
      <li><ListChecks size={22} aria-hidden /><div><h3>Best-of rules</h3><p>Count the best two of three quizzes. The ones that count are picked and highlighted for each student.</p></div></li>
      <li><FileOutput size={22} aria-hidden /><div><h3>The same sheet back</h3><p>Export the filled sheet as Excel or PDF, in the institute’s own format, and find any past batch later.</p></div></li>
    </ul></section>
  </div>;
}
