import { useEffect, useState } from 'react';
import { profile } from '../data/profile.js';
import { Icon, whatsappUrl } from './icons.jsx';

const AUTO_OPEN_MS = 8000;
const NUDGE_EVERY_MS = 15000;
const NUDGE_VISIBLE_MS = 4000;

const NUDGES = ['Have a question? Chat with me', 'Hiring? Let\'s talk on WhatsApp', 'Say hi on WhatsApp'];
const SEEN_KEY = 'wa-widget-seen';

const BOT_MESSAGES = [
  `Hi there! I'm ${profile.firstName}. Thanks for visiting my portfolio.`,
  'Have a role or a project in mind? Send me a message and it will open in WhatsApp.',
];

const QUICK_REPLIES = [
  "Hi Raja, I'd like to discuss a job opportunity.",
  'Hi Raja, I have a project I would like your help with.',
  'Hi Raja, I just wanted to say hello.',
];

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function TypingBubble() {
  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-sm" aria-label="Typing">
      {[0, 1, 2].map((i) => (
        <span key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-soft/60" style={{ animationDelay: `${i * 0.18}s` }} />
      ))}
    </div>
  );
}

export default function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(false);
  const [text, setText] = useState('');
  const [stamp] = useState(timeNow);
  const [nudging, setNudging] = useState(false);
  const [nudgeIndex, setNudgeIndex] = useState(NUDGES.length - 1);

  useEffect(() => {
    if (open) {
      setNudging(false);
      return;
    }
    let hideId;
    const id = setInterval(() => {
      setNudgeIndex((i) => (i + 1) % NUDGES.length);
      setNudging(true);
      hideId = setTimeout(() => setNudging(false), NUDGE_VISIBLE_MS);
    }, NUDGE_EVERY_MS);
    return () => {
      clearInterval(id);
      clearTimeout(hideId);
    };
  }, [open]);

  useEffect(() => {
    if (sessionStorage.getItem(SEEN_KEY)) return;
    const id = setTimeout(() => {
      if (window.matchMedia('(min-width: 768px)').matches) setOpen(true);
      else setUnread(true);
    }, AUTO_OPEN_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!open) return;
    sessionStorage.setItem(SEEN_KEY, '1');
    setUnread(false);
    if (shown >= BOT_MESSAGES.length) return;
    setTyping(true);
    const id = setTimeout(() => {
      setTyping(false);
      setShown((n) => n + 1);
    }, shown === 0 ? 1100 : 900);
    return () => clearTimeout(id);
  }, [open, shown]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!profile.whatsapp) return null;

  const send = (message) => {
    window.open(whatsappUrl(profile.whatsapp, message || profile.whatsappMessage), '_blank', 'noopener');
    setText('');
  };

  const done = shown >= BOT_MESSAGES.length;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <section
        role="dialog"
        aria-label={`Chat with ${profile.firstName} on WhatsApp`}
        aria-hidden={!open}
        className={`w-[min(340px,calc(100vw-2.5rem))] origin-bottom-right overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-20px_rgba(33,26,29,0.45)] transition-all duration-300 ${
          open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible translate-y-3 scale-95 opacity-0'
        }`}
      >
        <header className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-maroon font-display text-sm font-semibold">
              {`${profile.firstName} ${profile.lastName}`
                .split(/\s+/)
                .map((w) => w[0])
                .join('')}
            </div>
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#075e54] bg-[#25d366]" />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">
              {profile.firstName} {profile.lastName}
            </p>
            <p className="truncate text-xs text-white/75">{typing ? 'typing...' : profile.title}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close chat"
            tabIndex={open ? 0 : -1}
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </header>

        <div className="max-h-[320px] space-y-2 overflow-y-auto bg-[#efeae2] px-4 py-4" aria-live="polite">
          {BOT_MESSAGES.slice(0, shown).map((m) => (
            <div key={m} className="chat-bubble-in w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2 text-sm leading-snug text-ink shadow-sm">
              {m}
              <span className="ml-2 inline-block translate-y-0.5 text-[10px] text-ink-soft/70">{stamp}</span>
            </div>
          ))}
          {typing && <TypingBubble />}
          {done && (
            <div className="chat-bubble-in flex flex-col items-end gap-2 pt-2">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  tabIndex={open ? 0 : -1}
                  className="max-w-[90%] rounded-2xl border border-[#25d366]/50 bg-white px-3.5 py-2 text-left text-xs font-medium text-[#075e54] transition-colors hover:bg-[#dcf8c6]"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          className="flex items-center gap-2 border-t border-black/5 bg-white px-3 py-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            send(text.trim());
          }}
        >
          <label htmlFor="wa-widget-input" className="sr-only">
            Your message
          </label>
          <input
            id="wa-widget-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            tabIndex={open ? 0 : -1}
            className="min-w-0 flex-1 rounded-full bg-[#f0f2f5] px-4 py-2 text-sm text-ink outline-none placeholder:text-ink-soft/60 focus:ring-2 focus:ring-[#25d366]/40"
          />
          <button
            type="submit"
            tabIndex={open ? 0 : -1}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25d366] text-white transition-colors hover:bg-[#1ebe5b]"
            aria-label="Send on WhatsApp"
          >
            <Icon name="send" className="h-4 w-4" />
          </button>
        </form>
      </section>

      <div className="relative">
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            tabIndex={nudging ? 0 : -1}
            aria-hidden={!nudging}
            className={`absolute right-[calc(100%+12px)] top-1/2 w-max max-w-[220px] -translate-y-1/2 rounded-2xl rounded-br-sm bg-white px-4 py-2.5 text-left text-sm font-medium text-ink shadow-[0_12px_30px_-12px_rgba(33,26,29,0.4)] transition-all duration-300 ${
              nudging ? 'visible translate-x-0 opacity-100' : 'invisible translate-x-2 opacity-0'
            }`}
          >
            {NUDGES[nudgeIndex]}
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? 'Close WhatsApp chat' : 'Chat on WhatsApp'}
          className={`relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.7)] transition-transform hover:scale-105 ${
            nudging ? 'wa-wiggle' : ''
          }`}
        >
          {!open && <span className="wa-pulse absolute inset-0 rounded-full bg-[#25d366]" aria-hidden="true" />}
          <Icon name={open ? 'close' : 'whatsapp'} className="relative h-7 w-7" />
          {unread && !open && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-maroon text-[10px] font-semibold">
              1
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
