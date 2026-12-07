/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Lenis from 'lenis';
import { Navbar, SPATIAL_WAYPOINTS } from './components/Navbar';
import {
  Observatory3DCanvas,
  type PointerFieldState,
  type SpatialPoseState,
} from './components/Observatory3DCanvas';
import { ROOM_RADIUS_PX, SpatialWalls } from './components/SpatialWalls';
import { MemoriesSolarSystem } from './components/MemoriesSolarSystem';
import { ProjectModal } from './components/ProjectModal';
import { CredentialModal } from './components/CredentialModal';
import { ResumeModal } from './components/ResumeModal';
import type { CredentialCardItem, ProjectItem } from './data/portfolioData';

const WALL_PLATEAU_PROGRESS = [0.0, 0.285, 0.515, 0.75, 0.99];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function evaluateRoomKinematics(p: number): {
  yawRad: number;
  windowPush: number;
  wallIdx: number;
} {
  // Piecewise plateau transitions: each wall sits level before smoothly turning 90 degrees
  const turn1 = smoothstep(0.11, 0.23, p); // Wall 1 -> Wall 2 (0 -> 90 deg)
  const turn2 = smoothstep(0.34, 0.46, p); // Wall 2 -> Wall 3 (90 -> 180 deg)
  const turn3 = smoothstep(0.57, 0.69, p); // Wall 3 -> Wall 4 (180 -> 270 deg)
  const yawRad = (turn1 + turn2 + turn3) * (Math.PI * 0.5);

  // Camera flies straight out through Wall 4 panoramic window in final runway segment
  const windowPush = smoothstep(0.81, 0.96, p);

  let wallIdx = 0;
  if (p >= 0.965) wallIdx = 4;
  else if (p >= 0.63) wallIdx = 3;
  else if (p >= 0.4) wallIdx = 2;
  else if (p >= 0.17) wallIdx = 1;

  return { yawRad, windowPush, wallIdx };
}

