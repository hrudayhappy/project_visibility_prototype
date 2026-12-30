'use client';
import { CircleCheckBig, Lock, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FEATURED, STUDENTS, type Student, addressOf } from '@/lib/data';
import { COMPONENTS, fmtMark, total } from '@/lib/engine';
import { quizMail } from '@/lib/mail';
import { type SceneProps, useScript } from './demo';
import { useGuide } from './guide';

const ALL = COMPONENTS.map(c => c.id), few = STUDENTS.slice(24, 31), others = [STUDENTS[8], STUDENTS.find(s => s.name === 'Mahima Lobo')!];

/** The mail itself, drawn in its own small world so the page's styles cannot touch it. */
function MailView({ student }: { student: Student }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => { const root = host.current!.shadowRoot ?? host.current!.attachShadow({ mode: 'open' }); root.innerHTML = quizMail(student).html; }, [student]);
  return <div ref={host} className="mail-body" />;
}

export function SendOut({ go, guided, seen }: SceneProps) {
  const guide = useGuide(), [picked, setPicked] = useState(!guided), [who, setWho] = useState(FEATURED), [open, setOpen] = useState(false), [fixed, setFixed] = useState(0);
  const ready = picked || !guided;

  useScript(guided, async g => {
    setPicked(false); setWho(FEATURED); await g.wait(800);
    await g.say('pick', 'First, which marks should go out? The professor picks a column.');
    g.quiet(); await g.click('col-quiz'); setPicked(true); await g.wait(500);
    await g.say('mail', 'This is the email a student opens: their mark, their place in the class, and the class figures.', 800);
    void g.say('mail-to', `Everyone gets their own. ${STUDENTS.length} students, ${STUDENTS.length} different emails.`, 1500).catch(() => {});
    for (const s of [...others, FEATURED]) { await g.wait(1350); setWho(s); }
    await g.wait(1300);
    await g.ask('send', 'Your turn. Send out the emails.');
  });

  return <><div className="send-grid">
    <section className="card send-left"><div className="card-head"><div><h2>Pick what to share</h2><p className="soft">One column at a time. Only that mark goes into the email.</p></div></div>
      <div className="mini-wrap" data-clip><table className="mini-sheet" data-g="pick"><thead><tr><th>Student</th>{COMPONENTS.map(c => <th key={c.id} className={ready && c.id === 'quiz' ? 'on' : ''}><button data-g={`col-${c.id}`} aria-pressed={ready && c.id === 'quiz'} onClick={() => (c.id === 'quiz' ? setPicked(true) : setFixed(n => n + 1))}>{c.short}</button></th>)}<th><button onClick={() => setFixed(n => n + 1)}>Total</button></th></tr></thead>
        <tbody>{few.map(s => <tr key={s.id}><td>{s.name}</td>{COMPONENTS.map(c => <td key={c.id} className={ready && c.id === 'quiz' ? 'on' : ''}>{fmtMark(s[c.id])}</td>)}<td>{fmtMark(total(s, ALL))}</td></tr>)}</tbody></table></div>
      <p key={fixed} className={`note${fixed ? ' nudge' : ''}`}>{fixed ? 'This prototype shares the quiz marks only. In the full platform, any column can go out.' : `And ${STUDENTS.length - few.length} more students.`}</p>
      <div className="send-go"><button className="btn orange big" data-g="send" disabled={!ready} onClick={() => { guide.end(); seen(); setOpen(true); }}><Send size={20} aria-hidden />Send out emails</button>
        <p className="soft"><Lock size={16} aria-hidden />Each student sees only their own mark.</p></div></section>
    <section className={`mail-window${ready ? ' ready' : ''}`} data-g="mail" aria-label="What the student receives">
      {ready ? <><div className="mail-to" data-g="mail-to"><div key={who.id}><p><span>To</span><b>{who.name}</b> {addressOf(who.roll)}</p><p><span>Subject</span>{quizMail(who).subject}</p></div></div><MailView student={who} /></>
        : <div className="mail-empty"><Send size={30} aria-hidden /><p>Pick a column to see the email.</p></div>}
    </section></div>
    {open && <Ask close={() => setOpen(false)} done={() => go('done')} />}
  </>;
}

/** The visitor's own copy. This is the one real thing the prototype does. */
function Ask({ close, done }: { close: () => void; done: () => void }) {
  const [email, setEmail] = useState(''), [trap, setTrap] = useState(''), [state, setState] = useState<'ask' | 'sending' | 'sent'>('ask'), [error, setError] = useState(''), box = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus({ preventScroll: true }); const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab' && box.current) { const all = [...box.current.querySelectorAll<HTMLElement>('button, input:not([tabindex="-1"])')].filter(x => !(x as HTMLButtonElement).disabled), a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z?.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a?.focus(); } }
  }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [close]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); if (state === 'sending') return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Enter your full email address, such as name@iiml.ac.in.'); input.current?.focus(); return; }
    setState('sending'); setError('');
    try {
      const r = await fetch('/api/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: email.trim(), website: trap }) }), x = await r.json().catch(() => ({})) as { error?: string };
      if (r.ok) return setState('sent');
      setError(x.error ?? 'The mail could not be sent just now. Please try again in a minute.');
    } catch { setError('No connection. Check your internet and try again.'); }
    setState('ask');
  };
  return <div className="veil mine" onMouseDown={e => { if (e.target === e.currentTarget) close(); }}><div ref={box} className="dialog small ask" role="dialog" aria-modal="true" aria-labelledby="ask-title">
    <button className="icon-btn" aria-label="Close" onClick={close}><X size={22} /></button>
    {state !== 'sent' ? <form onSubmit={send} noValidate><span className="disc"><Send size={26} aria-hidden /></span><h2 id="ask-title">Get the email a student gets</h2>
      <p>On the real platform, {STUDENTS.length} students would each receive their own email now. This is a prototype, so we’ll send one to you instead: the one {FEATURED.name} would open.</p>
      <label>Your email<input ref={input} type="email" inputMode="email" autoComplete="email" placeholder="name@iiml.ac.in" value={email} aria-invalid={!!error} aria-describedby="ask-error" onChange={e => { setEmail(e.target.value); setError(''); }} /></label>
      <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden name="website" value={trap} onChange={e => setTrap(e.target.value)} />
      <p id="ask-error" className="error" role="alert">{error}</p>
      <button className="btn orange big" disabled={state === 'sending'}>{state === 'sending' ? <><i className="dots" aria-hidden><i /><i /><i /></i>Sending</> : <>Send it to me</>}</button><p className="soft small">We use it once, for this email, and don’t keep it.</p></form>
      : <div className="sent" role="status"><span className="disc"><CircleCheckBig size={34} aria-hidden /></span><h2 id="ask-title">It’s on its way</h2><p>Look for <b>{quizMail(FEATURED).subject}</b> in <b>{email.trim()}</b>. It takes up to a minute. If it isn’t in your inbox, check spam.</p>
        <div className="row"><button className="btn big" onClick={done}>Finish</button><button className="link" onClick={() => { setState('ask'); setEmail(''); }}>Send another</button></div></div>}
  </div></div>;
}
