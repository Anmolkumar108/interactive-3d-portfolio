import nodemailer from 'nodemailer';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Vercel Serverless Function: /api/contact
 * Sends visitor inquiries directly to Anmol Kumar's Gmail via SMTP (smtp.gmail.com).
 * Requires GMAIL_USER and GMAIL_APP_PASSWORD environment variables in Vercel Project Settings.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let payload = req.body || {};
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
    }
  }

  const { name, email, subject, message } = payload;
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanSubject = String(subject || '').trim();
  const cleanMessage = String(message || '').trim();

  if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
    return res.status(400).json({ ok: false, error: 'All fields are required.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ ok: false, error: 'Invalid email address.' });
  }

  const gmailUser = String(process.env.GMAIL_USER || 'akanmolbhumihar09@gmail.com').trim();
  const gmailPass = String(process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

  if (!gmailPass) {
    return res.status(503).json({
      ok: false,
      code: 'SMTP_NOT_CONFIGURED',
      error:
        'Gmail SMTP is not configured yet. Add GMAIL_USER and GMAIL_APP_PASSWORD in Vercel Environment Variables.',
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    await transporter.sendMail({
      from: `"FUTUREVERSE Portfolio" <${gmailUser}>`,
      to: gmailUser,
      replyTo: `"${cleanName}" <${cleanEmail}>`,
      subject: `[FUTUREVERSE] ${cleanSubject}`,
      text: `New message from your FUTUREVERSE 3D Portfolio\n\nName: ${cleanName}\nEmail: ${cleanEmail}\nSubject: ${cleanSubject}\n\nMessage:\n${cleanMessage}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #070d1e; color: #e2e8f0; padding: 24px; border-radius: 12px; border: 1px solid #0ea5e9;">
          <h2 style="color: #38bdf8; margin-top: 0;">New Inquiry via FUTUREVERSE Portfolio</h2>
          <p><strong>Name:</strong> ${escapeHtml(cleanName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(cleanSubject)}</p>
          <hr style="border-color: #1e293b; margin: 16px 0;" />
          <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(cleanMessage)}</p>
        </div>
      `,
    });

    return res.status(200).json({ ok: true, message: 'Message delivered to Gmail.' });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      code: 'SMTP_SEND_FAILED',
      error: err?.message || 'Unable to send email via Gmail SMTP.',
    });
  }
}