export default function App() {
  const [viewMode, setViewMode] = useState<'room' | 'space'>(() =>
    window.location.hash === '#/overview' || window.location.hash === '#/memories'
      ? 'space'
      : 'room'
  );
  const [activeWall, setActiveWall] = useState<number>(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCredential, setSelectedCredential] = useState<CredentialCardItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const wallRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wall4LeftWingRef = useRef<HTMLDivElement>(null);
  const wall4RightWingRef = useRef<HTMLDivElement>(null);
  const wall4SillRef = useRef<HTMLDivElement>(null);

  const poseRef = useRef<SpatialPoseState>({ yawRad: 0, windowPush: 0, warp: 0 });
  const pointerRef = useRef<PointerFieldState>({
    nx: 0,
    ny: 0,
    vx: 0,
    vy: 0,
    outsidePanel: true,
  });

  const scrollTargetPRef = useRef<number>(0);
  const scrollSmoothPRef = useRef<number>(0);
  const activeWallRef = useRef<number>(0);
  const viewModeRef = useRef<'room' | 'space'>(viewMode);
  const lastSpaceSwitchRef = useRef<number>(0);
  const pendingRoomProgressRef = useRef<number | null>(null);

  useEffect(() => {
    viewModeRef.current = viewMode;
    if (viewMode === 'room' && pendingRoomProgressRef.current !== null) {
      const targetP = pendingRoomProgressRef.current;
      pendingRoomProgressRef.current = null;
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.resize();
        lenis.start();
      }
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const destY = maxScroll * targetP;
      window.scrollTo({ top: destY, behavior: 'instant' as ScrollBehavior });
      lenis?.scrollTo(destY, { immediate: true });
    }
  }, [viewMode]);

  // Enforce unified deep-space obsidian root styling
  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  }, []);

  const hasModalOpen = Boolean(selectedProject || selectedCredential || resumeOpen);

  // Stop Lenis smooth scroll while modal overlays are active
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (hasModalOpen || viewMode === 'space') {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [hasModalOpen, viewMode]);

  // Global cursor listener: drives 3D camera micro-parallax + moving outer stars when hovering outside UI cards
  useEffect(() => {
    let lastClientX = window.innerWidth * 0.5;
    let lastClientY = window.innerHeight * 0.5;

    const handlePointerMove = (e: PointerEvent) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      const target = e.target as HTMLElement | null;
      const insideCard = Boolean(target?.closest('[data-room-interactive="true"]'));

      pointerRef.current.nx = (e.clientX / w) * 2 - 1;
      pointerRef.current.ny = (e.clientY / h) * 2 - 1;
      pointerRef.current.vx = (e.clientX - lastClientX) / w;
      pointerRef.current.vy = (e.clientY - lastClientY) / h;
      pointerRef.current.outsidePanel = !insideCard;

      lastClientX = e.clientX;
      lastClientY = e.clientY;
    };

    const handlePointerLeave = () => {
      pointerRef.current.nx = 0;
      pointerRef.current.ny = 0;
      pointerRef.current.vx = 0;
      pointerRef.current.vy = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  // Initialize Lenis Momentum Scroll + 60fps Three.js / CSS3D Chamber Synchronization Loop
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.92,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const updateTargetFromWindowScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollTargetPRef.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    lenis.on('scroll', updateTargetFromWindowScroll);
    window.addEventListener('scroll', updateTargetFromWindowScroll, { passive: true });
    updateTargetFromWindowScroll();

    let rafId = 0;
    const animate = (time: number) => {
      if (viewModeRef.current === 'room') {
        lenis.raf(time);
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const liveP = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        scrollTargetPRef.current = liveP;

        const prevP = scrollSmoothPRef.current;
        const nextP = prevP + (liveP - prevP) * 0.16;
        scrollSmoothPRef.current = nextP;

        const warpDelta = Math.min(1.5, Math.abs(liveP - prevP) * 28);
        const { yawRad, windowPush, wallIdx } = evaluateRoomKinematics(nextP);

        poseRef.current.yawRad = yawRad;
        poseRef.current.windowPush = windowPush;
        poseRef.current.warp = warpDelta;

        if (wallIdx !== activeWallRef.current) {
          activeWallRef.current = wallIdx;
          setActiveWall(wallIdx);
        }

        // Synchronize CSS3D 4-Wall Cube exactly 1:1 with Three.js camera rotation & window exit
        const yawDeg = yawRad * (180 / Math.PI);
        const breachPx = windowPush * 1180;
        if (cubeRef.current) {
          cubeRef.current.style.transform = `translateZ(${
            ROOM_RADIUS_PX + breachPx
          }px) rotateY(${yawDeg.toFixed(3)}deg)`;
        }

        // Smoothly cross-fade adjacent inner walls so rotated walls never clutter the backplane
        for (let k = 0; k < 4; k++) {
          const wallEl = wallRefs.current[k];
          if (!wallEl) continue;
          const angleDiff = Math.abs(yawDeg - k * 90);
          let alpha = Math.max(0, 1 - Math.max(0, angleDiff - 16) / 50);
          if (k === 3 && windowPush > 0.45) {
            alpha *= Math.max(0, 1 - (windowPush - 0.45) / 0.48);
          }
          wallEl.style.opacity = alpha.toFixed(3);
        }

        // Part flanking pods beside Wall 4 Observatory Window while camera breaches outward
        if (wall4LeftWingRef.current) {
          wall4LeftWingRef.current.style.transform = `translate3d(${(-windowPush * 320).toFixed(1)}px, 0, 0)`;
          wall4LeftWingRef.current.style.opacity = Math.max(0, 1 - windowPush * 2.1).toFixed(3);
        }
        if (wall4RightWingRef.current) {
          wall4RightWingRef.current.style.transform = `translate3d(${(windowPush * 320).toFixed(1)}px, 0, 0)`;
          wall4RightWingRef.current.style.opacity = Math.max(0, 1 - windowPush * 2.1).toFixed(3);
        }
        if (wall4SillRef.current) {
          wall4SillRef.current.style.opacity = Math.max(0, 1 - windowPush * 2.4).toFixed(3);
        }

        // Enter full outer-space interactive Solar System once camera clears the window
        if (nextP >= 0.968 && performance.now() - lastSpaceSwitchRef.current > 700) {
          lastSpaceSwitchRef.current = performance.now();
          window.history.replaceState(null, '', '#/overview');
          setViewMode('space');
        }
      }
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateTargetFromWindowScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const jumpToWaypoint = useCallback(
    (wallIdx: number) => {
      if (wallIdx === 4) {
        if (viewModeRef.current === 'room') {
          const maxScroll = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          const targetY = maxScroll * 0.985;
          if (lenisRef.current) {
            lenisRef.current.start();
            lenisRef.current.scrollTo(targetY, { duration: 1.15 });
          } else {
            window.scrollTo({ top: targetY, behavior: 'smooth' });
          }
        }
        return;
      }

      if (viewModeRef.current === 'space') {
        lastSpaceSwitchRef.current = performance.now();
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        const targetP = WALL_PLATEAU_PROGRESS[Math.max(0, Math.min(3, wallIdx))];
        scrollSmoothPRef.current = targetP;
        scrollTargetPRef.current = targetP;
        pendingRoomProgressRef.current = targetP;
        setActiveWall(wallIdx);
        activeWallRef.current = wallIdx;
        setViewMode('room');
        return;
      }

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetP = WALL_PLATEAU_PROGRESS[Math.max(0, Math.min(3, wallIdx))];
      const destY = maxScroll * targetP;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(destY, { duration: 1.05 });
      } else {
        window.scrollTo({ top: destY, behavior: 'smooth' });
      }
    },
    []
  );

  // Keyboard arrow navigation between inner chamber walls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (viewModeRef.current !== 'room' || hasModalOpen) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        jumpToWaypoint(Math.min(4, activeWallRef.current + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        jumpToWaypoint(Math.max(0, activeWallRef.current - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasModalOpen, jumpToWaypoint]);

  // Return cleanly back inside Wall 4 Window from Outer Space Explorer
  const handleReturnInsideRoom = useCallback(() => {
    lastSpaceSwitchRef.current = performance.now();
    window.history.replaceState(null, '', window.location.pathname + window.location.search);

    const insideWindowP = 0.76; // Dead-center of Wall 4 facing panoramic glass window
    scrollSmoothPRef.current = 0.88; // Slight reverse window-entry glide back into Wall 4
    scrollTargetPRef.current = insideWindowP;
    pendingRoomProgressRef.current = insideWindowP;
    setActiveWall(3);
    activeWallRef.current = 3;
    setViewMode('room');
  }, []);

  const currentWaypoint = SPATIAL_WAYPOINTS[Math.min(activeWall, SPATIAL_WAYPOINTS.length - 1)];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative bg-[#05060B] text-zinc-50 min-h-screen overflow-x-clip">
        {/* Continuous 3D Observatory Chamber + Outer Solar System Starfield Canvas */}
        <Observatory3DCanvas
          poseRef={poseRef}
          pointerRef={pointerRef}
          isSuspended={viewMode === 'space'}
        />

        {viewMode === 'space' ? (
          <MemoriesSolarSystem onExit={handleReturnInsideRoom} />
        ) : (
          <>
            <Navbar
              activeWall={activeWall}
              onSelectWaypoint={jumpToWaypoint}
              onOpenResume={() => setResumeOpen(true)}
            />

            {/* Synchronized CSS3D Inner Walls */}
            <SpatialWalls
              cubeRef={cubeRef}
              wallRefs={wallRefs}
              wall4LeftWingRef={wall4LeftWingRef}
              wall4RightWingRef={wall4RightWingRef}
              wall4SillRef={wall4SillRef}
              activeWall={activeWall}
              onJumpToWall={jumpToWaypoint}
              onFlyOutWindow={() => jumpToWaypoint(4)}
              onOpenResume={() => setResumeOpen(true)}
              onSelectProject={(project) => setSelectedProject(project)}
              onSelectCredential={(item) => setSelectedCredential(item)}
            />

            {/* Compact Bottom Room Compass & Quick Step Controls */}
            <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0A0C14]/85 backdrop-blur-xl border border-white/[0.09] shadow-xl">
              <button
                type="button"
                disabled={activeWall <= 0}
                onClick={() => jumpToWaypoint(activeWall - 1)}
                aria-label="Rotate to previous wall"
                className="p-1 rounded-full text-zinc-400 hover:text-sky-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>

              <div className="flex items-center gap-1.5 px-1.5">
                {SPATIAL_WAYPOINTS.map((wp) => {
                  const active = wp.id === activeWall;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => jumpToWaypoint(wp.id)}
                      title={wp.label}
                      aria-label={`Jump to ${wp.label}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'w-6 bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.65)]'
                          : 'w-2 bg-white/20 hover:bg-white/45'
                      }`}
                    />
                  );
                })}
              </div>

              <span className="hidden sm:inline font-mono text-[10px] text-sky-300 uppercase tracking-wider px-1.5">
                {currentWaypoint.angle} · {activeWall < 4 ? `WALL 0${activeWall + 1}/04` : 'SPACE'}
              </span>

              <button
                type="button"
                onClick={() => jumpToWaypoint(Math.min(4, activeWall + 1))}
                aria-label="Rotate to next wall or exit window"
                className="p-1 rounded-full text-zinc-400 hover:text-sky-300 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>

            {/* Virtual Scroll Runway Driving Smooth 90-Degree Wall Turns + Window Fly-Out */}
            <div ref={runwayRef} style={{ height: '540vh' }} aria-hidden="true" />
          </>
        )}

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />

        <CredentialModal
          item={selectedCredential}
          onClose={() => setSelectedCredential(null)}
        />

        <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
      </div>
    </MotionConfig>
  );
}
