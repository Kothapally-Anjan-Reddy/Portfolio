import { SKILL_DOMAINS } from '../data/portfolioData';

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="w-full border-t border-white/[0.07] bg-[#05080F]/28"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20 flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-sky-400 uppercase tracking-wider">
            Technical Skills
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-white text-balance">
            Core Capabilities &amp; Tooling
          </h2>
          <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose">
            Focused engineering stack across languages, distributed backend systems, applied
            AI/ML research, and container infrastructure.
          </p>
        </div>

        {/* Modern 2x2 Bento Capability Matrix with Static Non-Clickable Badges */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {SKILL_DOMAINS.map((domain) => (
            <div
              key={domain.id}
              className="h-full rounded-xl glass-card border border-white/[0.08] p-gutter-lg flex flex-col justify-between gap-5 blue-card-hover"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-sky-400/30 text-sky-300 shrink-0">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {domain.icon}
                    </span>
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h3 className="font-title text-headline-sm text-white">
                      {domain.title}
                    </h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                      {domain.summary}
                    </p>
                  </div>
                </div>

                <ul className="flex flex-col gap-1.5 pt-1">
                  {domain.highlights.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-center gap-2 font-body text-[13px] text-slate-200"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center gap-1.5">
                {domain.pills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 font-mono text-[11px] text-slate-200 select-none"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
