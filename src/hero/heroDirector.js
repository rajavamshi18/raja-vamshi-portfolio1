export const ZONES = { LEFT: 'left', CENTER: 'center', RIGHT: 'right', NONE: 'none' };

export const STATES = {
  WORKING: 'working',
  LOOK_LEFT: 'lookLeft',
  LOOK_RIGHT: 'lookRight',
  GREETING: 'greeting',
};

export const LOOK_HOLD_MS = 2600;

// Offsets (ms) from the start of the greeting.
export const GREETING_PHASES = [
  { name: 'notice', at: 0, message: "Hey, it's you!" },
  { name: 'headsetOff', at: 700, message: "Hey, it's you!" },
  { name: 'wave', at: 2000, message: 'Hiiii!' },
  { name: 'point', at: 4300, message: 'Check out the portfolio' },
];

const GREETING_DONE_MS = 5400;
const IDLE_RETURN_MS = 3000;

const LOOK_MESSAGES = {
  [STATES.LOOK_LEFT]: 'Anyone here on the left?',
  [STATES.LOOK_RIGHT]: 'Anyone here on the right?',
};

/**
 * Framework-free state machine for the hero character. Renderers read `state`
 * and `elapsed()` inside their own animation loops; only message changes are
 * pushed to subscribers, so React re-renders only when the text changes.
 */
export class HeroDirector {
  state = STATES.WORKING;
  stateStart = performance.now();
  zone = ZONES.NONE;
  zoneSince = this.stateStart;
  message = null;

  #listeners = new Set();
  #raf = 0;

  start() {
    const loop = (now) => {
      this.tick(now);
      this.#raf = requestAnimationFrame(loop);
    };
    this.#raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.#raf);
  }

  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  elapsed(now = performance.now()) {
    return now - this.stateStart;
  }

  greetingPhase(now = performance.now()) {
    const t = this.elapsed(now);
    let phase = GREETING_PHASES[0];
    for (const p of GREETING_PHASES) if (t >= p.at) phase = p;
    return phase;
  }

  setZone(zone) {
    if (zone === this.zone) return;
    this.zone = zone;
    this.zoneSince = performance.now();
    if (zone === ZONES.LEFT) this.#enter(STATES.LOOK_LEFT);
    else if (zone === ZONES.RIGHT) this.#enter(STATES.LOOK_RIGHT);
    else if (zone === ZONES.CENTER && this.state !== STATES.GREETING) this.#enter(STATES.GREETING);
  }

  replayGreeting() {
    this.#enter(STATES.GREETING);
  }

  tick(now) {
    const t = now - this.stateStart;
    const isLook = this.state === STATES.LOOK_LEFT || this.state === STATES.LOOK_RIGHT;
    if (isLook && t > LOOK_HOLD_MS) {
      this.#enter(STATES.WORKING, now);
    } else if (
      this.state === STATES.GREETING &&
      t > GREETING_DONE_MS &&
      this.zone === ZONES.NONE &&
      now - this.zoneSince > IDLE_RETURN_MS
    ) {
      this.#enter(STATES.WORKING, now);
    }
    this.#setMessage(this.#messageFor(now));
  }

  #enter(state, now = performance.now()) {
    this.state = state;
    this.stateStart = now;
  }

  #messageFor(now) {
    if (this.state === STATES.GREETING) return this.greetingPhase(now).message;
    return LOOK_MESSAGES[this.state] ?? null;
  }

  #setMessage(message) {
    if (message === this.message) return;
    this.message = message;
    for (const listener of this.#listeners) listener(message);
  }
}
