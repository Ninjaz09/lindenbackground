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
  const gmailUser = (process.env.GMAIL_USER || process.env.gmail_user || 'lindenmacarangcat@gmail.com').trim();
  const gmailAppPassword = (
    process.env.GMAIL_APP_PASSWORD ||
    process.env.gmail_app_password ||
    ''
  ).replace(/\s+/g, '');
  const recipient = (process.env.CONTACT_TO_EMAIL || process.env.contact_to_email || gmailUser).trim();
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const web3formsKey = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      service: 'portfolio-contact',
      smtpConfigured: Boolean(gmailAppPassword),
      gmailUser,
      recipient,
      hasResendFallback: Boolean(resendApiKey),
      hasWeb3FormsFallback: Boolean(web3formsKey)
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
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

  // 1. Primary: Direct Gmail SMTP via Nodemailer (Port 465 SSL -> fallback Port 587 STARTTLS)
  if (gmailAppPassword) {
    const mailOptions = {
      from: `"Linden Portfolio Contact" <${gmailUser}>`,
      to: recipient,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject,
      text: textBody,
      html: htmlBody
    };

    const smtpConfigs = [
      { host: 'smtp.gmail.com', port: 465, secure: true },
      { host: 'smtp.gmail.com', port: 587, secure: false, requireTLS: true }
    ];

    let lastError = null;
    for (const cfg of smtpConfigs) {
      try {
        const transporter = nodemailer.createTransport({
          ...cfg,
          connectionTimeout: 7000,
          greetingTimeout: 7000,
          socketTimeout: 9000,
          auth: {
            user: gmailUser,
            pass: gmailAppPassword
          }
        });

        await transporter.sendMail(mailOptions);

        return res.status(200).json({
          ok: true,
          delivery: `gmail_smtp_${cfg.port}`,
          message: `Message delivered directly to ${recipient}.`
        });
      } catch (error) {
        lastError = error;
        const errCode = error?.code || '';
        console.error(`Gmail SMTP (${cfg.port}) failed:`, errCode, error?.message || error);
        if (errCode === 'EAUTH') {
          break;
        }
      }
    }

    const finalCode = lastError?.code || 'UNKNOWN';
    const finalRespCode = lastError?.responseCode ? ` (${lastError.responseCode})` : '';
    const userHint =
      finalCode === 'EAUTH'
        ? `Gmail rejected login for ${gmailUser}${finalRespCode}. Verify GMAIL_APP_PASSWORD is a valid 16-character Google App Password with 2-Step Verification enabled (and redeploy Vercel after saving env vars). Send immediately via Gmail Web below:`
        : `Could not reach Gmail SMTP (${finalCode}${finalRespCode}). Meanwhile, send your pre-filled message straight to ${recipient} below:`;

    return res.status(502).json({
      ok: false,
      reason: 'smtp_auth_or_network_error',
      code: finalCode,
      error: userHint
    });
  }

  // 2. Optional API Relay: Resend
  if (resendApiKey) {
    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || 'Portfolio Contact <onboarding@resend.dev>',
          to: [recipient],
          reply_to: email,
          subject,
          text: textBody,
          html: htmlBody
        })
      });

      if (resendRes.ok) {
        return res.status(200).json({
          ok: true,
          delivery: 'resend',
          message: `Message delivered directly to ${recipient}.`
        });
      }
    } catch (error) {
      console.error('Resend relay failed:', error?.message || error);
    }
  }

  // 3. Optional API Relay: Web3Forms (server-side)
  if (web3formsKey) {
    try {
      const w3Res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject,
          from_name: name,
          replyto: email,
          name,
          email,
          organization: organization || 'Not specified',
          topic: safeTopic,
          message
        })
      });

      const w3Data = await w3Res.json().catch(() => ({}));
      if (w3Res.ok && w3Data.success) {
        return res.status(200).json({
          ok: true,
          delivery: 'web3forms',
          message: `Message delivered directly to ${recipient}.`
        });
      }
    } catch (error) {
      console.error('Web3Forms relay failed:', error?.message || error);
    }
  }

  return res.status(200).json({
    ok: false,
    reason: 'smtp_not_configured',
    recipient,
    error: 'Server Gmail relay requires GMAIL_APP_PASSWORD in environment settings. Use one-click Gmail compose below to send immediately.'
  });
}

export default handleContactRequest;
