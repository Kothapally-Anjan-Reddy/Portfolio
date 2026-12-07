import { motion } from 'motion/react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      className="section-divider-glow w-full border-t border-zinc-200 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-white/[0.012]"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20 flex flex-col gap-gutter-xl">
        {/* Section Header Rising Cleanly From Below */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-gutter-xs"
        >
          <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
            Projects &amp; Research
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-zinc-950 dark:text-white text-balance">
            Selected Work
          </h2>
          <p className="font-body text-body-lg text-zinc-600 dark:text-zinc-400 max-w-prose">
            Engineering builds and comparative LLM research showing what each project solves, the
            skills demonstrated, and who it helps.
          </p>
        </motion.div>

        {/* Clean 2x2 Project & Research Grid Gliding Up Sequentially */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {PROJECTS.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 34, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              whileHover={{ y: -3 }}
              transition={{
                duration: 0.48,
                delay: (idx % 2) * 0.08 + Math.floor(idx / 2) * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group h-full min-w-0 rounded-xl glass-card card-shine hud-frame border border-zinc-200 dark:border-white/[0.08] p-gutter-lg flex flex-col justify-between gap-gutter-lg blue-card-hover"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-md">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-400/35 font-mono text-[11px] text-indigo-700 dark:text-sky-300 uppercase tracking-wider">
                    {project.categoryLabel}
                  </span>
                  <span className="font-mono text-label-sm text-zinc-500 dark:text-zinc-400 tabular-nums">
                    {project.year}
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-headline-sm text-zinc-950 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-sky-300 transition-colors line-clamp-1">
                    {project.title}
                  </h3>
                  <p className="font-body text-body-md text-zinc-600 dark:text-zinc-400 text-pretty line-clamp-3">
                    {project.summary}
                  </p>
                </div>

                {/* Who It Helps Callout */}
                <div className="rounded-lg bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.07] px-3 py-2.5">
                  <span className="font-mono text-[10px] text-sky-700 dark:text-indigo-300 uppercase tracking-wider block mb-0.5 font-medium">
                    Who It Helps
                  </span>
                  <p className="font-body text-label-sm text-zinc-700 dark:text-zinc-300 text-pretty leading-relaxed line-clamp-2">
                    {project.whoItHelps}
                  </p>
                </div>

                {/* Key Highlights Row */}
                <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-md border-t border-zinc-200 dark:border-white/[0.08]">
                  {project.highlights.map((metric) => (
                    <div key={metric.label} className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-mono text-title-md text-zinc-950 dark:text-white tabular-nums truncate">
                        {metric.value}
                      </span>
                      <span className="font-body text-label-sm text-zinc-500 dark:text-zinc-400 truncate">
                        {metric.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Static Non-Clickable Skills Badges */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {project.stack.slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded-md font-mono text-[11px] border bg-zinc-100/80 dark:bg-white/[0.04] border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 select-none"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.stack.length > 5 && (
                    <span className="px-2 py-0.5 rounded-md font-mono text-[11px] border bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-400/30 text-indigo-700 dark:text-sky-300 select-none">
                      +{project.stack.length - 5} more
                    </span>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-gutter-md border-t border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-label-sm text-sky-700 dark:text-sky-300 hover:text-indigo-700 dark:hover:text-white transition-colors"
                >
                  <span>Open Repository</span>
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-100/90 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 font-label text-label-lg text-zinc-900 dark:text-sky-300 hover:border-indigo-400 dark:hover:border-indigo-400/60 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                >
                  <span>View Details</span>
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    arrow_outward
                  </span>
                </button>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Scannable Specification Table Gliding Up From Below */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 rounded-xl glass-card hud-frame border border-zinc-200 dark:border-white/[0.08] overflow-hidden"
        >
          <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 bg-zinc-100/75 dark:bg-[#14161D]">
            <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-300 uppercase tracking-wider font-medium">
              Project &amp; Research Index Matrix
            </span>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              Select any row to inspect workflow architecture
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-white/[0.02]">
                  <th className="py-3 px-5">System / Research</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Primary Focus</th>
                  <th className="py-3 px-4">Key Stack</th>
                  <th className="py-3 px-5 text-right">Repository</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/70 dark:divide-white/[0.06] text-[13px]">
                {PROJECTS.map((project, idx) => (
                  <motion.tr
                    key={project.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: idx * 0.055, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => onSelectProject(project)}
                    className="galaxy-table-row cursor-pointer"
                  >
                    <td className="py-3 px-5 font-title font-semibold text-zinc-900 dark:text-white hover:text-indigo-600 dark:hover:text-sky-300 whitespace-nowrap">
                      {project.title}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-indigo-600 dark:text-indigo-300 whitespace-nowrap">
                      {project.categoryLabel}
                    </td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      {project.highlights[0]?.value} · {project.highlights[1]?.value}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                      {project.stack.slice(0, 3).join(' · ')}
                    </td>
                    <td
                      className="py-3 px-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a
                        href={project.repositoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-700 dark:text-sky-400 hover:text-indigo-700 dark:hover:text-white transition-colors"
                      >
                        <span>GitHub</span>
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          open_in_new
                        </span>
                      </a>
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
