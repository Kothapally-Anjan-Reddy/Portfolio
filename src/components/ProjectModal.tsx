import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectItem } from '../data/portfolioData';
import { EngineeringDiagram } from './EngineeringDiagram';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useBodyScrollLock(Boolean(project));

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-zinc-950/35 dark:bg-black/75 backdrop-blur-xs overscroll-contain"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto overscroll-y-contain rounded-xl bg-white dark:bg-[#111216] hud-frame border border-zinc-200 dark:border-white/15 p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg shadow-[0_24px_60px_-15px_rgba(9,9,11,0.18)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-zinc-200 dark:border-white/10">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
                  {project.categoryLabel} · {project.year}
                </span>
                <h3
                  id="project-modal-title"
                  className="font-headline text-headline-lg-mobile md:text-headline-sm text-zinc-950 dark:text-white"
                >
                  {project.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/15 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:border-indigo-400 dark:hover:border-sky-400 transition-colors shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Key Highlights Strip */}
            <div className="grid grid-cols-3 gap-gutter-md rounded-md bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] p-gutter-md">
              {project.highlights.map((metric) => (
                <div key={metric.label} className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-title-md text-indigo-600 dark:text-sky-300 tabular-nums truncate">
                    {metric.value}
                  </span>
                  <span className="font-body text-label-sm text-zinc-600 dark:text-zinc-400 truncate">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Who It Helps */}
            <div className="rounded-md bg-indigo-50/85 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-400/25 p-gutter-md flex flex-col gap-1">
              <span className="font-mono text-label-sm text-indigo-700 dark:text-sky-400 uppercase tracking-wider font-medium">
                Who It Helps
              </span>
              <p className="font-body text-body-md text-zinc-800 dark:text-zinc-200 text-pretty">
                {project.whoItHelps}
              </p>
            </div>

            {/* Problem Statement & Objective */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="rounded-md bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] p-gutter-md flex flex-col gap-1.5">
                <span className="font-mono text-label-sm text-sky-700 dark:text-sky-400 uppercase tracking-wider font-medium">
                  Problem Statement
                </span>
                <p className="font-body text-body-md text-zinc-800 dark:text-zinc-200 text-pretty">
                  {project.problem}
                </p>
              </div>

              <div className="rounded-md bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] p-gutter-md flex flex-col gap-1.5">
                <span className="font-mono text-label-sm text-indigo-600 dark:text-indigo-300 uppercase tracking-wider font-medium">
                  Engineering Objective
                </span>
                <p className="font-body text-body-md text-zinc-800 dark:text-zinc-200 text-pretty">
                  {project.objective}
                </p>
              </div>
            </div>

            {/* Interactive Architecture & Workflow Diagram */}
            <div className="flex flex-col gap-2">
              <span className="font-mono text-label-sm text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Architecture &amp; Workflow
              </span>
              <EngineeringDiagram type={project.diagramType} />
              <ul className="flex flex-col gap-1.5 pt-1">
                {project.architecture.map((step) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 font-body text-body-md text-zinc-700 dark:text-zinc-300"
                  >
                    <span className="font-mono text-indigo-600 dark:text-sky-400 select-none mt-0.5" aria-hidden="true">
                      &gt;
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Implementation Details */}
            <div className="flex flex-col gap-2">
              <span className="font-mono text-label-sm text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Implementation Details
              </span>
              <ul className="flex flex-col gap-1.5">
                {project.implementationDetails.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-2.5 font-body text-body-md text-zinc-700 dark:text-zinc-300"
                  >
                    <span className="font-mono text-sky-600 dark:text-indigo-300 select-none mt-0.5" aria-hidden="true">
                      •
                    </span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Measured Impact */}
            <div className="flex flex-col gap-1.5 rounded-md bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] p-gutter-md">
              <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider font-medium">
                Results &amp; Measured Impact
              </span>
              <p className="font-body text-body-md text-zinc-900 dark:text-zinc-100">
                {project.impact}
              </p>
            </div>

            {/* Technologies & Repository Link */}
            <div className="pt-gutter-md border-t border-zinc-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-wrap items-center gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 font-mono text-[11px] text-zinc-700 dark:text-sky-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-label text-label-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>GitHub Repo</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-md bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-200 hover:border-indigo-400 dark:hover:border-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
