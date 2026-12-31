'use client';
import { useState } from 'react';

export default function Home() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMessage('');

    try {
      const res = await fetch('/api/letters', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      if (res.ok) {
        form.reset();
        setMessage('Letter scheduled! It will be emailed on the chosen date.');
      } else setMessage(data.error);
    } catch {
      setMessage('Could not schedule. Try again.');
    }
    setBusy(false);
  }

  const container = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    background: '#fafafa',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  };

  const card = {
    width: '100%',
    maxWidth: '520px',
    background: '#fff',
    borderRadius: '16px',
    padding: '48px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.03)',
  };

  const label = {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#333',
    marginBottom: '8px',
  };

  const inputBase = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px 14px',
    fontSize: '16px',
    fontFamily: 'inherit',
    color: '#111',
    background: '#fff',
    border: '1px solid #e0e0e0',
    borderRadius: '10px',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  };

  const textarea = { ...inputBase, minHeight: '160px', resize: 'vertical', marginBottom: '24px' };
  const input = { ...inputBase, marginBottom: '24px' };

  const button = {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
    fontWeight: 600,
    fontFamily: 'inherit',
    color: '#fff',
    background: '#111',
    border: 'none',
    borderRadius: '10px',
    cursor: busy ? 'not-allowed' : 'pointer',
    opacity: busy ? 0.6 : 1,
    transition: 'opacity 0.15s, background 0.15s',
  };

  const messageStyle = {
    marginTop: '20px',
    fontSize: '14px',
    color: message.startsWith('Could') || message.startsWith('Check') ? '#c00' : '#070',
    minHeight: '20px',
    textAlign: 'center',
  };

  const title = {
    margin: '0 0 8px',
    fontSize: '28px',
    fontWeight: 700,
    color: '#111',
    letterSpacing: '-0.5px',
  };

  const subtitle = {
    margin: '0 0 36px',
    fontSize: '16px',
    color: '#666',
    fontWeight: 400,
  };

  return (
    <div style={container}>
      <main style={card}>
        <h1 style={title}>A letter to future you</h1>
        <p style={subtitle}>Write it now. Receive it later.</p>

        <form onSubmit={send}>
          <label style={label}>Your letter</label>
          <textarea
            name="body"
            rows={8}
            maxLength={10000}
            required
            placeholder="Dear future me…"
            style={textarea}
          />

          <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: '1fr 1fr' }}>
            <div>
              <label style={label}>Send it to</label>
              <input
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                style={input}
              />
            </div>
            <div>
              <label style={label}>Deliver on</label>
              <input
                name="deliverOn"
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                style={input}
              />
            </div>
          </div>

          <button type="submit" style={button} disabled={busy}>
            {busy ? 'Scheduling…' : 'Schedule letter'}
          </button>
        </form>

        <p style={messageStyle} role="status">{message}</p>
      </main>
    </div>
  );
}