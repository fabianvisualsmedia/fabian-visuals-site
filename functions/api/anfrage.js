/**
 * Kontaktformular → zwei Mails über Resend.
 *   1. Anfrage an Fabian (kontakt@fabianvisuals.de), "Antworten" geht direkt an den Kunden
 *   2. Bestätigung an den Kunden im Fabian-Visuals-Design
 *
 * Cloudflare Pages → Settings → Variables and Secrets:
 *   RESEND_API_KEY    (Secret, Pflicht)   Resend-Schlüssel mit "Sending access"
 *   TURNSTILE_SECRET  (Secret)            Spamschutz. Ohne gültige Prüfung geht nur die Mail an Fabian raus,
 *                                         keine Bestätigung an fremde Adressen (Schutz vor Missbrauch).
 */

const TO = 'kontakt@fabianvisuals.de';
const FROM_SITE = 'Fabian Visuals Website <anfrage@fabianvisuals.de>';
const FROM_FABIAN = 'Fabian Visuals <kontakt@fabianvisuals.de>';
const SITE = 'https://fabianvisuals.de';
const CAL = 'https://cal.com/fabian-visuals-irtsyn/erstgespraech';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl2br = (s) => esc(s).replace(/\r?\n/g, '<br>');
const clip = (s, n) => String(s ?? '').trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  let f;
  try { f = await request.formData(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }

  // Honeypot: echte Menschen sehen das Feld nicht
  if (clip(f.get('website'), 200)) return json({ ok: true });

  const d = {
    name: clip(f.get('name'), 120),
    email: clip(f.get('email'), 200),
    message: clip(f.get('message'), 5000),
    leistung: f.getAll('leistung').map((x) => clip(x, 60)).filter(Boolean).join(', '),
    budget: clip(f.get('budget'), 60),
    page: clip(f.get('page'), 200),
  };
  if (!d.name || !d.message || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(d.email)) {
    return json({ ok: false, error: 'invalid' }, 400);
  }
  if (!env.RESEND_API_KEY) return json({ ok: false, error: 'not_configured' }, 503);

  // Spamschutz (Turnstile): nur geprüfte Menschen bekommen eine Bestätigungsmail.
  // Schlägt die Prüfung fehl (z. B. Werbeblocker), kommt die Anfrage trotzdem bei Fabian an.
  let human = false;
  const token = f.get('cf-turnstile-response');
  if (env.TURNSTILE_SECRET && token) {
    const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: request.headers.get('CF-Connecting-IP') || '' }),
    }).then((r) => r.json()).catch(() => ({}));
    human = !!v.success;
  }

  const first = d.name.split(/\s+/)[0];
  const mails = [{
    from: FROM_SITE,
    to: [TO],
    reply_to: `${d.name.replace(/[<>",]/g, '')} <${d.email}>`,
    subject: `Neue Anfrage${d.leistung ? ': ' + d.leistung : ''} · ${d.name}`,
    html: mailFabian(d),
    text: `Neue Anfrage über fabianvisuals.de\n\nName: ${d.name}\nE-Mail: ${d.email}\nLeistung: ${d.leistung || '–'}\nBudget: ${d.budget || '–'}\n\n${d.message}`,
  }];
  if (human) {
    mails.push({
      from: FROM_FABIAN,
      to: [d.email],
      reply_to: TO,
      subject: 'Danke für deine Anfrage · Fabian Visuals',
      html: mailKunde(d, first),
      text: `Hi ${first},\n\ndanke für deine Anfrage! Sie ist bei mir angekommen. Ich schaue sie mir persönlich an und melde mich innerhalb von 48 Stunden bei dir.\n\nLieber direkt sprechen? Hier kannst du dir ein kostenloses 15-Min-Erstgespräch buchen: ${CAL}\n\nLiebe Grüße\nFabian Scholl\nFabian Visuals · ${SITE}`,
    });
  }

  const res = await fetch('https://api.resend.com/emails/batch', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(mails),
  });
  if (!res.ok) {
    console.log('resend', res.status, await res.text());
    return json({ ok: false, error: 'send_failed' }, 502);
  }
  return json({ ok: true, confirm: human });
}

