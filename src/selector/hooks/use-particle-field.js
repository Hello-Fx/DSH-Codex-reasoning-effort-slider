import { useEffect } from '../../runtime.js';
import { particleSeeds } from '../particles.js';

export function useParticleField({ present, pane, railRef, canvasRef, burstRef, latest, motion, effortCount }) {
  useEffect(() => {
    if (!present || pane !== 'effort') return;
    let frame = 0, last = 0, width = 248;
    const rail = railRef.current, canvas = canvasRef.current, burst = burstRef.current;
    if (!rail || !canvas || !burst) return;
    const ctx = canvas.getContext('2d'), bctx = burst.getContext('2d');
    const observer = new ResizeObserver(entries => {
      width = entries[0].contentRect.width || 248;
      canvas.width = Math.round(width * 2);
      rail.style.setProperty('--dsh-codex-reasoning-effort-slider-rail-width', `${width}px`);
    });
    observer.observe(rail);
    function draw(time) {
      const delta = last ? Math.min(time - last, 50) / 1000 : 0;
      last = time;
      const current = latest.current;
      const m = motion.current;
      const target = current.ultra && current.fast ? 1 : 0;
      if (target !== m.target) {
        m.from = m.speed; m.target = target; m.changedAt = time;
      }
      const p = Math.min(1, Math.max(0, (time - m.changedAt) / (m.target ? 600 : 750)));
      m.speed = m.from + (m.target - m.from) * p * p * (3 - 2 * p);
      if (current.ultra) m.travel += delta * m.speed;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bctx.clearRect(0, 0, 144, 144);
      if (current.open) {
        const t = time / 1000, speed = current.ultra ? m.speed : 0;
        particleSeeds.forEach(([px, py], i) => {
          const phase = i * 2.39;
          const offset = current.ultra ? m.travel * (145 + i % 6 * 17) : 0;
          const x = ((px / 346 * width - offset + Math.sin(t * 9 + phase) * .7 * (1 - speed)) % width + width) % width;
          const y = (py + Math.cos(t * 10 + phase) * .55 * (1 - speed) + Math.sin(t * 1.3 + phase) * .8 * speed) * 26 / 36;
          const idle = .55 + .3 * (.5 + .5 * Math.sin(t * 1.1 + phase));
          const moving = .3 + .45 * (.5 + .5 * Math.sin(t * 2.4 + phase));
          const radius = (i % 7 === 0 ? 2.1 : i % 4 === 0 ? 1.55 : 1.1) * 26 / 36;
          ctx.beginPath(); ctx.arc(x * 2, y * 2, radius * 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${idle + (moving - idle) * speed})`; ctx.fill();
        });
        if (m.burst && time - m.burst < 520) {
          const age = (time - m.burst) / 1000;
          for (let i = 0; i < 22; i++) {
            const angle = i * 2.399 + .18;
            const x = 72 + Math.cos(angle) * (43 + (48 + i % 5 * 12) * age * 2);
            const y = 72 + Math.sin(angle) * (43 + (48 + i % 4 * 10) * age * 2);
            bctx.beginPath(); bctx.arc(x, y, (i % 6 === 0 ? 2.3 : 1.35) * 2 * (1 - age), 0, Math.PI * 2);
            bctx.fillStyle = `rgba(165,107,233,${.7 * (1 - age / .52)})`; bctx.fill();
          }
        }
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [effortCount, pane, present]);
}
