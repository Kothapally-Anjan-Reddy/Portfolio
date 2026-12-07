import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ENGINEER_PROFILE } from '../data/portfolioData';

export interface SpatialNavItem {
  id: number;
  label: string;
  angle: string;
}

export const SPATIAL_WAYPOINTS: SpatialNavItem[] = [
  { id: 0, label: '01 · Identity', angle: '000°' },
  { id: 1, label: '02 · Projects', angle: '090°' },
  { id: 2, label: '03 · Stats & Skills', angle: '180°' },
  { id: 3, label: '04 · Window & Connect', angle: '270°' },
  { id: 4, label: '05 · Solar Space', angle: 'OUT' },
];

interface NavbarProps {
  activeWall: number;
  onSelectWaypoint: (wallIdx: number) => void;
  onOpenResume: () => void;
}

export function Navbar({ activeWall, onSelectWaypoint, onOpenResume }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (wallIdx: number) => {
    setMobileMenuOpen(false);
    onSelectWaypoint(wallIdx);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full bg-[#05060B]/78 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_6px_30px_rgba(0,0,0,0.6)]">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleNavClick(0)}
          className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-indigo-500/15 border border-indigo-400/35 font-mono text-[11px] font-semibold text-sky-300 group-hover:border-sky-400 transition-colors">
            {ENGINEER_PROFILE.monogram}
          </span>
          <span className="font-mono text-[12px] tracking-wider text-zinc-100 uppercase">
            {ENGINEER_PROFILE.name}
          </span>
        </button>

        {/* Desktop 3D Chamber Waypoints */}
        <nav aria-label="Primary 3D observatory navigation" className="hidden lg:flex items-center gap-1">
          {SPATIAL_WAYPOINTS.map((item) => {
            const isActive = activeWall === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative font-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-150 rounded-md px-3 py-1.5 cursor-pointer ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-indigo-500/18 border border-sky-400/40"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}

          <div className="w-px h-4 bg-white/10 mx-2" aria-hidden="true" />

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/35 text-white font-label text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              description
            </span>
            <span>Resume</span>
          </button>
        </nav>

        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md bg-indigo-600 text-white font-label text-[13px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Resume</span>
          </button>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-white/[0.05] border border-white/10 text-zinc-200 hover:border-sky-400 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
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
            className="lg:hidden overflow-hidden border-t border-white/10 bg-[#070910]/95 backdrop-blur-xl px-4 py-3"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {SPATIAL_WAYPOINTS.map((item) => {
                const isActive = activeWall === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`font-mono text-[12px] uppercase tracking-wider py-2 px-3 rounded-md transition-colors flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'text-sky-300 bg-white/[0.07] border border-sky-400/35'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] text-zinc-500">{item.angle}</span>
                  </button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
