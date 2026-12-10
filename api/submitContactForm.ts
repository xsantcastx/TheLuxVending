// Vercel Function: receives the "Check eligibility" form and emails it.
// Replaces the Firebase Cloud Function `submitContactForm` (functions/src/index.ts).
// Env vars (set in Vercel → Project → Settings → Environment Variables):
//   EXCHANGE_EMAIL, EXCHANGE_PASSWORD  Office 365 mailbox that sends the email
//   EMAIL_TO                           where new leads go
import nodemailer from 'nodemailer';

interface ContactFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  businessType?: string;
  message?: string;
  location?: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: Request): Promise<Response> {
  let raw: Record<string, unknown>;
  try {
    raw = await request.json();
  } catch {
    return json({ success: false, error: 'Invalid JSON' }, 400);
  }

  const data: ContactFormData = {
    firstName: clip(raw['firstName'], 100),
    lastName: clip(raw['lastName'], 100),
    email: clip(raw['email'], 200),
    phone: clip(raw['phone'], 40),
    businessType: clip(raw['businessType'], 40),
    message: clip(raw['message'], 4000),
    location: clip(raw['location'], 40),
  };

  if (!data.firstName || !data.lastName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return json({ success: false, error: 'Missing required fields: firstName, lastName, email' }, 400);
  }

  const { EXCHANGE_EMAIL, EXCHANGE_PASSWORD, EMAIL_TO } = process.env;
  if (!EXCHANGE_EMAIL || !EXCHANGE_PASSWORD || !EMAIL_TO) {
    console.error('Contact form: email is not configured (EXCHANGE_EMAIL, EXCHANGE_PASSWORD, EMAIL_TO).');
    return json({ success: false, error: 'Email is not configured' }, 500);
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.office365.com',
      port: 587,
      secure: false, // STARTTLS
      auth: { user: EXCHANGE_EMAIL, pass: EXCHANGE_PASSWORD },
    });

    await transporter.sendMail({
      from: EXCHANGE_EMAIL,
      to: EMAIL_TO,
      replyTo: data.email,
      subject: `New ${data.location ? data.location + ' ' : ''}lead: ${data.firstName} ${data.lastName}`.replace(/[\r\n]/g, ' '),
      html: `
        <p><strong>Area:</strong> ${esc(data.location) || '—'}</p>
        <p><strong>Name:</strong> ${esc(data.firstName)} ${esc(data.lastName)}</p>
        <p><strong>Email:</strong> ${esc(data.email)}</p>
        <p><strong>Phone:</strong> ${esc(data.phone) || '—'}</p>
        <p><strong>Business:</strong> ${esc(data.businessType) || '—'}</p>
        <p><strong>Message:</strong><br/>${esc(data.message).replace(/\n/g, '<br/>') || '—'}</p>
      `,
    });

    console.log('Contact form sent for', data.email);
    return json({ success: true, message: 'Form submitted successfully' });
  } catch (err) {
    console.error('Contact form: sending failed', err);
    return json({ success: false, error: 'Could not send' }, 502);
  }
}
