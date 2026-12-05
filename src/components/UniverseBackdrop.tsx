import { useEffect, useRef } from 'react';

interface UniverseBackdropProps {
  activeSection: string;
  isBoosting: boolean;
}

interface Star {
  x: number;
  y: number;
  z: number; // Depth factor: 0.15 (distant) to 1.0 (foreground)
  radius: number;
  baseAlpha: number;
  rgb: string;
  twinklePhase: number;
  twinkleSpeed: number;
  hasFlare: boolean;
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

// Realistic blackbody-inspired astronomical star colors
const STAR_SPECTRA = [
  '203, 219, 255', // O/B blue-white
  '232, 241, 255', // A crisp white-blue
  '255, 255, 255', // F pure white
  '255, 246, 224', // G warm white
  '255, 225, 186', // K subtle pale gold
];

export function UniverseBackdrop({ activeSection, isBoosting }: UniverseBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boostRef = useRef(isBoosting);

  useEffect(() => {
    boostRef.current = isBoosting;
  }, [isBoosting]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const createStars = (): Star[] => {
      // High-density pinpoint distribution (power-law: mostly fine dust stars, few bright stars)
      const count = width < 768 ? 190 : 340;
      const stars: Star[] = [];
      for (let i = 0; i < count; i++) {
        const magRoll = Math.pow(Math.random(), 3.2); // Strongly favors tiny realistic pinpoint stars
        const z = 0.18 + Math.random() * 0.82;
        const specRoll = Math.random();
        const rgb =
          specRoll > 0.86
            ? STAR_SPECTRA[0]
            : specRoll > 0.65
              ? STAR_SPECTRA[1]
              : specRoll > 0.25
                ? STAR_SPECTRA[2]
                : specRoll > 0.1
                  ? STAR_SPECTRA[3]
                  : STAR_SPECTRA[4];

        const radius = 0.35 + magRoll * 1.15;
        const baseAlpha = 0.22 + magRoll * 0.78;
        const hasFlare = magRoll > 0.84;

        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          z,
          radius,
          baseAlpha,
          rgb,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.7 + Math.random() * 1.8,
          hasFlare,
        });
      }
      return stars;
    };

    let stars = createStars();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars();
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
    let time = 0;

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

    const drawFrame = (staticOnly: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (!staticOnly) {
        time += 0.016;
        pointerOffsetX += (targetOffsetX - pointerOffsetX) * 0.05;
        pointerOffsetY += (targetOffsetY - pointerOffsetY) * 0.05;
        if (pointerActive) {
          smoothCursorX += (cursorX - smoothCursorX) * 0.14;
          smoothCursorY += (cursorY - smoothCursorY) * 0.14;
        }
        scrollVelocity *= 0.88;
      }

      // Subtle low-opacity background hover aura around cursor (keeps text 100% readable)
      if (!staticOnly && pointerActive && smoothCursorX >= 0) {
        const hoverGlow = ctx.createRadialGradient(
          smoothCursorX,
          smoothCursorY,
          0,
          smoothCursorX,
          smoothCursorY,
          190
        );
        hoverGlow.addColorStop(0, 'rgba(56, 189, 248, 0.045)');
        hoverGlow.addColorStop(0.55, 'rgba(59, 130, 246, 0.018)');
        hoverGlow.addColorStop(1, 'rgba(59, 130, 246, 0)');
        ctx.fillStyle = hoverGlow;
        ctx.fillRect(smoothCursorX - 190, smoothCursorY - 190, 380, 380);
      }

      const warpExtra = boostRef.current ? 7 : 0;
      const travelY = staticOnly ? 0 : 0.06 + scrollVelocity * 0.36 + warpExtra * 0.45;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];

        if (!staticOnly) {
          star.y -= travelY * star.z;
          star.x -= travelY * 0.03 * star.z;

          if (star.y < -6) star.y = height + 6;
          if (star.y > height + 6) star.y = -6;
          if (star.x < -6) star.x = width + 6;
          if (star.x > width + 6) star.x = -6;
        }

        const drawX = star.x - pointerOffsetX * star.z;
        const drawY = star.y - pointerOffsetY * star.z;

        // Gentle brightness reaction near mouse hover
        let hoverBoost = 0;
        if (!staticOnly && pointerActive && smoothCursorX >= 0) {
          const dx = drawX - smoothCursorX;
          const dy = drawY - smoothCursorY;
          const distSq = dx * dx + dy * dy;
          if (distSq < 25000) {
            hoverBoost = (1 - distSq / 25000) * 0.3;
          }
        }

        const twinkle = staticOnly
          ? 1
          : 0.78 + 0.22 * Math.sin(time * star.twinkleSpeed + star.twinklePhase);
        const alpha = Math.min(1, star.baseAlpha * twinkle + hoverBoost);

        const streakLen = staticOnly
          ? 0
          : Math.min(
              18,
              Math.abs(scrollVelocity) * 0.42 * star.z + (boostRef.current ? 8 * star.z : 0)
            );

        if (streakLen > 2.2) {
          ctx.strokeStyle = `rgba(${star.rgb}, ${alpha})`;
          ctx.lineWidth = Math.max(0.6, star.radius * 0.9);
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(drawX, drawY + (travelY >= 0 ? streakLen : -streakLen));
          ctx.stroke();
        } else {
          // Soft outer optical bloom on bright stars
          if (star.hasFlare) {
            const haloR = star.radius * 5.2;
            const halo = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, haloR);
            halo.addColorStop(0, `rgba(${star.rgb}, ${alpha * 0.42})`);
            halo.addColorStop(1, `rgba(${star.rgb}, 0)`);
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(drawX, drawY, haloR, 0, Math.PI * 2);
            ctx.fill();

            // Delicate 4-point diffraction spikes on hero stars
            const spikeLen = star.radius * 5.8;
            ctx.strokeStyle = `rgba(${star.rgb}, ${alpha * 0.35})`;
            ctx.lineWidth = 0.55;
            ctx.beginPath();
            ctx.moveTo(drawX - spikeLen, drawY);
            ctx.lineTo(drawX + spikeLen, drawY);
            ctx.moveTo(drawX, drawY - spikeLen);
            ctx.lineTo(drawX, drawY + spikeLen);
            ctx.stroke();
          }

          // Razor-sharp pinpoint core
          ctx.fillStyle = `rgba(${star.rgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = () => {
      drawFrame(false);
      frameId = window.requestAnimationFrame(tick);
    };

    const handleMotionChange = () => {
      reducedMotion = motionQuery.matches;
      window.cancelAnimationFrame(frameId);
      if (reducedMotion) {
        drawFrame(true);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    motionQuery.addEventListener('change', handleMotionChange);

    if (reducedMotion) {
      drawFrame(true);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const auraOrigin = SECTION_AURA_POSITION[activeSection] ?? '65% 25%';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Subtle diagonal Milky Way cosmic dust band + active-section ambient light */}
      <div
        className="absolute inset-0 transition-all duration-1000 ease-out"
        style={{
          background: `
            radial-gradient(620px circle at ${auraOrigin}, rgba(59, 130, 246, 0.1), rgba(56, 189, 248, 0.03) 45%, transparent 74%),
            linear-gradient(128deg, transparent 22%, rgba(30, 58, 138, 0.065) 48%, rgba(14, 116, 144, 0.04) 56%, transparent 78%)
          `,
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
