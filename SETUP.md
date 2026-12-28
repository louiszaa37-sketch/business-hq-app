# Setup
1. Supabl in the Sase: create a project, run schema.sqQL editor, put the URL and anon key in config.js.
2. Vercel: upload this folder (or push to GitHub and import it).
3. Open the site, create your account, copy your user ID from Supabase > Authentication > Users.
4. Add these environment variables in Vercel, then redeploy:
   - SUPABASE_URL, SUPABASE_SERVICE_KEY (secret), OWNER_ID
   - Email: RESEND_KEY, MAIL_FROM (needs a verified domain to email customers)
   - AI: ANTHROPIC_API_KEY (paid per use)
   - WhatsApp: WA_VERIFY (any secret word you choose), WA_APP_SECRET
5. WhatsApp: in Meta for Developers, set the webhook to https://YOUR-SITE/api/whatsapp with the same word, and subscribe to "messages".

Limits: email, AI and WhatsApp serve the one OWNER_ID account. Two devices editing at once: the last save wins. Add spam protection to the lead form before heavy use.

## More connections (optional)
- Zapier or Make: create a "catch webhook" trigger, set HOOK_URL to its address, then send records on to Sheets, Slack, your accounting tool and so on.
- Calendar: copy the link in Settings into Google Calendar ("From URL") or Apple Calendar (new subscription). Updates can take hours to show.
- Telegram: make a bot with @BotFather, set TG_TOKEN and TG_CHAT (your chat ID).
- Payment link: paste your provider's link in Settings. It is added to reminders.
- Already ran the old schema.sql? Run: alter table workspaces add column cal_key uuid not null unique default gen_random_uuid();

## Install as an app (after the site is live)
- Android (Chrome): menu > Install app.
- iPhone (Safari): Share > Add to Home Screen.
- Windows or Mac (Chrome or Edge): install icon in the address bar.
