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
        <p className="author-name-minimal">Built by Parth Gurav</p>
        <div className="footer-social-links-minimal">
          <a
            href="https://github.com/ParthGurav29"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-social-link-minimal"
            aria-label="GitHub"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.305-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.142 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
            </svg>
          </a>
          <a
            href="https://www.linkedin.com/in/parth-gurav-708739279/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-social-link-minimal"
            aria-label="LinkedIn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.637-1.206 2.18-2.485 4.492-2.485 3.203 0 3.835 2.117 3.835 4.855v6.038zM4.521 9H2.21v11.5h2.321V9zm-1.952-1.5c0-.994.796-1.794 1.783-1.794.99 0 1.79.8 1.79 1.794v.01c0 .994-.8 1.794-1.8 1.794-.994 0-1.783-.8-1.783-1.8v-.01zm13.335 11.5H15.28V12.04c0-.805-.02-1.83-1.103-1.83-.957 0-1.158.872-1.158 1.821v6.286H8.29V9h2.989v1.231h.037c.396-.736 1.337-2.31 3.525-2.31 2.534 0 3.532 2.011 3.532 4.36v6.258z" />
            </svg>
          </a>
          <a
            href="https://parth-gurav-portfolio.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-social-link-minimal"
            aria-label="Portfolio"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </a>
        </div>
        <p className="footer-note">Built with care - Letters delivered on time</p>
      </div>
    </footer>
  );

  const now = new Date();
  const max = new Date();
  max.setFullYear(max.getFullYear() + 5);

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