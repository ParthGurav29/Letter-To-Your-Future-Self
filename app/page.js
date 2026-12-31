'use client';
import { useEffect, useState } from 'react';

const pretty = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Home() {
  const [stage, setStage] = useState('write');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState('');
  const [visitorCount, setVisitorCount] = useState(null);

  useEffect(() => {
    fetch('/api/visitor-count')
      .then(res => res.json())
      .then(data => setVisitorCount(data.count))
      .catch(() => setVisitorCount(null));
  }, []);

  useEffect(() => {
    if (stage !== 'posting') return;
    const t = setTimeout(() => setStage('done'), 6200);
    return () => clearTimeout(t);
  }, [stage]);

  async function send(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/letters', { method: 'POST', body: JSON.stringify(values) });
      const data = await res.json();
      if (!res.ok) setError(data.error);
      else {
        const [y, m, d] = values.deliverOn.split('-').map(Number);
        setDate(pretty(new Date(y, m - 1, d)));
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setStage(still ? 'done' : 'posting');
        window.scrollTo(0, 0);
      }
    } catch {
      setError('Could not post your letter. Try again.');
    }
    setBusy(false);
  }

  const now = new Date();
  const max = new Date();
  max.setFullYear(max.getFullYear() + 5);

  const socialLinks = [
    { label: 'GitHub', href: 'https://github.com/ParthGurav29', icon: 'GH' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/parth-gurav-708739279/', icon: 'LI' },
    { label: 'Portfolio', href: 'https://parth-gurav-portfolio.netlify.app/', icon: 'PF' },
  ];

  const header = (
    <header className="page-header">
      <div className="header-left" />
      <div className="header-right">
        {visitorCount !== null && (
          <div className="visitor-count-top">
            {'👁️ ' + visitorCount.toLocaleString() + ' visitor' + (visitorCount !== 1 ? 's' : '')}
          </div>
        )}
      </div>
    </header>
  );

  const footer = (
    <footer className="page-footer">
      <div className="footer-content">
        <div className="author-box">
          <p className="author-name">Built by Parth Gurav</p>
          <div className="footer-social-links">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label={link.label}
              >
                <span className="social-icon">{link.icon}</span>
                <span className="social-label">{link.label}</span>
              </a>
            ))}
          </div>
        </div>
        <p className="footer-note">Built with care - Letters delivered on time</p>
      </div>
    </footer>
  );

  return (
    <main>
      <header className="page-header">
        <div className="header-left" />
        <div className="header-right">
          {visitorCount !== null && (
            <div className="visitor-count-top">
              {'👁️ ' + visitorCount.toLocaleString() + ' visitor' + (visitorCount !== 1 ? 's' : '')}
            </div>
          )}
        </div>
      </header>

      <h1>A letter to future you</h1>

      {stage === 'write' && (
        <form onSubmit={send}>
          <div className="paper">
            <label htmlFor="body">Your letter</label>
            <textarea id="body" name="body" required maxLength={10000} placeholder="Dear future me," />
          </div>
          <div className="envelope-front">
            <span className="stamp" aria-hidden="true">♥<small>POST</small></span>
            <label>Send it to
              <input name="email" type="email" required placeholder="you@example.com" />
            </label>
            <label>Deliver on
              <input name="deliverOn" type="date" required
                min={now.toISOString().slice(0, 10)} max={max.toISOString().slice(0, 10)} />
            </label>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={busy}>{busy ? 'Posting...' : 'Post my letter'}</button>
        </form>
      )}

      {stage === 'posting' && (
        <section>
          <div className="scene" aria-hidden="true">
            <div className="fold"><i /><i /><i /></div>
            <div className="env">
              <div className="flap" />
              <div className="pocket" />
              <div className="seal">♥</div>
              <div className="postmark">{pretty(now)}</div>
            </div>
            <div className="postbox"><span>POST</span></div>
            <div className="van"><span>MAIL</span></div>
          </div>
          <p role="status">Posting your letter...</p>
          <button onClick={() => setStage('done')}>Skip</button>
        </section>
      )}

      {stage === 'done' && (
        <section className="paper done">
          <h2>Your letter is in our care</h2>
          <p>It will be sent on {date}.</p>
          <ol>
            <li>Posted</li>
            <li aria-current="step">Waiting</li>
            <li>Delivered</li>
          </ol>
          <button onClick={() => setStage('write')}>Write another letter</button>
        </section>
      )}

      {footer}
    </main>
  );
}