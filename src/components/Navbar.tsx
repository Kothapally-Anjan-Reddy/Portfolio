import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ENGINEER_PROFILE } from '../data/portfolioData';

interface NavbarProps {
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
  onOpenResume: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Education' },
  { id: 'overview', label: 'Overview' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  activeSection,
  onNavigateSection,
  onOpenResume,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  const isDark = theme === 'dark';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full bg-white/85 dark:bg-[#050611]/84 backdrop-blur-xl border-b border-slate-900/10 dark:border-violet-500/20 shadow-[0_8px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_32px_rgba(2,4,15,0.65)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-sm whitespace-nowrap shrink-0"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-amber-500/10 dark:bg-violet-500/15 border border-amber-500/35 dark:border-violet-400/35 font-mono text-label-sm text-amber-700 dark:text-sky-300 transition-all duration-200 group-hover:border-sky-500 dark:group-hover:border-sky-400">
            {ENGINEER_PROFILE.monogram}
          </span>
          <span className="font-mono text-label-lg tracking-wider text-slate-900 dark:text-dark-on-surface uppercase">
            {ENGINEER_PROFILE.name}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md px-3 py-1.5 ${
                  isActive
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-amber-500/12 dark:bg-violet-500/18 border border-amber-500/35 dark:border-violet-400/40 shadow-[0_2px_10px_rgba(245,158,11,0.12)] dark:shadow-[0_0_18px_rgba(139,92,246,0.24)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}

          <div className="w-px h-5 bg-slate-900/15 dark:bg-white/10 mx-2" aria-hidden="true" />

          {/* Sunlight Day / Galaxy Night Switcher */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Sunlight Day theme' : 'Switch to Galaxy Night theme'}
            aria-label={isDark ? 'Switch to Sunlight Day theme' : 'Switch to Galaxy Night theme'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/10 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-amber-500/50 dark:hover:border-sky-400/50 font-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span
              className={`material-symbols-outlined text-[16px] ${
                isDark ? 'text-amber-300' : 'text-indigo-600'
              }`}
              aria-hidden="true"
            >
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
            <span>{isDark ? 'Day' : 'Galaxy'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="ml-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 border border-slate-900/15 dark:border-violet-400/35 text-white font-label text-label-lg whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              description
            </span>
            <span>Resume</span>
          </button>
        </nav>

        <div className="flex lg:hidden items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Sunlight Day theme' : 'Switch to Galaxy Night theme'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/10 dark:border-white/10 text-slate-700 dark:text-amber-300 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 dark:bg-indigo-600 text-white font-label text-label-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              description
            </span>
            <span>Resume</span>
          </button>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-slate-900/[0.04] dark:bg-dark-surface-container-low border border-slate-900/10 dark:border-white/10 text-slate-800 dark:text-dark-on-surface hover:border-sky-400/50 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-slate-900/10 dark:border-white/10 bg-white/95 dark:bg-[#080C18]/95 backdrop-blur-xl px-gutter-md py-3"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`font-label text-label-lg py-2.5 px-3 rounded-md transition-colors flex items-center justify-between ${
                      isActive
                        ? 'text-slate-950 dark:text-sky-300 bg-amber-500/10 dark:bg-white/[0.07] border border-amber-500/35 dark:border-sky-400/30'
                        : 'text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-amber-700 dark:text-sky-400">
                        ACTIVE
                      </span>
                    )}
                  </a>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
