'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

export default function Home() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [animationPhase, setAnimationPhase] = useState(0);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [reducedMotion, setReducedMotion] = useState(false);
  const textareaRef = useRef(null);
  const animationTimeoutsRef = useRef([]);

  const clearAnimationTimeouts = useCallback(() => {
    animationTimeoutsRef.current.forEach(clearTimeout);
    animationTimeoutsRef.current = [];
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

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

  function skipAnimation() {
    clearAnimationTimeouts();
    setAnimationPhase(5);
  }

  function writeAnother() {
    clearAnimationTimeouts();
    setSubmitted(false);
    setAnimationPhase(0);
    setDeliveryDate('');
    setMessage('');
    if (textareaRef.current) {
      setTimeout(() => textareaRef.current.focus(), 0);
    }
  }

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
        setDeliveryDate(deliveryDateValue);
        if (reducedMotion) {
          setSubmitted(true);
          setMessage('Letter scheduled! It will be sent on the chosen date.');
        } else {
          setAnimationPhase(1);
        }
      } else {
        setMessage(data.error);
      }
    } catch {
      setMessage('Could not schedule. Try again.');
    }
    setBusy(false);
  }

  // Animation sequence
  useEffect(() => {
    if (animationPhase === 1) {
      const t1 = setTimeout(() => setAnimationPhase(2), 800);   // fold
      const t2 = setTimeout(() => setAnimationPhase(3), 2000);  // into envelope, flap close, wax seal
      const t3 = setTimeout(() => setAnimationPhase(4), 3000);  // postmark
      const t4 = setTimeout(() => setAnimationPhase(5), 3800);  // drop into postbox, van drives away
      animationTimeoutsRef.current.push(t1, t2, t3, t4);
    }
    if (animationPhase === 5) {
      const t5 = setTimeout(() => setSubmitted(true), 200);
      animationTimeoutsRef.current.push(t5);
    }
    return clearAnimationTimeouts;
  }, [animationPhase, clearAnimationTimeouts]);

  if (submitted) {
    return (
      <div className="page">
        <div className="post-office-scene" role="status" aria-live="polite">
          <div className="postbox">
            <div className="postbox-slot" />
            <div className="postbox-collection">Next collection: 9 AM</div>
          </div>
          <div className="van" aria-hidden="true">
            <div className="van-body" />
            <div className="van-cab" />
            <div className="van-wheel" />
            <div className="van-wheel rear" />
          </div>
        </div>
        <div className="end-screen">
          <h2 className="end-title">Your letter is in our care</h2>
          <p className="end-subtitle">It will be sent on <time dateTime={deliveryDate}>{formatDate(deliveryDate)}</time>.</p>
          <div className="tracker" role="list" aria-label="Delivery progress">
            <div className="tracker-step current" role="listitem" aria-current="step">
              <span className="tracker-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg>
              </span>
              <span className="tracker-label">Posted</span>
              <span className="tracker-dot" aria-hidden="true" />
            </div>
            <div className="tracker-connector" aria-hidden="true" />
            <div className="tracker-step active" role="listitem" aria-current="step">
              <span className="tracker-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </span>
              <span className="tracker-label">Waiting</span>
              <span className="tracker-dot pulse" aria-hidden="true" />
            </div>
            <div className="tracker-connector" aria-hidden="true" />
            <div className="tracker-step" role="listitem">
              <span className="tracker-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </span>
              <span className="tracker-label">Delivered</span>
              <span className="tracker-dot" aria-hidden="true" />
            </div>
          </div>
          <button className="write-again-btn" onClick={writeAnother} type="button">
            Write another letter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <main className="desk" role="main">
        <div className="desk-surface" />
        <div className="desk-edge" />
        <div className="paper-stack" aria-hidden="true" />
        <div className="ink-well" aria-hidden="true" />
        <div className="quill" aria-hidden="true" />

        <div className="letter-sheet" role="form">
          <div className="letter-header">
            <h1 className="heading">A letter to future you</h1>
          </div>

          <form onSubmit={send} noValidate>
            <label htmlFor="body" className="sr-only">Your letter</label>
            <div className="letter-ruled">
              <textarea
                ref={textareaRef}
                id="body"
                name="body"
                className="letter-textarea"
                maxLength={10000}
                required
                placeholder="Dear future me…"
                aria-describedby="body-hint"
                disabled={busy}
              />
              <p id="body-hint" className="sr-only">Maximum 10,000 characters</p>
            </div>

            <div className="envelope-front" aria-label="Envelope front">
              <div className="envelope-stamp-area" aria-hidden="true">
                <svg className="stamp-svg" viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="36" fill="none" stroke="#5E7A5A" strokeWidth="3" strokeDasharray="8 4" />
                  <circle cx="40" cy="40" r="28" fill="none" stroke="#5E7A5A" strokeWidth="2" />
                  <text x="40" y="32" textAnchor="middle" fontFamily="var(--font-ui)" fontSize="8" fontWeight="700" fill="#5E7A5A" letterSpacing="0.15em">POST PAID</text>
                  <text x="40" cy="40" y="40" textAnchor="middle" fontFamily="var(--font-ui)" fontSize="10" fontWeight="800" fill="#5E7A5A">∞</text>
                  <text x="40" y="52" textAnchor="middle" fontFamily="var(--font-ui)" fontSize="7" fontWeight="600" fill="#5E7A5A" letterSpacing="0.1em">FUTURE POST</text>
                </svg>
              </div>
              <div className="envelope-fields">
                <div className="envelope-field">
                  <label htmlFor="email" className="envelope-field-label">Send to</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="envelope-field-input"
                    required
                    placeholder="you@example.com"
                    autoComplete="email"
                    disabled={busy}
                    aria-describedby="email-hint"
                  />
                  <p id="email-hint" className="sr-only">Enter a valid email address</p>
                </div>
                <div className="envelope-field">
                  <label htmlFor="deliverOn" className="envelope-field-label">Deliver on</label>
                  <input
                    id="deliverOn"
                    name="deliverOn"
                    type="date"
                    className="envelope-field-input"
                    required
                    min={today}
                    max={max}
                    disabled={busy}
                    aria-describedby="date-hint"
                  />
                  <p id="date-hint" className="sr-only">Choose a date between today and 5 years from now</p>
                </div>
              </div>
              <div className="envelope-postmark-area" aria-hidden="true">
                <svg className="postmark-svg" viewBox="0 0 100 50" aria-hidden="true">
                  <circle cx="50" cy="25" r="22" fill="none" stroke="#A8322D" strokeWidth="2" />
                  <circle cx="50" cy="25" r="18" fill="none" stroke="#A8322D" strokeWidth="1.5" strokeDasharray="4 3" />
                  <text x="50" y="22" textAnchor="middle" fontFamily="var(--font-ui)" fontSize="7" fontWeight="700" fill="#A8322D" letterSpacing="0.1em">FUTURE POST</text>
                  <text x="50" y="32" textAnchor="middle" fontFamily="var(--font-heading)" fontSize="12" fontWeight="400" fill="#A8322D">{today.slice(8, 10)}</text>
                  <text x="50" y="40" textAnchor="middle" fontFamily="var(--font-ui)" fontSize="6" fill="#A8322D">{today.slice(0, 4)}</text>
                </svg>
              </div>
            </div>

            <button
              type="submit"
              className={`post-btn ${busy ? 'loading' : ''}`}
              disabled={busy}
              aria-busy={busy}
            >
              <span className="btn-text">{busy ? 'Posting…' : 'Post my letter'}</span>
              <span className="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg>
              </span>
            </button>
          </form>

          <p className={`message ${message.startsWith('Could') || message.startsWith('Check') ? 'error' : 'success'}`} role="status" aria-live="polite">
            {message}
          </p>
        </div>

        {animationPhase >= 1 && animationPhase <= 4 && (
          <div className="animation-overlay" aria-hidden="true" role="status" aria-live="polite">
            <div className={`animation-stage stage-${animationPhase}`}>
              {/* Stage 1-2: Letter folding */}
              {(animationPhase === 1 || animationPhase === 2) && (
                <div className="folding-letter" data-phase={animationPhase}>
                  <div className="letter-panel top" />
                  <div className="letter-panel middle">
                    <div className="folded-text" />
                  </div>
                  <div className="letter-panel bottom" />
                </div>
              )}

              {/* Stage 2-3: Into envelope */}
              {(animationPhase >= 2 && animationPhase <= 3) && (
                <div className="envelope-animation" data-phase={animationPhase}>
                  <div className="env-body" />
                  <div className="env-flap" data-phase={animationPhase} />
                  <div className="env-seal" data-phase={animationPhase} />
                </div>
              )}

              {/* Stage 3-4: Postmark */}
              {(animationPhase >= 3 && animationPhase <= 4) && (
                <div className="postmark-animation" data-phase={animationPhase}>
                  <svg viewBox="0 0 100 50" aria-hidden="true">
                    <circle cx="50" cy="25" r="22" fill="none" stroke="#A8322D" strokeWidth="2" />
                    <circle cx="50" cy="25" r="18" fill="none" stroke="#A8322D" strokeWidth="1.5" strokeDasharray="4 3" />
                    <text x="50" y="22" textAnchor="middle" fontFamily="var(--font-ui)" fontSize="7" fontWeight="700" fill="#A8322D" letterSpacing="0.1em">FUTURE POST</text>
                    <text x="50" y="32" textAnchor="middle" fontFamily="var(--font-heading)" fontSize="12" fontWeight="400" fill="#A8322D">{today.slice(8, 10)}</text>
                    <text x="50" y="40" textAnchor="middle" fontFamily="var(--font-ui)" fontSize="6" fill="#A8322D">{today.slice(0, 4)}</text>
                  </svg>
                </div>
              )}

              {/* Stage 4: Postbox drop & van */}
              {animationPhase === 4 && (
                <div className="postbox-drop" data-phase={animationPhase}>
                  <div className="drop-postbox">
                    <div className="drop-slot" />
                  </div>
                  <div className="drop-van">
                    <div className="drop-van-body" />
                    <div className="drop-van-cab" />
                    <div className="drop-van-wheel" />
                    <div className="drop-van-wheel rear" />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}