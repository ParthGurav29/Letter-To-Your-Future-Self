import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

export async function POST(request) {
  const { email, body, deliverOn } = await request.json().catch(() => ({}));
  const today = new Date().toISOString().slice(0, 10);
  const max = new Date();
  max.setFullYear(max.getFullYear() + 5);

  if (!/^\S+@\S+\.\S+$/.test(email || '') ||
      typeof body !== 'string' || !body.trim() || body.length > 10000 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(deliverOn || '') ||
      deliverOn < today || deliverOn > max.toISOString().slice(0, 10)) {
    return Response.json(
      { error: 'Check your email, letter and date (today to 5 years).' },
      { status: 400 });
  }

  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const { data, error } = await db.from('letters')
    .insert({ email, body, deliver_on: deliverOn, status: 'unverified' })
    .select('id').single();

  if (error) {
    return Response.json({ error: 'Could not save. Try again.' }, { status: 500 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error: mailError } = await resend.emails.send({
    from: 'letters@lettertofutureself.xyz',
    to: email,
    subject: 'Confirm your letter',
    text: `Confirm here: ${process.env.APP_URL}/confirm?id=${data.id}`,
  });

  if (mailError) {
    return Response.json({ error: 'Could not send email.' }, { status: 500 });
  }
  return Response.json({ ok: true });
}