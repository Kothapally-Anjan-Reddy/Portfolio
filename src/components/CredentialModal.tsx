import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { CredentialCardItem } from '../data/portfolioData';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface CredentialModalProps {
  item: CredentialCardItem | null;
  onClose: () => void;
}

export function CredentialModal({ item, onClose }: CredentialModalProps) {
  useBodyScrollLock(Boolean(item));

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="credential-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-slate-950/55 dark:bg-black/75 backdrop-blur-xs overscroll-contain"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto overscroll-y-contain rounded-xl glass-card hud-frame border border-slate-900/15 dark:border-white/15 p-gutter-lg md:p-8 flex flex-col gap-5 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-900/10 dark:border-white/10">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-label-sm text-amber-700 dark:text-sky-400 uppercase tracking-wider">
                  {item.category} · {item.period}
                </span>
                <h3
                  id="credential-modal-title"
                  className="font-headline text-headline-lg-mobile md:text-headline-sm text-slate-900 dark:text-white"
                >
                  {item.title}
                </h3>
                <span className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                  {item.organization}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-slate-900/[0.05] dark:bg-dark-surface-container border border-slate-900/15 dark:border-white/15 text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-950 dark:hover:text-white hover:border-amber-500 dark:hover:border-sky-400 transition-colors shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {item.metric && (
              <div className="rounded-lg bg-amber-500/10 dark:bg-sky-500/10 border border-amber-500/30 dark:border-sky-400/30 px-4 py-3 flex items-center justify-between gap-3">
                <span className="font-mono text-label-sm text-amber-800 dark:text-sky-300 uppercase tracking-wider">
                  Key Highlight
                </span>
                <span className="font-mono text-title-md text-slate-950 dark:text-white font-semibold tabular-nums">
                  {item.metric}
                </span>
              </div>
            )}

            <p className="font-body text-body-lg text-slate-800 dark:text-dark-on-surface leading-relaxed text-pretty">
              {item.description}
            </p>

            <div className="flex flex-col gap-2">
              <span className="font-mono text-label-sm text-sky-700 dark:text-sky-400 uppercase tracking-wider">
                Verified Highlights
              </span>
              <ul className="flex flex-col gap-2">
                {item.details.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2.5 font-body text-body-md text-slate-700 dark:text-dark-on-surface-variant"
                  >
                    <span className="font-mono text-amber-600 dark:text-sky-400 select-none mt-0.5" aria-hidden="true">
                      &gt;
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-md bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 font-mono text-[11px] text-slate-700 dark:text-sky-200 select-none"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {item.linkUrl && (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-label text-label-lg transition-colors"
                  >
                    <span>{item.linkLabel ?? 'Open Profile'}</span>
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-md bg-slate-900/[0.05] dark:bg-white/[0.05] border border-slate-900/15 dark:border-white/10 text-slate-800 dark:text-dark-on-surface hover:border-amber-500 dark:hover:border-sky-400 font-label text-label-lg transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
