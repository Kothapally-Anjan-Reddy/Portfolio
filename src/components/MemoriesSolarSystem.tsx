import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ENGINEER_PROFILE,
  SOLAR_MILESTONES,
  type PlanetId,
  type SolarMilestone,
} from '../data/portfolioData';
import { SolarCockpitCrew, type ShipTelemetry } from './SolarCockpitCrew';
import {
  SolarWebGLCanvas,
  type CameraPose,
  type ProjectedHitPlanet,
} from './SolarWebGLCanvas';

interface MemoriesSolarSystemProps {
  onExit: () => void;
  theme: 'dark' | 'light';
  onToggleTheme?: () => void;
}

const RADAR_COLORS: Record<PlanetId, string> = {
  mercury: '#94A3B8',
  venus: '#FBBF24',
  earth: '#38BDF8',
  mars: '#FB923C',
  jupiter: '#D97706',
  saturn: '#FDE047',
  uranus: '#22D3EE',
  neptune: '#3B82F6',
  pluto: '#D6D3D1',
};

function getDockPose(idx: number, viewportWidth = 1440): CameraPose {
  const isMobile = viewportWidth < 640;

  if (idx < 0) {
    // Wide oblique orbital panorama: all 9 planets clearly separated across the frame
    return isMobile
      ? {
          x: -310,
          y: 165,
          z: -1040,
          lookX: 290,
          lookY: 16,
          lookZ: 920,
          roll: 0,
          fovBoost: 0,
        }
      : {
          x: -360,
          y: 125,
          z: -720,
          lookX: 260,
          lookY: 18,
          lookZ: 760,
          roll: 0,
          fovBoost: 0,
        };
  }

  const m = SOLAR_MILESTONES[idx];
  const baseFactor = m.id === 'saturn' ? 6.2 : m.id === 'uranus' ? 5.5 : 4.95;
  const distFactor = isMobile ? baseFactor * 1.42 : baseFactor;
  const dist = m.baseRadius * distFactor;

  // Lit 3/4 orbital approach vector from front-left slightly above the ecliptic
  const fx = 0.42;
  const fy = -0.14;
  const fz = 0.896;
  const fLen = Math.hypot(fx, fy, fz);
  const ux = fx / fLen;
  const uy = fy / fLen;
  const uz = fz / fLen;

  // Horizontal screen-right unit vector perpendicular to approach direction: normalize((0,1,0) x fwd)
  const rxRaw = uz;
  const rzRaw = -ux;
  const rLen = Math.hypot(rxRaw, rzRaw) || 1;
  const rx = rxRaw / rLen;
  const rz = rzRaw / rLen;

  const camX = m.xPos - ux * dist;
  const camY = m.yPos - uy * dist;
  const camZ = m.zPos - uz * dist;

  // Frame planet cleanly & large on right stage (desktop) or upper spotlight (mobile) clear of info popup
  if (isMobile) {
    return {
      x: camX,
      y: camY,
      z: camZ,
      lookX: m.xPos,
      lookY: m.yPos - m.baseRadius * 1.25,
      lookZ: m.zPos,
      roll: 0,
      fovBoost: 0,
    };
  }

  return {
    x: camX,
    y: camY,
    z: camZ,
    lookX: m.xPos - rx * (m.baseRadius * 1.15),
    lookY: m.yPos - m.baseRadius * 0.14,
    lookZ: m.zPos - rz * (m.baseRadius * 1.15),
    roll: 0,
    fovBoost: 0,
  };
}

function getInitialPose(): CameraPose {
  return getDockPose(-1, typeof window !== 'undefined' ? window.innerWidth : 1440);
}

interface FlightAnimState {
  active: boolean;
  startTime: number;
  duration: number;
  from: CameraPose;
  ctrlPos: { x: number; y: number; z: number };
  ctrlLook: { x: number; y: number; z: number };
  to: CameraPose;
  bankSign: number;
  targetIdx: number;
}

