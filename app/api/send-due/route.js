import { createClient } from '@supabase/supabase-js';
import https from 'https';

export async function GET() {
  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const today = new Date().toISOString().slice(0, 10);

  // Find due letters
  const { data: letters, error } = await db.from('letters')
    .select('*')
    .eq('status', 'pending')
    .lte('deliver_on', today);

  if (error || !letters?.length) {
    return Response.json({ sent: 0, message: 'No letters due today' });
  }

  let sent = 0;
  const errors = [];

  for (const letter of letters) {
    try {
      // Send via Resend using native https (IPv4)
      const postData = JSON.stringify({
        from: 'onboarding@resend.dev',
        to: letter.email,
        subject: `Your letter from ${letter.created_at.slice(0,10)}`,
        text: letter.body,
      });

      const options = {
        hostname: 'api.resend.com',
        port: 443,
        path: '/emails',
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
        family: 4,
      };

      await new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => {
            if (res.statusCode >= 400) reject(new Error(data));
            else resolve();
          });
        });
        req.on('error', reject);
        req.write(postData);
        req.end();
      });

      // Mark as sent
      await db.from('letters').update({ status: 'sent' }).eq('id', letter.id);
      sent++;
    } catch (e) {
      errors.push({ id: letter.id, error: String(e) });
    }
  }

  return Response.json({ sent, errors, total: letters.length });
}