import nodemailer from 'nodemailer';

// Optional: fill the SMTP_ values in .env to get an email for every inquiry.
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, LEADS_TO } = process.env;
const transport = SMTP_HOST && LEADS_TO && nodemailer.createTransport({
  host: SMTP_HOST, port: Number(SMTP_PORT) || 587, secure: Number(SMTP_PORT) === 465, auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
});

export async function notifyLead(l) {
  if (!transport) return;
  await transport.sendMail({
    from: SMTP_USER, to: LEADS_TO, replyTo: l.email,
    subject: `New ${l.intent} request from ${l.name.replace(/[\r\n]+/g, ' ')}`,
    text: [`Name: ${l.name}`, `Email: ${l.email}`, `Phone: ${l.phone || '-'}`, `Company: ${l.company || '-'}`, `Service: ${l.service || '-'}`, `Preferred time: ${l.preferredTime || '-'}`, '', l.message, '', `Sent from: ${l.source.page}`, `Campaign: ${l.source.utm || '-'}`].join('\n'),
  });
}
