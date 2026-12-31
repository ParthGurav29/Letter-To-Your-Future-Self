import nodemailer from 'nodemailer';
import https from 'https';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY;
const GMAIL_USER = process.env.GMAIL_USER;      // your Gmail: 337.parth.gurav@gmail.com
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD; // 16-char App Password

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
});

function supabaseRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, SUPABASE_URL);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname + url.search,
      method,
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      family: 4,
    };
    if (body) options.headers['Content-Length'] = Buffer.byteLength(body);
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 400) reject(new Error(data));
        else resolve(JSON.parse(data));
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

export async function GET() {
  const today = new Date().toISOString().slice(0, 10);

  // Find due letters
  const letters = await supabaseRequest('GET', 
    `/rest/v1/letters?select=*&status=eq.pending&deliver_on=lte.${today}`);

  if (!letters?.length) {
    return Response.json({ sent: 0, message: 'No letters due today', today });
  }

  let sent = 0;
  const errors = [];

  for (const letter of letters) {
    try {
      await transporter.sendMail({
        from: `"Future Self" <${GMAIL_USER}>`,
        to: letter.email,
        subject: `Your letter from ${letter.created_at.slice(0,10)}`,
        text: letter.body,
      });

      // Mark as sent
      await supabaseRequest('PATCH', 
        `/rest/v1/letters?id=eq.${letter.id}`, 
        JSON.stringify({ status: 'sent' }));
      
      sent++;
    } catch (e) {
      errors.push({ id: letter.id, error: String(e) });
    }
  }

  return Response.json({ sent, errors, total: letters.length, today });
}