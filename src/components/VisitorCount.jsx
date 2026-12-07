import { useEffect, useState } from 'react';
import { Icon } from './icons.jsx';

const COUNTER_BASE = 'https://abacus.jasoncameron.dev';
const NAMESPACE = 'rajavamshi18.github.io';
const KEY = 'raja-vamshi-portfolio1';
const SESSION_KEY = 'portfolio-visit-counted';

let countPromise = null;

function fetchVisitorCount() {
  if (countPromise) return countPromise;

  let alreadyCounted = false;
  try {
    alreadyCounted = Boolean(sessionStorage.getItem(SESSION_KEY));
  } catch {
    alreadyCounted = false;
  }

  const endpoint = alreadyCounted ? 'get' : 'hit';
  countPromise = fetch(`${COUNTER_BASE}/${endpoint}/${NAMESPACE}/${KEY}`)
    .then((res) => (res.ok ? res.json() : null))
    .then(async (data) => {
      if (data?.value != null) {
        if (!alreadyCounted) {
          try {
            sessionStorage.setItem(SESSION_KEY, '1');
          } catch {
            // Ignore storage errors in restricted environments
          }
        }
        return data.value;
      }
      if (alreadyCounted) {
        const hitRes = await fetch(`${COUNTER_BASE}/hit/${NAMESPACE}/${KEY}`);
        const hitData = hitRes.ok ? await hitRes.json() : null;
        return hitData?.value ?? null;
      }
      return null;
    })
    .catch(() => null);

  return countPromise;
}

export default function VisitorCount() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchVisitorCount().then((value) => {
      if (!cancelled && typeof value === 'number') setCount(value);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (count === null) return null;

  return (
    <div className="mb-4 flex justify-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-rose bg-white/70 px-4 py-1.5 text-xs font-medium text-ink shadow-sm backdrop-blur-sm">
        <Icon name="eye" className="h-3.5 w-3.5 text-maroon" />
        <span>
          <strong className="font-semibold text-maroon-deep">{count.toLocaleString()}</strong>{' '}
          {count === 1 ? 'profile visit' : 'profile visits'}
        </span>
      </span>
    </div>
  );
}
