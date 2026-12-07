import { SKILL_DOMAINS } from '../data/portfolioData';

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="w-full border-t border-slate-900/[0.08] dark:border-white/[0.07] bg-slate-900/[0.015] dark:bg-[#040612]/35"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20 flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-amber-700 dark:text-sky-400 uppercase tracking-wider">
            Technical Skills
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-950 dark:text-white text-balance">
            Core Capabilities &amp; Tooling
          </h2>
          <p className="font-body text-body-lg text-slate-600 dark:text-dark-on-surface-variant max-w-prose">
            Focused engineering stack across languages, distributed backend systems, applied
            AI/ML research, and container infrastructure.
          </p>
        </div>

        {/* Modern 2x2 HUD Capability Cards with Static Non-Clickable Badges */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {SKILL_DOMAINS.map((domain) => (
            <div
              key={domain.id}
              className="h-full rounded-xl glass-card hud-frame border border-slate-900/10 dark:border-white/[0.08] p-gutter-lg flex flex-col justify-between gap-5 blue-card-hover"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-amber-500/10 dark:bg-gradient-to-br dark:from-indigo-500/25 dark:via-violet-500/20 dark:to-sky-500/20 border border-amber-500/35 dark:border-violet-400/35 text-amber-700 dark:text-sky-300 shrink-0">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {domain.icon}
                    </span>
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h3 className="font-title text-headline-sm text-slate-950 dark:text-white">
                      {domain.title}
                    </h3>
                    <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant text-pretty">
                      {domain.summary}
                    </p>
                  </div>
                </div>

                <ul className="flex flex-col gap-1.5 pt-1">
                  {domain.highlights.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-center gap-2 font-body text-[13px] text-slate-700 dark:text-slate-200"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-violet-400 shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-900/[0.08] dark:border-white/[0.08] flex flex-wrap items-center gap-1.5">
                {domain.pills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 font-mono text-[11px] text-slate-800 dark:text-slate-200 select-none"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Concise Technical Reference Table */}
        <div className="rounded-xl glass-card hud-frame border border-slate-900/10 dark:border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900/[0.08] dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-dark-on-surface-variant bg-slate-900/[0.02] dark:bg-white/[0.02]">
                  <th className="py-2.5 px-5">Domain</th>
                  <th className="py-2.5 px-4">Core Tools &amp; Modules</th>
                  <th className="py-2.5 px-5">Engineering Focus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.06] dark:divide-white/[0.06] text-[13px]">
                {SKILL_DOMAINS.map((domain) => (
                  <tr key={domain.id} className="galaxy-table-row">
                    <td className="py-2.5 px-5 font-title font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {domain.title}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-sky-700 dark:text-sky-300 whitespace-nowrap">
                      {domain.pills.slice(0, 5).join(' · ')}
                    </td>
                    <td className="py-2.5 px-5 text-slate-600 dark:text-dark-on-surface-variant whitespace-nowrap">
                      {domain.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
