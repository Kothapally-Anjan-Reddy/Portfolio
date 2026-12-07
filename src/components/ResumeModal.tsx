import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ENGINEER_PROFILE } from '../data/portfolioData';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-zinc-950/35 dark:bg-black/80 backdrop-blur-sm overscroll-contain"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-5xl h-[90vh] rounded-xl bg-white dark:bg-[#111216] hud-frame border border-zinc-200 dark:border-white/15 flex flex-col overflow-hidden overscroll-y-contain shadow-[0_24px_60px_-15px_rgba(9,9,11,0.18)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.9)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Action Bar */}
            <div className="bg-zinc-50/95 dark:bg-[#16181E] backdrop-blur-md border-b border-zinc-200 dark:border-white/10 px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md shrink-0">
              <div className="flex flex-col">
                <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
                  Resume Document · PDF
                </span>
                <h3 id="resume-modal-title" className="font-title text-title-md text-zinc-950 dark:text-white">
                  {ENGINEER_PROFILE.name} — Resume
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                <a
                  href={ENGINEER_PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-white/[0.06] border border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-white font-label text-label-lg hover:border-indigo-400 dark:hover:border-sky-400/60 transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    open_in_new
                  </span>
                  <span>Open / Print in Tab</span>
                </a>

                <a
                  href={ENGINEER_PROFILE.resumeUrl}
                  download="Kothapally_Anjan_Reddy_Resume.pdf"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-label text-label-lg transition-all whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    download
                  </span>
                  <span>Download PDF</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume viewer"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </div>

            {/* Mobile Native PDF Helper Strip */}
            <div className="sm:hidden bg-indigo-50 dark:bg-indigo-500/10 border-b border-indigo-200 dark:border-indigo-400/25 px-4 py-2 flex items-center justify-between gap-2 text-[12px] shrink-0">
              <span className="font-body text-zinc-700 dark:text-zinc-200">
                Use Open / Download for full phone viewer:
              </span>
              <a
                href={ENGINEER_PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono font-semibold text-indigo-600 dark:text-sky-300 shrink-0"
              >
                Open ↗
              </a>
            </div>

            {/* Embedded Actual Resume PDF */}
            <div className="flex-1 min-h-0 bg-zinc-100 dark:bg-[#09090D] relative flex flex-col">
              <object
                data={`${ENGINEER_PROFILE.resumeUrl}#view=FitH`}
                type="application/pdf"
                aria-label="Kothapally Anjan Reddy Resume PDF"
                className="w-full h-full flex-1"
              >
                <div className="h-full flex flex-col items-center justify-center p-8 text-center gap-4">
                  <span className="material-symbols-outlined text-[42px] text-indigo-600 dark:text-sky-400" aria-hidden="true">
                    picture_as_pdf
                  </span>
                  <p className="font-body text-body-md text-zinc-600 dark:text-zinc-400 max-w-md">
                    Inline PDF preview is unavailable in this browser view. Open or download the
                    PDF directly below.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={ENGINEER_PROFILE.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-white dark:bg-white/[0.06] border border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-white font-label text-label-lg"
                    >
                      Open in New Tab
                    </a>
                    <a
                      href={ENGINEER_PROFILE.resumeUrl}
                      download="Kothapally_Anjan_Reddy_Resume.pdf"
                      className="px-4 py-2 rounded-lg bg-zinc-950 dark:bg-indigo-600 text-white font-label text-label-lg"
                    >
                      Download Resume (.pdf)
                    </a>
                  </div>
                </div>
              </object>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
