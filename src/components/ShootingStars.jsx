import { useEffect, useRef } from 'react';

// Gentle shooting stars that cross the night sky behind the header.
// One appears every few seconds at a random spot and angle. Nothing runs
// for visitors who ask their device for reduced motion.
const MIN_GAP_MS = 2500;
const MAX_GAP_MS = 7000;

const rand = (min, max) => min + Math.random() * (max - min);

export default function ShootingStars() {
  const skyRef = useRef(null);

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
        const duration = rand(900, 1600);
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
      timer = setTimeout(launch, rand(MIN_GAP_MS, MAX_GAP_MS));
    };

    const start = () => {
      clearTimeout(timer);
      if (!motion.matches) timer = setTimeout(launch, rand(1200, 3000));
    };

    start();
    motion.addEventListener?.('change', start);
    return () => {
      clearTimeout(timer);
      motion.removeEventListener?.('change', start);
      sky.replaceChildren();
    };
  }, []);

  return <div className="night-sky" ref={skyRef} aria-hidden="true" />;
}
