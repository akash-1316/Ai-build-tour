
import { useEffect, useState } from 'react';
import '../styles/preloader.css';

const lines = ['Founders', 'Tribe'];

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let frame;
    let exitTimer;
    let progressValue = 0;
    let completed = false;

    const start = performance.now();
    const minTime = 2400;

    let pageLoaded = document.readyState === 'complete';

    const handleLoad = () => {
      pageLoaded = true;
    };

    window.addEventListener('load', handleLoad);

    function tick(now) {
      const elapsed = now - start;

      let target = pageLoaded
        ? 100
        : Math.min(90, (elapsed / minTime) * 90);

      if (pageLoaded && elapsed < minTime) {
        target = Math.min(100, (elapsed / minTime) * 100);
      }

      progressValue += (target - progressValue) * 0.12;

      if (target === 100 && 100 - progressValue < 0.5) {
        progressValue = 100;
      }

      setProgress(Math.round(progressValue));

      if (progressValue >= 100) {
        if (!completed) {
          completed = true;

          exitTimer = setTimeout(() => {
            setExiting(true);

            setTimeout(() => {
              onComplete?.();
            }, 1050);
          }, 350);
        }

        return;
      }

      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(exitTimer);
      window.removeEventListener('load', handleLoad);
    };
  }, [onComplete]);

  return (
    <div
      className={`ft-loader ${exiting ? 'ft-done' : ''}`}
      role="status"
      aria-label={`Loading Founders Tribe, ${progress}%`}
    >
      <div className="ft-stage">

        {/* Founders Tribe Branding */}
        <div className="ft-brand">

          {/* Animated Flame */}
          <div className="ft-flame-wrap">
            <div className="ft-glow" />

            <svg
              className="ft-flame"
              viewBox="0 0 100 130"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="ftOuter"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#f2682d" />
                  <stop offset="100%" stopColor="#e9452b" />
                </linearGradient>

                <linearGradient
                  id="ftInner"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#fbc94a" />
                  <stop offset="100%" stopColor="#f6a52a" />
                </linearGradient>
              </defs>

              <g className="ft-outer">
                <path
                  fill="url(#ftOuter)"
                  d="M50 4 C58 30 92 52 92 86 A42 42 0 0 1 8 86 C8 56 40 34 50 4 Z"
                />
              </g>

              <g className="ft-inner">
                <path
                  fill="url(#ftInner)"
                  d="M51 60 C55 73 69 83 69 98 A18.5 18.5 0 0 1 32 98 C32 84 47 74 51 60 Z"
                />
              </g>
            </svg>
          </div>

          {/* Animated Wordmark */}
          <div className="ft-word">
            {lines.map((line, lineIndex) => (
              <span className="ft-line" key={line}>
                {line.split('').map((char, index) => {
                  const delay =
                    0.45 +
                    (lineIndex * 8 + index) * 0.035;

                  return (
                    <span
                      key={`${line}-${index}`}
                      style={{ animationDelay: `${delay}s` }}
                    >
                      {char}
                    </span>
                  );
                })}
              </span>
            ))}
          </div>
        </div>

        {/* Loading Progress */}
        <div className="ft-progress">
          <div className="ft-track">
            <div
              className="ft-bar"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="ft-meta">
            <span>Igniting</span>
            <span className="ft-pct">{progress}%</span>
          </div>
        </div>

      </div>
    </div>
  );
}
