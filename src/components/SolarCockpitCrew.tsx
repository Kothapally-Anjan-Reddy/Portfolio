import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import cruiserImg from '../assets/spaceship-cruiser.png';

export interface ShipTelemetry {
  roll: number;
  thrust: number;
  tiltX: number;
  tiltY: number;
}

interface SolarCockpitCrewProps {
  isFlying: boolean;
  isDocked?: boolean;
  direction: 'forward' | 'reverse';
  botStatus: string;
  telemetryRef?: React.MutableRefObject<ShipTelemetry>;
  theme?: 'dark' | 'light';
}

export const SolarCockpitCrew: React.FC<SolarCockpitCrewProps> = ({
  isFlying,
  isDocked = false,
  direction,
  botStatus,
  telemetryRef,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  const prefersReduced = useReducedMotion();
  const rigRef = useRef<HTMLDivElement>(null);
  const plumeMainRef = useRef<HTMLDivElement>(null);
  const plumeSubRef = useRef<HTMLDivElement>(null);

  // Smooth 60fps chase-cam banking, thruster thrust modulation & subtle zero-g hover without React re-renders
  useEffect(() => {
    if (prefersReduced) return;
    let rafId = 0;
    let smoothedRoll = 0;
    let smoothedThrust = 0;
    let smoothedTiltX = 0;
    let smoothedTiltY = 0;
    let smoothedDock = isDocked ? 1 : 0;
    const t0 = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const t = (now - t0) * 0.001;
      const src = telemetryRef?.current;
      const targetRoll = src ? src.roll : 0;
      const targetThrust = src ? src.thrust : isFlying ? 0.8 : 0;
      const targetTiltX = src ? src.tiltX : 0;
      const targetTiltY = src ? src.tiltY : 0;
      const targetDock = isDocked && !isFlying ? 1 : 0;

      smoothedRoll += (targetRoll - smoothedRoll) * 0.14;
      smoothedThrust += (targetThrust - smoothedThrust) * 0.16;
      smoothedTiltX += (targetTiltX - smoothedTiltX) * 0.12;
      smoothedTiltY += (targetTiltY - smoothedTiltY) * 0.12;
      smoothedDock += (targetDock - smoothedDock) * 0.08;

      const hoverY = Math.sin(t * 1.15) * 4.2 + Math.cos(t * 0.52) * 1.8;
      const hoverRoll = Math.sin(t * 0.72) * 0.85;
      const bankDeg = smoothedRoll * 42 + hoverRoll - smoothedDock * 6.5;
      const surgePx = smoothedThrust * (direction === 'forward' ? -18 : 10);
      const liftPx = smoothedThrust * (direction === 'forward' ? -8 : 4) - smoothedDock * 6;
      const scaleVal = 1 - smoothedThrust * (direction === 'forward' ? 0.045 : -0.025);
      const vib = smoothedThrust > 0.25 ? Math.sin(t * 58.0) * smoothedThrust * 0.85 : 0;

      if (rigRef.current) {
        const px = surgePx - smoothedTiltX * 140 + vib;
        const py = hoverY + liftPx - smoothedTiltY * 95 + vib * 0.6;
        const yawY = -smoothedRoll * 28 - smoothedTiltX * 65 + smoothedDock * 8.5;
        const pitchX = smoothedThrust * -6 + smoothedTiltY * 45 + smoothedDock * 5.0;
        rigRef.current.style.transform = `perspective(950px) translate3d(${px.toFixed(2)}px, ${py.toFixed(
          2
        )}px, 0) scale(${scaleVal.toFixed(4)}) rotateZ(${bankDeg.toFixed(2)}deg) rotateY(${yawY.toFixed(
          2
        )}deg) rotateX(${pitchX.toFixed(2)}deg)`;
      }

      const flicker = 0.94 + Math.sin(t * 42.0) * 0.06;
      const burn = (0.30 + smoothedThrust * 0.85) * flicker;
      const lenScale = (0.68 + smoothedThrust * 0.78) * flicker;

      if (plumeMainRef.current) {
        plumeMainRef.current.style.opacity = Math.min(1, burn).toFixed(3);
        plumeMainRef.current.style.transform = `rotate(22deg) scaleX(${lenScale.toFixed(3)}) scaleY(${(
          0.85 +
          smoothedThrust * 0.35
        ).toFixed(3)})`;
      }
      if (plumeSubRef.current) {
        plumeSubRef.current.style.opacity = Math.min(1, burn * 0.9).toFixed(3);
        plumeSubRef.current.style.transform = `rotate(22deg) scaleX(${(lenScale * 0.94).toFixed(
          3
        )}) scaleY(${(0.82 + smoothedThrust * 0.32).toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    if (!document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    }
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [prefersReduced, isFlying, isDocked, direction, telemetryRef]);

  return (
    <motion.div
      className="pointer-events-none fixed right-2 top-[62px] sm:top-auto sm:right-3 md:right-6 sm:bottom-5 z-20 w-[144px] sm:w-[325px] md:w-[400px] lg:w-[450px] select-none"
      initial={{ opacity: 0, x: 40, y: 20 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
    >
      <div ref={rigRef} className="relative w-full will-change-transform">
        {/* Warm observation viewport & hull spill illumination */}
        <div
          className="pointer-events-none absolute -inset-4 rounded-full opacity-40 blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 38% 50%, rgba(251, 191, 36, 0.14) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        {/* Ion-plasma thruster plumes synchronized with rear-chase engine nozzles */}
        <div
          ref={plumeMainRef}
          className="pointer-events-none absolute z-20 origin-left"
          style={{
            left: '77%',
            top: '77%',
            width: '34%',
            height: '20%',
            transform: 'rotate(22deg) scaleX(0.7)',
            opacity: 0.3,
          }}
          aria-hidden="true"
        >
          <div
            className="h-full w-full rounded-full blur-[5px]"
            style={{
              background:
                'radial-gradient(ellipse at 12% 50%, rgba(236,254,255,0.98) 0%, rgba(56,189,248,0.88) 28%, rgba(59,130,246,0.38) 60%, transparent 90%)',
              mixBlendMode: 'screen',
            }}
          />
        </div>

        <div
          ref={plumeSubRef}
          className="pointer-events-none absolute z-20 origin-left"
          style={{
            left: '93%',
            top: '59%',
            width: '27%',
            height: '15%',
            transform: 'rotate(22deg) scaleX(0.68)',
            opacity: 0.25,
          }}
          aria-hidden="true"
        >
          <div
            className="h-full w-full rounded-full blur-[4px]"
            style={{
              background:
                'radial-gradient(ellipse at 12% 50%, rgba(236,254,255,0.95) 0%, rgba(56,189,248,0.80) 30%, rgba(59,130,246,0.32) 62%, transparent 90%)',
              mixBlendMode: 'screen',
            }}
          />
        </div>

        <img
          src={cruiserImg}
          alt="Deep-space cruiser with autonomous companion robot peering through the side observation viewport"
          draggable={false}
          className={`relative z-10 block h-auto w-full ${
            isLight
              ? 'drop-shadow-[0_14px_26px_rgba(9,9,11,0.28)]'
              : 'drop-shadow-[0_18px_34px_rgba(0,0,0,0.85)]'
          }`}
        />

        <div className="relative z-30 mt-1 flex justify-end pr-0.5 sm:pr-4 max-w-full">
          <div
            className={`inline-flex items-center gap-1.5 max-w-full min-w-0 rounded-full px-2 sm:px-2.5 py-0.5 text-[9.5px] sm:text-[10px] font-mono tracking-wide backdrop-blur-md border ${
              isLight
                ? 'border-zinc-200 bg-white/88 text-zinc-700 shadow-xs'
                : 'border-white/15 bg-[#09090B]/82 text-zinc-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                isFlying
                  ? 'animate-pulse bg-indigo-500 dark:bg-sky-400'
                  : 'bg-emerald-500 dark:bg-emerald-400'
              }`}
            />
            <span
              className={`min-w-0 max-w-[120px] sm:max-w-[235px] truncate ${
                isLight ? 'text-zinc-900' : 'text-zinc-100'
              }`}
            >
              {botStatus}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