export const onRequest = () => json({ ok: false, error: 'method' }, 405);

/* ---------------- Mail-Bausteine ---------------- */

const FONT = "Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";

function shell(inner, pre) {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Fabian Visuals</title></head>
<body style="margin:0;padding:0;background:#f2f2f2;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f2f2f2" style="background:#f2f2f2;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;width:100%;max-width:600px;font-family:${FONT};color:#111111;">
<tr><td style="padding:24px 32px 20px 32px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td align="left" valign="middle"><a href="${SITE}" style="text-decoration:none;"><img src="${SITE}/mail/img/logo.png" width="150" alt="Fabian.Visuals" style="display:block;border:0;width:150px;height:auto;"></a></td>
    <td align="right" valign="middle" style="font-size:10px;letter-spacing:2px;color:#999999;text-transform:uppercase;">Foto &middot; Video &middot; Bonn</td>
  </tr></table>
</td></tr>
<tr><td style="padding:0 32px;"><div style="border-top:1px solid #111111;font-size:0;line-height:0;">&nbsp;</div></td></tr>
${inner}
<tr><td style="padding:0 32px;"><div style="border-top:1px solid #111111;font-size:0;line-height:0;">&nbsp;</div></td></tr>
<tr><td style="padding:22px 32px 0 32px;font-size:12px;color:#999999;">
  <a href="mailto:${TO}" style="color:#999999;text-decoration:none;">${TO}</a> &nbsp;&middot;&nbsp;
  <a href="https://instagram.com/Fabian.Visuals" style="color:#999999;text-decoration:none;">Instagram</a> &nbsp;&middot;&nbsp;
  <a href="${SITE}" style="color:#999999;text-decoration:none;">fabianvisuals.de</a>
</td></tr>
<tr><td style="padding:12px 32px 32px 32px;font-size:10px;line-height:1.6;color:#aaaaaa;">
  Fabian Visuals &middot; Inh. Fabian Scholl &middot; Röhfeldstraße&nbsp;57 &middot; 53227&nbsp;Bonn<br>
  <a href="${SITE}/impressum" style="color:#aaaaaa;text-decoration:none;">Impressum</a> &nbsp;&middot;&nbsp;
  <a href="${SITE}/datenschutz" style="color:#aaaaaa;text-decoration:none;">Datenschutz</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

function rows(d) {
  const r = (k, v) => v ? `<tr>
    <td valign="top" style="padding:14px 0;border-bottom:1px solid #e5e5e5;width:120px;font-size:10px;letter-spacing:2px;color:#999999;text-transform:uppercase;">${k}</td>
    <td valign="top" style="padding:14px 0;border-bottom:1px solid #e5e5e5;font-size:15px;line-height:1.55;color:#111111;">${v}</td></tr>` : '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e5e5e5;">
    ${r('Leistung', esc(d.leistung))}${r('Budget', esc(d.budget))}${r('Nachricht', nl2br(d.message))}</table>`;
}

function button(href, label, dark) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td bgcolor="${dark ? '#111111' : '#ffffff'}" style="border:1.5px solid #111111;border-radius:999px;background:${dark ? '#111111' : '#ffffff'};">
      <a href="${href}" style="display:inline-block;padding:13px 28px;font-size:14px;color:${dark ? '#ffffff' : '#111111'};text-decoration:none;font-family:${FONT};">${label}</a>
    </td></tr></table>`;
}

function mailKunde(d, first) {
  return shell(`
<tr><td style="padding:40px 32px 0 32px;">
  <p style="margin:0 0 14px 0;font-size:10px;letter-spacing:2px;color:#999999;text-transform:uppercase;"><span style="color:#ff2a1f;">&#9679;</span>&nbsp; Anfrage erhalten</p>
  <p style="margin:0;font-size:34px;line-height:1.12;color:#111111;letter-spacing:-0.5px;">Danke, ${esc(first)}.<br><em style="font-family:${SERIF};font-style:italic;">Ich melde mich bei dir.</em></p>
</td></tr>
<tr><td style="padding:26px 32px 0 32px;font-size:15px;line-height:1.65;color:#333333;">
  <p style="margin:0 0 16px 0;">deine Anfrage ist bei mir angekommen. Ich schaue sie mir persönlich an und melde mich <strong style="color:#111111;font-weight:600;">innerhalb von 48&nbsp;Stunden</strong> bei dir, meistens geht es schneller.</p>
  <p style="margin:0;">Hier nochmal deine Angaben im Überblick:</p>
</td></tr>
<tr><td style="padding:22px 32px 0 32px;">${rows(d)}</td></tr>
<tr><td style="padding:40px 32px 0 32px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#111111" style="background:#111111;border-radius:16px;"><tr><td style="padding:28px 28px 30px 28px;">
    <p style="margin:0 0 10px 0;font-size:10px;letter-spacing:2px;color:#8a8a8a;text-transform:uppercase;">Keine Lust zu warten?</p>
    <p style="margin:0 0 22px 0;font-size:24px;line-height:1.2;color:#ffffff;">Buch dir direkt ein <em style="font-family:${SERIF};font-style:italic;">Erstgespräch.</em></p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#ffffff" style="border-radius:999px;background:#ffffff;">
      <a href="${CAL}" style="display:inline-block;padding:13px 26px;font-size:14px;color:#111111;text-decoration:none;font-family:${FONT};">15 Min &middot; Termin wählen &rarr;</a>
    </td></tr></table>
    <p style="margin:16px 0 0 0;font-size:12px;color:#8a8a8a;">Täglich 16–23 Uhr &middot; per Google Meet &middot; kostenlos</p>
  </td></tr></table>
</td></tr>
<tr><td style="padding:44px 32px 16px 32px;font-size:10px;letter-spacing:2px;color:#999999;text-transform:uppercase;" align="center">Vertrauen mir bereits</td></tr>
<tr><td style="padding:0 16px;"><img src="${SITE}/mail/img/kunden.png" width="568" alt="EDEKA · HYROX · ZAVES · Stadtclean · One Studio · Heizungsfuchs24" style="display:block;border:0;width:100%;max-width:568px;height:auto;"></td></tr>
<tr><td align="center" style="padding:40px 32px 0 32px;">${button(SITE + '/#work', 'Projekte ansehen &rarr;')}</td></tr>
<tr><td style="padding:40px 32px 36px 32px;font-size:15px;line-height:1.65;color:#333333;">
  Bis bald<br><strong style="color:#111111;font-weight:600;">Fabian Scholl</strong><br>
  <span style="font-size:12px;color:#999999;">Foto- &amp; Videograf, Fabian Visuals</span>
</td></tr>`, `Deine Anfrage ist angekommen. Ich melde mich innerhalb von 48 Stunden.`);
}

function mailFabian(d) {
  const when = new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' });
  return shell(`
<tr><td style="padding:36px 32px 0 32px;">
  <p style="margin:0 0 14px 0;font-size:10px;letter-spacing:2px;color:#999999;text-transform:uppercase;"><span style="color:#ff2a1f;">&#9679;</span>&nbsp; Neue Anfrage &middot; ${esc(when)}</p>
  <p style="margin:0;font-size:34px;line-height:1.12;color:#111111;letter-spacing:-0.5px;">${esc(d.name)}</p>
  <p style="margin:8px 0 0 0;font-size:15px;"><a href="mailto:${esc(d.email)}" style="color:#111111;">${esc(d.email)}</a></p>
</td></tr>
<tr><td style="padding:26px 32px 0 32px;">${rows(d)}</td></tr>
<tr><td style="padding:30px 32px 0 32px;">${button('mailto:' + esc(d.email) + '?subject=' + encodeURIComponent('Re: Deine Anfrage bei Fabian Visuals'), 'Antworten &rarr;', true)}</td></tr>
<tr><td style="padding:14px 32px 36px 32px;font-size:12px;color:#999999;">Oder einfach in deinem Mailprogramm auf &bdquo;Antworten&ldquo; tippen, die Antwort geht direkt an ${esc(first(d.name))}.${d.page ? `<br>Gesendet von: ${esc(d.page)}` : ''}</td></tr>`, `${d.name}: ${d.message.slice(0, 90)}`);
}

function first(n) { return n.split(/\s+/)[0]; }
