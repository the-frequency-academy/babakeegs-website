// babakeegs-mailer: sends booking notifications to Keegan's verified inbox via Cloudflare Email Routing.
// Bindings: send_email named SEB (destination: the verified address). Only reachable through the Pages service binding.
import { EmailMessage } from 'cloudflare:email';

const TO = 'thefrequencyacademy@proton.me';
const FROM = 'bookings@babakeegs.com';

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
    const { subject = 'Booking request', text = '', replyTo } = await request.json();
    const safe = (s) => String(s).replace(/[\r\n]+/g, ' ').replace(/[^\x20-\x7E]/g, '').slice(0, 200);
    const headers = [
      `From: BabaKeegs Bookings <${FROM}>`,
      `To: ${TO}`,
      replyTo && /^[^\s@<>]+@[^\s@<>]+$/.test(replyTo) ? `Reply-To: ${replyTo}` : null,
      `Subject: ${safe(subject)}`,
      `Message-ID: <${crypto.randomUUID()}@babakeegs.com>`,
      `Date: ${new Date().toUTCString()}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=utf-8',
      'Content-Transfer-Encoding: 8bit',
    ].filter(Boolean);
    const raw = headers.join('\r\n') + '\r\n\r\n' + String(text).replace(/\r?\n/g, '\r\n');
    await env.SEB.send(new EmailMessage(FROM, TO, raw));
    return new Response('ok');
  },
};
