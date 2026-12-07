import { ENGINEER_PROFILE } from '../data/portfolioData';

interface FooterProps {
  onOpenResume: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onOpenResume, onNavigateSection }: FooterProps) {
  return (
    <footer className="w-full border-t border-zinc-200 dark:border-white/[0.08] bg-white/85 dark:bg-[#09090B]/85 backdrop-blur-xs relative z-10">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-sm bg-indigo-50 dark:bg-white/[0.04] border border-indigo-200 dark:border-white/10 font-mono text-label-sm text-indigo-600 dark:text-sky-400">
            {ENGINEER_PROFILE.monogram}
          </span>
          <span className="font-body text-label-sm text-zinc-600 dark:text-zinc-400">
            © {new Date().getFullYear()} {ENGINEER_PROFILE.name}. All rights reserved.
          </span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-gutter-lg font-mono text-label-sm text-zinc-600 dark:text-zinc-400">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('home');
            }}
            className="hover:text-indigo-600 dark:hover:text-sky-300 transition-colors"
          >
            Back to Top
          </a>
          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('projects');
            }}
            className="hover:text-indigo-600 dark:hover:text-sky-300 transition-colors"
          >
            Projects
          </a>
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('overview');
            }}
            className="hover:text-indigo-600 dark:hover:text-sky-300 transition-colors"
          >
            Overview
          </a>
          <button
            type="button"
            onClick={onOpenResume}
            className="hover:text-indigo-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
          >
            Resume
          </button>
        </nav>
      </div>
    </footer>
  );
}
