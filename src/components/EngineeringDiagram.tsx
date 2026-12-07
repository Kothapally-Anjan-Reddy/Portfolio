import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectDiagramType } from '../data/portfolioData';

interface DiagramStage {
  id: string;
  label: string;
  sublabel: string;
  detail: string;
}

const DIAGRAM_STAGES: Record<ProjectDiagramType, { title: string; stages: DiagramStage[] }> = {
  'interview-agent': {
    title: 'CLI Prep Agent & Full-Stack Proctored Interview Portal',
    stages: [
      {
        id: 'parse',
        label: '1. Resume & JD Fit',
        sublabel: 'CLI + Role Research',
        detail:
          'Parses candidate resume and job description to analyze role fit, research company context, and tailor interview question tracks.',
      },
      {
        id: 'gemini',
        label: '2. Gemini + Offline',
        sublabel: 'Adaptive Q&A Engine',
        detail:
          'Runs role-specific AI screening with Google Gemini API or switches cleanly to built-in offline sample questions and fallback resources.',
      },
      {
        id: 'proctor',
        label: '3. Webcam Proctoring',
        sublabel: 'CV Monitoring + UI',
        detail:
          'Modular JavaScript frontend integrates webcam-based computer-vision proctoring and structured answer capture during assessments.',
      },
      {
        id: 'portal',
        label: '4. Portal & Records',
        sublabel: 'FastAPI + PG / SQLite',
        detail:
          'Persists candidate scorecards and resume improvements in PostgreSQL/SQLite alongside an admin recruiter console and email notices.',
      },
    ],
  },
  'next-token-research': {
    title: 'Comparative GPT Tokenization & Scaling Pipeline (TinyStories)',
    stages: [
      {
        id: 'tokenizers',
        label: '1. Tokenization',
        sublabel: 'Char / Word / BPE',
        detail:
          'Prepares TinyStories splits across Character, Word, and Byte-Level BPE vocabularies so tokenizer trade-offs can be tested cleanly.',
      },
      {
        id: 'model',
        label: '2. GPT Architecture',
        sublabel: 'PyTorch Causal Attn',
        detail:
          'Trains causal transformer models from scratch in PyTorch across matched baselines and 1M, 2M, 5M, and 10M BPE parameter scales.',
      },
      {
        id: 'bpc',
        label: '3. BPC Metric',
        sublabel: 'Normalized Loss',
        detail:
          'Converts validation perplexity/cross-entropy into Bits Per Character (BPC) for rigorous comparison across differing token granularities.',
      },
      {
        id: 'repro',
        label: '4. Eval & Colab',
        sublabel: 'Tests + Visualization',
        detail:
          'Outputs text samples, comparative scaling curves, automated unit checks, and end-to-end reproducible Colab experiment notebooks.',
      },
    ],
  },
  'reverse-proxy': {
    title: 'Sliding-Window Limiter, Isolation Forest & WebSocket Monitor',
    stages: [
      {
        id: 'gateway',
        label: '1. Redis Limiter',
        sublabel: 'Sliding Window',
        detail:
          'FastAPI gateway enforces Redis-backed sliding-window quotas to curb abusive traffic bursts before reaching backend services.',
      },
      {
        id: 'features',
        label: '2. Behavioral Telemetry',
        sublabel: 'Timing + Errors',
        detail:
          'Extracts structured telemetry features per client including request timing intervals, endpoint diversity/usage, and status-error patterns.',
      },
      {
        id: 'anomaly',
        label: '3. Isolation Forest',
        sublabel: 'Alert Explanations',
        detail:
          'Unsupervised Isolation Forest model scores traffic streams and surfaces feature-level explanations alongside anomaly alerts.',
      },
      {
        id: 'dashboard',
        label: '4. Live Dashboard',
        sublabel: 'WebSockets + Docker',
        detail:
          'Streams real-time incidents to a live dashboard backed by PostgreSQL/SQLite, Docker Compose, and local traffic simulation tools.',
      },
    ],
  },
  'multiview-sfm': {
    title: 'Multi-View Structure-from-Motion (SfM) & 3D Reconstruction',
    stages: [
      {
        id: 'sift',
        label: '1. SIFT Features',
        sublabel: 'Detect & Match',
        detail:
          'Detects SIFT keypoints and matches visual descriptors across multi-view photograph collections with ratio and symmetry filtering.',
      },
      {
        id: 'ransac',
        label: '2. Two-View Init',
        sublabel: 'Epipolar + RANSAC',
        detail:
          'Estimates Essential/Fundamental geometry with RANSAC outlier rejection to initialize metric relative camera poses reliably.',
      },
      {
        id: 'sfm',
        label: '3. Pose & Bundle Adj.',
        sublabel: 'Triangulate + LM',
        detail:
          'Incrementally tracks new camera poses, triangulates 3D structure, and runs Levenberg–Marquardt bundle adjustment to curb drift.',
      },
      {
        id: 'viewer',
        label: '4. 3D Output Stage',
        sublabel: 'Clouds, Mesh & Viewer',
        detail:
          'Feeds calibrated sparse SfM poses into dense point cloud, mesh, and voxel modules alongside benchmarking and an interactive 3D viewer.',
      },
    ],
  },
};

