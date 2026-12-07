import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ENGINEER_PROFILE,
  PROJECTS,
  SKILL_DOMAINS,
} from '../data/portfolioData';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface TerminalEntry {
  id: string;
  command: string;
  output: {
    lines: string[];
    tone?: 'default' | 'accent' | 'secondary' | 'error';
    prefixed?: boolean;
  };
}

interface TerminalWorkspaceProps {
  onOpenResume: () => void;
  onEnterMemories: () => void;
}

const INITIAL_HISTORY: TerminalEntry[] = [
  {
    id: 'init-1',
    command: 'whoami',
    output: {
      lines: ['Kothapally Anjan Reddy — Software Engineer & AI/ML Developer'],
      tone: 'default',
    },
  },
  {
    id: 'init-2',
    command: 'focus --areas',
    output: {
      lines: [
        'Applied AI/ML & GenAI Pipelines',
        'FastAPI, PostgreSQL & Redis Backend',
        'Data Structures & OOP Architecture',
        'Docker & Jenkins CI/CD',
      ],
      tone: 'default',
      prefixed: true,
    },
  },
  {
    id: 'init-3',
    command: 'status',
    output: {
      lines: ['B.Tech CSE (IIIT Dharwad · CGPA 8.99/10.0) — Minor in Generative AI.'],
      tone: 'secondary',
    },
  },
];

const QUICK_COMMANDS = ['help', 'about', 'projects', 'skills', 'github', 'resume', 'overview', 'clear'];

const ALL_COMMANDS = [
  'help',
  'whoami',
  'about',
  'projects',
  'skills',
  'contact',
  'github',
  'resume',
  'overview',
  'focus',
  'status',
  'clear',
  'reset',
];

