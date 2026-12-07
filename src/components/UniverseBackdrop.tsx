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
  twinklePhase: number;
  twinkleSpeed: number;
  hasFlare: boolean;
  spriteIdx: number;
}

const SECTION_AURA_TRANSFORMS: Record<string, { x: string; y: string }> = {
  home: { x: '18vw', y: '-22vh' },
  projects: { x: '-24vw', y: '-8vh' },
  about: { x: '22vw', y: '2vh' },
  skills: { x: '-20vw', y: '10vh' },
  journey: { x: '20vw', y: '18vh' },
  overview: { x: '0vw', y: '4vh' },
  contact: { x: '0vw', y: '26vh' },
};

// Realistic spectral blackbody tints for dark Galaxy stars
const NIGHT_SPECTRA = [
  '191, 219, 254', // O/B ice blue
  '224, 231, 255', // A crisp silver-indigo
  '255, 255, 255', // F pure white
  '254, 243, 199', // G warm white
  '221, 214, 254', // subtle violet nebula glint
];

// Subtle translucent sky-light motes for clean Daylight Sky theme
const DAY_SPECTRA = [
  '99, 102, 241',  // crisp indigo hint
  '14, 165, 233',  // sky cerulean
  '245, 158, 11',  // subtle warm sun glint
  '161, 161, 170', // soft slate dust
  '56, 189, 248',  // atmospheric cyan
];

