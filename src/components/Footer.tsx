import { ENGINEER_PROFILE } from '../data/portfolioData';

interface FooterProps {
  onOpenResume: () => void;
}

export function Footer({ onOpenResume }: FooterProps) {
  return (
    <footer className="w-full border-t border-slate-900/[0.08] dark:border-white/[0.07] bg-white/75 dark:bg-dark-surface/65 backdrop-blur-xs relative z-10">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-sm bg-amber-500/10 dark:bg-dark-surface-container border border-amber-500/30 dark:border-white/10 font-mono text-label-sm text-amber-700 dark:text-sky-400">
            {ENGINEER_PROFILE.monogram}
          </span>
          <span className="font-body text-label-sm text-slate-600 dark:text-dark-on-surface-variant">
            © {new Date().getFullYear()} {ENGINEER_PROFILE.name}. All rights reserved.
          </span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-gutter-lg font-mono text-label-sm text-slate-600 dark:text-dark-on-surface-variant">
          <a href="#home" className="hover:text-amber-700 dark:hover:text-sky-300 transition-colors">
            Back to Top
          </a>
          <a href="#projects" className="hover:text-amber-700 dark:hover:text-sky-300 transition-colors">
            Projects
          </a>
          <a href="#overview" className="hover:text-amber-700 dark:hover:text-sky-300 transition-colors">
            Overview
          </a>
          <button
            type="button"
            onClick={onOpenResume}
            className="hover:text-amber-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
          >
            Resume
          </button>
        </nav>
      </div>
    </footer>
  );
}
