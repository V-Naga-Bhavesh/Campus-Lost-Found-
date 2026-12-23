import { useState, useEffect } from 'react';
import { PackageSearch } from 'lucide-react';

export default function EntryAnimation() {
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  // Start exit transition after 1.75s
  useEffect(() => {
    if (exiting) return;
    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, 1750);
    return () => clearTimeout(exitTimer);
  }, [exiting]);

  // Remove overlay completely after the exit animation finishes
  useEffect(() => {
    if (!exiting) return;
    const doneTimer = setTimeout(() => {
      setDone(true);
    }, 550);
    return () => clearTimeout(doneTimer);
  }, [exiting]);

  // Prevent background scrolling while the intro plays
  useEffect(() => {
    if (done) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [done]);

  if (done) return null;

  return (
    <div
      className={`intro-overlay ${exiting ? 'intro-exit' : ''}`}
      onClick={() => setExiting(true)}
      role="presentation"
    >
      <div className="intro-bg-glow" aria-hidden="true" />

      <div className="intro-content">
        <div className="intro-logo-wrap">
          <span className="intro-ring intro-ring-1" aria-hidden="true" />
          <span className="intro-ring intro-ring-2" aria-hidden="true" />
          <div className="intro-icon-badge">
            <PackageSearch size={42} strokeWidth={2} />
          </div>
        </div>

        <h1 className="intro-title">Campus Lost &amp; Found</h1>
        <p className="intro-subtitle">
          Report fast. Search smart. Reunite belongings across campus.
        </p>

        <div className="intro-progress-track" aria-hidden="true">
          <div className="intro-progress-bar" />
        </div>

        <span className="intro-skip-hint">Click anywhere to skip</span>
      </div>
    </div>
  );
}