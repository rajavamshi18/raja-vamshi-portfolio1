import { useEffect, useRef } from 'react';
import { LOOK_HOLD_MS, STATES } from './heroDirector.js';

const CROSSFADE_MS = 160;

export function frameUrl(manifest, base, index) {
  const name = manifest.pattern.replace('{index}', String(index + (manifest.startIndex ?? 0)).padStart(manifest.pad ?? 4, '0'));
  return `${base}${name}`;
}

/**
 * Plays segments of a pre-rendered frame sequence on a canvas, driven by the
 * HeroDirector state. Look reactions play forward, hold, then reverse back to
 * the working loop; the greeting plays once and holds its last frame.
 */
export default function FrameSequenceHero({ director, manifest, base, active = true }) {
  const canvasRef = useRef(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const fps = manifest.fps ?? 24;
    const frameMs = 1000 / fps;
    const seg = manifest.segments;

    const images = Array.from({ length: manifest.count }, (_, i) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = frameUrl(manifest, base, i);
      return img;
    });

    let raf = 0;
    let lastState = null;
    let frame = seg.working[0];
    let prevFrame = frame;
    let fadeStart = 0;
    let acc = 0;
    let last = performance.now();

    const drawImage = (img, alpha) => {
      if (!img?.complete || !img.naturalWidth) return;
      const { width, height } = canvas;
      const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (width - w) / 2, height - h, w, h);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const nextFrame = (now) => {
      const state = director.state;
      const t = director.elapsed(now);
      const [start, end] =
        state === STATES.LOOK_LEFT ? seg.lookLeft
        : state === STATES.LOOK_RIGHT ? seg.lookRight
        : state === STATES.GREETING ? seg.greeting
        : seg.working;

      if (state !== lastState) {
        lastState = state;
        return start;
      }
      if (state === STATES.WORKING) return frame >= end ? start : frame + 1;
      if (state === STATES.GREETING) return Math.min(frame + 1, end);

      const returnAt = LOOK_HOLD_MS - (end - start + 1) * frameMs;
      return t < returnAt ? Math.min(frame + 1, end) : Math.max(frame - 1, start);
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!activeRef.current) {
        last = now;
        return;
      }
      acc += now - last;
      last = now;
      const stateChanged = director.state !== lastState;
      if (acc >= frameMs || stateChanged) {
        acc = stateChanged ? 0 : acc % frameMs;
        const next = nextFrame(now);
        if (stateChanged) {
          prevFrame = frame;
          fadeStart = now;
        }
        frame = next;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const fade = Math.min((now - fadeStart) / CROSSFADE_MS, 1);
      if (fade < 1) drawImage(images[prevFrame], 1 - fade);
      drawImage(images[frame], fade < 1 ? fade : 1);
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [director, manifest, base]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      role="img"
      aria-label="Animated character working on a laptop"
    />
  );
}
