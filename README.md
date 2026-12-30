# Marks platform: guided prototype

A two-minute, self-playing prototype of a platform that lets professors share marks privately. It keeps the results sheet professors already fill in, and turns it into one private email per student.

The visitor is guided through four steps: upload the sheet, look at the marksheet, look at the statistics, send out the emails. At the end they can have the same email a student gets sent to their own inbox.

Every student, professor, roll number and mark in it is made up. There is no database, and nothing a visitor types is stored.

## Put it online

1. Import this repository into Vercel. No build settings are needed.
2. Under Settings > Environment Variables, add:
   - `MAIL_USER`: the Gmail address the mails go out from.
   - `MAIL_PASSWORD`: a Gmail app password for it (Google Account > Security > 2-Step Verification > App passwords).
3. Redeploy, so that the two variables are picked up.

Without the variables everything works except the email at the end, which says that sending is not set up yet. Every push to `main` goes online by itself.

## Run it on a computer

```
npm install
npm run dev
```

To try the email without a real mailbox, run `npm run mailbox` in a second terminal, and start the site with `MAIL_USER=proto@example.com MAIL_PASSWORD=x MAIL_HOST=localhost MAIL_PORT=2525 npm run dev`.

Checks: `npm test`, `npm run typecheck`, `npm run lint`. Adding `?speed=4` to the address plays the tour four times as fast.

## Where things are

- `src/lib/data.ts`: the made-up class.
- `src/lib/engine.ts`: totals, statistics, ranking.
- `src/lib/mail.ts`: the student's email, used both for the preview and for the real one.
- `src/components/guide.tsx`: the guide that lights things up, talks, clicks and types.
- `src/components/scene-*.tsx`: one file per screen, with its script at the top.
- `src/app/api/send/route.ts`: sends the visitor their copy, with limits per address and per visitor.
