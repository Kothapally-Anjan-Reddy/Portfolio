import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ENGINEER_PROFILE } from '../data/portfolioData';
import { TerminalWorkspace } from './TerminalWorkspace';
import { RocketSprite } from './RocketSprite';

interface HeroSectionProps {
  onOpenResume: () => void;
  onNavigateSection: (sectionId: string) => void;
  onEnterMemories: () => void;
}

export function HeroSection({
  onOpenResume,
  onNavigateSection,
  onEnterMemories,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [introLaunching, setIntroLaunching] = useState(!prefersReducedMotion);
  const [padThrusting, setPadThrusting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIntroLaunching(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIntroLaunching(false);
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  const handleRocketLaunch = () => {
    setPadThrusting(true);
    window.setTimeout(() => setPadThrusting(false), 750);
    onNavigateSection('projects');
  };

  return (
    <section
      id="home"
      className="relative w-full max-w-7xl mx-auto px-4 sm:px-gutter-md md:px-gutter-xl pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-20 flex flex-col justify-between overflow-x-clip"
    >
      {/* Initial Entry Rocket Launch Flight */}
      {introLaunching && (
        <motion.div
          aria-hidden="true"
          initial={{ x: -16, y: 120, opacity: 0, rotate: 38, scale: 0.9 }}
          animate={{ x: 260, y: -38, opacity: [0, 1, 1, 0], rotate: 42, scale: 1.05 }}
          transition={{ duration: 1.75, ease: [0.18, 0.85, 0.35, 1] }}
          className="pointer-events-none absolute left-4 top-8 z-20 hidden sm:flex items-center"
        >
          <div className="relative">
            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-1.5 h-16 rounded-full bg-gradient-to-t from-transparent via-indigo-500/65 dark:via-sky-500/70 to-indigo-300 dark:to-sky-300 blur-[2px]" />
            <RocketSprite size={24} thrusting />
          </div>
        </motion.div>
      )}

      {/* Two-Column Architectural Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-12 items-center">
        {/* LEFT COLUMN: Progressive Staggered Reveal From Below */}
        <div className="lg:col-span-7 min-w-0 flex flex-col items-start gap-gutter-lg">
          <motion.span
            role="status"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.03, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-gutter-sm px-3 py-1.5 rounded-md glass-card hud-frame border border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-zinc-200 font-mono text-[10.5px] sm:text-label-sm tracking-wider uppercase max-w-full"
          >
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-65" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="truncate">{ENGINEER_PROFILE.availability} · CGPA 8.99</span>
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.09, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-display-lg-mobile md:text-display-lg text-zinc-950 dark:text-white text-balance"
          >
            Building{' '}
            <span className="text-indigo-600 dark:text-sky-300">
              intelligent systems.
            </span>
            <br />
            Engineering{' '}
            <span className="text-sky-700 dark:text-indigo-300">
              real-world
            </span>{' '}
            solutions.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="font-body text-body-lg text-zinc-600 dark:text-zinc-400 max-w-prose text-pretty"
          >
            {ENGINEER_PROFILE.bioLead}
          </motion.p>

          {/* Compact Architectural Metric Strip (Vercel / Linear Crisp Metric Strip) */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.48, delay: 0.21, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl grid grid-cols-3 divide-x divide-zinc-200 dark:divide-white/[0.08] rounded-lg glass-card card-shine border border-zinc-200 dark:border-white/[0.08] py-2 sm:py-2.5 px-1 sm:px-2"
          >
            <div className="px-2 sm:px-3 flex flex-col min-w-0">
              <span className="font-mono text-[13px] sm:text-title-md text-zinc-950 dark:text-sky-300 tabular-nums truncate">
                8.99 / 10
              </span>
              <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 truncate">
                B.Tech CGPA
              </span>
            </div>
            <div className="px-2 sm:px-3 flex flex-col min-w-0">
              <span className="font-mono text-[13px] sm:text-title-md text-indigo-600 dark:text-indigo-300 tabular-nums truncate">
                250+ DSA
              </span>
              <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 truncate">
                15+ Contests
              </span>
            </div>
            <div className="px-2 sm:px-3 flex flex-col min-w-0">
              <span className="font-mono text-[13px] sm:text-title-md text-sky-700 dark:text-emerald-300 tabular-nums truncate">
                Top 350+
              </span>
              <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 truncate">
                IIIT-D Ideathon
              </span>
            </div>
          </motion.div>

          {/* Refined High-Contrast Action Controls */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.46, delay: 0.27, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRocketLaunch}
              className="group inline-flex items-center justify-center gap-2.5 px-gutter-lg py-3 rounded-lg bg-zinc-950 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 border border-zinc-900 dark:border-indigo-400/35 text-white font-label text-label-lg whitespace-nowrap shrink-0 shadow-[0_8px_24px_-8px_rgba(9,9,11,0.28)] dark:shadow-[0_8px_28px_-6px_rgba(99,102,241,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
            >
              <span className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 flex items-center">
                <RocketSprite size={14} thrusting={padThrusting} />
              </span>
              <span>Explore My Projects</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenResume}
              className="inline-flex items-center justify-center gap-2.5 px-gutter-lg py-3 rounded-lg glass-card hud-frame border border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-zinc-100 font-label text-label-lg whitespace-nowrap shrink-0 transition-colors hover:border-indigo-400 dark:hover:border-sky-400/60 hover:text-indigo-600 dark:hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                description
              </span>
              <span>View Resume</span>
            </motion.button>
          </motion.div>
        </div>

        {/* RIGHT COLUMN: Fixed-Ratio Interactive Terminal Workspace */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.54, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 min-w-0 w-full"
        >
          <TerminalWorkspace
            onOpenResume={onOpenResume}
            onEnterMemories={onEnterMemories}
          />
        </motion.div>
      </div>
    </section>
  );
}
