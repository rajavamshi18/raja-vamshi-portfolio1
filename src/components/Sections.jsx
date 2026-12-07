import { useEffect, useRef } from 'react';
import { about, experience, profile, projects, skillGroups } from '../data/profile.js';
import { Icon, ICONS, whatsappUrl } from './icons.jsx';
import VisitorCount from './VisitorCount.jsx';

function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function Section({ id, eyebrow, title, children }) {
  const ref = useReveal();
  return (
    <section id={id} className="scroll-mt-8 px-6 py-24 md:px-12">
      <div ref={ref} className="reveal mx-auto max-w-5xl">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-maroon">{eyebrow}</p>
        <h2 className="mt-3 font-display text-4xl font-semibold text-ink md:text-5xl">{title}</h2>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function TiltCard({ children }) {
  const ref = useRef(null);
  const onMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateX(${-py * 8}deg) rotateY(${px * 10}deg) translateZ(0)`;
  };
  const onLeave = () => {
    ref.current.style.transform = '';
  };
  return (
    <article
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="tilt-card glass-card flex h-full flex-col p-6 hover:shadow-[0_24px_50px_-20px_rgba(107,39,53,0.35)]"
    >
      {children}
    </article>
  );
}

function Tag({ children }) {
  return <li className="rounded-full bg-rose-soft px-3 py-1 text-xs font-medium text-maroon-deep">{children}</li>;
}

export function About() {
  return (
    <Section id="about" eyebrow="About" title={`Hello, I'm ${profile.firstName} ${profile.lastName}`}>
      <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
        <div className="space-y-5 text-lg leading-relaxed text-ink-soft">
          {about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <dl className="glass-card space-y-4 p-6 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-[0.2em] text-ink-soft">Role</dt>
            <dd className="mt-1 font-medium text-ink">{profile.title}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.2em] text-ink-soft">Focus</dt>
            <dd className="mt-1 font-medium text-ink">{profile.tagline}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.2em] text-ink-soft">Location</dt>
            <dd className="mt-1 font-medium text-ink">{profile.location}</dd>
          </div>
        </dl>
      </div>
    </Section>
  );
}

export function Skills() {
  return (
    <Section id="skills" eyebrow="Skills" title="What I work with">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((g) => (
          <div key={g.name} className="glass-card p-6">
            <h3 className="font-display text-xl font-semibold text-ink">{g.name}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Projects() {
  return (
    <Section id="projects" eyebrow="Projects" title="Selected work">
      <div className="grid gap-6 md:grid-cols-3">
        {projects.map((p) => (
          <TiltCard key={p.title}>
            <h3 className="font-display text-xl font-semibold text-ink">{p.title}</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{p.description}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {p.tech.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </ul>
            {(p.repo || p.live) && (
              <div className="mt-5 flex gap-4 text-sm font-medium text-maroon">
                {p.repo && (
                  <a href={p.repo} target="_blank" rel="noreferrer" className="hover:underline">
                    Code
                  </a>
                )}
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer" className="hover:underline">
                    Live demo
                  </a>
                )}
              </div>
            )}
          </TiltCard>
        ))}
      </div>
    </Section>
  );
}

export function Experience() {
  return (
    <Section id="experience" eyebrow="Experience" title="Where I've worked">
      <ol className="relative space-y-10 border-l border-rose pl-8">
        {experience.map((job) => (
          <li key={`${job.role}-${job.period}`} className="relative">
            <span className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-maroon" />
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-soft">{job.period}</p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-ink">{job.role}</h3>
            <p className="text-sm font-medium text-maroon">{job.company}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-soft">
              {job.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Contact() {
  return (
    <Section id="contact" eyebrow="Contact" title="Let's build something">
      <div className="glass-card grid gap-8 p-8 md:grid-cols-[1fr_auto] md:items-center md:gap-12">
        <p className="max-w-md text-lg leading-relaxed text-ink-soft">
          Open to Java full stack roles and interesting projects. The fastest way to reach me is email or WhatsApp.
        </p>
        <div className="grid w-full grid-cols-1 gap-3 sm:w-[400px] sm:grid-cols-2">
          <ContactButton href={`mailto:${profile.email}`} icon="email" variant="primary">
            Email me
          </ContactButton>
          {profile.whatsapp && (
            <ContactButton
              href={whatsappUrl(profile.whatsapp, profile.whatsappMessage)}
              icon="whatsapp"
              variant="whatsapp"
              external
            >
              WhatsApp
            </ContactButton>
          )}
          {profile.socials.map((s) => (
            <ContactButton key={s.label} href={s.url} icon={s.label.toLowerCase()} external>
              {s.label}
            </ContactButton>
          ))}
          {profile.resumeUrl && (
            <ContactButton href={profile.resumeUrl} icon="resume" className="sm:col-span-2">
              Download resume
            </ContactButton>
          )}
        </div>
      </div>
    </Section>
  );
}

const BUTTON_VARIANTS = {
  primary: 'border-maroon bg-maroon text-white hover:border-maroon-deep hover:bg-maroon-deep',
  whatsapp: 'border-[#25d366] bg-[#25d366] text-white hover:border-[#1ebe5b] hover:bg-[#1ebe5b]',
  outline: 'border-rose bg-white/60 text-ink hover:border-maroon hover:text-maroon',
};



function ContactButton({ href, icon, variant = 'outline', external = false, className = '', children }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={`inline-flex h-12 items-center justify-center gap-2.5 rounded-full border px-6 text-sm font-medium transition-colors ${BUTTON_VARIANTS[variant]} ${className}`}
    >
      {ICONS[icon] && <Icon name={icon} />}
      {children}
    </a>
  );
}

export function Footer() {
  return (
    <footer className="px-6 pb-10 text-center text-xs text-ink-soft">
      <VisitorCount />
      &copy; {new Date().getFullYear()} {profile.firstName} {profile.lastName}
    </footer>
  );
}
