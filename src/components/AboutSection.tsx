import { motion } from 'motion/react';
import {
  ENGINEER_PROFILE,
  EXPERIENCE_CREDENTIALS,
  type CredentialCardItem,
} from '../data/portfolioData';

interface AboutSectionProps {
  onSelectCredential: (item: CredentialCardItem) => void;
}

const STANDING_ROWS = [
  { metric: 'B.Tech CSE (GenAI Minor)', source: 'IIIT Dharwad', value: '8.99 / 10.0' },
  { metric: 'Intermediate (12th)', source: 'Sri Chaitanya, Madhapur', value: '975 / 1000' },
  { metric: 'Secondary (10th)', source: 'Sri Chaitanya Techno, ECIL', value: '10 / 10 CGPA' },
  { metric: 'DSA & Ranked Contests', source: 'LeetCode & CodeChef', value: '250+ · 15+ Contests' },
  { metric: 'National Ideathon (2025)', source: 'IIIT Delhi (350+ Teams)', value: 'Semifinalist' },
];

export function AboutSection({ onSelectCredential }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="section-divider-glow w-full border-t border-zinc-200 dark:border-white/[0.07] bg-transparent"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20 flex flex-col gap-gutter-xl">
        {/* Section Header Rising Up From Below */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
              Experience &amp; Certifications
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-zinc-950 dark:text-white text-balance">
              Achievements, Academics &amp; Coding Stats
            </h2>
          </div>
          <span className="font-mono text-label-sm text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            {ENGINEER_PROFILE.location}
          </span>
        </motion.div>

        {/* Left: Scores & Telemetry Table | Right: Equal-Height Clickable Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* LEFT COLUMN */}
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 min-w-0 rounded-xl glass-card card-shine hud-frame border border-zinc-200 dark:border-white/[0.08] p-gutter-lg flex flex-col justify-between gap-4 blue-card-hover"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-sky-700 dark:text-sky-400 uppercase tracking-wider font-medium">
                  Verified Metrics Ledger
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-indigo-600 dark:text-indigo-300 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 animate-pulse" />
                  Synced
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {ENGINEER_PROFILE.metrics.map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.36, delay: idx * 0.055, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-lg bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.08] p-3 flex flex-col justify-between gap-0.5"
                  >
                    <span className="font-mono text-title-md sm:text-headline-sm text-zinc-950 dark:text-sky-300 tabular-nums truncate">
                      {item.value}
                    </span>
                    <span className="font-body text-[11px] text-zinc-600 dark:text-zinc-400 truncate">
                      {item.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Structured Standing Table */}
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#0D0F14]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-100/70 dark:bg-white/[0.02]">
                    <th className="py-2 px-3">Record</th>
                    <th className="py-2 px-3">Source</th>
                    <th className="py-2 px-3 text-right">Standing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70 dark:divide-white/[0.06] text-[12px]">
                  {STANDING_ROWS.map((row, idx) => (
                    <motion.tr
                      key={row.metric}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.32, delay: idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
                      className="galaxy-table-row"
                    >
                      <td className="py-2 px-3 font-medium text-zinc-900 dark:text-white whitespace-nowrap">
                        {row.metric}
                      </td>
                      <td className="py-2 px-3 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        {row.source}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-indigo-600 dark:text-sky-300 tabular-nums whitespace-nowrap font-medium">
                        {row.value}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Uniform 2x2 Clickable Experience & Certification Grid Rising Sequentially */}
          <div className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {EXPERIENCE_CREDENTIALS.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 30, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.08 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={{
                  duration: 0.45,
                  delay: (idx % 2) * 0.08 + Math.floor(idx / 2) * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => onSelectCredential(item)}
                className="group text-left h-full min-h-[192px] min-w-0 rounded-xl glass-card card-shine hud-frame border border-zinc-200 dark:border-white/[0.08] hover:border-indigo-400 dark:hover:border-indigo-400/55 p-gutter-lg flex flex-col justify-between gap-3 blue-card-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-indigo-600 dark:text-sky-400 uppercase tracking-wider truncate font-medium">
                      {item.category}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
                      {item.period}
                    </span>
                  </div>

                  <h3 className="font-title text-title-md text-zinc-950 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-sky-300 transition-colors line-clamp-1">
                    {item.title}
                  </h3>

                  <p className="font-body text-[13px] text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-sky-700 dark:text-indigo-300 truncate">
                    {item.metric ?? item.organization}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-indigo-600 dark:text-sky-400 shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <span>Details</span>
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      arrow_outward
                    </span>
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
