import { useState } from 'react';
import { motion } from 'motion/react';
import { ENGINEER_PROFILE } from '../data/portfolioData';

interface ContactSectionProps {
  onOpenResume: () => void;
}

export function ContactSection({ onOpenResume }: ContactSectionProps) {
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

  const socialProfiles = [
    {
      name: 'GitHub',
      subtitle: 'Code & Repositories',
      handle: 'github.com/Kothapally-Anjan-Reddy',
      url: ENGINEER_PROFILE.githubUrl,
      accent: 'group-hover:text-indigo-600 dark:group-hover:text-sky-300',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      subtitle: 'Professional Profile',
      handle: 'in/kothapally-anjan-reddy-715b2b2a2',
      url: ENGINEER_PROFILE.linkedinUrl,
      accent: 'group-hover:text-indigo-600 dark:group-hover:text-sky-300',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      name: 'LeetCode',
      subtitle: '250+ DSA Problems',
      handle: 'leetcode.com/u/kKEHr8Sorj',
      url: ENGINEER_PROFILE.leetcodeUrl,
      accent: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-300',
      icon: (
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          code
        </span>
      ),
    },
  ];

  return (
    <section
      id="contact"
      className="w-full section-divider-glow border-t border-zinc-200 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-white/[0.012]"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20 flex flex-col gap-gutter-xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
              Contact
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-zinc-950 dark:text-white text-balance">
              Connect Directly
            </h2>
            <p className="font-body text-body-lg text-zinc-600 dark:text-zinc-400 max-w-prose">
              Open to software engineering and AI/ML opportunities. Reach out directly via email
              or connect on the platforms below.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center gap-2 font-mono text-label-sm text-sky-700 dark:text-sky-400 hover:text-indigo-600 dark:hover:text-indigo-300 uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Resume</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </motion.div>

        {/* Direct Email & Resume Action Strip */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.58, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden min-w-0 rounded-xl glass-card hud-frame border border-zinc-200 dark:border-white/[0.08] p-gutter-lg md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 blue-card-hover card-shine"
        >
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-label-sm text-indigo-600 dark:text-sky-400 uppercase tracking-wider">
              Direct Email · {ENGINEER_PROFILE.location}
            </span>
            <span className="font-mono text-headline-sm md:text-2xl text-zinc-950 dark:text-white break-all">
              {ENGINEER_PROFILE.email}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <a
              href={`mailto:${ENGINEER_PROFILE.email}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-label text-label-lg transition-all whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                mail
              </span>
              <span>Send Email</span>
            </a>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-100/90 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-label text-label-lg hover:border-indigo-400 dark:hover:border-sky-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {copiedEmail ? 'check' : 'content_copy'}
              </span>
              <span>{copiedEmail ? 'Copied Email' : 'Copy Email'}</span>
            </motion.button>

            <a
              href={ENGINEER_PROFILE.resumeUrl}
              download="Kothapally_Anjan_Reddy_Resume.pdf"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-100/90 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-200 hover:border-indigo-400 dark:hover:border-sky-400/60 font-label text-label-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                download
              </span>
              <span>Download Resume</span>
            </a>
          </div>
        </motion.div>

        {/* Direct New-Tab Connect Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {socialProfiles.map((profile, idx) => (
            <motion.a
              key={profile.name}
              href={profile.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.52, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              className="group relative overflow-hidden min-w-0 rounded-xl glass-card hud-frame border border-zinc-200 dark:border-white/[0.08] p-gutter-lg flex flex-col justify-between gap-4 blue-card-hover card-shine"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-50 dark:bg-white/[0.05] border border-indigo-200 dark:border-white/10 text-indigo-600 dark:text-sky-300 group-hover:border-indigo-400 shrink-0 transition-colors">
                  {profile.icon}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-sky-700 dark:text-sky-400 shrink-0">
                  <span>Connect Now</span>
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    open_in_new
                  </span>
                </span>
              </div>

              <div className="flex flex-col gap-0.5 min-w-0">
                <span className={`font-title text-title-md text-zinc-950 dark:text-white transition-colors ${profile.accent}`}>
                  {profile.name} ·{' '}
                  <span className="text-zinc-600 dark:text-zinc-400 font-normal text-label-sm">
                    {profile.subtitle}
                  </span>
                </span>
                <span className="font-mono text-[12px] text-zinc-500 dark:text-zinc-400 truncate">
                  {profile.handle}
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