function createGlowSprite(rgb: string, alphaBoost = 0.6): HTMLCanvasElement {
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

    const nightSprites = NIGHT_SPECTRA.map((rgb) => createGlowSprite(rgb, 0.6));
    const daySprites = DAY_SPECTRA.map((rgb) => createGlowSprite(rgb, 0.35));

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
          radius: 0.4 + magRoll * 1.2,
          baseAlpha: 0.24 + magRoll * 0.76,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.7 + Math.random() * 1.8,
          hasFlare: magRoll > 0.85,
          spriteIdx,
        });
      }
      return list;
    };

    let particles = createParticles();

    const resize = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const prevWidth = Math.max(width, 1);
      const prevHeight = Math.max(height, 1);
      const crossedBreakpoint = (prevWidth < 768) !== (nextWidth < 768);

      // Ignore tiny mobile browser address-bar height deltas during scroll to avoid starfield flicker
      if (Math.abs(nextWidth - width) < 2 && Math.abs(nextHeight - height) < 110) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (crossedBreakpoint) {
        particles = createParticles();
      } else {
        const sx = width / prevWidth;
        const sy = height / prevHeight;
        for (let i = 0; i < particles.length; i++) {
          particles[i].x *= sx;
          particles[i].y *= sy;
        }
      }
    };

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let pointerDeltaX = 0;
    let pointerDeltaY = 0;
    let lastClientX = -999;
    let lastClientY = -999;
    let pointerOutsideCard = true;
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
      const target = e.target as HTMLElement | null;
      pointerOutsideCard = !target?.closest('.glass-card, button, a, input, table');

      if (lastClientX >= 0) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        if (pointerOutsideCard) {
          pointerDeltaX = Math.max(-22, Math.min(22, pointerDeltaX + dx * 0.14));
          pointerDeltaY = Math.max(-22, Math.min(22, pointerDeltaY + dy * 0.14));
        }
      }
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      targetOffsetX = (e.clientX / Math.max(width, 1) - 0.5) * 14;
      targetOffsetY = (e.clientY / Math.max(height, 1) - 0.5) * 14;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      const target = e.target as HTMLElement | null;
      pointerOutsideCard = !target?.closest('.glass-card, button, a, input, table');
      lastClientX = t.clientX;
      lastClientY = t.clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      if (lastClientX >= 0 && pointerOutsideCard) {
        const dx = t.clientX - lastClientX;
        const dy = t.clientY - lastClientY;
        pointerDeltaX = Math.max(-24, Math.min(24, pointerDeltaX + dx * 0.16));
        pointerDeltaY = Math.max(-24, Math.min(24, pointerDeltaY + dy * 0.16));
      }
      lastClientX = t.clientX;
      lastClientY = t.clientY;
      targetOffsetX = (t.clientX / Math.max(width, 1) - 0.5) * 14;
      targetOffsetY = (t.clientY / Math.max(height, 1) - 0.5) * 14;
    };

    const handlePointerLeave = () => {
      lastClientX = -999;
      lastClientY = -999;
      pointerOutsideCard = false;
    };

    const drawFrame = (staticOnly: boolean, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === 'dark';

      if (!staticOnly) {
        elapsed += dt;
        const follow = Math.min(1, dt * 6.5);
        pointerOffsetX += (targetOffsetX - pointerOffsetX) * follow;
        pointerOffsetY += (targetOffsetY - pointerOffsetY) * follow;
        pointerDeltaX *= Math.pow(0.06, dt);
        pointerDeltaY *= Math.pow(0.06, dt);
        scrollVelocity *= Math.pow(0.08, dt);
      }

      // Clean orbital trajectory hairlines in Day / Sun mode
      if (!isDark) {
        const sunCx = width * 0.88 - pointerOffsetX * 1.4;
        const sunCy = height * 0.12 - pointerOffsetY * 1.4;
        ctx.strokeStyle = 'rgba(79, 70, 229, 0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sunCx, sunCy, Math.min(width, height) * 0.28, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(217, 119, 6, 0.055)';
        ctx.beginPath();
        ctx.arc(sunCx, sunCy, Math.min(width, height) * 0.44, 0, Math.PI * 2);
        ctx.stroke();
      }

      const warpExtra = boostRef.current ? 7 : 0;
      const stepScale = dt * 60;
      const travelY = staticOnly
        ? 0
        : (isDark ? 0.06 : -0.03) * stepScale + (scrollVelocity * 0.36 + warpExtra * 0.45) * stepScale;

      const palette = isDark ? NIGHT_SPECTRA : DAY_SPECTRA;
      const sprites = isDark ? nightSprites : daySprites;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!staticOnly) {
          const gentleSwayX = Math.cos(elapsed * 0.15) * 0.03 * stepScale;
          p.y -= travelY * p.z + pointerDeltaY * p.z * 0.35;
          p.x -= travelY * 0.03 * p.z + pointerDeltaX * p.z * 0.45 + gentleSwayX * p.z;

          if (p.y < -6) p.y = height + 6;
          if (p.y > height + 6) p.y = -6;
          if (p.x < -6) p.x = width + 6;
          if (p.x > width + 6) p.x = -6;
        }

        const drawX = p.x - pointerOffsetX * p.z * 1.4;
        const drawY = p.y - pointerOffsetY * p.z * 1.4;
        const rgb = palette[p.spriteIdx];

        const twinkle = staticOnly
          ? 1
          : 0.78 + 0.22 * Math.sin(elapsed * p.twinkleSpeed + p.twinklePhase);
        const dayScale = isDark ? 1 : 0.34;
        const alpha = Math.min(1, p.baseAlpha * twinkle * dayScale);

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
            ctx.globalAlpha = Math.min(1, alpha * 0.8);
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
              ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.3})`;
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
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handlePointerLeave);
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
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handlePointerLeave);
      window.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const auraOffset = SECTION_AURA_TRANSFORMS[activeSection] ?? { x: '12vw', y: '-12vh' };
  const isDark = theme === 'dark';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {isDark ? (
        <div className="absolute inset-0 bg-[#09090B] transition-colors duration-500">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(840px circle at 18% 82%, rgba(139, 92, 246, 0.045), transparent 65%)',
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 -ml-[420px] -mt-[420px] w-[840px] h-[840px] rounded-full transition-transform duration-[1100ms] ease-out will-change-transform"
            style={{
              transform: `translate3d(${auraOffset.x}, ${auraOffset.y}, 0)`,
              background:
                'radial-gradient(circle, rgba(99, 102, 241, 0.095) 0%, rgba(56, 189, 248, 0.035) 42%, transparent 72%)',
            }}
          />
        </div>
      ) : (
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{
            background:
              'linear-gradient(180deg, #FAFAFC 0%, #F4F5F8 58%, #FAFAFB 100%)',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(460px circle at 88% 12%, rgba(253, 224, 71, 0.24) 0%, rgba(251, 191, 36, 0.08) 40%, transparent 78%)',
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 -ml-[380px] -mt-[380px] w-[760px] h-[760px] rounded-full transition-transform duration-[1100ms] ease-out will-change-transform"
            style={{
              transform: `translate3d(${auraOffset.x}, ${auraOffset.y}, 0)`,
              background:
                'radial-gradient(circle, rgba(79, 70, 229, 0.055) 0%, rgba(14, 165, 233, 0.03) 48%, transparent 74%)',
            }}
          />
        </div>
      )}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
