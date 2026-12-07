import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ENGINEER_PROFILE, SOLAR_MILESTONES } from '../data/portfolioData';
import { RocketSprite } from './RocketSprite';

interface MemoriesEntrySectionProps {
  onEnterMemories: () => void;
}

const OVERVIEW_TOPICS = Array.from(
  new Set(SOLAR_MILESTONES.map((m) => m.category))
);

export function MemoriesEntrySection({ onEnterMemories }: MemoriesEntrySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const orbitY = useTransform(scrollYProgress, [0, 1], [-26, 26]);
  const orbitRotate = useTransform(scrollYProgress, [0, 1], [-18, 22]);

  return (
    <section
      id="overview"
      ref={sectionRef}
      className="w-full section-divider-glow border-t border-zinc-200 dark:border-white/[0.07] bg-transparent"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-xl glass-card hud-frame border border-zinc-200 dark:border-white/[0.08] p-gutter-lg md:p-10 blue-card-hover card-shine"
        >
          {/* Decorative Slow-Orbiting Orbital Ring with subtle scroll parallax */}
          <motion.div
            aria-hidden="true"
            style={{ y: orbitY, rotate: orbitRotate }}
            className="pointer-events-none absolute -right-24 -top-24 w-80 h-80"
          >
            <div className="w-full h-full rounded-full border border-indigo-500/15 dark:border-indigo-400/20 orbit-spin-slow">
              <span className="absolute top-6 left-6 w-2.5 h-2.5 rounded-full bg-indigo-500 dark:bg-sky-400 shadow-[0_0_12px_rgba(79,70,229,0.5)] dark:shadow-[0_0_12px_rgba(56,189,248,0.85)]" />
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 min-w-0 flex flex-col items-start gap-gutter-md"
            >
              <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
                Overview
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-zinc-950 dark:text-white text-balance">
                Interactive Space Overview
              </h2>
              <p className="font-body text-body-lg text-zinc-600 dark:text-zinc-400 max-w-prose text-pretty">
                Explore {ENGINEER_PROFILE.name}&apos;s academic education and scores, core stack,
                competitive programming, next-token prediction research interest, ideathon recognition,
                and connect channels inside an interactive GPU-rendered 3D solar tour.
              </p>

              {/* Static Overview Topic Tags */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {OVERVIEW_TOPICS.map((category) => (
                  <span
                    key={category}
                    className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 font-mono text-[11px] text-zinc-700 dark:text-zinc-300 select-none"
                  >
                    {category}
                  </span>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onEnterMemories}
                  className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-label text-label-lg shadow-[0_8px_24px_-6px_rgba(9,9,11,0.22)] dark:shadow-[0_8px_28px_-6px_rgba(99,102,241,0.5)] active:scale-[0.98] transition-all duration-150 cursor-pointer border border-zinc-900 dark:border-indigo-400/35"
                >
                  <span className="group-hover:-translate-y-1 transition-transform duration-200 flex items-center">
                    <RocketSprite size={16} thrusting />
                  </span>
                  <span>Enter Overview</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    rocket_launch
                  </span>
                </button>
              </div>
            </motion.div>

            {/* Overview Preview Console Card */}
            <div className="lg:col-span-5 min-w-0 flex items-center justify-center relative py-4">
              <motion.div
                initial={{ opacity: 0, y: 28, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -3 }}
                className="relative overflow-hidden w-full max-w-sm rounded-xl bg-zinc-50 dark:bg-[#14161D] text-zinc-950 dark:text-white hud-frame border border-zinc-200 dark:border-white/10 p-5 flex flex-col gap-4 shadow-[0_14px_34px_-12px_rgba(9,9,11,0.1)] dark:shadow-[0_0_48px_-14px_rgba(99,102,241,0.3)] card-shine"
              >
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/10 pb-2.5">
                  <span className="font-mono text-[11px] text-indigo-600 dark:text-sky-400 uppercase tracking-wider font-medium">
                    Solar System Overview
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                    READY
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-lg bg-indigo-50 dark:bg-[#0D111C] border border-indigo-200 dark:border-sky-400/30 flex items-center justify-center shrink-0">
                    <div className="float-idle">
                      <RocketSprite size={24} thrusting />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-title text-title-md text-zinc-950 dark:text-white">
                      9 Planetary Chapters
                    </span>
                    <span className="font-body text-label-sm text-zinc-600 dark:text-zinc-300">
                      Education &amp; scores, competitive programming, research interest, ideathon
                      recognition, connect channels &amp; more.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.4, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-md bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] p-2 text-center"
                  >
                    <div className="font-mono text-title-md text-indigo-600 dark:text-sky-300">
                      WebGL2
                    </div>
                    <div className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 uppercase">
                      GPU Render
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.4, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-md bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] p-2 text-center"
                  >
                    <div className="font-mono text-title-md text-zinc-950 dark:text-white">9</div>
                    <div className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 uppercase">
                      Planets
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.4, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-md bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] p-2 text-center"
                  >
                    <div className="font-mono text-title-md text-sky-700 dark:text-indigo-300">
                      W / S
                    </div>
                    <div className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 uppercase">
                      Step Nav
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
