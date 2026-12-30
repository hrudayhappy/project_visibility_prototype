// The mail each student receives. The page previews it and the server sends it, both from this
// one function. Tables and inline styles only, so it looks the same with pictures switched off.
import { COURSE, STUDENTS, type Student } from './data.ts';
import { bins, component, fmt, fmtMark, isNum, plural, round, stats } from './engine.ts';

const ink = '#141414', soft = '#5c5c5c', line = '#e4e4e4', pale = '#dcdcdc', well = '#f5f5f5', orange = '#ff6b1a', wash = '#fff1e8';
const font = "font-family:Figtree,'Segoe UI',Helvetica,Arial,sans-serif";
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export interface Mail { subject: string; html: string; text: string }
const quiz = component('quiz'), values = STUDENTS.map(s => s.quiz).filter(isNum), figures = stats(values), spread = bins(values, quiz.max);

/** Where the student stands, in words. It must be right without the picture. */
export function place(me: number) {
  const below = values.filter(v => v < me - 1e-6).length, level = values.filter(v => Math.abs(v - me) < 1e-6).length - 1, gap = round(me - figures.mean);
  // The lowest in the class is not told so in words. The figures below say it plainly enough.
  const first = below ? `You scored higher than <b>${below} of the ${figures.n - 1} others</b> in Section ${COURSE.section}${level ? `, and ${plural(level, 'other has', 'others have')} the same score` : ''}. ` : '';
  return `${first}You are ${fmt(Math.abs(gap))} ${gap >= 0 ? 'above' : 'below'} the mean.`;
}

function picture(me: number | null) {
  const top = Math.max(...spread.counts), mine = me == null ? -1 : spread.at(me), avg = spread.at(figures.mean), width = (100 / spread.counts.length).toFixed(3);
  const row = (cell: (n: number, i: number) => string, style: string) => `<tr>${spread.counts.map((n, i) => `<td width="${width}%" style="padding:0 3px;text-align:center;${style}">${cell(n, i)}</td>`).join('')}</tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-collapse:collapse;${font}">
${row((n, i) => `${i === mine ? `<div style="margin:0 -8px 6px;background:${ink};color:#ffffff;font-size:13px;line-height:26px;font-weight:700;border-radius:13px">You</div>` : ''}<div style="font-size:13px;line-height:20px;color:${i === mine ? ink : soft};${i === mine ? 'font-weight:700' : ''}">${n || '&nbsp;'}</div><div style="height:${n ? Math.max(8, Math.round(n / top * 130)) : 2}px;background:${i === mine ? orange : n ? pale : line};border-radius:${n ? '8px 8px 0 0' : '0'};font-size:0;line-height:0">&nbsp;</div>`, 'vertical-align:bottom')}
${row((_, i) => fmt(spread.from + i * spread.step), `border-top:1px solid ${soft};font-size:13px;line-height:24px;color:${soft}`)}
${row((_, i) => (i === avg ? '<div style="margin:0 -14px">&#9650;<br>mean</div>' : '&nbsp;'), `font-size:12px;line-height:14px;color:${ink};height:32px;vertical-align:top`)}
</table>
<p style="margin:6px 0 22px;font-size:13px;line-height:1.5;color:${soft}">How many students scored in each range. Each bar covers ${plural(spread.step, 'mark')}, starting from the number under it.</p>`;
}

const tiles = () => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-collapse:separate;border-spacing:6px 0;margin:0 0 4px"><tr>${
  ([['Mean', fmt(figures.mean)], ['Median', fmtMark(figures.median)], ['Std. dev.', fmt(figures.sd)], ['Highest', fmtMark(figures.max)], ['Lowest', fmtMark(figures.min)]] as const)
    .map(([k, v]) => `<td style="background:${well};border-radius:12px;padding:12px 2px;text-align:center;font-size:12px;line-height:1.5;color:${soft}">${k}<br><b style="font-size:16px;letter-spacing:-.2px;color:${ink}">${v}</b></td>`).join('')}</tr></table>`;

/** `sample` adds a line on top that says what this is, for the copy a visitor sends to themselves. */
export function quizMail(s: Student, sample = false): Mail {
  const p = (html: string, style = '') => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:${ink};${style}">${html}</p>`, me = s.quiz, name = esc(s.name);
  const title = `Section ${COURSE.section} · ${esc(s.roll)}`, note = `This is a sample from the marks platform prototype. ${name} is a made-up student.`, close = 'This mail shows your marks only. Nobody else in the class can see them.';
  const lead = isNum(me)
    ? `<div style="margin:0 0 14px;color:${ink}"><span style="font-size:56px;line-height:1;font-weight:600;letter-spacing:-1.5px">${fmtMark(me)}</span> <span style="font-size:18px;color:${soft}">out of ${quiz.max}</span></div>${p(place(me), 'margin-bottom:22px')}`
    : `<div style="margin:0 0 14px;font-size:44px;line-height:1.1;font-weight:600;color:${ink}">Absent</div>${p('You are recorded as absent for this quiz, so it earns no marks in your total. An absence is not part of the class figures below.', 'margin-bottom:22px')}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(quiz.name)}</title></head><body style="margin:0;padding:0;background:#ececec">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ececec"><tr><td align="center" style="padding:16px 8px">
${sample ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;${font}"><tr><td style="background:${wash};border-radius:14px;padding:12px 18px;font-size:14px;line-height:1.5;color:${ink}">${note}</td></tr><tr><td style="height:10px;font-size:0;line-height:0">&nbsp;</td></tr></table>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;${font};color:${ink}">
<tr><td style="background:${ink};border-radius:20px 20px 0 0;padding:24px 26px;color:#ffffff"><div style="font-size:14px;line-height:1.5;color:#d6d6d6">${esc(COURSE.name)}</div><div style="font-size:28px;line-height:1.25;font-weight:600">Your ${esc(quiz.name)} mark</div><div style="font-size:14px;line-height:1.6;color:#d6d6d6">${title}</div></td></tr>
<tr><td style="padding:24px 26px 26px">${p(`Dear ${name},`)}${lead}${picture(isNum(me) ? me : null)}
${p(`<b>Section ${COURSE.section}, ${plural(figures.n, 'student')} marked</b>`, 'margin-bottom:10px')}<div style="margin:0 -6px 22px">${tiles()}</div>
<p style="margin:0;padding-top:16px;border-top:1px solid ${line};font-size:13px;line-height:1.55;color:${soft}">${close}</p></td></tr></table></td></tr></table></body></html>`;
  const words = [
    ...(sample ? [note] : []), `Dear ${s.name},`,
    isNum(me) ? `Your ${quiz.name} mark is ${fmtMark(me)} out of ${quiz.max}. ${place(me).replace(/<[^>]+>/g, '')}` : 'You are recorded as absent for this quiz, so it earns no marks in your total.',
    `Section ${COURSE.section}, ${plural(figures.n, 'student')} marked. Mean ${fmt(figures.mean)}, median ${fmtMark(figures.median)}, standard deviation ${fmt(figures.sd)}, highest ${fmtMark(figures.max)}, lowest ${fmtMark(figures.min)}.`, close,
  ];
  return { subject: `${COURSE.name}: your ${quiz.name} mark`, html, text: words.join('\n\n') };
}
