import { motion } from 'motion/react';
import { EDUCATION_ACTIVITIES, type CredentialCardItem } from '../data/portfolioData';

interface JourneySectionProps {
  onSelectCredential: (item: CredentialCardItem) => void;
}

export function JourneySection({ onSelectCredential }: JourneySectionProps) {
  return (
    <section
      id="journey"
      className="w-full border-t border-slate-900/[0.08] dark:border-white/[0.07] bg-transparent"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20 flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-amber-700 dark:text-sky-400 uppercase tracking-wider">
              Education &amp; Academic Track
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-950 dark:text-white text-balance">
              Institutions, Scores &amp; Campus Systems
            </h2>
          </div>
          <span className="font-mono text-label-sm text-slate-500 dark:text-dark-on-surface-variant uppercase tracking-wider">
            2021 — PRESENT
          </span>
        </div>

        {/* Uniform 3-Column Equal-Height Cards with Modal Detail Popup */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {EDUCATION_ACTIVITIES.map((entry) => (
            <motion.button
              key={entry.id}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelectCredential(entry)}
              className="group text-left h-full min-h-[215px] rounded-xl glass-card hud-frame border border-slate-900/10 dark:border-white/[0.08] hover:border-amber-500/55 dark:hover:border-violet-400/55 p-gutter-lg flex flex-col justify-between gap-4 blue-card-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-amber-700 dark:text-sky-400 uppercase tracking-wider truncate">
                    {entry.category}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {entry.period}
                  </span>
                </div>

                <h3 className="font-title text-headline-sm text-slate-950 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                  {entry.title}
                </h3>

                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate">
                  {entry.organization}
                </span>

                <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant line-clamp-2 text-pretty">
                  {entry.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-900/[0.08] dark:border-white/[0.08] flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] text-sky-700 dark:text-sky-300 font-medium truncate">
                  {entry.metric}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-700 dark:text-sky-400 shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <span>View</span>
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    arrow_outward
                  </span>
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
