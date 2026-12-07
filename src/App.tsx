/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { JourneySection } from './components/JourneySection';
import { MemoriesEntrySection } from './components/MemoriesEntrySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { UniverseBackdrop } from './components/UniverseBackdrop';
import { SectionReveal } from './components/SectionReveal';
import {
  RocketSmokeTransition,
  preloadTransitionAssets,
} from './components/RocketSmokeTransition';
import type { CredentialCardItem, ProjectItem } from './data/portfolioData';

const loadMemoriesSolarSystem = () => import('./components/MemoriesSolarSystem');
const loadProjectModal = () => import('./components/ProjectModal');
const loadCredentialModal = () => import('./components/CredentialModal');
const loadResumeModal = () => import('./components/ResumeModal');

const MemoriesSolarSystem = lazy(() =>
  loadMemoriesSolarSystem().then((m) => ({ default: m.MemoriesSolarSystem }))
);
const ProjectModal = lazy(() =>
  loadProjectModal().then((m) => ({ default: m.ProjectModal }))
);
const CredentialModal = lazy(() =>
  loadCredentialModal().then((m) => ({ default: m.CredentialModal }))
);
const ResumeModal = lazy(() =>
  loadResumeModal().then((m) => ({ default: m.ResumeModal }))
);

const SECTION_IDS = ['home', 'projects', 'about', 'skills', 'journey', 'overview', 'contact'];
const THEME_STORAGE_KEY = 'anjan-portfolio-theme';