export function TerminalWorkspace({
  onOpenResume,
  onEnterMemories,
}: TerminalWorkspaceProps) {
  const prefersReducedMotion = useReducedMotion();
  const [history, setHistory] = useState<TerminalEntry[]>(INITIAL_HISTORY);
  const [commandHistory, setCommandHistory] = useState<string[]>([
    'whoami',
    'focus --areas',
    'status',
  ]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [draftInput, setDraftInput] = useState('');
  const [input, setInput] = useState('');
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  useBodyScrollLock(maximized);

  const totalBootChars = INITIAL_HISTORY.reduce(
    (sum, item) => sum + item.command.length + item.output.lines.join('').length,
    0
  );
  const [typedChars, setTypedChars] = useState(prefersReducedMotion ? totalBootChars : 0);

  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || typedChars >= totalBootChars) return;
    const timer = window.setTimeout(() => {
      setTypedChars((prev) => Math.min(totalBootChars, prev + 4));
    }, 18);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, typedChars, totalBootChars]);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = scrollBodyRef.current.scrollHeight;
    }
  }, [history, typedChars, maximized]);

  // Allow Escape to restore maximized terminal back to inline panel
  useEffect(() => {
    if (!maximized) return;
    const handleEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMaximized(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [maximized]);

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();
    setTypedChars(totalBootChars);
    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryCursor(-1);
    setDraftInput('');

    if (cmd === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }

    if (cmd === 'reset') {
      setHistory(INITIAL_HISTORY);
      setInput('');
      return;
    }

    let output: TerminalEntry['output'];

    switch (cmd) {
      case 'help':
        output = {
          lines: [
            'whoami      - engineer identity & role',
            'about       - background, education & engineering focus',
            'projects    - featured AI/ML & backend systems summary',
            'skills      - categorized technical stack',
            'contact     - email, location & availability',
            'github      - inspect GitHub profile & repositories',
            'resume      - open interactive resume viewer',
            'overview    - launch interactive 3D Solar System Overview',
            'clear/reset - clear or restore session',
          ],
          tone: 'default',
        };
        break;
      case 'whoami':
        output = {
          lines: [`${ENGINEER_PROFILE.name} — ${ENGINEER_PROFILE.role}`],
          tone: 'accent',
        };
        break;
      case 'about':
        output = {
          lines: [
            ENGINEER_PROFILE.bioLead,
            `Location: ${ENGINEER_PROFILE.location}`,
            'Education: B.Tech CSE (Minor: Generative AI) — IIIT Dharwad (2023–2027)',
            'Competitive Programming: 250+ DSA problems · 15+ ranked contests',
          ],
          tone: 'default',
          prefixed: true,
        };
        break;
      case 'focus --areas':
      case 'focus':
        output = {
          lines: [
            'Applied AI/ML & GenAI Pipelines',
            'FastAPI, PostgreSQL & Redis Backend',
            'Data Structures & OOP Architecture',
            'Docker & Jenkins CI/CD',
          ],
          tone: 'default',
          prefixed: true,
        };
        break;
      case 'status':
        output = {
          lines: ['B.Tech CSE (IIIT Dharwad · CGPA 8.99/10.0) — Minor in Generative AI.'],
          tone: 'secondary',
        };
        break;
      case 'projects':
        output = {
          lines: PROJECTS.map(
            (p) => `${p.index}. ${p.title} (${p.year}) — ${p.highlights[0]?.value ?? ''}`
          ),
          tone: 'default',
          prefixed: true,
        };
        break;
      case 'skills':
        output = {
          lines: SKILL_DOMAINS.map(
            (d) => `${d.title}: ${d.items.map((item) => item.name).join(', ')}`
          ),
          tone: 'secondary',
          prefixed: true,
        };
        break;
      case 'contact':
        output = {
          lines: [
            `Email: ${ENGINEER_PROFILE.email}`,
            `GitHub: ${ENGINEER_PROFILE.githubUrl}`,
            `LinkedIn: ${ENGINEER_PROFILE.linkedinUrl}`,
            `LeetCode: ${ENGINEER_PROFILE.leetcodeUrl}`,
          ],
          tone: 'default',
          prefixed: true,
        };
        break;
      case 'github':
        output = {
          lines: [
            `GitHub: ${ENGINEER_PROFILE.githubUrl}`,
            'Opening GitHub profile in a new tab...',
          ],
          tone: 'accent',
        };
        window.open(ENGINEER_PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
        break;
      case 'resume':
        output = {
          lines: ['Opening Resume.pdf viewer... (use "resume --print" or "resume --download" for PDF actions)'],
          tone: 'accent',
        };
        onOpenResume();
        break;
      case 'resume --print':
        output = {
          lines: ['Opening Resume.pdf in a new tab for browser printing...'],
          tone: 'accent',
        };
        window.open(ENGINEER_PROFILE.resumeUrl, '_blank', 'noopener,noreferrer');
        break;
      case 'resume --download': {
        output = {
          lines: ['Downloading Kothapally_Anjan_Reddy_Resume.pdf...'],
          tone: 'accent',
        };
        const a = document.createElement('a');
        a.href = ENGINEER_PROFILE.resumeUrl;
        a.download = 'Kothapally_Anjan_Reddy_Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        break;
      }
      case 'overview':
      case 'memories':
        output = {
          lines: ['Igniting launch sequence → Interactive Space Overview...'],
          tone: 'accent',
        };
        onEnterMemories();
        break;
      default: {
        const suggestion = ALL_COMMANDS.find((c) => c.startsWith(cmd.slice(0, 2)));
        output = {
          lines: [
            `Unknown command: "${trimmed}".`,
            suggestion
              ? `Did you mean "${suggestion}"? Type "help" to list all commands.`
              : 'Type "help" to view all supported commands.',
          ],
          tone: 'error',
        };
        break;
      }
    }

    setHistory((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        command: trimmed,
        output,
      },
    ]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeCommand(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      if (historyCursor === -1) {
        setDraftInput(input);
        const nextIdx = commandHistory.length - 1;
        setHistoryCursor(nextIdx);
        setInput(commandHistory[nextIdx]);
      } else if (historyCursor > 0) {
        const nextIdx = historyCursor - 1;
        setHistoryCursor(nextIdx);
        setInput(commandHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor === -1) return;
      if (historyCursor < commandHistory.length - 1) {
        const nextIdx = historyCursor + 1;
        setHistoryCursor(nextIdx);
        setInput(commandHistory[nextIdx]);
      } else {
        setHistoryCursor(-1);
        setInput(draftInput);
      }
    }
  };

  let remainingBudget = typedChars;
  const sliceText = (text: string) => {
    if (typedChars >= totalBootChars) return text;
    if (remainingBudget <= 0) return '';
    const slice = text.slice(0, remainingBudget);
    remainingBudget -= slice.length;
    return slice;
  };

  const renderTerminalWindow = (isFullscreen: boolean) => (
    <div
      className={`rounded-xl bg-white dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/[0.1] overflow-hidden flex flex-col shadow-[0_20px_48px_-14px_rgba(9,9,11,0.12)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] ${
        isFullscreen ? 'w-full h-full' : 'w-full h-full'
      }`}
    >
      {/* Terminal Title Bar */}
      <div className="bg-zinc-100/90 dark:bg-[#121318] border-b border-zinc-200 dark:border-white/[0.08] px-gutter-md py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
        </div>

        <span className="font-mono text-label-sm text-zinc-600 dark:text-zinc-400 truncate px-2">
          anjan@developer:~
        </span>

        <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isFullscreen) {
                setMaximized(false);
              } else {
                setMinimized((prev) => !prev);
              }
            }}
            title={isFullscreen ? 'Minimize back to hero' : minimized ? 'Restore terminal' : 'Minimize terminal'}
            aria-label={isFullscreen ? 'Minimize fullscreen terminal' : minimized ? 'Restore terminal' : 'Minimize terminal'}
            className="p-1.5 rounded hover:bg-zinc-200/70 dark:hover:bg-white/10 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {isFullscreen ? 'close_fullscreen' : minimized ? 'expand_content' : 'remove'}
            </span>
          </button>

          {!isFullscreen && (
            <button
              type="button"
              onClick={() => {
                setMinimized(false);
                setMaximized(true);
              }}
              title="Maximize terminal to full workspace"
              aria-label="Maximize terminal to full workspace"
              className="p-1.5 rounded hover:bg-zinc-200/70 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                open_in_full
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Minimized State (Keeps Fixed Card Footprint so Hero Ratio Never Shifts!) */}
      {!isFullscreen && minimized ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3 bg-[#FAFAFA] dark:bg-[#09090D]">
          <span className="w-10 h-10 rounded-full bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 flex items-center justify-center text-indigo-600 dark:text-sky-400 shadow-xs">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              terminal
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-label-sm text-zinc-900 dark:text-zinc-100">
              Terminal Session Minimized
            </span>
            <span className="font-body text-[13px] text-zinc-600 dark:text-zinc-400">
              Workspace layout stays anchored. Restore anytime.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="mt-1 px-4 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 text-white font-mono text-label-sm transition-colors cursor-pointer"
          >
            Restore Terminal
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.focus()}
          className="flex-1 min-h-0 p-4 sm:p-gutter-lg font-mono text-[13px] sm:text-mono-md flex flex-col justify-between gap-gutter-md cursor-text bg-[#FAFAFA] dark:bg-[#09090D]"
        >
          <div
            ref={scrollBodyRef}
            className="flex-1 min-h-0 flex flex-col gap-gutter-md overflow-y-auto pr-1"
          >
            {history.length === 0 && (
              <div className="text-zinc-500 dark:text-zinc-400 text-label-sm">
                Session cleared. Type &quot;help&quot; or &quot;reset&quot; to restore defaults.
              </div>
            )}

            {history.map((entry) => {
              const isBootEntry = entry.id.startsWith('init-');
              const displayCmd = isBootEntry ? sliceText(entry.command) : entry.command;
              if (isBootEntry && displayCmd.length === 0) return null;

              return (
                <motion.div
                  key={entry.id}
                  initial={isBootEntry ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col gap-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-600 dark:text-indigo-400 select-none font-semibold">
                      $
                    </span>
                    <span className="text-zinc-900 dark:text-zinc-100 break-all font-medium">
                      {displayCmd}
                    </span>
                  </div>
                  {entry.output.prefixed ? (
                    <ul className="pl-4 flex flex-col gap-1 text-zinc-600 dark:text-zinc-400">
                      {entry.output.lines.map((line) => {
                        const text = isBootEntry ? sliceText(line) : line;
                        if (isBootEntry && text.length === 0) return null;
                        return (
                          <li key={line} className="flex items-start gap-2">
                            <span
                              className="text-indigo-500 dark:text-indigo-400/80 select-none"
                              aria-hidden="true"
                            >
                              &gt;
                            </span>
                            <span className="break-words">{text}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div
                      className={`pl-4 flex flex-col gap-0.5 ${
                        entry.output.tone === 'secondary'
                          ? 'text-indigo-600 dark:text-indigo-300'
                          : entry.output.tone === 'accent'
                            ? 'text-sky-700 dark:text-sky-300'
                            : entry.output.tone === 'error'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {entry.output.lines.map((line) => {
                        const text = isBootEntry ? sliceText(line) : line;
                        if (isBootEntry && text.length === 0) return null;
                        return (
                          <div key={line} className="break-words">
                            {text}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="shrink-0 flex flex-col gap-2">
            {/* Interactive Prompt with Blinking Cursor */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-white/10"
            >
              <span className="text-indigo-600 dark:text-indigo-400 select-none font-semibold">
                $
              </span>
              <div className="relative flex-1 flex items-center min-w-0">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (historyCursor !== -1) setHistoryCursor(-1);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="type 'help' or tap a command..."
                  aria-label="Interactive portfolio terminal input"
                  className="w-full bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none font-mono text-[16px] sm:text-mono-md pr-4"
                />
                {input.length === 0 && (
                  <span
                    className="pointer-events-none inline-block w-2.5 h-5 bg-indigo-600 dark:bg-sky-400 cursor-blink shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>
            </form>

            {/* Quick Command Bar */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-zinc-200/80 dark:border-white/[0.06]">
              <span className="text-label-sm text-zinc-500 dark:text-zinc-400 mr-1">commands:</span>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    executeCommand(cmd);
                  }}
                  className="px-2 py-0.5 rounded bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 text-[11px] sm:text-label-sm text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 hover:border-indigo-400 dark:hover:text-sky-300 dark:hover:border-sky-400/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Fixed-Height Inline Hero Slot (Hero Column Ratio Stays Identical on Minimize/Maximize!) */}
      <div className="lg:col-span-5 relative terminal-ambient p-1 rounded-xl min-w-0 w-full max-w-full">
        <div className="hidden sm:flex items-center justify-between px-1 pb-2">
          <span className="font-mono text-label-sm text-zinc-500 dark:text-zinc-400">
            SHELL // ZSH
          </span>
          <span className="font-mono text-label-sm text-zinc-500 dark:text-zinc-400">
            ↑↓ HISTORY • INTERACTIVE CLI
          </span>
        </div>

        <div className="h-[340px] sm:h-[420px] w-full max-w-full">
          {maximized ? (
            <div className="w-full h-full rounded-xl glass-card hud-frame border border-indigo-500/35 dark:border-sky-400/35 flex flex-col items-center justify-center p-6 text-center gap-3">
              <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-300 uppercase tracking-wider">
                Fullscreen Active
              </span>
              <p className="font-body text-body-md text-zinc-600 dark:text-zinc-400">
                Terminal is expanded in fullscreen workspace.
              </p>
              <button
                type="button"
                onClick={() => setMaximized(false)}
                className="px-4 py-1.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/15 hover:border-indigo-500 dark:hover:border-sky-400/60 text-zinc-900 dark:text-white font-mono text-label-sm transition-colors cursor-pointer"
              >
                Minimize Back Here
              </button>
            </div>
          ) : (
            renderTerminalWindow(false)
          )}
        </div>
      </div>

      {/* Smooth Fullscreen Terminal Modal Overlay */}
      <AnimatePresence>
        {maximized && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Expanded terminal workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-zinc-950/35 dark:bg-black/75 backdrop-blur-md overscroll-contain p-4 sm:p-8 flex items-center justify-center"
            onClick={() => setMaximized(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-5xl h-[82vh] overscroll-y-contain"
              onClick={(e) => e.stopPropagation()}
            >
              {renderTerminalWindow(true)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
