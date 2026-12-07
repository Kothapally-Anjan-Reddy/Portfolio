import { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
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
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  const isDark = theme === 'dark';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full max-w-full bg-white/85 dark:bg-[#09090B]/85 backdrop-blur-xl border-b border-zinc-200 dark:border-white/[0.08] shadow-[0_1px_12px_rgba(9,9,11,0.05)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)] transition-colors duration-300">
      {/* Continuous Hairline Reading Scroll Progress Indicator */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-600 via-sky-500 to-indigo-400 dark:from-indigo-400 dark:via-sky-400 dark:to-indigo-300 z-50"
      />
      <div className="max-w-7xl mx-auto px-3 sm:px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-2 sm:gap-gutter-md min-w-0">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="inline-flex items-center gap-2 sm:gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm min-w-0 shrink"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-400/35 font-mono text-label-sm text-indigo-600 dark:text-sky-300 transition-all duration-200 group-hover:border-indigo-400 dark:group-hover:border-sky-400 shrink-0">
            {ENGINEER_PROFILE.monogram}
          </span>
          <span className="font-mono text-[13px] sm:text-label-lg tracking-wide sm:tracking-wider text-zinc-900 dark:text-zinc-100 uppercase truncate">
            <span className="sm:hidden">{ENGINEER_PROFILE.shortName}</span>
            <span className="hidden sm:inline">{ENGINEER_PROFILE.name}</span>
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
                className={`relative font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md px-3 py-1.5 ${
                  isActive
                    ? 'text-zinc-950 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-indigo-50/95 dark:bg-white/[0.08] border border-indigo-200 dark:border-indigo-400/40"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}

          <div className="w-px h-5 bg-zinc-200 dark:bg-white/10 mx-2" aria-hidden="true" />

          {/* Sunlight Day / Galaxy Night Switcher */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Sunlight Day theme' : 'Switch to Galaxy Night theme'}
            aria-label={isDark ? 'Switch to Sunlight Day theme' : 'Switch to Galaxy Night theme'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-zinc-100/80 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:border-indigo-300 dark:hover:border-sky-400/50 font-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer"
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
            className="ml-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md bg-zinc-950 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 border border-zinc-900 dark:border-indigo-400/35 text-white font-label text-label-lg whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              description
            </span>
            <span>Resume</span>
          </button>
        </nav>

        <div className="flex lg:hidden items-center gap-1.5 sm:gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Sunlight Day theme' : 'Switch to Galaxy Night theme'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-amber-300 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-md bg-zinc-950 dark:bg-indigo-600 text-white font-label text-[13px] sm:text-label-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer"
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
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-200 hover:border-indigo-400 transition-colors cursor-pointer"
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
            className="lg:hidden overflow-y-auto max-h-[calc(100vh-4rem)] border-t border-zinc-200 dark:border-white/10 bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-xl px-4 py-3"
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
                        ? 'text-indigo-700 dark:text-sky-300 bg-indigo-50 dark:bg-white/[0.07] border border-indigo-200 dark:border-indigo-400/35'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-indigo-600 dark:text-sky-400">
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
