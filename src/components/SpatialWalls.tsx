import { useState } from 'react';
import { motion } from 'motion/react';
import {
  EDUCATION_ACTIVITIES,
  ENGINEER_PROFILE,
  EXPERIENCE_CREDENTIALS,
  PROJECTS,
  SKILL_DOMAINS,
  type CredentialCardItem,
  type ProjectItem,
} from '../data/portfolioData';
import { TerminalWorkspace } from './TerminalWorkspace';
import { RocketSprite } from './RocketSprite';

interface SpatialWallsProps {
  cubeRef: React.RefObject<HTMLDivElement | null>;
  wallRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  wall4LeftWingRef: React.RefObject<HTMLDivElement | null>;
  wall4RightWingRef: React.RefObject<HTMLDivElement | null>;
  wall4SillRef: React.RefObject<HTMLDivElement | null>;
  activeWall: number;
  onJumpToWall: (wallIndex: number) => void;
  onFlyOutWindow: () => void;
  onOpenResume: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onSelectCredential: (item: CredentialCardItem) => void;
}

const STANDING_ROWS = [
  { metric: 'B.Tech CSE (GenAI Minor)', source: 'IIIT Dharwad', value: '8.99 / 10.0' },
  { metric: 'Intermediate (12th)', source: 'Sri Chaitanya', value: '975 / 1000' },
  { metric: 'Secondary (10th)', source: 'Sri Chaitanya ECIL', value: '10 / 10 CGPA' },
  { metric: 'DSA & Ranked Contests', source: 'LeetCode · CodeChef', value: '250+ · 15+' },
  { metric: 'National Ideathon (2025)', source: 'IIIT Delhi (350+)', value: 'Semifinalist' },
];

export const ROOM_RADIUS_PX = 760;

