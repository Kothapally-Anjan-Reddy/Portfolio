import { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

interface SolarParallaxStageProps {
  theme: 'dark' | 'light';
  onEnterMemories: () => void;
}

const PLANET_ORBITS = [
  { id: 'inner-1', rx: 95, ry: 28, angle: 205, r: 4.5, lightCol: '#64748B', darkCol: '#94A3B8' },
  { id: 'inner-2', rx: 145, ry: 42, angle: 332, r: 6.5, lightCol: '#D97706', darkCol: '#FBBF24' },
  { id: 'earth', rx: 202, ry: 58, angle: 28, r: 7.8, lightCol: '#0284C7', darkCol: '#38BDF8' },
  { id: 'mars', rx: 260, ry: 74, angle: 162, r: 5.5, lightCol: '#EA580C', darkCol: '#FB923C' },
  { id: 'jupiter', rx: 330, ry: 94, angle: 18, r: 12.5, lightCol: '#B45309', darkCol: '#F59E0B' },
  { id: 'saturn', rx: 405, ry: 114, angle: 192, r: 10.2, lightCol: '#4F46E5', darkCol: '#818CF8', ringed: true },
];

export function SolarParallaxStage({ theme, onEnterMemories }: SolarParallaxStageProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isDark = theme === 'dark';

  const [activeScene, setActiveScene] = useState<'horizon' | 'terminator'>('horizon');
  const [diagramMode, setDiagramMode] = useState<'both' | 'day' | 'night'>('both');

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const next = latest >= 0.48 ? 'terminator' : 'horizon';
    setActiveScene((prev) => (prev === next ? prev : next));
  });

  // Scene 1: Citadel & Solar Horizon glides gently downward and recedes as user scrolls down (reverses on scroll up)
  const scene1Opacity = useTransform(smoothProgress, [0, 0.24, 0.56], [1, 1, 0]);
  const scene1Y = useTransform(smoothProgress, [0, 0.56], [0, 145]);
  const scene1Scale = useTransform(smoothProgress, [0, 0.56], [1, 0.9]);
  const castleY = useTransform(smoothProgress, [0, 0.58], [0, 175]);
  const sunOrMoonY = useTransform(smoothProgress, [0, 0.6], [0, -45]);

  // Midpoint Volumetric Cloud / Cosmic Mist Transition Veil (peaking between scenes, parting smoothly both ways)
  const cloudLeftX = useTransform(smoothProgress, [0.06, 0.46, 0.92], ['-28%', '4%', '-36%']);
  const cloudRightX = useTransform(smoothProgress, [0.06, 0.46, 0.92], ['28%', '-4%', '36%']);
  const cloudCenterY = useTransform(smoothProgress, [0.1, 0.46, 0.88], [130, -8, -125]);
  const cloudOpacity = useTransform(
    smoothProgress,
    [0.05, 0.28, 0.48, 0.7, 0.95],
    [0.2, 0.85, 0.98, 0.82, 0.12]
  );
  const cloudScale = useTransform(smoothProgress, [0.1, 0.48, 0.9], [0.95, 1.14, 1.04]);

  // Scene 2: Day & Night Terminator Diagram rises cleanly behind parting clouds (reverses smoothly on scroll up)
  const scene2Opacity = useTransform(smoothProgress, [0.38, 0.68, 1], [0, 1, 1]);
  const scene2Y = useTransform(smoothProgress, [0.38, 0.72, 1], [115, 0, 0]);
  const scene2Scale = useTransform(smoothProgress, [0.38, 0.72, 1], [0.93, 1, 1]);

  const scrollToScene = (target: 'horizon' | 'terminator') => {
    setActiveScene(target);
    if (prefersReduced || !runwayRef.current) return;
    const rect = runwayRef.current.getBoundingClientRect();
    const absTop = rect.top + window.scrollY;
    const travel = Math.max(0, runwayRef.current.offsetHeight - window.innerHeight);
    const destY = target === 'horizon' ? absTop : absTop + travel * 0.94;
    window.scrollTo({ top: destY, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Solar System Day and Night Interactive Parallax Observatory"
      className="w-full border-t border-zinc-200 dark:border-white/[0.07] bg-transparent"
    >
      <div
        ref={runwayRef}
        className={`max-w-7xl mx-auto px-gutter-md md:px-gutter-xl ${
          prefersReduced ? 'py-14' : 'pt-8 pb-8 h-[145vh]'
        }`}
      >
        <div
          className={`${
            prefersReduced ? 'relative' : 'sticky top-[72px]'
          } flex flex-col gap-3`}
        >
          {/* Compact Top HUD Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
                Celestial Mechanics · Scroll Parallax
              </span>
              <h2 className="font-headline text-title-md sm:text-headline-sm md:text-headline-lg text-zinc-950 dark:text-white text-balance">
                Solar Horizon, Drifting Clouds &amp; Day/Night Terminator
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollToScene('horizon')}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md font-mono text-[10px] sm:text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                  activeScene === 'horizon'
                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-indigo-600 dark:border-indigo-400/50'
                    : 'bg-white/80 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:border-indigo-400'
                }`}
              >
                01 · Sky Citadel &amp; Orbits
              </button>
              <button
                type="button"
                onClick={() => scrollToScene('terminator')}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md font-mono text-[10px] sm:text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                  activeScene === 'terminator'
                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-indigo-600 dark:border-indigo-400/50'
                    : 'bg-white/80 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:border-indigo-400'
                }`}
              >
                02 · Day &amp; Night Diagram
              </button>
            </div>
          </div>

          {/* Framed Multi-Layer Scroll Viewport */}
          <div
            className={`relative w-full h-[430px] sm:h-[490px] lg:h-[520px] rounded-2xl overflow-hidden hud-frame border transition-colors duration-500 ${
              isDark
                ? 'bg-gradient-to-b from-[#0C1020] via-[#101322] to-[#09090B] border-white/[0.09] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]'
                : 'bg-gradient-to-b from-sky-100/90 via-[#F4F8FF] to-white border-zinc-200 shadow-[0_20px_50px_-14px_rgba(9,9,11,0.1)]'
            }`}
          >
            {/* SCENE 1: Sky Observatory Citadel & Heliocentric Planetary Orbits */}
            <motion.div
              style={
                prefersReduced
                  ? {
                      opacity: activeScene === 'horizon' ? 1 : 0,
                      pointerEvents: activeScene === 'horizon' ? 'auto' : 'none',
                    }
                  : {
                      opacity: scene1Opacity,
                      y: scene1Y,
                      scale: scene1Scale,
                    }
              }
              className="absolute inset-0 z-10 flex flex-col justify-between p-5 sm:p-7 will-change-transform"
            >
              {/* Scene 1 Top Caption */}
              <div className="relative z-20 flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1 max-w-md">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-indigo-600 dark:text-sky-300 font-medium">
                    {isDark ? 'Night Sky Observatory · Moonlit Meridian' : 'Sunlit Sky Citadel · Heliocentric Ecliptic'}
                  </span>
                  <p className="font-body text-[13px] sm:text-body-md text-zinc-700 dark:text-zinc-300">
                    {isDark
                      ? 'Keep scrolling down to glide through atmospheric stardust clouds into the Day/Night planetary terminator diagram — scroll up anytime to return.'
                      : 'Scroll down gently as foreground sunlit clouds sweep over the citadel horizon to reveal the planetary Day/Night illumination model below.'}
                  </p>
                </div>
                <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-white/85 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-sky-200 shrink-0">
                  {isDark ? 'ECLIPSE // NIGHT SKY' : 'SOLAR NOON // DAYLIGHT'}
                </span>
              </div>

              {/* Layer 1 SVG: Heliocentric Orbits + Celestial Citadel Silhouette */}
              <svg
                viewBox="0 0 1120 430"
                className="absolute inset-0 w-full h-full pointer-events-none select-none"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="solarParallaxDayOrb" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={isDark ? '#E0E7FF' : '#FEF9C3'} />
                    <stop offset="35%" stopColor={isDark ? '#818CF8' : '#FBBF24'} />
                    <stop offset="100%" stopColor={isDark ? 'rgba(99,102,241,0)' : 'rgba(245,158,11,0)'} />
                  </radialGradient>
                  <linearGradient id="solarParallaxCitadelGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={isDark ? '#1E2540' : '#CBD5E1'} />
                    <stop offset="100%" stopColor={isDark ? '#09090D' : '#E2E8F0'} />
                  </linearGradient>
                </defs>

                {/* Sun / Celestial Beacon shifting inversely on scroll */}
                <motion.g style={prefersReduced ? undefined : { y: sunOrMoonY }}>
                  <circle
                    cx="560"
                    cy="158"
                    r={isDark ? 98 : 118}
                    fill="url(#solarParallaxDayOrb)"
                    opacity={isDark ? 0.45 : 0.72}
                  />
                  <circle
                    cx="560"
                    cy="158"
                    r={isDark ? 26 : 30}
                    fill={isDark ? '#C7D2FE' : '#F59E0B'}
                    stroke={isDark ? '#38BDF8' : '#FEF08A'}
                    strokeWidth="2.5"
                  />
                </motion.g>

                {/* Elliptical Heliocentric Planetary Orbits */}
                <g opacity={isDark ? 0.52 : 0.46}>
                  {PLANET_ORBITS.map((orbit) => {
                    const rad = (orbit.angle * Math.PI) / 180;
                    const px = 560 + orbit.rx * Math.cos(rad);
                    const py = 158 + orbit.ry * Math.sin(rad);
                    const pColor = isDark ? orbit.darkCol : orbit.lightCol;
                    return (
                      <g key={orbit.id}>
                        <ellipse
                          cx="560"
                          cy="158"
                          rx={orbit.rx}
                          ry={orbit.ry}
                          fill="none"
                          stroke={isDark ? '#6366F1' : '#0284C7'}
                          strokeWidth="1"
                          strokeDasharray="4 5"
                        />
                        <circle cx={px} cy={py} r={orbit.r} fill={pColor} />
                        {orbit.ringed && (
                          <ellipse
                            cx={px}
                            cy={py}
                            rx={orbit.r * 1.95}
                            ry={orbit.r * 0.55}
                            fill="none"
                            stroke={isDark ? '#A5B4FC' : '#4F46E5'}
                            strokeWidth="1.6"
                            transform={`rotate(-16 ${px} ${py})`}
                          />
                        )}
                      </g>
                    );
                  })}
                </g>

                {/* Architectural Sky Observatory Citadel descending swiftly beneath clouds */}
                <motion.g style={prefersReduced ? undefined : { y: castleY }}>
                  {/* Distant Mountain / Cloud-Island Plinth */}
                  <path
                    d="M280 430 Q410 315 560 326 Q710 315 840 430 Z"
                    fill={isDark ? '#121524' : '#E2E8F0'}
                    opacity="0.92"
                  />
                  {/* Observatory Sanctuary Towers & Spires */}
                  <g fill="url(#solarParallaxCitadelGrad)" stroke={isDark ? 'rgba(129,140,248,0.35)' : 'rgba(79,70,229,0.22)'} strokeWidth="1">
                    {/* Left Telescope Wing */}
                    <rect x="448" y="302" width="42" height="72" rx="3" />
                    <path d="M448 302 Q469 278 490 302 Z" />
                    {/* Central Sanctuary Dome */}
                    <rect x="515" y="276" width="90" height="96" rx="4" />
                    <path d="M518 276 Q560 222 602 276 Z" />
                    <line x1="560" y1="224" x2="560" y2="246" strokeWidth="2" />
                    <circle cx="560" cy="222" r="3" fill={isDark ? '#38BDF8' : '#4F46E5'} />
                    {/* Right Astrolabe Spire */}
                    <rect x="628" y="294" width="38" height="78" rx="3" />
                    <polygon points="626,294 647,254 668,294" />
                    {/* Warm Beacon Windows */}
                    <rect x="546" y="304" width="28" height="22" rx="14" fill={isDark ? '#38BDF8' : '#4F46E5'} opacity="0.65" />
                    <rect x="462" y="324" width="14" height="16" rx="7" fill={isDark ? '#818CF8' : '#0284C7'} opacity="0.55" />
                    <rect x="641" y="318" width="12" height="16" rx="6" fill={isDark ? '#818CF8' : '#0284C7'} opacity="0.55" />
                  </g>
                </motion.g>
              </svg>

              {/* Scene 1 Bottom Prompt */}
              <div className="relative z-20 flex items-center justify-between pt-4 mt-auto">
                <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                  SCROLL DOWN ↓ TO PART CLOUDS &amp; REVEAL TERMINATOR DIAGRAM
                </span>
                <span className="hidden sm:inline font-mono text-[11px] text-indigo-600 dark:text-sky-300">
                  1.0 AU ECLIPTIC HORIZON
                </span>
              </div>
            </motion.div>

            {/* SCENE 2: Planetary Day & Night Terminator Diagram (Rises cleanly from behind the clouds) */}
            <motion.div
              style={
                prefersReduced
                  ? {
                      opacity: activeScene === 'terminator' ? 1 : 0,
                      pointerEvents: activeScene === 'terminator' ? 'auto' : 'none',
                    }
                  : {
                      opacity: scene2Opacity,
                      y: scene2Y,
                      scale: scene2Scale,
                    }
              }
              className="absolute inset-0 z-10 p-4 sm:p-7 flex flex-col justify-between gap-3 sm:gap-4 overflow-y-auto lg:overflow-hidden will-change-transform"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-indigo-600 dark:text-sky-400 font-medium">
                    Solar Irradiance · Axial Day &amp; Night Terminator
                  </span>
                  <h3 className="font-title text-title-md sm:text-headline-sm text-zinc-950 dark:text-white">
                    Sunlit Day Hemisphere vs. Night Umbra Physics
                  </h3>
                </div>

                {/* Diagram Filter Switch */}
                <div className="flex items-center gap-1 rounded-lg bg-zinc-100 dark:bg-white/[0.05] p-1 border border-zinc-200 dark:border-white/10">
                  {(['both', 'day', 'night'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDiagramMode(mode)}
                      className={`px-2.5 py-1 rounded-md font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                        diagramMode === mode
                          ? 'bg-indigo-600 text-white'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                      }`}
                    >
                      {mode === 'both' ? 'Combined' : mode === 'day' ? 'Day Side' : 'Night Side'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive SVG Terminator & Axial Tilt Schematic */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-center flex-1 min-h-0">
                <div className="lg:col-span-7 h-[200px] sm:h-[260px] lg:h-full lg:max-h-[340px] rounded-xl border border-zinc-200/80 dark:border-white/10 bg-white/70 dark:bg-[#09090D]/80 p-2 sm:p-3 flex items-center justify-center overflow-hidden">
                  <svg viewBox="0 0 640 310" className="w-full h-full max-h-[300px]" aria-label="Planetary day and night illumination diagram">
                    <defs>
                      <radialGradient id="solarParallaxTerminatorSphere" cx="28%" cy="46%" r="65%">
                        <stop offset="0%" stopColor="#FEF08A" />
                        <stop offset="32%" stopColor="#38BDF8" />
                        <stop offset="72%" stopColor="#4F46E5" />
                        <stop offset="100%" stopColor="#09090B" />
                      </radialGradient>
                      <linearGradient id="solarParallaxRay" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.92" />
                        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.08" />
                      </linearGradient>
                    </defs>

                    {/* Solar Irradiance Vector Arrows (Day Side Left) */}
                    <g opacity={diagramMode === 'night' ? 0.16 : 0.95} className="transition-opacity duration-300">
                      {[65, 110, 155, 200, 245].map((rayY) => (
                        <g key={rayY}>
                          <line
                            x1="28"
                            y1={rayY}
                            x2="215"
                            y2={rayY}
                            stroke="url(#solarParallaxRay)"
                            strokeWidth="2"
                            strokeDasharray="6 4"
                          />
                          <polygon points={`215,${rayY - 4} 225,${rayY} 215,${rayY + 4}`} fill="#F59E0B" />
                        </g>
                      ))}
                      <text x="28" y="42" className="fill-amber-600 dark:fill-amber-300 text-[11px] font-mono">
                        SOLAR IRRADIANCE · 1361 W/M²
                      </text>
                    </g>

                    {/* Planetary Sphere split across Tilted 23.4 deg Day/Night Terminator */}
                    <circle
                      cx="350"
                      cy="155"
                      r="96"
                      fill="url(#solarParallaxTerminatorSphere)"
                      stroke={isDark ? 'rgba(56,189,248,0.45)' : 'rgba(79,70,229,0.45)'}
                      strokeWidth="1.5"
                    />

                    {/* Night Side Umbra Overlay mask emphasis when filtering Night */}
                    <path
                      d="M350 59 A96 96 0 0 1 350 251 Q324 155 350 59 Z"
                      fill={isDark ? 'rgba(9,9,15,0.68)' : 'rgba(15,23,42,0.58)'}
                      opacity={diagramMode === 'day' ? 0.25 : 0.85}
                      className="transition-opacity duration-300"
                    />

                    {/* Axial Tilt Axis (23.4 deg) */}
                    <line
                      x1="312"
                      y1="38"
                      x2="388"
                      y2="272"
                      stroke={isDark ? '#38BDF8' : '#4F46E5'}
                      strokeWidth="1.6"
                      strokeDasharray="4 4"
                    />
                    <text x="394" y="54" className="fill-indigo-600 dark:fill-sky-300 text-[10px] font-mono">
                      AXIAL TILT · 23.4°
                    </text>

                    {/* Vertical Twilight Terminator Ring */}
                    <ellipse
                      cx="350"
                      cy="155"
                      rx="14"
                      ry="96"
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth="1.5"
                      strokeDasharray="3 4"
                      opacity="0.8"
                    />
                    <text x="294" y="286" className="fill-zinc-600 dark:fill-zinc-300 text-[10px] font-mono">
                      TERMINATOR (DUSK / DAWN LINE)
                    </text>

                    {/* Night-Side Orbiting Moon & Escape Vector */}
                    <g opacity={diagramMode === 'day' ? 0.22 : 1} className="transition-opacity duration-300">
                      <ellipse
                        cx="350"
                        cy="155"
                        rx="190"
                        ry="46"
                        fill="none"
                        stroke={isDark ? 'rgba(129,140,248,0.42)' : 'rgba(79,70,229,0.28)'}
                        strokeWidth="1.2"
                        transform="rotate(-12 350 155)"
                      />
                      <circle cx="534" cy="116" r="11" fill={isDark ? '#E2E8F0' : '#475569'} stroke="#38BDF8" strokeWidth="1.5" />
                      <circle cx="531" cy="116" r="9.5" fill={isDark ? '#09090D' : '#1E293B'} />
                      <text x="488" y="92" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono">
                        LUNAR UMBRA ARC
                      </text>
                      {/* Night-side City Glints */}
                      <circle cx="394" cy="134" r="2.2" fill="#FDE047" />
                      <circle cx="408" cy="168" r="2.4" fill="#FDE047" />
                      <circle cx="378" cy="186" r="1.8" fill="#FBBF24" />
                    </g>
                  </svg>
                </div>

                {/* Right Readout Notes + Direct 3D Space Explorer CTA */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-3 h-full max-h-[340px]">
                  <div className="rounded-lg border border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-3.5 flex flex-col gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-300 font-semibold">
                      Day Hemisphere · Solar Scatter
                    </span>
                    <p className="font-body text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      Parallel solar flux illuminates the day hemisphere while shorter blue
                      wavelengths scatter along the horizon limb.
                    </p>
                  </div>

                  <div className="rounded-lg border border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-3.5 flex flex-col gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-indigo-600 dark:text-sky-300 font-semibold">
                      Night Hemisphere · Orbital Deep Space
                    </span>
                    <p className="font-body text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      Beyond the 23.4° terminator boundary, night umbra reveals Earth-shine city
                      glints, lunar phase geometry, and dark-sky celestial coordinates.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onEnterMemories}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-mono text-[12px] uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>Launch Full 3D Universe Overview</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      rocket_launch
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>

            {/* VOLUMETRIC DRIFTING CLOUD / COSMIC VAPOR CURTAIN (Glides across smoothly on scroll UP & DOWN!) */}
            {!prefersReduced && (
              <motion.div
                style={{ opacity: cloudOpacity, scale: cloudScale }}
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden will-change-transform"
                aria-hidden="true"
              >
                {/* Left Bank Cloud */}
                <motion.svg
                  viewBox="0 0 600 280"
                  style={{ x: cloudLeftX, y: cloudCenterY }}
                  className="absolute -left-16 bottom-6 w-[72%] sm:w-[58%] h-auto drop-shadow-[0_14px_30px_rgba(15,23,42,0.14)]"
                >
                  <path
                    d="M40,220 C20,175 65,125 130,130 C150,75 235,60 295,98 C355,62 455,82 475,142 C535,146 575,186 555,230 Z"
                    fill={isDark ? 'rgba(24, 29, 52, 0.92)' : 'rgba(255, 255, 255, 0.96)'}
                    stroke={isDark ? 'rgba(129, 140, 248, 0.25)' : 'rgba(148, 163, 184, 0.22)'}
                    strokeWidth="2"
                  />
                </motion.svg>

                {/* Right Bank Cloud */}
                <motion.svg
                  viewBox="0 0 600 280"
                  style={{ x: cloudRightX, y: cloudCenterY }}
                  className="absolute -right-16 top-16 w-[72%] sm:w-[58%] h-auto drop-shadow-[0_14px_30px_rgba(15,23,42,0.14)]"
                >
                  <path
                    d="M55,225 C35,172 92,134 156,142 C188,82 285,78 332,118 C390,74 492,98 512,162 C562,170 582,212 552,240 Z"
                    fill={isDark ? 'rgba(18, 22, 42, 0.92)' : 'rgba(248, 250, 252, 0.97)'}
                    stroke={isDark ? 'rgba(56, 189, 248, 0.26)' : 'rgba(148, 163, 184, 0.2)'}
                    strokeWidth="2"
                  />
                </motion.svg>

                {/* Soft Horizontal Cloud Mist Ribbon */}
                <motion.div
                  style={{ y: cloudCenterY }}
                  className="absolute inset-x-0 top-1/3 h-44"
                >
                  <div
                    className="w-full h-full"
                    style={{
                      background: isDark
                        ? 'radial-gradient(ellipse at 50% 50%, rgba(99,102,241,0.22) 0%, rgba(17,20,34,0.88) 46%, transparent 80%)'
                        : 'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.95) 0%, rgba(240,249,255,0.82) 48%, transparent 82%)',
                    }}
                  />
                </motion.div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
