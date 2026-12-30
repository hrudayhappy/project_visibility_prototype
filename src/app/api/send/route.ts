import nodemailer, { type Transporter } from 'nodemailer';
import { FEATURED } from '@/lib/data';
import { quizMail } from '@/lib/mail';

export const runtime = 'nodejs';
export const maxDuration = 30;

const { MAIL_USER, MAIL_PASSWORD, MAIL_HOST = 'smtp.gmail.com', MAIL_PORT = '465' } = process.env;
const keep = globalThis as unknown as { mail?: Transporter; hits?: Map<string, number[]> };
const HOUR = 3_600_000;

/** A judge may ask for the mail a few times, and a whole campus can share one address, so the limits are loose. They only stop a flood. */
function tooMany(key: string, most: number) {
  const hits = (keep.hits ??= new Map<string, number[]>()), now = Date.now(), recent = (hits.get(key) ?? []).filter(t => now - t < HOUR);
  if (hits.size > 5000) hits.clear();
  hits.set(key, [...recent, now]);
  return recent.length >= most;
}
const no = (error: string, status: number) => Response.json({ error }, { status });

/** Sends one fixed sample mail. Nothing the visitor types ends up in it, and the address is not kept. */
export async function POST(req: Request) {
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return no('This only works from the prototype itself.', 403);
  const body = await req.json().catch(() => null) as { email?: unknown; website?: unknown } | null, email = String(body?.email ?? '').trim();
  if (body?.website) return Response.json({ ok: true }); // Only a robot fills in a field that nobody can see.
  if (email.length > 254 || !/^[^\s@<>(),;:"]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(email)) return no('That does not look like an email address. Check it and try again.', 400);
  if (!MAIL_USER || !MAIL_PASSWORD) return no('The sending mailbox is not connected yet, so nothing went out.', 503);
  if (tooMany(`to:${email.toLowerCase()}`, 5) || tooMany(`ip:${req.headers.get('x-forwarded-for')?.split(',')[0] ?? ''}`, 80)) return no('That is a lot of mails for one hour. Please try again a little later.', 429);

  const local = MAIL_HOST === 'localhost', port = Number(MAIL_PORT);
  keep.mail ??= nodemailer.createTransport({
    host: MAIL_HOST, port, secure: port === 465, requireTLS: port !== 465 && !local, ignoreTLS: local,
    // Google shows app passwords in groups of four, and they are often pasted with the spaces.
    auth: { user: MAIL_USER.trim(), pass: MAIL_PASSWORD.replace(/\s+/g, '') }, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000,
  });
  try {
    await keep.mail.sendMail({ from: { name: 'Marks platform prototype', address: MAIL_USER.trim() }, to: email, ...quizMail(FEATURED, true) });
    return Response.json({ ok: true });
  } catch (e) {
    const x = e as { code?: string; responseCode?: number; message?: string };
    console.error('Sending failed', x.code, x.responseCode);
    if (x.code === 'EENVELOPE' || x.responseCode === 550 || x.responseCode === 553) return no('The mail server refused that address. Check it and try again.', 400);
    return no('The mail could not be sent just now. Please try again in a minute.', 502);
  }
}