export function SpatialWalls({
  cubeRef,
  wallRefs,
  wall4LeftWingRef,
  wall4RightWingRef,
  wall4SillRef,
  activeWall,
  onJumpToWall,
  onFlyOutWindow,
  onOpenResume,
  onSelectProject,
  onSelectCredential,
}: SpatialWallsProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ENGINEER_PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div className="fixed inset-0 z-10 room-stage-perspective pointer-events-none overflow-hidden">
      {/* Synchronized 3D Rotating Room Pivot Container */}
      <div
        ref={cubeRef}
        className="relative w-full h-full room-preserve-3d will-change-transform"
        style={{
          transform: `translateZ(${ROOM_RADIUS_PX}px) rotateY(0deg)`,
        }}
      >
        {/* =====================================================
            WALL 1 (0° NORTH): IDENTITY, METRICS & INTERACTIVE TERMINAL
           ===================================================== */}
        <div
          ref={(el) => {
            wallRefs.current[0] = el;
          }}
          aria-hidden={activeWall !== 0}
          className="absolute inset-0 flex items-center justify-center px-4 md:px-8 pt-16 pb-16"
          style={{
            transform: `rotateY(0deg) translateZ(-${ROOM_RADIUS_PX}px)`,
            backfaceVisibility: 'hidden',
            pointerEvents: activeWall === 0 ? 'auto' : 'none',
          }}
        >
          <div className="w-full max-w-6xl max-h-full overflow-y-auto md:overflow-visible pr-0.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              {/* Left Column */}
              <div
                data-room-interactive="true"
                className="lg:col-span-7 flex flex-col items-start gap-4 sm:gap-5"
              >
                <span
                  role="status"
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card text-zinc-200 font-mono text-label-sm tracking-wider uppercase"
                >
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-65" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span>{ENGINEER_PROFILE.availability} · CGPA 8.99</span>
                </span>

                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white text-balance">
                  Building{' '}
                  <span className="text-sky-300">intelligent systems.</span>
                  <br />
                  Engineering{' '}
                  <span className="text-indigo-300">real-world</span> solutions.
                </h1>

                <p className="font-body text-body-md sm:text-body-lg text-zinc-400 max-w-prose text-pretty">
                  {ENGINEER_PROFILE.bioLead}
                </p>

                {/* Sleek Precision Metric Strip */}
                <div className="w-full max-w-xl grid grid-cols-3 divide-x divide-white/[0.08] rounded-2xl glass-card py-2.5 px-2">
                  <div className="px-3 flex flex-col">
                    <span className="font-mono text-title-md text-sky-300 tabular-nums">
                      8.99 / 10
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      B.Tech CGPA
                    </span>
                  </div>
                  <div className="px-3 flex flex-col">
                    <span className="font-mono text-title-md text-indigo-300 tabular-nums">
                      250+ DSA
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      15+ Contests
                    </span>
                  </div>
                  <div className="px-3 flex flex-col">
                    <span className="font-mono text-title-md text-emerald-300 tabular-nums">
                      Top 350+
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      IIIT-D Ideathon
                    </span>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onJumpToWall(1)}
                    className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/35 text-white font-label text-label-lg shadow-[0_8px_28px_-6px_rgba(99,102,241,0.55)] cursor-pointer transition-colors"
                  >
                    <span className="flex items-center">
                      <RocketSprite size={14} thrusting />
                    </span>
                    <span>Rotate to Projects</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onOpenResume}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl glass-card blue-card-hover text-zinc-100 hover:text-sky-300 font-label text-label-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      description
                    </span>
                    <span>View Resume</span>
                  </motion.button>
                </div>
              </div>

              {/* Right Column: Interactive CLI Terminal */}
              <div data-room-interactive="true" className="lg:col-span-5 min-w-0">
                <TerminalWorkspace
                  onOpenResume={onOpenResume}
                  onEnterMemories={onFlyOutWindow}
                />
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            WALL 2 (-90° EAST): PROJECTS & ARCHITECTURE MATRIX
           ===================================================== */}
        <div
          ref={(el) => {
            wallRefs.current[1] = el;
          }}
          aria-hidden={activeWall !== 1}
          className="absolute inset-0 flex items-center justify-center px-4 md:px-8 pt-16 pb-16"
          style={{
            transform: `rotateY(-90deg) translateZ(-${ROOM_RADIUS_PX}px)`,
            backfaceVisibility: 'hidden',
            pointerEvents: activeWall === 1 ? 'auto' : 'none',
          }}
        >
          <div className="w-full max-w-6xl max-h-full overflow-y-auto md:overflow-visible pr-0.5 flex flex-col gap-3.5">
            <div data-room-interactive="true" className="flex flex-wrap items-end justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-label-sm text-sky-400 uppercase tracking-wider">
                  East Wall · 090° · Projects &amp; Research
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-white">
                  Selected Systems &amp; Research
                </h2>
              </div>
              <span className="font-mono text-[11px] text-zinc-400 hidden sm:inline">
                Click any card or table row to inspect architecture diagram
              </span>
            </div>

            {/* Clean 2x2 Project Cards Grid (Zero Broken Corners) */}
            <div data-room-interactive="true" className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {PROJECTS.map((project) => (
                <article
                  key={project.id}
                  onClick={() => onSelectProject(project)}
                  className="group rounded-2xl glass-card blue-card-hover p-4 flex flex-col justify-between gap-2.5 cursor-pointer"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 font-mono text-[10px] text-sky-300 uppercase tracking-wider">
                        {project.categoryLabel}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                        {project.year}
                      </span>
                    </div>

                    <h3 className="font-title text-title-md sm:text-headline-sm text-white group-hover:text-sky-300 transition-colors line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="font-body text-[13px] text-zinc-400 line-clamp-2 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1">
                      {project.stack.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] font-mono text-[10px] text-zinc-300 select-none"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <a
                        href={project.repositoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-300 hover:text-white transition-colors"
                      >
                        <span>GitHub</span>
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          open_in_new
                        </span>
                      </a>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-indigo-300 group-hover:text-sky-300 transition-colors">
                        <span>Inspect</span>
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          arrow_outward
                        </span>
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Precision Index Matrix Table with Crisp Row Accent Hover */}
            <div data-room-interactive="true" className="rounded-2xl glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-white/[0.025] text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                      <th className="py-2.5 px-4">System / Research</th>
                      <th className="py-2.5 px-3">Focus</th>
                      <th className="py-2.5 px-3 hidden sm:table-cell">Core Stack</th>
                      <th className="py-2.5 px-4 text-right">Repository</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-[12.5px]">
                    {PROJECTS.map((project) => (
                      <tr
                        key={project.id}
                        onClick={() => onSelectProject(project)}
                        className="galaxy-table-row cursor-pointer"
                      >
                        <td className="py-2 px-4 font-title font-medium text-white whitespace-nowrap">
                          {project.title}
                        </td>
                        <td className="py-2 px-3 text-sky-300 font-mono text-[11px] whitespace-nowrap">
                          {project.highlights[0]?.value} · {project.highlights[1]?.value}
                        </td>
                        <td className="py-2 px-3 text-zinc-400 font-mono text-[11px] whitespace-nowrap hidden sm:table-cell">
                          {project.stack.slice(0, 3).join(' · ')}
                        </td>
                        <td
                          className="py-2 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={project.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-400 hover:text-white transition-colors"
                          >
                            <span>Repo</span>
                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                              open_in_new
                            </span>
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            WALL 3 (-180° SOUTH): METRICS, ACHIEVEMENTS & CAPABILITIES
           ===================================================== */}
        <div
          ref={(el) => {
            wallRefs.current[2] = el;
          }}
          aria-hidden={activeWall !== 2}
          className="absolute inset-0 flex items-center justify-center px-4 md:px-8 pt-16 pb-16"
          style={{
            transform: `rotateY(-180deg) translateZ(-${ROOM_RADIUS_PX}px)`,
            backfaceVisibility: 'hidden',
            pointerEvents: activeWall === 2 ? 'auto' : 'none',
          }}
        >
          <div className="w-full max-w-6xl max-h-full overflow-y-auto md:overflow-visible pr-0.5 flex flex-col gap-3.5">
            <div data-room-interactive="true" className="flex flex-wrap items-end justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-label-sm text-sky-400 uppercase tracking-wider">
                  South Wall · 180° · Experience, Coding Stats &amp; Stack
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-white">
                  Achievements, Numbers &amp; Capabilities
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
              {/* Left Column: Metrics & Standing Ledger Table */}
              <div
                data-room-interactive="true"
                className="lg:col-span-5 rounded-2xl glass-card blue-card-hover p-4 flex flex-col justify-between gap-3"
              >
                <div className="grid grid-cols-2 gap-2">
                  {ENGINEER_PROFILE.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-2.5 flex flex-col gap-0.5"
                    >
                      <span className="font-mono text-title-md text-sky-300 tabular-nums truncate">
                        {m.value}
                      </span>
                      <span className="font-body text-[11px] text-zinc-400 truncate">
                        {m.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#07080E]/85">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                        <th className="py-2 px-3">Record</th>
                        <th className="py-2 px-2">Source</th>
                        <th className="py-2 px-3 text-right">Standing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] text-[11.5px]">
                      {STANDING_ROWS.map((row) => (
                        <tr key={row.metric} className="galaxy-table-row">
                          <td className="py-1.5 px-3 font-medium text-white whitespace-nowrap">
                            {row.metric}
                          </td>
                          <td className="py-1.5 px-2 text-zinc-400 whitespace-nowrap">
                            {row.source}
                          </td>
                          <td className="py-1.5 px-3 text-right font-mono text-sky-300 tabular-nums whitespace-nowrap">
                            {row.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Column: Top 2x2 Experience Popups + Bottom Compact 4-Domain Stack */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <div data-room-interactive="true" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {EXPERIENCE_CREDENTIALS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectCredential(item)}
                      className="group text-left rounded-2xl glass-card blue-card-hover p-3.5 flex flex-col justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-sky-400 uppercase tracking-wider truncate">
                            {item.category}
                          </span>
                          <span className="font-mono text-[10px] text-zinc-400 shrink-0">
                            {item.period}
                          </span>
                        </div>
                        <h3 className="font-title text-[15px] font-semibold text-white group-hover:text-sky-300 transition-colors line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="font-body text-[12px] text-zinc-400 line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                      <div className="pt-1.5 border-t border-white/[0.07] flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] text-indigo-300 truncate">
                          {item.metric ?? item.organization}
                        </span>
                        <span className="font-mono text-[10.5px] text-sky-400 shrink-0">
                          Details ↗
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Compact Core Technical Capabilities Grid */}
                <div
                  data-room-interactive="true"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                >
                  {SKILL_DOMAINS.map((domain) => (
                    <div
                      key={domain.id}
                      className="rounded-xl glass-card blue-card-hover p-3 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center gap-1.5 text-sky-300">
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          {domain.icon}
                        </span>
                        <span className="font-title text-[12.5px] font-semibold text-white truncate">
                          {domain.title}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {domain.pills.slice(0, 4).map((p) => (
                          <span
                            key={p}
                            className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.07] font-mono text-[9.5px] text-zinc-300 select-none"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            WALL 4 (-270° WEST): PANORAMIC SPACE WINDOW · EDUCATION & CONNECT
           ===================================================== */}
        <div
          ref={(el) => {
            wallRefs.current[3] = el;
          }}
          aria-hidden={activeWall !== 3}
          className="absolute inset-0 flex items-center justify-center px-4 md:px-8 pt-16 pb-16"
          style={{
            transform: `rotateY(-270deg) translateZ(-${ROOM_RADIUS_PX}px)`,
            backfaceVisibility: 'hidden',
            pointerEvents: activeWall === 3 ? 'auto' : 'none',
          }}
        >
          <div className="w-full max-w-6xl h-full max-h-[600px] flex flex-col justify-between gap-3">
            {/* Top Observatory Window Header */}
            <div data-room-interactive="true" className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-label-sm text-sky-400 uppercase tracking-wider">
                  West Wall · 270° · Panoramic Space Viewport
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-white">
                  Education, Contact &amp; Solar Horizon
                </h2>
              </div>
              <button
                type="button"
                onClick={onFlyOutWindow}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[11px] uppercase tracking-wider shadow-[0_8px_24px_-6px_rgba(99,102,241,0.55)] cursor-pointer transition-colors"
              >
                <RocketSprite size={14} thrusting />
                <span>Fly Out Window</span>
              </button>
            </div>

            {/* Center Split Framing the Live 3D Observatory Window Opening */}
            <div className="flex-1 min-h-0 flex flex-col md:flex-row items-stretch justify-between gap-4">
              {/* Left Window Wing: Academic Track Cards (slides left on breach) */}
              <div
                ref={wall4LeftWingRef}
                data-room-interactive="true"
                className="w-full md:w-[305px] flex flex-col justify-center gap-2.5 shrink-0 will-change-transform"
              >
                {EDUCATION_ACTIVITIES.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectCredential(entry)}
                    className="group text-left rounded-2xl glass-card blue-card-hover p-3 flex flex-col gap-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-sky-400 uppercase tracking-wider">
                        {entry.category}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-400">{entry.period}</span>
                    </div>
                    <h3 className="font-title text-[14px] font-semibold text-white group-hover:text-sky-300 transition-colors">
                      {entry.title}
                    </h3>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-indigo-300 truncate">
                        {entry.metric}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-400 shrink-0">View ↗</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Transparent Central Observatory Viewport Window (Pointer-events-none lets stars react through glass!) */}
              <div className="hidden md:flex flex-1 min-w-[200px] min-h-[240px] rounded-2xl border border-sky-400/25 bg-sky-400/[0.015] relative items-end justify-center p-4 pointer-events-none shadow-[inset_0_0_40px_rgba(56,189,248,0.06)]">
                <span className="font-mono text-[10px] uppercase tracking-widest text-sky-300/80 px-3 py-1 rounded-full bg-[#070910]/65 border border-sky-400/25 backdrop-blur-md">
                  VIEWPORT // OUTER SOLAR SYSTEM AHEAD
                </span>
              </div>

              {/* Right Window Wing: Direct Connect & Resume Portal (slides right on breach) */}
              <div
                ref={wall4RightWingRef}
                data-room-interactive="true"
                className="w-full md:w-[305px] rounded-2xl glass-card blue-card-hover p-4 flex flex-col justify-between gap-3 shrink-0 will-change-transform"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] text-sky-400 uppercase tracking-wider">
                    Direct Contact Hub
                  </span>
                  <span className="font-mono text-[13px] text-white break-all">
                    {ENGINEER_PROFILE.email}
                  </span>
                  <span className="font-body text-[12px] text-zinc-400">
                    Open to SWE &amp; Applied AI/ML opportunities.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`mailto:${ENGINEER_PROFILE.email}`}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[11px] uppercase tracking-wider transition-colors"
                  >
                    <span>Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-zinc-200 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>{copiedEmail ? 'Copied!' : 'Copy'}</span>
                  </button>
                  <a
                    href={ENGINEER_PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-sky-200 font-mono text-[11px] uppercase tracking-wider transition-colors"
                  >
                    <span>GitHub ↗</span>
                  </a>
                  <a
                    href={ENGINEER_PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-sky-200 font-mono text-[11px] uppercase tracking-wider transition-colors"
                  >
                    <span>LinkedIn ↗</span>
                  </a>
                  <a
                    href={ENGINEER_PROFILE.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-sky-200 font-mono text-[11px] uppercase tracking-wider transition-colors"
                  >
                    <span>LeetCode ↗</span>
                  </a>
                  <button
                    type="button"
                    onClick={onOpenResume}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-zinc-100 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>Resume</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Observatory Window Sill */}
            <div
              ref={wall4SillRef}
              data-room-interactive="true"
              className="flex flex-wrap items-center justify-between gap-2 pt-1 shrink-0"
            >
              <span className="font-mono text-[11px] text-sky-300">
                KEEP SCROLLING DOWN ↓ TO EXIT THROUGH THE WINDOW INTO THE 3D SOLAR SYSTEM
              </span>
              <span className="font-mono text-[11px] text-zinc-400 hidden sm:inline">
                OR SCROLL UP TO ROTATE BACK INSIDE
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
