import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSE, FEATURED, STUDENTS, addressOf } from '../src/lib/data.ts';
import { COMPONENTS, lowest, ranking, scaled, stats, component, total } from '../src/lib/engine.ts';
import { quizMail } from '../src/lib/mail.ts';

const quiz = STUDENTS.map(s => s.quiz);

test('the class list is complete, and every roll number is there once', () => {
  assert.equal(STUDENTS.length, 67); assert.equal(new Set(STUDENTS.map(s => s.roll)).size, 67); assert.ok(COURSE.name);
});
test('email addresses follow the roll number, and a repeater loses the R', () => {
  assert.equal(addressOf('PGP/42/921'), 'pgp42921@iiml.ac.in'); assert.equal(addressOf('PGP/41/901R'), 'pgp41901@iiml.ac.in'); assert.equal(addressOf('ABM/23/901'), 'abm23901@iiml.ac.in');
});
test('an absent student is out of the class figures', () => {
  const s = stats([10, 'AB', 14])!; assert.equal(s.n, 2); assert.equal(s.mean, 12); assert.equal(s.min, 10); assert.equal(s.max, 14); assert.equal(s.sd, 2);
  assert.equal(stats(quiz)!.n, 66);
});
test('an absent student earns 0 in the total, and marks are scaled by weightage', () => {
  const away = STUDENTS.find(s => s.quiz === 'AB')!; assert.equal(total(away, ['project', 'quiz', 'mid']), away.project + away.mid);
  assert.equal(scaled(8, component('cp')), 4); assert.equal(COMPONENTS.reduce((s, c) => s + c.weight, 0), 70);
});
test('equal marks share a rank, and ties at the cut are all listed', () => {
  const order = ranking(s => s.quiz); assert.equal(order.length, 66);
  for (let i = 1; i < order.length; i++) { const x = order[i - 1], y = order[i]; assert.ok(x.value >= y.value); assert.equal(y.rank, x.value === y.value ? x.rank : i + 1); }
  const low = lowest(order, 10), cut = Math.max(...low.map(e => e.value)); assert.ok(low.length >= 7);
  assert.equal(low.length, order.filter(e => e.value <= cut).length);
});
test('the mail carries this student’s quiz mark and nobody else’s name or roll number', () => {
  const m = quizMail(FEATURED); assert.ok(m.html.includes(String(FEATURED.quiz)) && m.text.includes(String(FEATURED.quiz)));
  for (const s of STUDENTS) if (s !== FEATURED) assert.ok(!m.html.includes(s.name) && !m.html.includes(s.roll) && !m.text.includes(s.name), s.name);
});
