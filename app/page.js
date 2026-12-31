'use client';

import { useState, useRef, useEffect } from 'react';

export default function Home() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');
  const textareaRef = useRef(null);

  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMessage('');
    try {
      const formData = new FormData(form);
      const deliveryDateValue = formData.get('deliverOn');
      const res = await fetch('/api/letters', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(formData)),
      });
      const data = await res.json();
      if (res.ok) {
        form.reset();
        setDeliveryDate(deliveryDateValue);
        setSubmitted(true);
        setMessage('Letter scheduled! It will be sent on the chosen date.');
      } else {
        setMessage(data.error);
      }
    } catch {
      setMessage('Could not schedule. Try again.');
    }
    setBusy(false);
  }

  function writeAnother() {
    setSubmitted(false);
    setDeliveryDate('');
    setMessage('');
    if (textareaRef.current) {
      setTimeout(() => textareaRef.current.focus(), 0);
    }
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + 5);
  const max = maxDate.toISOString().split('T')[0];

  if (submitted) {
    return (
      <div className="page">
        <div className="letter-sheet envelope sealed" role="status" aria-live="polite">
          <div className="envelope-body" />
          <div className="envelope-flap" />
          <div className="envelope-seal" aria-hidden="true" />
          <div className="envelope-stamp" aria-hidden="true">
            <span>SEALED</span>
            <span>Future Post</span>
          </div>
          <div className="envelope-details">
            <span className="envelope-delivery-label">Delivery scheduled for</span>
            <time className="envelope-delivery-date" dateTime={deliveryDate}>
              {formatDate(deliveryDate)}
            </time>
          </div>
        </div>
        <button
          className="write-again-btn"
          onClick={writeAnother}
          type="button"
        >
          Write another letter
        </button>
      </div>
    );
  }

  return (
    <div className="page">
      <main className="letter-sheet" role="main">
        <div className="letter-content">
          <h1 className="heading">A letter to future you</h1>

          <form onSubmit={send} noValidate>
            <label htmlFor="body" className="field-label" style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: '0' }}>
              Your letter
            </label>
            <textarea
              ref={textareaRef}
              id="body"
              name="body"
              className="letter-textarea"
              maxLength={10000}
              required
              placeholder="Dear future me…"
              aria-describedby="body-hint"
            />
            <p id="body-hint" style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: '0' }}>
              Maximum 10,000 characters
            </p>

            <div className="address-section">
              <div className="address-grid">
                <div className="field">
                  <label htmlFor="email" className="field-label">Send it to</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="field-input"
                    required
                    placeholder="you@example.com"
                    autoComplete="email"
                    disabled={busy}
                    aria-describedby="email-hint"
                  />
                  <p id="email-hint" style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: '0' }}>
                    Enter a valid email address
                  </p>
                </div>
                <div className="field">
                  <label htmlFor="deliverOn" className="field-label">Deliver on</label>
                  <input
                    id="deliverOn"
                    name="deliverOn"
                    type="date"
                    className="field-input"
                    required
                    min={today}
                    max={max}
                    disabled={busy}
                    aria-describedby="date-hint"
                  />
                  <p id="date-hint" style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: '0' }}>
                    Choose a date between today and 5 years from now
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className={`submit-btn ${busy ? 'loading' : ''}`}
              disabled={busy}
              aria-busy={busy}
            >
              {busy ? 'Scheduling…' : 'Schedule letter'}
            </button>
          </form>

          <p className={`message ${message.startsWith('Could') ? 'error' : 'success'}`} role="status" aria-live="polite">
            {message}
          </p>
        </div>
      </main>
    </div>
  );
}