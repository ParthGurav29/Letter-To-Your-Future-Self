import { createClient } from '@supabase/supabase-js';

const html = (body) =>
  new Response(body, { headers: { 'Content-Type': 'text/html' } });

export async function GET() {
  return html('<form method="post"><button>Confirm my letter</button></form>');
}

export async function POST(request) {
  const id = new URL(request.url).searchParams.get('id');
  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const { data } = await db.from('letters')
    .update({ status: 'pending' })
    .eq('id', id).eq('status', 'unverified')
    .select('id');
  return html(data?.length ? 'Confirmed!' : 'Invalid or already confirmed.');
}