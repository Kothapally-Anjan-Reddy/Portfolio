import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ENGINEER_PROFILE } from '../data/portfolioData';

interface NavbarProps {
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
  onOpenResume: () => void;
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
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full bg-[#050611]/84 backdrop-blur-xl border-b border-violet-500/20 shadow-[0_8px_32px_rgba(2,4,15,0.65)]">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary rounded-sm whitespace-nowrap shrink-0"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-white/15 font-mono text-label-sm text-dark-primary transition-all duration-200 group-hover:border-dark-primary group-hover:shadow-[0_0_16px_rgba(56,189,248,0.3)]">
            {ENGINEER_PROFILE.monogram}
          </span>
          <span className="font-mono text-label-lg tracking-wider text-dark-on-surface uppercase">
            {ENGINEER_PROFILE.name}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1.5">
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
                className={`relative font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary rounded-md px-3 py-1.5 ${
                  isActive
                    ? 'text-white'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-violet-500/15 border border-violet-400/40 shadow-[0_0_18px_rgba(139,92,246,0.24)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}

          <div className="w-px h-5 bg-white/10 mx-2" aria-hidden="true" />

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-md bg-gradient-to-r from-blue-600/90 to-indigo-600/90 hover:from-blue-500 hover:to-indigo-500 border border-white/15 text-white font-label text-label-lg whitespace-nowrap shrink-0 transition-all duration-150 shadow-[0_4px_16px_rgba(59,130,246,0.3)] hover:shadow-[0_6px_22px_rgba(56,189,248,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer"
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
            onClick={onOpenResume}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600/90 border border-white/15 text-white font-label text-label-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer"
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
            className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-dark-surface-container-low border border-white/10 text-dark-on-surface hover:border-sky-400/50 transition-colors cursor-pointer"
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
            className="lg:hidden overflow-hidden border-t border-white/10 bg-[#080C14]/95 backdrop-blur-xl px-gutter-md py-3"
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
                        ? 'text-sky-300 bg-white/[0.07] border border-sky-400/30'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-white/[0.03]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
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
