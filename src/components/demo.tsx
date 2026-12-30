'use client';
import { BarChart3, Pause, Play, Send, SkipForward, Table2, Users } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { COURSE, STUDENTS } from '@/lib/data';
import { type Guide, GuideProvider, useGuide } from './guide';
import { Logo } from './logo';
import { Done } from './scene-done';
import { Intro } from './scene-intro';
import { Marks } from './scene-marks';
import { SendOut } from './scene-send';
import { Sheet } from './scene-sheet';
import { Statistics } from './scene-statistics';

export type Scene = 'intro' | 'sheet' | 'marks' | 'statistics' | 'send' | 'done';
const SCENES: Scene[] = ['intro', 'sheet', 'marks', 'statistics', 'send', 'done'], STEPS: Scene[] = ['sheet', 'marks', 'statistics', 'send'];
const STEP_NAMES: Record<string, string> = { sheet: 'Upload', marks: 'Marksheet', statistics: 'Statistics', send: 'Emails' };

const listen = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
const current = (): Scene => { const h = location.hash.slice(1) as Scene; return SCENES.includes(h) ? h : 'intro'; };

export interface SceneProps { go: (s: Scene) => void; guided: boolean; seen: () => void }

/** Plays a scene's script once, when the scene opens and the tour is on. */
export function useScript(on: boolean, script: (g: Guide) => Promise<void>) {
  const guide = useGuide(), latest = useRef(script);
  useEffect(() => { latest.current = script; });
  useEffect(() => { if (!on) return; void guide.run(g => latest.current(g)); return () => guide.end(); }, [on, guide]);
}

export function Demo() { return <GuideProvider><Stage /></GuideProvider>; }

function Stage() {
  const scene = useSyncExternalStore(listen, current, () => 'intro' as Scene), guide = useGuide();
  const [seen, setSeen] = useState<ReadonlySet<Scene>>(new Set()), [paused, setPaused] = useState(false), [round, setRound] = useState(0);
  const go = useCallback((s: Scene) => { guide.end(); setPaused(false); location.hash = s === 'intro' ? '' : s; scrollTo({ top: 0, behavior: 'instant' }); }, [guide]);
  const see = useCallback((s: Scene) => setSeen(x => new Set(x).add(s)), []);
  const guided = !seen.has(scene), props: SceneProps = { go, guided, seen: () => see(scene) }, step = STEPS.indexOf(scene), app = step >= 1;
  const again = () => { setSeen(new Set()); setRound(r => r + 1); go('sheet'); };
  const skip = () => { guide.end(); if (scene === 'sheet') { see('sheet'); go('marks'); } else see(scene); };
  const pause = () => { guide.pause(!paused); setPaused(!paused); };
  useEffect(() => { document.title = step < 0 ? 'Marks platform: a guided prototype' : `${STEP_NAMES[scene]} · Marks platform prototype`; }, [scene, step]);

  return <>
    {step >= 0 && <div className="demo-bar" data-fixed><button className="demo-home" onClick={() => go('intro')}><Logo size={26} /><span>Guided prototype</span></button>
      <ol className="steps" aria-label="Steps">{STEPS.map((s, i) => <li key={s} className={i < step ? 'past' : i === step ? 'now' : ''} aria-current={i === step ? 'step' : undefined}><i />{STEP_NAMES[s]}</li>)}</ol>
      <div className="demo-keys">{guided ? <><button onClick={pause}>{paused ? <Play size={17} /> : <Pause size={17} />}<span>{paused ? 'Play' : 'Pause'}</span></button><button onClick={skip}><SkipForward size={17} /><span>Skip this part</span></button></>
        : <button onClick={again}><Play size={17} /><span>Play the tour again</span></button>}</div></div>}
    {app && <header className="app-head" data-head><div><h1>{COURSE.name}</h1><p className="soft">Section {COURSE.section} · {COURSE.term} · {COURSE.year}<span className="people-count"><Users size={16} aria-hidden />{STUDENTS.length} students</span></p></div>
      <nav className="tabs" aria-label="Course">{([['marks', 'Marksheet', Table2], ['statistics', 'Statistics', BarChart3], ['send', 'Send out emails', Send]] as const).map(([s, name, Icon]) => <button key={s} className={`tab${s === 'send' ? ' cta' : ''}`} data-g={`tab-${s}`} data-fixed aria-current={scene === s ? 'page' : undefined} onClick={() => { if (scene !== s) { see(scene); go(s); } }}><Icon size={19} aria-hidden />{name}</button>)}</nav></header>}
    <main key={`${scene}${round}`} className={`scene scene-${scene}`}>
      {scene === 'intro' && <Intro start={() => { setSeen(new Set()); setRound(r => r + 1); go('sheet'); }} />}
      {scene === 'sheet' && <Sheet {...props} guided />}
      {scene === 'marks' && <Marks {...props} />}
      {scene === 'statistics' && <Statistics {...props} />}
      {scene === 'send' && <SendOut {...props} />}
      {scene === 'done' && <Done again={again} explore={() => { setSeen(new Set(SCENES)); go('marks'); }} />}
    </main>
  </>;
}