function isExplorerHash(hash: string): boolean {
  return hash === '#/overview' || hash === '#/memories';
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [activeSection, setActiveSection] = useState('home');
  const [viewMode, setViewMode] = useState<'portfolio' | 'memories'>(() =>
    isExplorerHash(window.location.hash) ? 'memories' : 'portfolio'
  );
  const [smokePhase, setSmokePhase] = useState<'idle' | 'entering' | 'exiting'>('idle');

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCredential, setSelectedCredential] = useState<CredentialCardItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [modalsMounted, setModalsMounted] = useState({
    project: false,
    credential: false,
    resume: false,
  });

  const scrollLockRef = useRef<{ targetId: string; until: number } | null>(null);
  const savedScrollYRef = useRef<number>(0);
  const transitionTimersRef = useRef<number[]>([]);

  // Synchronize Tailwind dark/light root class and browser chrome theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#09090B' : '#FAFAFA');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access restrictions
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const clearTransitionTimers = useCallback(() => {
    for (const id of transitionTimersRef.current) {
      window.clearTimeout(id);
    }
    transitionTimersRef.current = [];
  }, []);

  useEffect(() => clearTransitionTimers, [clearTransitionTimers]);

  // Hard deadlock failsafe: guarantees transition curtain never stays stuck after tab idle/sleep
  useEffect(() => {
    if (smokePhase === 'idle') return;
    const failsafeId = window.setTimeout(() => {
      clearTransitionTimers();
      setSmokePhase('idle');
    }, 1500);

    const handleVisibilityRecovery = () => {
      if (!document.hidden) {
        window.setTimeout(() => {
          setSmokePhase('idle');
        }, 350);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityRecovery);
    return () => {
      window.clearTimeout(failsafeId);
      document.removeEventListener('visibilitychange', handleVisibilityRecovery);
    };
  }, [smokePhase, clearTransitionTimers]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (window.location.hash === '' || isExplorerHash(window.location.hash)) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  // Pre-warm lazy chunks during browser idle time so interactions open instantaneously
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const prefetchChunks = () => {
      void loadMemoriesSolarSystem();
      void loadProjectModal();
      void loadCredentialModal();
      void loadResumeModal();
      preloadTransitionAssets();
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(prefetchChunks, { timeout: 1500 });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timeoutId = window.setTimeout(prefetchChunks, 900);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (viewMode === 'memories') {
      document.documentElement.style.overflow = 'hidden';
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } else {
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'portfolio') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const lock = scrollLockRef.current;
        const now = performance.now();

        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (lock && now < lock.until) {
              if (entry.target.id === lock.targetId) {
                scrollLockRef.current = null;
                setActiveSection(entry.target.id);
              }
              continue;
            }
            scrollLockRef.current = null;
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [viewMode]);

  useEffect(() => {
    const syncFromHash = () => {
      if (isExplorerHash(window.location.hash)) {
        setViewMode('memories');
      } else {
        setViewMode('portfolio');
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      scrollLockRef.current = {
        targetId: sectionId,
        until: performance.now() + 950,
      };
      setActiveSection(sectionId);
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSelectProject = useCallback((project: ProjectItem) => {
    setModalsMounted((prev) => (prev.project ? prev : { ...prev, project: true }));
    setSelectedProject(project);
  }, []);

  const handleSelectCredential = useCallback((item: CredentialCardItem) => {
    setModalsMounted((prev) => (prev.credential ? prev : { ...prev, credential: true }));
    setSelectedCredential(item);
  }, []);

  const handleOpenResume = useCallback(() => {
    setModalsMounted((prev) => (prev.resume ? prev : { ...prev, resume: true }));
    setResumeOpen(true);
  }, []);

  const handleEnterMemories = useCallback(() => {
    if (smokePhase !== 'idle' || viewMode === 'memories') return;
    void loadMemoriesSolarSystem();
    clearTransitionTimers();
    savedScrollYRef.current = window.scrollY;
    setSmokePhase('entering');

    const t1 = window.setTimeout(() => {
      window.history.pushState(null, '', '#/overview');
      setViewMode('memories');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }, 620);

    const t2 = window.setTimeout(() => {
      setSmokePhase('idle');
    }, 1050);

    transitionTimersRef.current = [t1, t2];
  }, [smokePhase, viewMode, clearTransitionTimers]);

  const handleExitMemories = useCallback(() => {
    if (smokePhase !== 'idle' || viewMode === 'portfolio') return;
    clearTransitionTimers();
    setSmokePhase('exiting');

    const t1 = window.setTimeout(() => {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setViewMode('portfolio');
      window.requestAnimationFrame(() => {
        const memEl = document.getElementById('overview');
        if (memEl && savedScrollYRef.current > 0) {
          window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' as ScrollBehavior });
          setActiveSection('overview');
        } else if (memEl) {
          memEl.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
          setActiveSection('overview');
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          setActiveSection('home');
        }
      });
    }, 620);

    const t2 = window.setTimeout(() => {
      setSmokePhase('idle');
    }, 1050);

    transitionTimersRef.current = [t1, t2];
  }, [smokePhase, viewMode, clearTransitionTimers]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col relative overflow-x-clip bg-[#FAFAFA] text-zinc-950 dark:bg-[#09090B] dark:text-zinc-50 transition-colors duration-300">
        {/* Moving Solar Day / Galaxy Night Backdrop */}
        <UniverseBackdrop
          activeSection={viewMode === 'memories' ? 'overview' : activeSection}
          isBoosting={smokePhase !== 'idle'}
          theme={theme}
        />

        {/* Architectural Grid Layer */}
        <div
          className="pointer-events-none fixed inset-0 workspace-grid z-0"
          aria-hidden="true"
        />

        {/* Rocket + Fire + Smoke Screen Transition */}
        <RocketSmokeTransition phase={smokePhase} theme={theme} />

        {viewMode === 'memories' ? (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-[#060813] text-zinc-200 gap-4">
                <div className="w-10 h-10 rounded-full border-2 border-indigo-500/30 border-t-sky-400 animate-spin" />
                <span className="font-mono text-xs uppercase tracking-widest text-sky-300/90">
                  Initializing Space Overview...
                </span>
              </div>
            }
          >
            <MemoriesSolarSystem onExit={handleExitMemories} />
          </Suspense>
        ) : (
          <>
            <Navbar
              activeSection={activeSection}
              onNavigateSection={handleNavigateSection}
              onOpenResume={handleOpenResume}
              theme={theme}
              onToggleTheme={toggleTheme}
            />

            <main className="relative z-10 flex-1 flex flex-col pt-16">
              <HeroSection
                onOpenResume={handleOpenResume}
                onNavigateSection={handleNavigateSection}
                onEnterMemories={handleEnterMemories}
              />

              <SectionReveal>
                <ProjectsSection onSelectProject={handleSelectProject} />
              </SectionReveal>

              <SectionReveal>
                <AboutSection onSelectCredential={handleSelectCredential} />
              </SectionReveal>

              <SectionReveal>
                <SkillsSection />
              </SectionReveal>

              <SectionReveal>
                <JourneySection onSelectCredential={handleSelectCredential} />
              </SectionReveal>

              <SectionReveal>
                <MemoriesEntrySection onEnterMemories={handleEnterMemories} />
              </SectionReveal>

              <SectionReveal>
                <ContactSection onOpenResume={handleOpenResume} />
              </SectionReveal>
            </main>

            <Footer
              onOpenResume={handleOpenResume}
              onNavigateSection={handleNavigateSection}
            />
          </>
        )}

        {modalsMounted.project && (
          <Suspense fallback={null}>
            <ProjectModal
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
            />
          </Suspense>
        )}

        {modalsMounted.credential && (
          <Suspense fallback={null}>
            <CredentialModal
              item={selectedCredential}
              onClose={() => setSelectedCredential(null)}
            />
          </Suspense>
        )}

        {modalsMounted.resume && (
          <Suspense fallback={null}>
            <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
