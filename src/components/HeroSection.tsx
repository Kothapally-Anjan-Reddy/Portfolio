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
      className="relative w-full max-w-7xl mx-auto px-gutter-md md:px-gutter-xl pt-10 pb-16 lg:pt-14 lg:pb-20 flex flex-col justify-between"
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
            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-1.5 h-16 rounded-full bg-gradient-to-t from-transparent via-blue-500/70 to-sky-300 blur-[2px]" />
            <RocketSprite size={24} thrusting />
          </div>
        </motion.div>
      )}

      {/* Two-Column Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-12 items-center">
        {/* LEFT COLUMN */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 min-w-0 flex flex-col items-start gap-gutter-lg"
        >
          <span
            role="status"
            className="inline-flex items-center gap-gutter-sm px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-md text-dark-on-surface font-mono text-label-sm tracking-wider uppercase"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-65" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
            </span>
            <span>{ENGINEER_PROFILE.availability}</span>
          </span>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white text-balance">
            Building{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-400 to-cyan-300">
              intelligent systems.
            </span>
            <br />
            Engineering{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-blue-400">
              real-world
            </span>{' '}
            solutions.
          </h1>

          <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
            {ENGINEER_PROFILE.bioLead}
          </p>

          {/* Primary & Secondary Action Buttons */}
          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRocketLaunch}
              className="group inline-flex items-center justify-center gap-2.5 px-gutter-lg py-3 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border border-white/15 text-white font-label text-label-lg whitespace-nowrap shrink-0 shadow-[0_8px_28px_-6px_rgba(59,130,246,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer"
            >
              <span className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 flex items-center">
                <RocketSprite size={14} thrusting={padThrusting} />
              </span>
              <span>Explore My Projects</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenResume}
              className="inline-flex items-center justify-center gap-2.5 px-gutter-lg py-3 rounded-lg glass-card border border-white/15 text-dark-on-surface font-label text-label-lg whitespace-nowrap shrink-0 transition-colors hover:border-sky-400/60 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                description
              </span>
              <span>View Resume</span>
            </motion.button>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Fixed-Ratio Interactive Terminal Workspace */}
        <TerminalWorkspace
          onOpenResume={onOpenResume}
          onEnterMemories={onEnterMemories}
        />
      </div>
    </section>
  );
}
