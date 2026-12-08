// Every so often, a soft shooting star streaks across the tab icon.
// Works where browsers accept icon updates from scripts (Chrome, Edge,
// Firefox); Safari keeps the still icon with its painted streak. Off for reduced-motion visitors.
const SIZE = 64;
const FRAMES = 22;
const FRAME_MS = 55;
const MIN_GAP_MS = 15000;
const MAX_GAP_MS = 30000;

function drawSky(ctx) {
  const r = 14;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.arcTo(SIZE, 0, SIZE, SIZE, r);
  ctx.arcTo(SIZE, SIZE, 0, SIZE, r);
  ctx.arcTo(0, SIZE, 0, 0, r);
  ctx.arcTo(0, 0, SIZE, 0, r);
  ctx.closePath();
  const g = ctx.createRadialGradient(26, 10, 0, 26, 10, 60);
  g.addColorStop(0, '#232b40');
  g.addColorStop(1, '#101319');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 225, 212, 0.4)';
  [[14, 20, 1.3], [47, 47, 1.1], [24, 50, 0.9]].forEach(([x, y, s]) => {
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawStar(ctx, t) {
  // Head travels from top-right to bottom-left; tail trails behind it.
  const ease = t * t * (3 - 2 * t);
  const hx = 58 - ease * 50;
  const hy = 8 + ease * 44;
  const tail = 26 * Math.sin(Math.PI * Math.min(1, t * 1.2));
  const tx = hx + tail * 0.75;
  const ty = hy - tail * 0.66;
  const alpha = Math.sin(Math.PI * t);
  const grad = ctx.createLinearGradient(tx, ty, hx, hy);
  grad.addColorStop(0, 'rgba(243, 232, 214, 0)');
  grad.addColorStop(1, `rgba(243, 232, 214, ${0.95 * alpha})`);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.fillStyle = `rgba(246, 237, 223, ${alpha})`;
  ctx.beginPath();
  ctx.arc(hx, hy, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

export function startAnimatedFavicon() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const link = document.querySelector('link[rel="icon"]');
  if (!link) return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Pre-render the frames once.
  const frames = [];
  for (let i = 0; i <= FRAMES; i++) {
    drawSky(ctx);
    drawStar(ctx, i / FRAMES);
    frames.push(canvas.toDataURL('image/png'));
  }

  // Between streaks, rest on the plain sky so each streak reads as new.
  drawSky(ctx);
  const restHref = canvas.toDataURL('image/png');
  link.type = 'image/png';
  link.href = restHref;

  const play = () => {
    if (document.hidden) return schedule();
    let i = 0;
    const step = () => {
      if (i < frames.length) {
        link.href = frames[i++];
        setTimeout(step, FRAME_MS);
      } else {
        link.href = restHref;
        schedule();
      }
    };
    step();
  };

  const schedule = () => {
    setTimeout(play, MIN_GAP_MS + Math.random() * (MAX_GAP_MS - MIN_GAP_MS));
  };

  schedule();
}
