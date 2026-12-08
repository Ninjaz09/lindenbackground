import nodemailer from 'nodemailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const parseJsonBody = async (req) => {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32768) {
        resolve({});
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
};

export async function handleContactRequest(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use POST.' });
  }

  const body = await parseJsonBody(req);

  // Honeypot spam field
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(200).json({ ok: true, delivery: 'filtered' });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const organization = typeof body.organization === 'string' ? body.organization.trim().slice(0, 120) : '';
  const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 100) : 'Portfolio Inquiry';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ ok: false, error: 'Please enter your name (2–100 characters).' });
  }

  if (!EMAIL_RE.test(email) || email.length > 160) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  if (message.length < 10 || message.length > 3000) {
    return res.status(400).json({ ok: false, error: 'Please enter a message (10–3000 characters).' });
  }

  const gmailUser = (process.env.GMAIL_USER || 'lindenmacarangcat@gmail.com').trim();
  const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  const recipient = (process.env.CONTACT_TO_EMAIL || gmailUser).trim();

  if (gmailAppPassword) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailAppPassword
        }
      });

      const safeTopic = topic || 'Portfolio Inquiry';
      const subject = `[Portfolio] ${safeTopic} — ${name}`;
      const textBody = [
        `New message from your portfolio contact form`,
        `------------------------------------------`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Organization: ${organization || 'Not specified'}`,
        `Topic: ${safeTopic}`,
        ``,
        `Message:`,
        message
      ].join('\n');

      const htmlBody = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #18181b; max-width: 600px; line-height: 1.6;">
          <h2 style="margin: 0 0 12px; font-size: 18px; color: #111827;">New Portfolio Message</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #6b7280; width: 120px;">Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(name)}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Email</td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Organization</td><td style="padding: 6px 0;">${escapeHtml(organization || 'Not specified')}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Topic</td><td style="padding: 6px 0;">${escapeHtml(safeTopic)}</td></tr>
          </table>
          <div style="padding: 14px 16px; background: #f4f4f5; border-radius: 8px; white-space: pre-wrap; font-size: 14px;">${escapeHtml(message)}</div>
        </div>
      `;

      await transporter.sendMail({
        from: `"Linden Portfolio Contact" <${gmailUser}>`,
        to: recipient,
        replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
        subject,
        text: textBody,
        html: htmlBody
      });

      return res.status(200).json({
        ok: true,
        delivery: 'gmail_smtp',
        message: 'Message delivered directly to Linden Andrei Macarangcat.'
      });
    } catch (error) {
      console.error('Gmail SMTP send failed:', error?.message || error);
      return res.status(502).json({
        ok: false,
        fallback: 'formsubmit',
        error: 'Direct SMTP relay is temporarily unavailable. Attempting backup delivery...'
      });
    }
  }

  return res.status(200).json({
    ok: false,
    fallback: 'formsubmit',
    reason: 'smtp_not_configured'
  });
}

export default handleContactRequest;
