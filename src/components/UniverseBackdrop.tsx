import { useEffect, useRef } from 'react';

interface UniverseBackdropProps {
  activeSection: string;
  isBoosting: boolean;
  theme: 'dark' | 'light';
}

interface Particle {
  x: number;
  y: number;
  z: number;
  radius: number;
  baseAlpha: number;
  rgb: string;
  twinklePhase: number;
  twinkleSpeed: number;
  hasFlare: boolean;
  spriteIdx: number;
}

const SECTION_AURA_POSITION: Record<string, string> = {
  home: '68% 18%',
  projects: '24% 36%',
  about: '76% 46%',
  skills: '28% 58%',
  journey: '72% 68%',
  overview: '50% 50%',
  contact: '50% 78%',
};

const NIGHT_SPECTRA = [
  '203, 219, 255',
  '232, 241, 255',
  '255, 255, 255',
  '255, 246, 224',
  '255, 225, 186',
];

const DAY_SPECTRA = [
  '217, 119, 6',
  '245, 158, 11',
  '2, 132, 199',
  '14, 165, 233',
  '148, 163, 184',
];

function createGlowSprite(rgb: string, alphaBoost = 0.65): HTMLCanvasElement {
  const size = 40;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (octx) {
    const c = size * 0.5;
    const grad = octx.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0, `rgba(${rgb}, ${alphaBoost})`);
    grad.addColorStop(0.35, `rgba(${rgb}, ${alphaBoost * 0.25})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
  }
  return off;
}

function createCursorAuraSprite(isDark: boolean): HTMLCanvasElement {
  const size = 380;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (octx) {
    const r = size * 0.5;
    const grad = octx.createRadialGradient(r, r, 0, r, r, r);
    if (isDark) {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.055)');
      grad.addColorStop(0.5, 'rgba(99, 102, 241, 0.024)');
      grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    } else {
      grad.addColorStop(0, 'rgba(245, 158, 11, 0.075)');
      grad.addColorStop(0.5, 'rgba(14, 165, 233, 0.032)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    }
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
  }
  return off;
}

export function UniverseBackdrop({ activeSection, isBoosting, theme }: UniverseBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boostRef = useRef(isBoosting);
  const themeRef = useRef(theme);

  useEffect(() => {
    boostRef.current = isBoosting;
  }, [isBoosting]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    const nightSprites = NIGHT_SPECTRA.map((rgb) => createGlowSprite(rgb, 0.65));
    const daySprites = DAY_SPECTRA.map((rgb) => createGlowSprite(rgb, 0.42));
    const darkCursorAura = createCursorAuraSprite(true);
    const lightCursorAura = createCursorAuraSprite(false);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const createParticles = (): Particle[] => {
      const count = width < 768 ? 160 : 280;
      const list: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const magRoll = Math.pow(Math.random(), 3.2);
        const z = 0.18 + Math.random() * 0.82;
        const specRoll = Math.random();
        const spriteIdx =
          specRoll > 0.86 ? 0 : specRoll > 0.65 ? 1 : specRoll > 0.25 ? 2 : specRoll > 0.1 ? 3 : 4;

        list.push({
          x: Math.random() * width,
          y: Math.random() * height,
          z,
          radius: 0.4 + magRoll * 1.25,
          baseAlpha: 0.24 + magRoll * 0.76,
          rgb: NIGHT_SPECTRA[spriteIdx],
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.7 + Math.random() * 1.8,
          hasFlare: magRoll > 0.84,
          spriteIdx,
        });
      }
      return list;
    };

    let particles = createParticles();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles();
    };

    resize();

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let cursorX = -999;
    let cursorY = -999;
    let smoothCursorX = -999;
    let smoothCursorY = -999;
    let pointerActive = false;
    let frameId = 0;
    let elapsed = 0;
    let lastNow = performance.now();

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollVelocity = Math.max(-32, Math.min(32, scrollVelocity + delta * 0.22));
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerActive = true;
      cursorX = e.clientX;
      cursorY = e.clientY;
      if (smoothCursorX < 0) {
        smoothCursorX = cursorX;
        smoothCursorY = cursorY;
      }
      targetOffsetX = (e.clientX / Math.max(width, 1) - 0.5) * 10;
      targetOffsetY = (e.clientY / Math.max(height, 1) - 0.5) * 10;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const drawFrame = (staticOnly: boolean, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === 'dark';

      if (!staticOnly) {
        elapsed += dt;
        const follow = Math.min(1, dt * 6.5);
        pointerOffsetX += (targetOffsetX - pointerOffsetX) * follow;
        pointerOffsetY += (targetOffsetY - pointerOffsetY) * follow;
        if (pointerActive) {
          smoothCursorX += (cursorX - smoothCursorX) * Math.min(1, dt * 9);
          smoothCursorY += (cursorY - smoothCursorY) * Math.min(1, dt * 9);
        }
        scrollVelocity *= Math.pow(0.08, dt);
      }

      if (!staticOnly && pointerActive && smoothCursorX >= 0) {
        ctx.drawImage(
          isDark ? darkCursorAura : lightCursorAura,
          smoothCursorX - 190,
          smoothCursorY - 190
        );
      }

      // Subtle architectural orbital arcs during Day / Sun mode (faint drafting lines over sunlit sky)
      if (!isDark) {
        const sunCx = width * 0.86 - pointerOffsetX * 1.4;
        const sunCy = height * 0.14 - pointerOffsetY * 1.4;
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.075)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sunCx, sunCy, Math.min(width, height) * 0.28, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(2, 132, 199, 0.055)';
        ctx.beginPath();
        ctx.arc(sunCx, sunCy, Math.min(width, height) * 0.46, 0, Math.PI * 2);
        ctx.stroke();
      }

      const warpExtra = boostRef.current ? 7 : 0;
      const stepScale = dt * 60;
      const travelY = staticOnly
        ? 0
        : (isDark ? 0.06 : -0.035) * stepScale + (scrollVelocity * 0.36 + warpExtra * 0.45) * stepScale;

      const palette = isDark ? NIGHT_SPECTRA : DAY_SPECTRA;
      const sprites = isDark ? nightSprites : daySprites;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!staticOnly) {
          p.y -= travelY * p.z;
          p.x -= travelY * 0.03 * p.z;

          if (p.y < -6) p.y = height + 6;
          if (p.y > height + 6) p.y = -6;
          if (p.x < -6) p.x = width + 6;
          if (p.x > width + 6) p.x = -6;
        }

        const drawX = p.x - pointerOffsetX * p.z;
        const drawY = p.y - pointerOffsetY * p.z;
        const rgb = palette[p.spriteIdx];

        let hoverBoost = 0;
        if (!staticOnly && pointerActive && smoothCursorX >= 0) {
          const dx = drawX - smoothCursorX;
          const dy = drawY - smoothCursorY;
          const distSq = dx * dx + dy * dy;
          if (distSq < 25000) {
            hoverBoost = (1 - distSq / 25000) * (isDark ? 0.3 : 0.2);
          }
        }

        const twinkle = staticOnly
          ? 1
          : 0.78 + 0.22 * Math.sin(elapsed * p.twinkleSpeed + p.twinklePhase);
        const dayScale = isDark ? 1 : 0.42;
        const alpha = Math.min(1, (p.baseAlpha * twinkle + hoverBoost) * dayScale);

        const streakLen = staticOnly
          ? 0
          : Math.min(
              18,
              Math.abs(scrollVelocity) * 0.42 * p.z + (boostRef.current ? 8 * p.z : 0)
            );

        if (streakLen > 2.2) {
          ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
          ctx.lineWidth = Math.max(0.6, p.radius * 0.9);
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(drawX, drawY + (travelY >= 0 ? streakLen : -streakLen));
          ctx.stroke();
        } else {
          if (p.hasFlare) {
            const haloDiam = p.radius * 10.5;
            ctx.globalAlpha = Math.min(1, alpha * 0.85);
            ctx.drawImage(
              sprites[p.spriteIdx],
              drawX - haloDiam * 0.5,
              drawY - haloDiam * 0.5,
              haloDiam,
              haloDiam
            );
            ctx.globalAlpha = 1;

            if (isDark) {
              const spikeLen = p.radius * 5.6;
              ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.32})`;
              ctx.lineWidth = 0.55;
              ctx.beginPath();
              ctx.moveTo(drawX - spikeLen, drawY);
              ctx.lineTo(drawX + spikeLen, drawY);
              ctx.moveTo(drawX, drawY - spikeLen);
              ctx.lineTo(drawX, drawY + spikeLen);
              ctx.stroke();
            }
          }

          ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        frameId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      drawFrame(false, dt);
      frameId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || document.hidden || frameId !== 0) return;
      lastNow = performance.now();
      frameId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = () => {
      reducedMotion = motionQuery.matches;
      stopLoop();
      if (reducedMotion) {
        drawFrame(true, 0);
      } else {
        startLoop();
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibility);
    motionQuery.addEventListener('change', handleMotionChange);

    if (reducedMotion) {
      drawFrame(true, 0);
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const auraOrigin = SECTION_AURA_POSITION[activeSection] ?? '65% 25%';
  const isDark = theme === 'dark';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {isDark ? (
        <div
          className="absolute inset-0 transition-all duration-1000 ease-out"
          style={{
            background: `
              radial-gradient(660px circle at ${auraOrigin}, rgba(59, 130, 246, 0.11), rgba(99, 102, 241, 0.045) 42%, transparent 74%),
              radial-gradient(840px circle at 18% 82%, rgba(139, 92, 246, 0.065), transparent 65%),
              linear-gradient(128deg, transparent 22%, rgba(30, 58, 138, 0.07) 48%, rgba(14, 116, 144, 0.045) 56%, transparent 78%)
            `,
          }}
        />
      ) : (
        <div
          className="absolute inset-0 transition-all duration-1000 ease-out"
          style={{
            background: `
              radial-gradient(460px circle at 86% 14%, rgba(253, 224, 71, 0.36) 0%, rgba(251, 191, 36, 0.14) 38%, rgba(245, 158, 11, 0.03) 68%, transparent 88%),
              radial-gradient(620px circle at ${auraOrigin}, rgba(14, 165, 233, 0.075), rgba(245, 158, 11, 0.035) 48%, transparent 76%),
              linear-gradient(180deg, #F4F7FC 0%, #FFFDF8 52%, #F6F9FD 100%)
            `,
          }}
        />
      )}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
