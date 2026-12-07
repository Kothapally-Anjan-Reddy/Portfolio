import { motion } from 'motion/react';
import { SKILL_DOMAINS } from '../data/portfolioData';

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="section-divider-glow w-full border-t border-zinc-200 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-white/[0.012]"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20 flex flex-col gap-gutter-xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-gutter-xs"
        >
          <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
            Technical Skills
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-zinc-950 dark:text-white text-balance">
            Core Capabilities &amp; Tooling
          </h2>
          <p className="font-body text-body-lg text-zinc-600 dark:text-zinc-400 max-w-prose">
            Focused engineering stack across languages, distributed backend systems, applied
            AI/ML research, and container infrastructure.
          </p>
        </motion.div>

        {/* Modern 2x2 Capability Cards Gliding Up Sequentially */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {SKILL_DOMAINS.map((domain, idx) => (
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: 32, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              whileHover={{ y: -3 }}
              transition={{
                duration: 0.46,
                delay: (idx % 2) * 0.08 + Math.floor(idx / 2) * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-full min-w-0 rounded-xl glass-card card-shine hud-frame border border-zinc-200 dark:border-white/[0.08] p-gutter-lg flex flex-col justify-between gap-5 blue-card-hover"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-400/35 text-indigo-600 dark:text-sky-300 shrink-0">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {domain.icon}
                    </span>
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h3 className="font-title text-headline-sm text-zinc-950 dark:text-white">
                      {domain.title}
                    </h3>
                    <p className="font-body text-body-md text-zinc-600 dark:text-zinc-400 text-pretty">
                      {domain.summary}
                    </p>
                  </div>
                </div>

                <ul className="flex flex-col gap-1.5 pt-1">
                  {domain.highlights.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-center gap-2 font-body text-[13px] text-zinc-700 dark:text-zinc-300"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-sky-400 shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center gap-1.5">
                {domain.pills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md bg-zinc-100/80 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 font-mono text-[11px] text-zinc-800 dark:text-zinc-200 select-none"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Concise Technical Reference Table Rising From Below */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 rounded-xl glass-card hud-frame border border-zinc-200 dark:border-white/[0.08] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-100/75 dark:bg-white/[0.02]">
                  <th className="py-2.5 px-5">Domain</th>
                  <th className="py-2.5 px-4">Core Tools &amp; Modules</th>
                  <th className="py-2.5 px-5">Engineering Focus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/70 dark:divide-white/[0.06] text-[13px]">
                {SKILL_DOMAINS.map((domain, idx) => (
                  <motion.tr
                    key={domain.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.34, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="galaxy-table-row"
                  >
                    <td className="py-2.5 px-5 font-title font-semibold text-zinc-900 dark:text-white whitespace-nowrap">
                      {domain.title}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-sky-700 dark:text-sky-300 whitespace-nowrap">
                      {domain.pills.slice(0, 5).join(' · ')}
                    </td>
                    <td className="py-2.5 px-5 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      {domain.summary}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