export function MemoriesSolarSystem({
  onExit,
  theme,
  onToggleTheme,
}: MemoriesSolarSystemProps) {
  const isLight = theme === 'light';
  const camPoseRef = useRef<CameraPose>(getInitialPose());
  const velocityRef = useRef<number>(0);
  const pointerTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const shipTelemetryRef = useRef<ShipTelemetry>({ roll: 0, thrust: 0, tiltX: 0, tiltY: 0 });
  const projectedHitsRef = useRef<ProjectedHitPlanet[]>([]);
  const wheelCooldownRef = useRef<number>(0);
  const flightAnimRef = useRef<FlightAnimState | null>(null);
  const hudSyncTickRef = useRef<number>(0);

  const targetIndexRef = useRef<number>(-1);
  // -1 = Overview, 0..8 = Mercury..Pluto
  const [targetIndex, setTargetIndex] = useState<number>(-1);
  const [arrivedIndex, setArrivedIndex] = useState<number | null>(null);
  const [exploredIds, setExploredIds] = useState<PlanetId[]>([]);
  const [isFlying, setIsFlying] = useState(false);
  const [flightDir, setFlightDir] = useState<'forward' | 'reverse'>('forward');
  const [distanceDisplay, setDistanceDisplay] = useState('Overview');
  const [speedDisplay, setSpeedDisplay] = useState(0);
  const [hoveredPlanet, setHoveredPlanet] = useState<{
    milestone: SolarMilestone;
    screenX: number;
    screenY: number;
    screenR: number;
  } | null>(null);

  const flyToStep = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(-1, Math.min(SOLAR_MILESTONES.length - 1, nextIdx));
      if (clamped === targetIndexRef.current && !flightAnimRef.current?.active) return;

      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const dest = getDockPose(clamped, vw);
      const cur = { ...camPoseRef.current };

      const prevIdx = targetIndexRef.current;
      const movingForward = clamped >= prevIdx;
      setFlightDir(movingForward ? 'forward' : 'reverse');
      setArrivedIndex(null);
      setIsFlying(true);
      targetIndexRef.current = clamped;
      setTargetIndex(clamped);

      const chordX = dest.x - cur.x;
      const chordY = dest.y - cur.y;
      const chordZ = dest.z - cur.z;
      const chordDist = Math.hypot(chordX, chordY, chordZ) || 1;

      // Sweeping orbital arc control point perpendicular to chord (prevents clipping spheres)
      const perpX = -(chordZ / chordDist);
      const perpZ = chordX / chordDist;
      const sweepSign = movingForward ? -1 : 1;
      const sweepMag = Math.min(260, Math.max(48, chordDist * 0.24)) * sweepSign;

      const ctrlPos = {
        x: (cur.x + dest.x) * 0.5 + perpX * sweepMag,
        y: (cur.y + dest.y) * 0.5 + Math.min(85, Math.max(18, chordDist * 0.08)),
        z: (cur.z + dest.z) * 0.5 + perpZ * sweepMag,
      };

      const ctrlLook = {
        x: (cur.lookX + dest.lookX) * 0.5 + perpX * (sweepMag * 0.35),
        y: (cur.lookY + dest.lookY) * 0.5 + 12,
        z: (cur.lookZ + dest.lookZ) * 0.5 + perpZ * (sweepMag * 0.35),
      };

      const stepSpan = Math.max(1, Math.abs(clamped - prevIdx));
      const duration = Math.min(1850, 1080 + stepSpan * 125);

      flightAnimRef.current = {
        active: true,
        startTime: performance.now(),
        duration,
        from: cur,
        ctrlPos,
        ctrlLook,
        to: dest,
        bankSign: movingForward ? -1 : 1,
        targetIdx: clamped,
      };
    },
    []
  );

  // 60fps 3D Bezier orbital spline flight + banking roll + FOV warp loop
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = 0;

    const finishFlight = (anim: FlightAnimState) => {
      camPoseRef.current = { ...anim.to };
      velocityRef.current = 0;
      shipTelemetryRef.current.roll = 0;
      shipTelemetryRef.current.thrust = 0;
      flightAnimRef.current = null;
      setIsFlying(false);
      setSpeedDisplay(0);
      setDistanceDisplay(
        anim.targetIdx >= 0 ? SOLAR_MILESTONES[anim.targetIdx].distanceLabel : 'Overview'
      );

      if (anim.targetIdx >= 0) {
        setArrivedIndex(anim.targetIdx);
        const id = SOLAR_MILESTONES[anim.targetIdx].id;
        setExploredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      } else {
        setArrivedIndex(null);
      }
    };

    const stepLoop = (now: number) => {
      if (document.hidden) {
        frameId = 0;
        return;
      }
      const anim = flightAnimRef.current;
      if (anim && anim.active) {
        const rawT = motionQuery.matches
          ? 1
          : Math.min(1, Math.max(0, (now - anim.startTime) / anim.duration));

        if (rawT >= 1) {
          finishFlight(anim);
        } else {
          // Quintic C2 ease-in-out curve (silky liftoff, fast cruise, smooth retro braking)
          const t = rawT * rawT * rawT * (rawT * (rawT * 6 - 15) + 10);
          const u = 1 - t;
          const b0 = u * u;
          const b1 = 2 * u * t;
          const b2 = t * t;

          const x = b0 * anim.from.x + b1 * anim.ctrlPos.x + b2 * anim.to.x;
          const y = b0 * anim.from.y + b1 * anim.ctrlPos.y + b2 * anim.to.y;
          const z = b0 * anim.from.z + b1 * anim.ctrlPos.z + b2 * anim.to.z;

          // Smooth anticipatory look-ahead blend that settles squarely onto destination hero framing
          const lookT = Math.min(1, Math.pow(t, 0.88));
          const lu = 1 - lookT;
          const lookX =
            lu * lu * anim.from.lookX + 2 * lu * lookT * anim.ctrlLook.x + lookT * lookT * anim.to.lookX;
          const lookY =
            lu * lu * anim.from.lookY + 2 * lu * lookT * anim.ctrlLook.y + lookT * lookT * anim.to.lookY;
          const lookZ =
            lu * lu * anim.from.lookZ + 2 * lu * lookT * anim.ctrlLook.z + lookT * lookT * anim.to.lookZ;

          const bell = Math.pow(Math.sin(Math.PI * t), 1.25);
          const roll = anim.bankSign * bell * 0.14;
          const fovBoost = bell * 0.85;

          const dx = x - camPoseRef.current.x;
          const dy = y - camPoseRef.current.y;
          const dz = z - camPoseRef.current.z;
          const frameSpeed = Math.hypot(dx, dy, dz);

          camPoseRef.current = { x, y, z, lookX, lookY, lookZ, roll, fovBoost };
          velocityRef.current = frameSpeed;
          shipTelemetryRef.current.roll = roll;
          shipTelemetryRef.current.thrust = bell;

          if (now - hudSyncTickRef.current > 48) {
            hudSyncTickRef.current = now;
            setSpeedDisplay(Math.round(frameSpeed * 1450));
            const maxZ = 1320;
            const approxAu = Math.min(39.48, Math.max(0, (Math.max(0, z) / maxZ) * 39.48)).toFixed(2);
            setDistanceDisplay(z <= -220 ? 'Overview' : `${approxAu} AU`);
          }
        }
      }

      frameId = window.requestAnimationFrame(stepLoop);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (frameId !== 0) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
      } else if (frameId === 0) {
        frameId = window.requestAnimationFrame(stepLoop);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    if (!document.hidden) {
      frameId = window.requestAnimationFrame(stepLoop);
    }
    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Re-calibrate docked camera framing cleanly on viewport resize
  useEffect(() => {
    const onResize = () => {
      if (flightAnimRef.current?.active) return;
      camPoseRef.current = getDockPose(targetIndexRef.current, window.innerWidth);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keyboard navigation: W / Up / Right / Space -> next planet, S / Down / Left -> previous, ESC -> Home
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || k === 'w' || e.key === ' ') {
        e.preventDefault();
        flyToStep(targetIndexRef.current + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || k === 's') {
        e.preventDefault();
        flyToStep(targetIndexRef.current - 1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [flyToStep, onExit]);

  // Mouse wheel navigation: 1 scroll gesture = 1 planet step
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const now = performance.now();
    if (now - wheelCooldownRef.current < 420) return;
    if (Math.abs(e.deltaY) < 12) return;
    wheelCooldownRef.current = now;
    if (e.deltaY > 0) {
      flyToStep(targetIndexRef.current + 1);
    } else {
      flyToStep(targetIndexRef.current - 1);
    }
  };

  // Front-most occlusion-aware mouse hit testing against live 3D projected circles
  const pickPlanetAtPointer = (
    clientX: number,
    clientY: number,
    rect: DOMRect
  ): ProjectedHitPlanet | null => {
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const list = projectedHitsRef.current;

    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      const hasRings = p.milestone.id === 'saturn' || p.milestone.id === 'uranus';
      const hitR = Math.max(18, p.screenR * (hasRings ? 1.55 : 1.12));
      if (Math.hypot(cx - p.screenX, cy - p.screenY) <= hitR) {
        return p;
      }
    }
    return null;
  };

  const handlePointerMoveCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    // Gentle cockpit head-tracking parallax & responsive third-person ship drift
    const nx = (cx / Math.max(rect.width, 1) - 0.5) * 0.055;
    const ny = (0.5 - cy / Math.max(rect.height, 1)) * 0.042;
    pointerTiltRef.current = { x: nx, y: ny };
    shipTelemetryRef.current.tiltX = nx;
    shipTelemetryRef.current.tiltY = ny;

    const hit = pickPlanetAtPointer(e.clientX, e.clientY, rect);
    setHoveredPlanet(
      hit
        ? {
            milestone: hit.milestone,
            screenX: hit.screenX,
            screenY: hit.screenY,
            screenR: hit.screenR,
          }
        : null
    );
  };

  const handleClickCanvas = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const hit = pickPlanetAtPointer(e.clientX, e.clientY, rect);
    if (hit) {
      const idx = SOLAR_MILESTONES.findIndex((m) => m.id === hit.milestone.id);
      if (idx >= 0) flyToStep(idx);
    }
  };

  const arrivedMilestone = arrivedIndex !== null ? SOLAR_MILESTONES[arrivedIndex] : null;
  const targetMilestone = targetIndex >= 0 ? SOLAR_MILESTONES[targetIndex] : null;
  const dockedId = !isFlying && arrivedMilestone ? arrivedMilestone.id : null;

  const botStatusText = isFlying
    ? flightDir === 'forward'
      ? `Cruising toward ${targetMilestone ? targetMilestone.name : 'deep space'}...`
      : `Returning toward ${targetMilestone ? targetMilestone.name : 'solar overview'}...`
    : !arrivedMilestone
      ? 'Select a planet or move via W / S or Arrows'
      : `Orbit locked · ${arrivedMilestone.name} (${arrivedMilestone.distanceLabel})`;

  return (
    <div
      onWheel={handleWheel}
      className={`fixed inset-0 z-30 overflow-hidden select-none ${
        isLight ? 'bg-[#EDF5FE]' : 'bg-[#09090B]'
      }`}
    >
      {/* Native Browser WebGL2 3D Orbital Camera, Planets & Skybox */}
      <SolarWebGLCanvas
        camPoseRef={camPoseRef}
        velocityRef={velocityRef}
        pointerTiltRef={pointerTiltRef}
        dockedId={dockedId}
        hoveredId={hoveredPlanet ? hoveredPlanet.milestone.id : null}
        projectedHitsRef={projectedHitsRef}
        onPointerMoveCanvas={handlePointerMoveCanvas}
        onClickCanvas={handleClickCanvas}
        cursorPointer={hoveredPlanet !== null}
        theme={theme}
      />

      {/* Interactive Hovered Planet Identification Tag */}
      {hoveredPlanet && hoveredPlanet.milestone.id !== dockedId && (
        <div
          className={`pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-full rounded-md px-2.5 py-1 text-center backdrop-blur-md shadow-lg border ${
            isLight
              ? 'border-indigo-300 bg-white/92 text-zinc-900'
              : 'border-indigo-400/40 bg-[#0B0C10]/88 text-zinc-100'
          }`}
          style={{
            left: Math.min(Math.max(90, hoveredPlanet.screenX), (typeof window !== 'undefined' ? window.innerWidth : 1200) - 90),
            top: Math.max(76, hoveredPlanet.screenY - Math.max(24, hoveredPlanet.screenR * 1.18)),
          }}
        >
          <div
            className={`font-mono text-[10px] uppercase tracking-wider ${
              isLight ? 'text-indigo-600' : 'text-sky-300'
            }`}
          >
            {String(hoveredPlanet.milestone.order).padStart(2, '0')} · {hoveredPlanet.milestone.name}
          </div>
          <div
            className={`font-body text-[11px] font-medium whitespace-nowrap ${
              isLight ? 'text-zinc-900' : 'text-zinc-100'
            }`}
          >
            {hoveredPlanet.milestone.subtitle}
          </div>
        </div>
      )}

      {/* Right-Side Perspective Chase Cruiser & Companion Bot */}
      <SolarCockpitCrew
        isFlying={isFlying}
        isDocked={dockedId !== null}
        direction={flightDir}
        botStatus={botStatusText}
        telemetryRef={shipTelemetryRef}
        theme={theme}
      />

      {/* Top Navigation & Telemetry Bar */}
      <header className="relative z-30 max-w-7xl mx-auto px-gutter-md md:px-gutter-xl pt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md backdrop-blur-md border font-mono text-label-sm uppercase tracking-wider transition-colors cursor-pointer ${
              isLight
                ? 'bg-white/88 border-zinc-200 hover:border-indigo-400 text-zinc-900 hover:text-indigo-600 shadow-xs'
                : 'bg-[#0B0C10]/80 border-white/15 hover:border-sky-400 text-zinc-100 hover:text-sky-300'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              home
            </span>
            <span>Go Home</span>
          </button>

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${isLight ? 'dark cosmos' : 'daylight sun'} theme`}
              className={`w-9 h-9 rounded-md backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? 'bg-white/88 border-zinc-200 hover:border-indigo-400 text-zinc-700 hover:text-indigo-600 shadow-xs'
                  : 'bg-[#0B0C10]/80 border-white/15 hover:border-sky-400 text-zinc-200 hover:text-sky-300'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isLight ? 'dark_mode' : 'light_mode'}
              </span>
            </button>
          )}
        </div>

        <div
          className={`flex flex-wrap items-center gap-2 sm:gap-3 px-3.5 py-1.5 rounded-full backdrop-blur-md border font-mono text-[11px] tabular-nums ${
            isLight
              ? 'bg-white/88 border-zinc-200 text-zinc-700 shadow-xs'
              : 'bg-[#0B0C10]/80 border-white/10 text-zinc-200'
          }`}
        >
          <span className={`font-semibold ${isLight ? 'text-indigo-600' : 'text-sky-400'}`}>
            OVERVIEW {exploredIds.length}/{SOLAR_MILESTONES.length}
          </span>
          <span className={isLight ? 'text-zinc-300' : 'text-zinc-600'}>|</span>
          <span>{distanceDisplay}</span>
          <span className={`hidden sm:inline ${isLight ? 'text-zinc-300' : 'text-zinc-600'}`}>|</span>
          <span className={`hidden sm:inline ${isLight ? 'text-sky-700' : 'text-sky-300'}`}>
            {speedDisplay > 0 ? `${speedDisplay.toLocaleString()} KM/H` : 'ORBIT LOCK'}
          </span>
        </div>
      </header>

      {/* Slim Origin Guidance Chip (Positioned bottom-left so all 9 planets remain unobstructed) */}
      <AnimatePresence>
        {!isFlying && targetIndex === -1 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
            className={`fixed left-4 sm:left-8 bottom-32 sm:bottom-28 z-20 max-w-xs sm:max-w-sm rounded-xl backdrop-blur-md border px-4 py-3 flex flex-col gap-2 shadow-xl ${
              isLight
                ? 'bg-white/88 border-zinc-200 text-zinc-900'
                : 'bg-[#0B0C10]/78 border-indigo-400/30 text-zinc-100'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span
                className={`font-mono text-[10px] uppercase tracking-wider font-medium ${
                  isLight ? 'text-indigo-600' : 'text-sky-300'
                }`}
              >
                SOLAR OVERVIEW // 9 PLANETS
              </span>
            </div>
            <p className={`font-body text-[13px] leading-snug ${isLight ? 'text-zinc-600' : 'text-zinc-200'}`}>
              Select a planet or move via{' '}
              <span className={`font-mono font-medium ${isLight ? 'text-indigo-600' : 'text-sky-300'}`}>
                W / S
              </span>{' '}
              or{' '}
              <span className={`font-mono font-medium ${isLight ? 'text-indigo-600' : 'text-sky-300'}`}>
                Arrows
              </span>{' '}
              to explore the overview.
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => flyToStep(0)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 text-white font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                <span>Start at Mercury →</span>
              </button>
              <button
                type="button"
                onClick={() => flyToStep(-1)}
                className="sr-only"
                tabIndex={-1}
              >
                Overview
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Translucent Milestone Card (Displayed cleanly beside large docked planet on arrival) */}
      <AnimatePresence mode="wait">
        {!isFlying && arrivedMilestone && (
          <motion.article
            key={arrivedMilestone.id}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed left-4 right-4 sm:right-auto sm:left-8 md:left-10 bottom-32 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-30 w-auto sm:w-[365px] md:w-[395px] max-h-[42vh] sm:max-h-[68vh] overflow-y-auto rounded-xl backdrop-blur-md border p-4 sm:p-5 flex flex-col gap-3 ${
              isLight
                ? 'bg-white/90 border-zinc-200 text-zinc-900 shadow-[0_20px_50px_-14px_rgba(9,9,11,0.16)]'
                : 'bg-[#0B0C10]/76 border-white/15 text-zinc-100 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.82)]'
            }`}
          >
            <div
              className={`flex items-start justify-between gap-2 border-b pb-2.5 ${
                isLight ? 'border-zinc-200' : 'border-white/15'
              }`}
            >
              <div className="flex flex-col gap-0.5">
                <span
                  className={`font-mono text-[11px] uppercase tracking-wider font-medium ${
                    isLight ? 'text-indigo-600' : 'text-sky-300'
                  }`}
                >
                  {arrivedMilestone.category} · {arrivedMilestone.period}
                </span>
                <h2
                  className={`font-headline text-headline-sm ${
                    isLight ? 'text-zinc-950' : 'text-white'
                  }`}
                >
                  {arrivedMilestone.name} — {arrivedMilestone.subtitle}
                </h2>
              </div>
              <span
                className={`font-mono text-[11px] px-2 py-0.5 rounded shrink-0 border ${
                  isLight
                    ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
                    : 'text-sky-200 bg-sky-500/15 border-sky-400/30'
                }`}
              >
                {arrivedMilestone.distanceLabel}
              </span>
            </div>

            {arrivedMilestone.isConnectHub && (
              <div
                className={`rounded-lg border p-3.5 flex flex-col gap-3 ${
                  isLight
                    ? 'bg-zinc-50 border-zinc-200'
                    : 'bg-white/[0.04] border-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-full border flex items-center justify-center shrink-0 ${
                      isLight
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                        : 'bg-indigo-500/20 border-sky-300/40 text-sky-200'
                    }`}
                  >
                    <span className="font-mono text-title-md font-semibold">
                      {ENGINEER_PROFILE.monogram}
                    </span>
                  </div>
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span
                      className={`font-title text-[14px] font-semibold truncate ${
                        isLight ? 'text-zinc-950' : 'text-white'
                      }`}
                    >
                      {ENGINEER_PROFILE.name}
                    </span>
                    <span
                      className={`font-mono text-[11px] truncate ${
                        isLight ? 'text-zinc-600' : 'text-zinc-300'
                      }`}
                    >
                      {ENGINEER_PROFILE.location}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`mailto:${ENGINEER_PROFILE.email}`}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-[11px] uppercase tracking-wider transition-colors"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      mail
                    </span>
                    <span>Email</span>
                  </a>
                  <a
                    href={ENGINEER_PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md border font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      isLight
                        ? 'bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-800'
                        : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-sky-200'
                    }`}
                  >
                    <span>GitHub</span>
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                  <a
                    href={ENGINEER_PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md border font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      isLight
                        ? 'bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-800'
                        : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-sky-200'
                    }`}
                  >
                    <span>LinkedIn</span>
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                  <a
                    href={ENGINEER_PROFILE.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md border font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      isLight
                        ? 'bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-800'
                        : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-sky-200'
                    }`}
                  >
                    <span>LeetCode</span>
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </div>
              </div>
            )}

            {arrivedMilestone.isEndingSlide && (
              <div
                className={`rounded-lg border p-3 flex items-center justify-between gap-3 ${
                  isLight
                    ? 'bg-indigo-50/90 border-indigo-200 text-indigo-950'
                    : 'bg-indigo-600/20 border-sky-400/35 text-sky-100'
                }`}
              >
                <span className="font-body text-[13px]">
                  Ready to return to the main portfolio? 🚀
                </span>
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-[11px] uppercase tracking-wider shrink-0 cursor-pointer transition-colors"
                >
                  <span>Go Home</span>
                </button>
              </div>
            )}

            <p
              className={`font-body text-[14px] leading-relaxed ${
                isLight ? 'text-zinc-700' : 'text-zinc-100'
              }`}
            >
              {arrivedMilestone.description}
            </p>

            <ul className="flex flex-col gap-1.5">
              {arrivedMilestone.highlights.map((item) => (
                <li
                  key={item}
                  className={`flex items-start gap-2 font-body text-[13px] ${
                    isLight ? 'text-zinc-700' : 'text-zinc-200'
                  }`}
                >
                  <span
                    className={`font-mono mt-0.5 select-none ${
                      isLight ? 'text-indigo-600' : 'text-sky-300'
                    }`}
                    aria-hidden="true"
                  >
                    &gt;
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {arrivedMilestone.tags.map((tag) => (
                <span
                  key={tag}
                  className={`px-2 py-0.5 rounded border font-mono text-[11px] ${
                    isLight
                      ? 'bg-zinc-100 border-zinc-200 text-zinc-700'
                      : 'bg-white/[0.05] border-white/10 text-sky-200'
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.article>
        )}
      </AnimatePresence>

      {/* Bottom Planet Radar Strip & Step Navigation Controls */}
      <footer
        className={`fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-t px-gutter-md md:px-gutter-xl pb-4 pt-6 ${
          isLight
            ? 'from-white/95 via-white/80 to-transparent'
            : 'from-[#09090B] via-[#09090B]/90 to-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col gap-2.5">
          {/* Direct Clickable Overview + 9-Planet Radar Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => flyToStep(-1)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                targetIndex === -1
                  ? isLight
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-indigo-500/25 border-indigo-400 text-white shadow-[0_0_12px_rgba(129,140,248,0.3)]'
                  : isLight
                    ? 'bg-white/90 border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:border-zinc-400'
                    : 'bg-[#111216]/85 border-white/10 text-zinc-400 hover:text-zinc-100 hover:border-white/25'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
              <span>Overview</span>
            </button>

            {SOLAR_MILESTONES.map((station, idx) => {
              const active = idx === targetIndex;
              const visited = exploredIds.includes(station.id);
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => flyToStep(idx)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? isLight
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                        : 'bg-sky-500/25 border-sky-400 text-white shadow-[0_0_12px_rgba(56,189,248,0.3)]'
                      : visited
                        ? isLight
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                          : 'bg-[#161923]/85 border-sky-500/40 text-sky-200'
                        : isLight
                          ? 'bg-white/90 border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:border-zinc-400'
                          : 'bg-[#111216]/85 border-white/10 text-zinc-400 hover:text-zinc-100 hover:border-white/25'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: RADAR_COLORS[station.id] }}
                  />
                  <span>{station.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={targetIndex <= -1}
              onClick={() => flyToStep(targetIndex - 1)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border font-mono text-[12px] uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                isLight
                  ? 'bg-white border-zinc-200 text-zinc-900 hover:border-indigo-400'
                  : 'bg-[#111216]/90 border-white/15 text-zinc-100 hover:border-sky-400'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back</span>
            </button>

            <span
              className={`hidden md:inline font-mono text-[11px] ${
                isLight ? 'text-zinc-600' : 'text-zinc-400'
              }`}
            >
              Select a planet or move via W / S or Arrows · Scroll to step · ESC to Go Home
            </span>

            <button
              type="button"
              disabled={targetIndex >= SOLAR_MILESTONES.length - 1}
              onClick={() => flyToStep(targetIndex + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 text-white font-mono text-[12px] font-semibold uppercase tracking-wider shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span>Forward</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
