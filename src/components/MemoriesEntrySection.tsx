import { ENGINEER_PROFILE, SOLAR_MILESTONES } from '../data/portfolioData';
import { RocketSprite } from './RocketSprite';

interface MemoriesEntrySectionProps {
  onEnterMemories: () => void;
}

const OVERVIEW_TOPICS = Array.from(
  new Set(SOLAR_MILESTONES.map((m) => m.category))
);

export function MemoriesEntrySection({ onEnterMemories }: MemoriesEntrySectionProps) {
  return (
    <section
      id="overview"
      className="w-full border-t border-slate-900/[0.08] dark:border-white/[0.07] bg-transparent"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20">
        <div className="relative overflow-hidden rounded-xl glass-card hud-frame border border-slate-900/10 dark:border-white/[0.08] p-gutter-lg md:p-10 blue-card-hover">
          {/* Decorative Slow-Orbiting Orbital Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full border border-amber-500/20 dark:border-violet-500/20 orbit-spin-slow"
          >
            <span className="absolute top-6 left-6 w-2.5 h-2.5 rounded-full bg-amber-500 dark:bg-sky-400 shadow-[0_0_12px_rgba(245,158,11,0.7)] dark:shadow-[0_0_12px_rgba(56,189,248,0.85)]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md">
              <span className="font-mono text-label-sm text-amber-700 dark:text-sky-400 uppercase tracking-wider">
                Overview
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-950 dark:text-white text-balance">
                Interactive Space Overview
              </h2>
              <p className="font-body text-body-lg text-slate-600 dark:text-dark-on-surface-variant max-w-prose text-pretty">
                Explore {ENGINEER_PROFILE.name}&apos;s academic education and scores, core stack,
                competitive programming, next-token prediction research interest, ideathon recognition,
                and connect channels inside an interactive GPU-rendered 3D solar tour.
              </p>

              {/* Static Overview Topic Tags */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {OVERVIEW_TOPICS.map((category) => (
                  <span
                    key={category}
                    className="px-2.5 py-1 rounded-md bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 font-mono text-[11px] text-slate-700 dark:text-dark-on-surface-variant select-none"
                  >
                    {category}
                  </span>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onEnterMemories}
                  className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-lg bg-slate-950 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-label text-label-lg shadow-[0_10px_28px_-6px_rgba(15,23,42,0.28)] dark:shadow-[0_8px_28px_-6px_rgba(99,102,241,0.5)] active:scale-[0.98] transition-all duration-150 cursor-pointer border border-slate-900/15 dark:border-violet-400/35"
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
            </div>

            {/* Overview Preview Console Card */}
            <div className="lg:col-span-5 flex items-center justify-center relative py-4">
              <div className="w-full max-w-sm rounded-xl bg-slate-950 text-white hud-frame border border-amber-500/30 dark:border-violet-400/30 p-5 flex flex-col gap-4 shadow-[0_22px_48px_-14px_rgba(15,23,42,0.35)] dark:shadow-[0_0_48px_-14px_rgba(139,92,246,0.38)]">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="font-mono text-[11px] text-sky-400 uppercase tracking-wider">
                    Solar System Overview
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    READY
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-lg bg-[#11182F] border border-sky-400/35 flex items-center justify-center shrink-0">
                    <div className="float-idle">
                      <RocketSprite size={24} thrusting />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-title text-title-md text-white">
                      9 Planetary Chapters
                    </span>
                    <span className="font-body text-label-sm text-slate-300">
                      Education &amp; scores, competitive programming, research interest, ideathon
                      recognition, connect channels &amp; more.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="rounded-md bg-white/[0.05] border border-white/[0.08] p-2 text-center">
                    <div className="font-mono text-title-md text-sky-300">WebGL2</div>
                    <div className="font-mono text-[10px] text-slate-400 uppercase">
                      GPU Render
                    </div>
                  </div>
                  <div className="rounded-md bg-white/[0.05] border border-white/[0.08] p-2 text-center">
                    <div className="font-mono text-title-md text-white">9</div>
                    <div className="font-mono text-[10px] text-slate-400 uppercase">
                      Planets
                    </div>
                  </div>
                  <div className="rounded-md bg-white/[0.05] border border-white/[0.08] p-2 text-center">
                    <div className="font-mono text-title-md text-violet-300">W / S</div>
                    <div className="font-mono text-[10px] text-slate-400 uppercase">
                      Step Nav
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
