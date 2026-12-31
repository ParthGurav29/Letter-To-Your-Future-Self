'use client';
import { useState } from 'react';

const field = { display: 'block', width: '100%', boxSizing: 'border-box',
  margin: '6px 0 18px', padding: 10, font: 'inherit' };

export default function Home() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      const res = await fetch('/api/letters', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      if (res.ok) { form.reset(); setMessage('Your letter is saved.'); }
      else setMessage(data.error);
    } catch {
      setMessage('Could not save. Try again.');
    }
    setBusy(false);
  }

  return (
    <main style={{ maxWidth: 600, margin: '40px auto', padding: 16,
                   fontFamily: 'Georgia, serif' }}>
      <h1>A letter to future you</h1>
      <form onSubmit={save}>
        <label>Your letter
          <textarea name="body" rows={12} maxLength={10000} required style={field} />
        </label>
        <label>Send it to
          <input name="email" type="email" required style={field} />
        </label>
        <label>Deliver on
          <input name="deliverOn" type="date" required style={field} />
        </label>
        <button disabled={busy} style={{ padding: '10px 18px', font: 'inherit' }}>
          {busy ? 'Saving…' : 'Save letter'}
        </button>
      </form>
      <p role="status">{message}</p>
    </main>
  );
}
