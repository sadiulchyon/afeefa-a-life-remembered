import { useEffect, useMemo, useRef } from 'react';

// Gentle shooting stars that cross the night sky behind the header.
// One appears every few seconds at a random spot and angle. Nothing runs
// for visitors who ask their device for reduced motion.

const rand = (min, max) => min + Math.random() * (max - min);

// Waits like real meteors: mostly medium gaps, sometimes two close
// together, sometimes a long quiet stretch. No steady rhythm.
function nextGap({ meanGap, minGap, maxGap }) {
  if (!meanGap) return rand(minGap, maxGap);
  const gap = -Math.log(1 - Math.random()) * meanGap;
  return Math.min(maxGap, Math.max(minGap, gap));
}

// A fixed scatter of faint still stars, the same on every visit.
function makeStars(count) {
  let seed = 7;
  const next = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: count }, () => ({
    left: next() * 100,
    top: next() * 100,
    size: next() < 0.85 ? 1 : 1.6,
    opacity: 0.15 + next() * 0.35,
    delay: next() * 8,
    duration: 5 + next() * 6,
  }));
}

// variant "header": frequent stars plus a still starfield behind the header.
// variant "page": a rare star across the whole window, behind the posts.
const VARIANTS = {
  header: { meanGap: 12000, minGap: 3000, maxGap: 40000, firstMin: 1200, firstMax: 3000, stillStars: 70 },
  page: { minGap: 40000, maxGap: 60000, firstMin: 20000, firstMax: 35000, stillStars: 0 },
};

export default function ShootingStars({ variant = 'header' }) {
  const cfg = VARIANTS[variant] || VARIANTS.header;
  const skyRef = useRef(null);
  const stars = useMemo(() => makeStars(cfg.stillStars), [cfg.stillStars]);

  useEffect(() => {
    const sky = skyRef.current;
    if (!sky || typeof window === 'undefined') return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;

    const launch = () => {
      const { width, height } = sky.getBoundingClientRect();
      if (width && height && !document.hidden) {
        const star = document.createElement('span');
        star.className = 'shooting-star';

        // Start anywhere across the sky, mostly in the upper part.
        const x = rand(0.05, 0.95) * width;
        const y = rand(0, 0.6) * height;
        // Fall down and to the left or right, at a shallow-to-moderate slope.
        const goLeft = Math.random() < 0.5;
        const slope = rand(15, 40);
        const angle = goLeft ? 180 - slope : slope;
        const distance = rand(0.25, 0.45) * width;
        const length = rand(60, 130);
        const duration = rand(2000, 3200);
        const rad = (angle * Math.PI) / 180;
        const dx = Math.cos(rad) * distance;
        const dy = Math.sin(rad) * distance;

        star.style.left = `${x}px`;
        star.style.top = `${y}px`;
        star.style.width = `${length}px`;
        sky.appendChild(star);

        const anim = star.animate(
          [
            { transform: `translate(0, 0) rotate(${angle}deg) scaleX(0.2)`, opacity: 0 },
            { opacity: 0.85, offset: 0.15 },
            { opacity: 0.7, offset: 0.7 },
            { transform: `translate(${dx}px, ${dy}px) rotate(${angle}deg) scaleX(1)`, opacity: 0 },
          ],
          { duration, easing: 'cubic-bezier(0.3, 0, 0.6, 1)', fill: 'forwards' }
        );
        anim.onfinish = () => star.remove();
      }
      timer = setTimeout(launch, nextGap(cfg));
    };

    const start = () => {
      clearTimeout(timer);
      if (!motion.matches) timer = setTimeout(launch, rand(cfg.firstMin, cfg.firstMax));
    };

    start();
    motion.addEventListener?.('change', start);
    return () => {
      clearTimeout(timer);
      motion.removeEventListener?.('change', start);
      sky.querySelectorAll('.shooting-star').forEach((el) => el.remove());
    };
  }, [cfg]);

  return (
    <div className={variant === 'page' ? 'page-sky' : 'night-sky'} ref={skyRef} aria-hidden="true">
      {stars.map((st, i) => (
        <span
          key={i}
          className="still-star"
          style={{
            left: `${st.left}%`,
            top: `${st.top}%`,
            width: `${st.size}px`,
            height: `${st.size}px`,
            '--star-opacity': st.opacity,
            animationDelay: `${st.delay}s`,
            animationDuration: `${st.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
