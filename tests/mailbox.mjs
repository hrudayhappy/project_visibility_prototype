// A mailbox on this computer for trying the prototype out: npm run mailbox, then open the file it names.
import { writeFileSync } from 'node:fs';
import { SMTPServer } from 'smtp-server';

const file = process.env.MAILBOX_FILE ?? '/tmp/last-mail.eml';
new SMTPServer({ authOptional: true, disabledCommands: ['STARTTLS'], allowInsecureAuth: true, onAuth: (a, s, done) => done(null, { user: a.username }),
  onData(stream, session, done) { const parts = []; stream.on('data', d => parts.push(d)); stream.on('end', () => { writeFileSync(file, Buffer.concat(parts)); console.log('mail to', session.envelope.rcptTo.map(r => r.address).join(), 'saved in', file); done(); }); },
}).listen(2525, () => console.log('mailbox on port 2525'));