interface EngineeringDiagramProps {
  type: ProjectDiagramType;
}

export function EngineeringDiagram({ type }: EngineeringDiagramProps) {
  const config = DIAGRAM_STAGES[type];
  const [selectedStageId, setSelectedStageId] = useState(config.stages[0].id);
  const activeStage =
    config.stages.find((s) => s.id === selectedStageId) ?? config.stages[0];

  return (
    <div className="rounded-lg bg-slate-900/[0.03] dark:bg-dark-surface-container-lowest/90 border border-slate-900/10 dark:border-white/10 p-gutter-md flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-amber-700 dark:text-sky-400 uppercase tracking-wider">
          ARCHITECTURE_FLOW // {config.title}
        </span>
        <span className="font-mono text-[11px] text-slate-500 dark:text-dark-on-surface-variant">
          Click a stage to inspect
        </span>
      </div>

      {/* Interactive Pipeline Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-stretch relative">
        {config.stages.map((stage, idx) => {
          const isActive = stage.id === activeStage.id;
          return (
            <div key={stage.id} className="relative flex items-stretch">
              <button
                type="button"
                onClick={() => setSelectedStageId(stage.id)}
                className={`w-full text-left rounded-md border p-3 flex flex-col justify-between gap-1 transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-amber-500/12 dark:bg-dark-secondary-container/90 border-amber-500 dark:border-sky-400 shadow-[0_0_18px_-6px_rgba(245,158,11,0.3)] dark:shadow-[0_0_18px_-6px_rgba(56,189,248,0.5)]'
                    : 'bg-white/60 dark:bg-white/[0.03] border-slate-900/10 dark:border-white/10 hover:border-slate-900/25 dark:hover:border-white/25'
                }`}
              >
                <span
                  className={`font-mono text-[12px] font-semibold ${
                    isActive ? 'text-amber-800 dark:text-sky-300' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {stage.label}
                </span>
                <span className="font-mono text-[11px] text-slate-600 dark:text-dark-on-surface-variant">
                  {stage.sublabel}
                </span>
              </button>

              {idx < config.stages.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden sm:flex items-center justify-center w-2.5 -mr-2.5 z-10 text-amber-600/80 dark:text-sky-400/75 font-mono text-[12px]"
                >
                  →
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Stage Explanation with Smooth Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStage.id}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.16 }}
          className="rounded-md bg-white/75 dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 px-3.5 py-2.5 flex items-start gap-2.5"
        >
          <span className="font-mono text-label-sm text-amber-700 dark:text-sky-300 shrink-0 mt-0.5">
            [{activeStage.label}]
          </span>
          <p className="font-body text-[13px] text-slate-800 dark:text-dark-on-surface leading-relaxed">
            {activeStage.detail}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
