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
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-slate-950/55 dark:bg-black/75 backdrop-blur-xs overscroll-contain"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto overscroll-y-contain rounded-xl glass-card hud-frame border border-slate-900/15 dark:border-white/15 p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg shadow-[0_24px_60px_-15px_rgba(15,23,42,0.3)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-slate-900/10 dark:border-dark-outline-variant">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-label-sm text-amber-700 dark:text-dark-primary uppercase tracking-wider">
                  {project.categoryLabel} · {project.year}
                </span>
                <h3
                  id="project-modal-title"
                  className="font-headline text-headline-lg-mobile md:text-headline-sm text-slate-900 dark:text-dark-on-surface"
                >
                  {project.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-slate-900/[0.05] dark:bg-dark-surface-container border border-slate-900/15 dark:border-dark-outline-variant text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-950 dark:hover:text-dark-on-surface hover:border-amber-500 dark:hover:border-dark-primary transition-colors shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Key Highlights Strip */}
            <div className="grid grid-cols-3 gap-gutter-md rounded-md bg-slate-900/[0.03] dark:bg-dark-surface-container-lowest border border-slate-900/10 dark:border-dark-outline-variant p-gutter-md">
              {project.highlights.map((metric) => (
                <div key={metric.label} className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-title-md text-amber-700 dark:text-dark-primary tabular-nums truncate">
                    {metric.value}
                  </span>
                  <span className="font-body text-label-sm text-slate-600 dark:text-dark-on-surface-variant truncate">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Who It Helps */}
            <div className="rounded-md bg-amber-500/8 dark:bg-dark-surface-container-lowest/80 border border-amber-500/25 dark:border-sky-400/25 p-gutter-md flex flex-col gap-1">
              <span className="font-mono text-label-sm text-amber-800 dark:text-sky-400 uppercase tracking-wider">
                Who It Helps
              </span>
              <p className="font-body text-body-md text-slate-800 dark:text-dark-on-surface text-pretty">
                {project.whoItHelps}
              </p>
            </div>

            {/* Problem Statement & Objective */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="rounded-md bg-slate-900/[0.03] dark:bg-dark-surface-container-lowest/80 border border-slate-900/10 dark:border-dark-outline-variant p-gutter-md flex flex-col gap-1.5">
                <span className="font-mono text-label-sm text-sky-700 dark:text-dark-primary uppercase tracking-wider">
                  Problem Statement
                </span>
                <p className="font-body text-body-md text-slate-800 dark:text-dark-on-surface text-pretty">
                  {project.problem}
                </p>
              </div>

              <div className="rounded-md bg-slate-900/[0.03] dark:bg-dark-surface-container-lowest/80 border border-slate-900/10 dark:border-dark-outline-variant p-gutter-md flex flex-col gap-1.5">
                <span className="font-mono text-label-sm text-indigo-700 dark:text-dark-secondary uppercase tracking-wider">
                  Engineering Objective
                </span>
                <p className="font-body text-body-md text-slate-800 dark:text-dark-on-surface text-pretty">
                  {project.objective}
                </p>
              </div>
            </div>

            {/* Interactive Architecture & Workflow Diagram */}
            <div className="flex flex-col gap-2">
              <span className="font-mono text-label-sm text-slate-600 dark:text-dark-on-surface-variant uppercase tracking-wider">
                Architecture &amp; Workflow
              </span>
              <EngineeringDiagram type={project.diagramType} />
              <ul className="flex flex-col gap-1.5 pt-1">
                {project.architecture.map((step) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 font-body text-body-md text-slate-700 dark:text-dark-on-surface-variant"
                  >
                    <span className="font-mono text-amber-600 dark:text-dark-primary select-none mt-0.5" aria-hidden="true">
                      &gt;
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Implementation Details */}
            <div className="flex flex-col gap-2">
              <span className="font-mono text-label-sm text-slate-600 dark:text-dark-on-surface-variant uppercase tracking-wider">
                Implementation Details
              </span>
              <ul className="flex flex-col gap-1.5">
                {project.implementationDetails.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-2.5 font-body text-body-md text-slate-700 dark:text-dark-on-surface-variant"
                  >
                    <span className="font-mono text-indigo-600 dark:text-dark-secondary select-none mt-0.5" aria-hidden="true">
                      •
                    </span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Measured Impact */}
            <div className="flex flex-col gap-1.5 rounded-md bg-slate-900/[0.04] dark:bg-dark-surface-container border border-slate-900/10 dark:border-dark-outline-variant p-gutter-md">
              <span className="font-mono text-label-sm text-amber-700 dark:text-dark-primary uppercase tracking-wider">
                Results &amp; Measured Impact
              </span>
              <p className="font-body text-body-md text-slate-900 dark:text-dark-on-surface">
                {project.impact}
              </p>
            </div>

            {/* Technologies & Repository Link */}
            <div className="pt-gutter-md border-t border-slate-900/10 dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-wrap items-center gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded bg-slate-900/[0.04] dark:bg-dark-surface-container border border-slate-900/10 dark:border-dark-outline-variant font-mono text-[11px] text-slate-700 dark:text-dark-secondary"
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-dark-primary-container dark:hover:bg-indigo-500 text-white font-label text-label-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>GitHub Repo</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-md bg-slate-900/[0.05] dark:bg-dark-surface-container border border-slate-900/15 dark:border-dark-outline-variant text-slate-800 dark:text-dark-on-surface hover:border-amber-500 dark:hover:border-dark-outline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
