// Vercel Function: receives the "Check eligibility" form and emails it through Brevo.
// Env vars (set in Vercel → Project → Settings → Environment Variables):
//   BREVO_API_KEY  Brevo → SMTP & API → API keys
//   EMAIL_FROM     sender, an address on the domain authenticated in Brevo (theluxvending.com)
//   EMAIL_TO       where new leads go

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

  const { BREVO_API_KEY, EMAIL_FROM, EMAIL_TO } = process.env;
  if (!BREVO_API_KEY || !EMAIL_FROM || !EMAIL_TO) {
    console.error('Contact form: email is not configured (BREVO_API_KEY, EMAIL_FROM, EMAIL_TO).');
    return json({ success: false, error: 'Email is not configured' }, 500);
  }

  const name = `${data.firstName} ${data.lastName}`;
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: EMAIL_FROM, name: 'TheLuxVending website' },
      to: EMAIL_TO.split(',').map((e) => ({ email: e.trim() })).filter((e) => e.email),
      replyTo: { email: data.email, name },
      subject: `New ${data.location ? data.location + ' ' : ''}lead: ${name}`.replace(/[\r\n]/g, ' '),
      htmlContent: `
        <p><strong>Area:</strong> ${esc(data.location) || '—'}</p>
        <p><strong>Name:</strong> ${esc(name)}</p>
        <p><strong>Email:</strong> ${esc(data.email)}</p>
        <p><strong>Phone:</strong> ${esc(data.phone) || '—'}</p>
        <p><strong>Business:</strong> ${esc(data.businessType) || '—'}</p>
        <p><strong>Message:</strong><br/>${esc(data.message).replace(/\n/g, '<br/>') || '—'}</p>
      `,
    }),
  }).catch((err) => {
    console.error('Contact form: could not reach Brevo', err);
    return null;
  });

  if (!res || !res.ok) {
    console.error('Contact form: Brevo refused the email', res?.status, res ? await res.text() : '');
    return json({ success: false, error: 'Could not send' }, 502);
  }

  console.log('Contact form sent for', data.email);
  return json({ success: true, message: 'Form submitted successfully' });
}
