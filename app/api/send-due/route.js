import https from 'https';

export const dynamic = 'force-dynamic';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY;
const RESEND_KEY = process.env.RESEND_API_KEY;

function letterHtml(letter) {
  const safe = letter.body.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/\r?\n/g, '<br>');
  return `<div style="background:#a9c6c9;padding:24px">
  <div style="max-width:520px;margin:auto;background:#fbf1d9;padding:28px;
    border-top:8px dashed #b3362f;font:17px/1.7 Georgia,serif;color:#2f4a6d">
    <p>Written on ${letter.created_at.slice(0, 10)}</p>
    <div>${safe}</div>
    <p style="text-align:right">From your past self</p>
  </div></div>`;
}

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
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'If-None-Match': '*',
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

function resendEmail(to, subject, text, html) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      from: 'letters@lettertofutureself.xyz',
      to,
      subject,
      text,
      html,
    });
    const options = {
      hostname: 'api.resend.com',
      port: 443,
      path: '/emails',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
      family: 4,
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 400) reject(new Error(data));
        else resolve(JSON.parse(data));
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const today = new Date().toISOString().slice(0, 10);

  // Find due letters
  const letters = await supabaseRequest('GET', 
    `/rest/v1/letters?select=*&status=eq.pending&deliver_on=lte.${today}`);

  console.log(`[send-due] Found ${letters?.length || 0} pending letters for ${today}`);

  if (!letters?.length) {
    return Response.json({ sent: 0, message: 'No letters due today', today });
  }

  let sent = 0;
  const errors = [];

  for (const letter of letters) {
    try {
      await resendEmail(
        letter.email,
        `Your letter from ${letter.created_at.slice(0,10)}`,
        letter.body,
        letterHtml(letter)
      );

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