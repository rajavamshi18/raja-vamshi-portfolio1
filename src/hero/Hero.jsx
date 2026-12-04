import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { HeroDirector, ZONES } from './heroDirector.js';
import FrameSequenceHero from './FrameSequenceHero.jsx';
import { navLinks, profile } from '../data/profile.js';

const Character3D = lazy(() => import('./Character3D.jsx'));

const FRAMES_BASE = `${import.meta.env.BASE_URL}hero-frames/`;
const DESKTOP_QUERY = '(min-width: 768px) and (pointer: fine)';

function useFrameManifest() {
  const [manifest, setManifest] = useState(undefined);
  useEffect(() => {
    let cancelled = false;
    fetch(`${FRAMES_BASE}manifest.json`)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .then((data) => {
        if (cancelled) return;
        setManifest(data?.count && data?.segments ? data : null);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return manifest;
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

function HeroMessage({ director, className = '' }) {
  const [message, setMessage] = useState(director.message);
  const lastShown = useRef(director.message);
  useEffect(() => director.subscribe(setMessage), [director]);
  if (message) lastShown.current = message;
  return (
    <div aria-live="polite" className={className}>
      <p
        className={`glass-card px-5 py-3 font-display text-lg italic text-maroon-deep transition-all duration-500 ${
          message ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
        }`}
      >
        {message ?? lastShown.current ?? '\u00a0'}
      </p>
    </div>
  );
}

function CursorIcon() {
  return (
    <svg viewBox="0 0 24 24" className="cursor-hint h-5 w-5 text-maroon" aria-hidden="true">
      <path
        d="M5 3l14 7.5-6.2 1.6L10 18.5z"
        fill="currentColor"
        stroke="white"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Hero() {
  const director = useMemo(() => new HeroDirector(), []);
  const manifest = useFrameManifest();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    director.start();
    if (import.meta.env.DEV) window.__heroDirector = director;
    return () => director.stop();
  }, [director]);

  useEffect(() => {
    const el = sectionRef.current;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!isDesktop) director.setZone(inView ? ZONES.CENTER : ZONES.NONE);
    else if (!inView) director.setZone(ZONES.NONE);
  }, [director, isDesktop, inView]);

  const onPointerMove = (e) => {
    if (!isDesktop) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    director.setZone(x < 0.36 ? ZONES.LEFT : x > 0.64 ? ZONES.RIGHT : ZONES.CENTER);
  };

  const onPointerLeave = () => {
    if (isDesktop) director.setZone(ZONES.NONE);
  };

  const stage =
    manifest === undefined ? null : manifest ? (
      <FrameSequenceHero director={director} manifest={manifest} base={FRAMES_BASE} active={inView} />
    ) : (
      <Suspense fallback={null}>
        <Character3D director={director} active={inView} />
      </Suspense>
    );

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="hero-backdrop relative flex min-h-[100svh] flex-col overflow-hidden md:block md:h-[100svh] md:min-h-[680px]"
    >
      <header className="relative z-20 flex items-center justify-between px-6 pt-6 md:absolute md:inset-x-0 md:top-0 md:px-12 md:pt-8">
        <a href="#home" className="leading-tight">
          <span className="block text-sm font-semibold uppercase tracking-[0.28em] text-ink">
            {profile.firstName} {profile.lastName}
          </span>
          <span className="block text-[10px] uppercase tracking-[0.3em] text-ink-soft">{profile.title}</span>
        </a>
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-8 text-xs font-medium uppercase tracking-[0.2em] text-ink-soft">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="transition-colors hover:text-maroon">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="relative z-10 px-6 pt-6 text-center md:absolute md:left-[6vw] md:top-[28%] md:max-w-xs md:p-0 md:text-left">
        <h1 className="font-display text-4xl font-semibold leading-[0.95] text-ink md:text-6xl lg:text-7xl">
          {profile.firstName}
          <span className="block font-medium text-maroon">{profile.lastName}</span>
        </h1>
        <p className="mt-3 text-xs font-medium uppercase tracking-[0.32em] text-ink-soft md:mt-4">{profile.title}</p>
        <div className="glass-card mx-auto mt-4 inline-flex md:mt-6 items-center gap-3 px-4 py-3 md:mx-0">
          <CursorIcon />
          <span className="text-sm text-ink-soft">
            {isDesktop ? 'Move cursor to call me !' : 'Tap her to say hi again'}
          </span>
        </div>
      </div>

      <div
        className="relative z-0 mx-auto mt-4 h-[58svh] min-h-[340px] w-full max-w-[640px] shrink-0 md:absolute md:bottom-0 md:left-1/2 md:mt-0 md:h-[86%] md:w-[min(1000px,62vw)] md:max-w-none md:-translate-x-1/2"
        onClick={() => !isDesktop && director.replayGreeting()}
      >
        {stage}
      </div>

      <HeroMessage
        director={director}
        className="relative z-10 flex justify-center px-6 md:absolute md:right-[6vw] md:top-[40%] md:block md:px-0"
      />

      <a
        href="#about"
        className="relative z-10 mx-auto mb-6 mt-4 flex flex-col items-center gap-1 text-xs font-medium uppercase tracking-[0.25em] text-ink-soft transition-colors hover:text-maroon md:absolute md:bottom-6 md:left-1/2 md:m-0 md:-translate-x-1/2"
      >
        Explore the portfolio
        <svg viewBox="0 0 24 24" className="cue-bounce h-5 w-5" aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </a>
    </section>
  );
}
