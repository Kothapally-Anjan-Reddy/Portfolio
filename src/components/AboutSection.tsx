import { motion } from 'motion/react';
import {
  ENGINEER_PROFILE,
  EXPERIENCE_CREDENTIALS,
  type CredentialCardItem,
} from '../data/portfolioData';

interface AboutSectionProps {
  onSelectCredential: (item: CredentialCardItem) => void;
}

export function AboutSection({ onSelectCredential }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="w-full border-t border-white/[0.07] bg-transparent"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-16 lg:py-20 flex flex-col gap-gutter-xl">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-sky-400 uppercase tracking-wider">
              Experience &amp; Certifications
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-white text-balance">
              Achievements, Academics &amp; Coding Stats
            </h2>
          </div>
          <span className="font-mono text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
            {ENGINEER_PROFILE.location}
          </span>
        </div>

        {/* Left: Academic Scores & Coding Numbers | Right: Equal-Height Clickable Credential Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* LEFT COLUMN: Numbers & Core Metrics */}
          <div className="lg:col-span-5 rounded-xl glass-card border border-white/[0.08] p-gutter-lg flex flex-col justify-between gap-gutter-md blue-card-hover">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] text-sky-400 uppercase tracking-wider">
                Verified Metrics &amp; Standing
              </span>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty leading-relaxed">
                Key academic benchmarks, competitive programming volume, and national competition
                highlights. Select any card on the right to inspect full details.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {ENGINEER_PROFILE.metrics.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-white/[0.03] border border-white/[0.08] p-3.5 flex flex-col justify-between gap-1"
                >
                  <span className="font-mono text-title-md sm:text-headline-sm text-sky-300 tabular-nums">
                    {item.value}
                  </span>
                  <span className="font-body text-[12px] text-dark-on-surface-variant">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-lg bg-indigo-500/10 border border-sky-400/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-sky-200 uppercase tracking-wider">
                IIIT Delhi Ideathon (2025)
              </span>
              <span className="font-mono text-[12px] text-white font-semibold whitespace-nowrap">
                Semifinalist · 350+ Teams
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: Uniform 2x2 Clickable Experience & Certification Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {EXPERIENCE_CREDENTIALS.map((item) => (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onSelectCredential(item)}
                className="group text-left h-full min-h-[192px] rounded-xl glass-card border border-white/[0.08] hover:border-sky-400/50 p-gutter-lg flex flex-col justify-between gap-3 blue-card-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-sky-400 uppercase tracking-wider truncate">
                      {item.category}
                    </span>
                    <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums shrink-0">
                      {item.period}
                    </span>
                  </div>

                  <h3 className="font-title text-title-md text-white group-hover:text-sky-300 transition-colors line-clamp-1">
                    {item.title}
                  </h3>

                  <p className="font-body text-[13px] text-dark-on-surface-variant line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-sky-200 truncate">
                    {item.metric ?? item.organization}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-400 shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <span>Details</span>
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      arrow_outward
                    </span>
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
