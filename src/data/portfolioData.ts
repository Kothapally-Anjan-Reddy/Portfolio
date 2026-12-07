export type ProjectCategory = 'all' | 'ai-ml' | 'research' | 'backend' | 'vision';

export type ProjectDiagramType =
  | 'interview-agent'
  | 'next-token-research'
  | 'reverse-proxy'
  | 'multiview-sfm';

export interface ProjectScreenshot {
  title: string;
  caption: string;
  src: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  summary: string;
  whoItHelps: string;
  problem: string;
  objective: string;
  architecture: string[];
  implementationDetails: string[];
  impact: string;
  stack: string[];
  repositoryUrl: string;
  liveDemoUrl?: string;
  screenshots?: ProjectScreenshot[];
  diagramType: ProjectDiagramType;
  highlights: { label: string; value: string }[];
}

export interface CredentialCardItem {
  id: string;
  category: string;
  period: string;
  title: string;
  organization: string;
  metric?: string;
  description: string;
  details: string[];
  tags: string[];
  linkUrl?: string;
  linkLabel?: string;
}

export interface SkillDomain {
  id: string;
  index: string;
  icon: string;
  title: string;
  summary: string;
  highlights: string[];
  pills: string[];
  items: {
    name: string;
    context: string;
    proficiency: 'Core' | 'Applied' | 'Tooling';
  }[];
}

export type PlanetId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto';

export interface SolarMilestone {
  id: PlanetId;
  order: number;
  name: string;
  subtitle: string;
  category: string;
  period: string;
  distanceLabel: string;
  xPos: number;
  yPos: number;
  zPos: number;
  baseRadius: number;
  description: string;
  highlights: string[];
  tags: string[];
  isConnectHub?: boolean;
  isEndingSlide?: boolean;
}

export const ENGINEER_PROFILE = {
  name: 'Kothapally Anjan Reddy',
  shortName: 'Anjan Reddy',
  monogram: 'AR',
  role: 'B.Tech CSE (4th Year) · Software Engineer & AI/ML Developer',
  location: 'IIIT Dharwad, India',
  email: 'kothapallyanjan@gmail.com',
  resumeUrl: './Resume.pdf',
  photoUrl: '',
  githubUrl: 'https://github.com/Kothapally-Anjan-Reddy',
  linkedinUrl: 'https://www.linkedin.com/in/kothapally-anjan-reddy-715b2b2a2/',
  leetcodeUrl: 'https://leetcode.com/u/kKEHr8Sorj',
  availability: 'B.TECH CSE (2023–2027) · IIIT DHARWAD',
  bioLead:
    'Fourth-year B.Tech CSE student at IIIT Dharwad (CGPA 8.99/10.0, Minor in Generative AI) with strong foundations in Data Structures, Algorithms, Object-Oriented Backend Architecture, and Applied AI/ML.',
  bioExtended: [
    'Experienced in building full-stack FastAPI systems, distributed rate-limiting and observability tooling, reproducible LLM tokenization studies, and 3D Structure-from-Motion computer vision pipelines.',
    'From Gemini-powered interview agents with offline fallbacks and webcam proctoring to Redis sliding-window anomaly detectors and TinyStories transformer scaling experiments, I focus on modular engineering grounded in strong computer science fundamentals.',
  ],
  interests: [
    'Backend & Distributed Systems Architecture',
    'LLM Scaling & Next-Token Prediction Research',
    'Defensive API Security & Traffic Anomaly Detection',
    '3D Computer Vision & Structure from Motion (SfM)',
  ],
  metrics: [
    { label: 'B.Tech CSE CGPA', value: '8.99 / 10' },
    { label: '12th Intermediate', value: '975 / 1000' },
    { label: '10th Standard', value: '10 / 10 CGPA' },
    { label: 'DSA Problems Solved', value: '250+ · 15+ Contests' },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'end-to-end-interview-agent',
    index: '01',
    title: 'End-to-End Interview Agent',
    category: 'ai-ml',
    categoryLabel: 'AI Agents & Full-Stack Portal',
    year: '2025–2026',
    summary:
      'Built an interview-preparation CLI agent and full-stack FastAPI portal. Analyzes resume-to-JD fit, researches company/role context, runs tailored AI interviews, scores answers, supports offline fallback resources, and includes a recruiter console with webcam proctoring.',
    whoItHelps:
      'Job seekers preparing for role-specific interviews, candidates completing structured assessments, and recruiters or placement teams managing applications and interview workflows.',
    problem:
      'Standard screening tools lack adaptive role-specific interviewing, offline resilience when external LLM quotas fail, and integrated computer-vision integrity verification.',
    objective:
      'Deliver both a rapid CLI interview-preparation assistant and a full-stack placement portal with Gemini orchestration, persistent candidate tracking, email notices, and webcam proctoring.',
    architecture: [
      'CLI workflow parses resumes and job descriptions, evaluates fit, researches company/role context, runs adaptive Q&A, and produces structured feedback and resume improvements.',
      'FastAPI placement portal enables candidate applications, AI-assisted interviews, recruiter/admin review dashboards, and automated email notifications.',
      'Resilient AI orchestration pairing Gemini API integration with deterministic offline sample data and fallback resources.',
      'Persistence backed by PostgreSQL or SQLite alongside webcam-based computer-vision proctoring and a modular JavaScript frontend.',
    ],
    implementationDetails: [
      'Designed end-to-end document parsing, rubric-driven answer evaluation prompts, and resume feedback generation in Python.',
      'Integrated SQLite/PostgreSQL storage so candidate profiles, scorecards, and interview states remain persistent across sessions.',
      'Implemented webcam computer-vision proctoring checks and recruiter/admin operational workflows cleanly inside the portal.',
    ],
    impact:
      'Unified structured interview preparation and placement assessment workflows into one modular full-stack platform with seamless online and offline execution modes.',
    stack: [
      'AI-Agent Orchestration',
      'Python',
      'FastAPI',
      'Gemini API',
      'PostgreSQL / SQLite',
      'Prompt Evaluation',
      'CV Proctoring',
      'Offline Fallbacks',
    ],
    repositoryUrl: 'https://github.com/Kothapally-Anjan-Reddy/End-to-End-Interview-Agent',
    diagramType: 'interview-agent',
    highlights: [
      { label: 'Modes', value: 'CLI + Portal' },
      { label: 'Resilience', value: 'Online + Offline' },
      { label: 'Integrity', value: 'Webcam Proctoring' },
    ],
  },
  {
    id: 'next-token-prediction-research',
    index: '02',
    title: 'Next-Token Prediction Research',
    category: 'research',
    categoryLabel: 'Research Study · Language Modeling',
    year: '2025–2026',
    summary:
      'Implemented a comparative GPT next-token prediction study on TinyStories comparing character, word, and byte-level BPE tokenization alongside BPE parameter scaling across 1M, 2M, 5M, and 10M parameters—evaluated fairly using Bits Per Character (BPC).',
    whoItHelps:
      'Researchers and students exploring how tokenization and model scale affect language-model performance, and developers learning the practical components of GPT training.',
    problem:
      'Standard cross-entropy loss per token cannot compare character, word, and subword BPE models fairly because each tokenizer segments sequences into vastly different token counts.',
    objective:
      'Build a reproducible PyTorch transformer study evaluating tokenization strategies at matched model capacities and measuring BPE scaling behavior across 1M–10M parameters using Bits Per Character (BPC).',
    architecture: [
      'Decoder-only GPT transformer and causal self-attention pipeline implemented cleanly in PyTorch for TinyStories training.',
      'Controlled tokenizer study comparing Character, Word, and Byte-Level BPE pipelines under unified Bits Per Character (BPC) evaluation.',
      'Parameter scaling experiments sweeping byte-level BPE models across 1M, 2M, 5M, and 10M parameter budgets.',
      'Modular configuration files, data preprocessing, text sampling/generation scripts, automated unit tests, visualization utilities, and Colab notebook workflow.',
    ],
    implementationDetails: [
      'Implemented causal multi-head self-attention, positional embeddings, and training loops natively in PyTorch.',
      'Normalized sequence likelihoods across tokenizer granularities using Bits Per Character (BPC) for rigorous apples-to-apples comparison.',
      'Packaged experiment configs, reproducible evaluation scripts, text generation runners, and test suites for cloud GPU and Colab reproducibility.',
    ],
    impact:
      'Established a clear, reproducible experimental framework demonstrating how vocabulary granularity and parameter scaling govern tiny language-model generalization.',
    stack: [
      'Python',
      'PyTorch',
      'Transformers',
      'Causal Attention',
      'Byte-Level BPE',
      'Bits Per Character (BPC)',
      'Reproducible Evaluation',
      'Colab',
    ],
    repositoryUrl: 'https://github.com/Kothapally-Anjan-Reddy/Next-token-prediction-research',
    diagramType: 'next-token-research',
    highlights: [
      { label: 'Scaling', value: '1M–10M Params' },
      { label: 'Tokenizers', value: 'Char / Word / BPE' },
      { label: 'Evaluation', value: 'Bits Per Char' },
    ],
  },
  {
    id: 'intelligent-traffic-monitor-anomaly-detector',
    index: '03',
    title: 'Intelligent Traffic Monitor & Anomaly Detector',
    category: 'backend',
    categoryLabel: 'Backend, Observability & Security',
    year: '2025–2026',
    summary:
      'Defensive API-traffic monitoring platform combining Redis sliding-window gateway rate limiting with behavioral anomaly detection using request timing, endpoint usage, error patterns, Isolation Forest scoring, alert explanations, and a live WebSocket dashboard.',
    whoItHelps:
      'Developers and operators who need visibility into API traffic and a way to identify suspicious or unusual request patterns, as well as engineers exploring observability and defensive security.',
    problem:
      'Static threshold rate limits alone miss slow behavioral abuse, endpoint probing, and subtle error-rate anomalies that require multi-feature telemetry and interpretable alerting.',
    objective:
      'Combine deterministic Redis sliding-window protection with unsupervised ML anomaly scoring, clear alert explanations, live incident streaming, and container/simulation tooling.',
    architecture: [
      'FastAPI gateway enforcing Redis-backed sliding-window rate limits per client and capturing structured HTTP request telemetry.',
      'Feature engineering pipeline extracting request timing intervals, endpoint diversity/usage frequencies, and status-error patterns.',
      'Isolation Forest unsupervised anomaly detection model paired with human-readable alert explanations for incident triage.',
      'Live WebSocket observability dashboard backed by PostgreSQL/SQLite persistence, Docker Compose services, and local traffic-simulation tools.',
    ],
    implementationDetails: [
      'Built Redis sliding-window throttling to bound burst spikes while logging low-overhead telemetry records.',
      'Engineered behavioral feature vectors and trained an Isolation Forest detector outputting feature-level anomaly explanations.',
      'Wired WebSocket streams and Docker Compose orchestration alongside simulation scripts to validate normal vs. anomalous request bursts.',
    ],
    impact:
      'Provides real-time visibility into API load alongside explainable behavioral incident alerts backed by reproducible local simulation tooling.',
    stack: [
      'Python',
      'FastAPI',
      'Redis',
      'Sliding-Window Limits',
      'Isolation Forest',
      'WebSockets',
      'PostgreSQL / SQLite',
      'Docker Compose',
    ],
    repositoryUrl:
      'https://github.com/Kothapally-Anjan-Reddy/Intelligent-Traffic-Monitor-Anomaly-Detector',
    diagramType: 'reverse-proxy',
    highlights: [
      { label: 'Rate Limiter', value: 'Sliding Window' },
      { label: 'ML Detector', value: 'Isolation Forest' },
      { label: 'Telemetry', value: 'Live WebSockets' },
    ],
  },
  {
    id: 'multi-view-3d-reconstruction',
    index: '04',
    title: 'Multi-View 3D Reconstruction & Geometric Modeling',
    category: 'vision',
    categoryLabel: '3D Computer Vision · Team Build',
    year: '2025–2026',
    summary:
      'Contributed the Structure-from-Motion (SfM) pipeline covering SIFT feature detection and matching, two-view camera initialization via epipolar geometry and RANSAC, incremental camera-pose tracking, and Levenberg–Marquardt bundle adjustment alongside dense reconstruction and an interactive 3D viewer.',
    whoItHelps:
      'Students and practitioners learning photogrammetry and 3D reconstruction, and teams converting multi-viewpoint photographs into inspectable 3D scene representations.',
    problem:
      'Reconstructing accurate 3D structure from unordered multi-view images requires recovering noise-free camera poses and globally minimizing cumulative reprojection drift across frames.',
    objective:
      'Engineer the sparse Structure-from-Motion geometry backbone so downstream dense point clouds, meshes, voxels, benchmarking, and interactive 3D viewers receive calibrated camera poses and scene geometry.',
    architecture: [
      'SIFT keypoint extraction, descriptor matching, and geometric outlier filtering across overlapping image pairs.',
      'Two-view camera initialization computing Essential/Fundamental matrices via epipolar geometry and RANSAC robust estimation.',
      'Incremental PnP camera-pose tracking, 3D point triangulation, and Levenberg–Marquardt nonlinear bundle adjustment.',
      'Integrates into the wider team workflow powering dense point clouds, surface meshes, voxel grids, benchmarking, and interactive 3D inspection.',
    ],
    implementationDetails: [
      'Implemented SIFT correspondence pipelines and RANSAC epipolar verification to initialize clean two-view metric baselines.',
      'Built incremental pose registration and triangulated multi-view observations with nonlinear Levenberg–Marquardt bundle adjustment to minimize reprojection error.',
      'Coordinated calibrated sparse SfM outputs seamlessly with downstream dense reconstruction and 3D viewer modules.',
    ],
    impact:
      'Delivered calibrated multi-view camera poses and sparse 3D geometry powering dense photogrammetry and inspectable interactive 3D models.',
    stack: [
      '3D Computer Vision',
      'Structure from Motion',
      'SIFT',
      'Epipolar Geometry',
      'RANSAC',
      'Triangulation',
      'Bundle Adjustment',
      'Python',
    ],
    repositoryUrl: 'https://github.com/Kothapally-Anjan-Reddy/Multi-View-Geom-Modeling',
    diagramType: 'multiview-sfm',
    highlights: [
      { label: 'Core Role', value: 'SfM Pipeline' },
      { label: 'Initialization', value: 'SIFT + RANSAC' },
      { label: 'Optimization', value: 'Bundle Adj. (LM)' },
    ],
  },
];

export const EXPERIENCE_CREDENTIALS: CredentialCardItem[] = [
  {
    id: 'iiit-delhi-ideathon',
    category: 'National Competition',
    period: '2025',
    title: 'IIIT Delhi Ideathon Semifinalist',
    organization: 'Indraprastha Institute of Information Technology, Delhi',
    metric: 'Top Semifinalist among 350+ Teams',
    description:
      'Engineered and pitched an automated energy load-forecasting pipeline advancing to the national semifinal stage among 350+ competing teams.',
    details: [
      'Designed an end-to-end automated time-series energy load-forecasting modeling workflow.',
      'Selected as a National Semifinalist out of 350+ teams nationwide at IIIT Delhi Ideathon (2025).',
      'Evaluated model robustness and clean data ingestion under realistic forecast horizons.',
    ],
    tags: ['Time-Series Forecasting', 'Applied ML', 'National Semifinalist', '350+ Teams'],
  },
  {
    id: 'btech-minor-genai',
    category: 'Degree & Minor',
    period: '2023 — 2027',
    title: 'B.Tech CSE · Minor in Generative AI',
    organization: 'Indian Institute of Information Technology (IIIT), Dharwad',
    metric: 'CGPA: 8.99 / 10.0',
    description:
      'Fourth-year Computer Science & Engineering student pairing core systems engineering with a formal Minor specialization in Generative AI.',
    details: [
      'Current B.Tech CSE CGPA: 8.99 / 10.0 at IIIT Dharwad.',
      'Formal Minor in Generative AI studying LLM architectures, attention mechanisms & applied GenAI systems.',
      'Strong academic coursework across DSA, OOP/LLD, DBMS, Operating Systems & Computer Networks.',
    ],
    tags: ['B.Tech CSE', 'Minor: Generative AI', '8.99 CGPA', 'IIIT Dharwad'],
  },
  {
    id: 'yhills-edtech-ml',
    category: 'Certification & Course',
    period: '2025',
    title: 'Machine Learning & AI Course',
    organization: 'YHills Edtech · Certified Program',
    metric: 'Certified Applied ML & AI',
    description:
      'Completed intensive hands-on Machine Learning and Artificial Intelligence training covering classical ML pipelines and deep learning foundations.',
    details: [
      'Earned formal Machine Learning & AI Certification from YHills Edtech (2025).',
      'Covered supervised/unsupervised modeling, feature engineering, evaluation metrics & neural foundations.',
      'Applied Python, Scikit-learn, and TensorFlow/PyTorch techniques in downstream systems projects.',
    ],
    tags: ['YHills Edtech', 'ML Certification', 'Scikit-learn', 'TensorFlow / PyTorch'],
  },
  {
    id: 'competitive-programming',
    category: 'Competitive Programming',
    period: 'Ongoing',
    title: 'DSA & Coding Contests',
    organization: 'LeetCode & CodeChef',
    metric: '250+ Solved · 15+ Contests',
    description:
      'Consistent problem solver focused on optimal time-space complexity across graphs, dynamic programming, trees, heaps, and contest speed.',
    details: [
      'Solved 250+ Data Structures & Algorithms problems spanning LeetCode and CodeChef.',
      'Competed actively across 15+ rated coding contests under strict time limits.',
      'Deep familiarity with Trees, Graphs, Dynamic Programming, Heaps & Sliding Window techniques.',
    ],
    tags: ['250+ DSA Solved', '15+ Contests', 'LeetCode', 'CodeChef'],
    linkUrl: 'https://leetcode.com/u/kKEHr8Sorj',
    linkLabel: 'Open LeetCode',
  },
];

export const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: 'languages-cs',
    index: '01',
    icon: 'code',
    title: 'Languages & CS Core',
    summary: 'Core programming languages, algorithms, and computer science theory.',
    highlights: ['250+ DSA problems solved', 'OOP/LLD, DBMS, OS & Networks'],
    pills: ['Python', 'Java', 'C', 'JavaScript', 'SQL', 'DSA', 'OOP / LLD', 'OS & DBMS'],
    items: [
      { name: 'Python (Primary)', context: 'Backend APIs, OOP design, PyTorch & vision pipelines', proficiency: 'Core' },
      { name: 'Java, C, JavaScript & SQL', context: 'Algorithms, modular UIs, systems logic, querying', proficiency: 'Core' },
      { name: 'DSA & Complexity Analysis', context: '250+ problems solved across Trees, Graphs, DP & Heaps', proficiency: 'Core' },
      { name: 'OOP/LLD, DBMS, OS & Networks', context: 'Modular patterns, concurrency, storage & protocols', proficiency: 'Core' },
    ],
  },
  {
    id: 'backend-data',
    index: '02',
    icon: 'dns',
    title: 'Backend, Data & Security',
    summary: 'Scalable API gateways, Redis rate limiting, SQL storage, and real-time streams.',
    highlights: ['Sliding-window throttling & telemetry', 'Real-time WebSocket incident dashboards'],
    pills: ['FastAPI', 'REST APIs', 'Redis', 'PostgreSQL', 'SQLite', 'WebSockets', 'Sliding Window', 'Linux'],
    items: [
      { name: 'FastAPI & REST / WebSockets', context: 'Async routing, placement portals & live incident dashboards', proficiency: 'Core' },
      { name: 'Redis Sliding-Window Limits', context: 'Per-client burst protection & distributed rate tracking', proficiency: 'Core' },
      { name: 'PostgreSQL & SQLite', context: 'Persistent records, latency telemetry & audit trails', proficiency: 'Core' },
      { name: 'Defensive API Monitoring', context: 'Request timing, endpoint features & anomaly alerts', proficiency: 'Applied' },
    ],
  },
  {
    id: 'ai-ml',
    index: '03',
    icon: 'neurology',
    title: 'AI/ML, LLMs & 3D Vision',
    summary: 'Generative AI orchestration, transformer scaling research, and SfM vision.',
    highlights: ['TinyStories BPE scaling & BPC eval', 'SIFT, RANSAC & bundle adjustment'],
    pills: ['PyTorch', 'Transformers', 'Gemini API', 'Byte-Level BPE', 'Scikit-learn', 'Isolation Forest', 'OpenCV / SIFT', 'RANSAC'],
    items: [
      { name: 'PyTorch & Transformer Scaling', context: 'Causal attention, Char/Word/BPE tokenizers & BPC eval', proficiency: 'Applied' },
      { name: 'Gemini API, Agents & Prompts', context: 'Role-adaptive Q&A, resume evaluation & offline fallbacks', proficiency: 'Applied' },
      { name: '3D Computer Vision (SfM)', context: 'SIFT, epipolar geometry, RANSAC & bundle adjustment', proficiency: 'Applied' },
      { name: 'Scikit-learn & OpenCV / Proctoring', context: 'Isolation Forest anomaly detection & webcam monitoring', proficiency: 'Applied' },
    ],
  },
  {
    id: 'devops-tools',
    index: '04',
    icon: 'deployed_code',
    title: 'DevOps, Testing & Tooling',
    summary: 'Container orchestration, CI/CD automation, testing suites, and reproducible workflows.',
    highlights: ['Docker Compose + GitHub Pages CI/CD', 'pytest verification & Colab research notebooks'],
    pills: ['Docker', 'Docker Compose', 'Jenkins CI/CD', 'Git & GitHub', 'GitHub Actions', 'pytest', 'Nginx', 'Google Colab'],
    items: [
      { name: 'Docker & Docker Compose', context: 'Multi-service containerization for apps and simulators', proficiency: 'Tooling' },
      { name: 'CI/CD (Jenkins), Git & GitHub', context: 'Automated test workflows and clean source control', proficiency: 'Tooling' },
      { name: 'pytest & Reproducible Suites', context: 'Unit tests, Colab experiment tracking & API checks', proficiency: 'Tooling' },
      { name: 'Linux / Bash', context: 'CLI workflows, tooling & engineering documentation', proficiency: 'Tooling' },
    ],
  },
];

export const EDUCATION_ACTIVITIES: CredentialCardItem[] = [
  {
    id: 'edu-iiit-dharwad',
    category: 'Undergraduate Degree',
    period: '2023 — 2027',
    title: 'IIIT Dharwad — B.Tech CSE',
    organization: 'Minor in Generative AI · Dharwad, India',
    metric: 'CGPA: 8.99 / 10.0',
    description:
      'Pursuing Bachelor of Technology in Computer Science & Engineering alongside a formal Minor specialization in Generative AI.',
    details: [
      'Current cumulative GPA of 8.99 / 10.0 across four semesters of core CSE coursework.',
      'Minor specialization in Generative AI covering attention, tokenization & agentic systems.',
      'Applied core graph theory and OOP engineering into campus-scale academic tooling.',
    ],
    tags: ['B.Tech CSE', 'CGPA 8.99/10', 'Minor: GenAI'],
  },
  {
    id: 'edu-schooling',
    category: 'Intermediate & 10th',
    period: '2021 — 2023 · 2021',
    title: 'Sri Chaitanya Education',
    organization: 'Madhapur, Hyderabad & ECIL',
    metric: '975 / 1000 (12th) · 10 / 10 (10th)',
    description:
      'Consistent top academic performance through Intermediate MPC in Madhapur and Secondary Schooling at ECIL.',
    details: [
      'Intermediate (12th MPC): Sri Chaitanya Junior College, Madhapur, Hyderabad — 975 / 1000 Marks.',
      'Secondary School (10th): Sri Chaitanya Techno School, ECIL — 10 / 10 CGPA.',
      'Built strong quantitative and mathematical problem-solving discipline.',
    ],
    tags: ['12th: 975/1000', '10th: 10/10 CGPA', 'Hyderabad'],
  },
  {
    id: 'academic-exam-scheduler',
    category: 'Academic Systems Build',
    period: 'IIIT Dharwad',
    title: 'Exam Scheduling Engine',
    organization: 'Graph Algorithms Engineering',
    metric: '622 Students · 56 Courses',
    description:
      'Modeled institutional university exam timetabling as an exact Graph Vertex Coloring optimization across multiple departments.',
    details: [
      'Processed real course enrollment records for 622 students across 56 courses.',
      'Coordinated CSE, DSAI, and ECE department electives with zero student timetable conflicts.',
      'Implemented cleanly in Python with modular OOP abstractions and validation checks.',
    ],
    tags: ['Python', 'Graph Coloring', '622 Students', 'Zero Conflicts'],
  },
];

// 9 Planets Panorama strictly serving as interactive Overview cards (Education/Scores, Research Interest, Ideathon, CP, Summary, Upcoming, Connect, Thank You)
export const SOLAR_MILESTONES: SolarMilestone[] = [
  {
    id: 'mercury',
    order: 1,
    name: 'Mercury',
    subtitle: 'CS Core & Technical Foundations',
    category: 'Foundations',
    period: 'Overview',
    distanceLabel: '0.39 AU',
    xPos: -560,
    yPos: -85,
    zPos: 300,
    baseRadius: 20,
    description:
      'Grounded in core computer science pillars—Data Structures, OOP/LLD, DBMS, Operating Systems, and Computer Networks—using Python, Java, C, JavaScript, SQL, FastAPI, Redis, PostgreSQL, and Docker.',
    highlights: [
      'Languages: Python (Primary), Java, C, JavaScript, and SQL',
      'Core CS Systems: DSA, OOP/LLD, DBMS, Operating Systems & Computer Networks',
      'Backend & Tooling: FastAPI, PostgreSQL, Redis, PyTorch, Docker, Jenkins & Git',
    ],
    tags: ['Python', 'DSA', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker'],
  },
  {
    id: 'venus',
    order: 2,
    name: 'Venus',
    subtitle: 'Competitive Programming & DSA',
    category: 'Problem Solving',
    period: '250+ Solved · 15+ Contests',
    distanceLabel: '0.72 AU',
    xPos: -390,
    yPos: -55,
    zPos: 430,
    baseRadius: 28,
    description:
      'Consistent algorithmic practice across timed coding contests and structured DSA problem sets focusing on speed, edge-case rigor, and optimal space-time tradeoffs.',
    highlights: [
      '250+ Data Structures & Algorithms problems solved across LeetCode & CodeChef',
      '15+ ranked coding contests competed regularly under timed constraints',
      'Strong focus on Trees, Graphs, Dynamic Programming, Heaps & Greedy patterns',
    ],
    tags: ['250+ Problems', '15+ Contests', 'LeetCode', 'CodeChef', 'DP & Graphs'],
  },
  {
    id: 'earth',
    order: 3,
    name: 'Earth',
    subtitle: 'Education, Scores & Minor',
    category: 'Academics',
    period: 'All Credentials',
    distanceLabel: '1.00 AU',
    xPos: -200,
    yPos: -22,
    zPos: 580,
    baseRadius: 32,
    description:
      'Academic progression across secondary schooling, pre-university MPC studies, and undergraduate Computer Science & Engineering with a Minor in Generative AI.',
    highlights: [
      'B.Tech CSE (Minor: Generative AI) — IIIT Dharwad (2023–2027) · CGPA: 8.99 / 10.0',
      'Intermediate (12th) — Sri Chaitanya Junior College, Madhapur, Hyderabad · 975 / 1000 Marks',
      'Secondary (10th) — Sri Chaitanya Techno School, ECIL · 10 / 10 CGPA',
    ],
    tags: ['IIIT Dharwad 8.99', 'Minor: GenAI', '12th: 975/1000', '10th: 10/10'],
  },
  {
    id: 'mars',
    order: 4,
    name: 'Mars',
    subtitle: 'National Ideathon & ML Certification',
    category: 'Achievement & Cert',
    period: '2025',
    distanceLabel: '1.52 AU',
    xPos: 5,
    yPos: 8,
    zPos: 730,
    baseRadius: 24,
    description:
      'Recognized at the national level in applied machine learning competition alongside structured AI certification.',
    highlights: [
      'IIIT Delhi Ideathon (2025): National Semifinalist out of 350+ competing teams',
      'Built an automated energy load-forecasting modeling pipeline under competition constraints',
      'Earned Machine Learning & AI Certification from YHills Edtech (2025)',
    ],
    tags: ['IIIT Delhi Semifinalist', '350+ Teams', 'YHills ML Cert'],
  },
  {
    id: 'jupiter',
    order: 5,
    name: 'Jupiter',
    subtitle: 'Research Interest · Next-Token Prediction',
    category: 'Research Focus',
    period: 'LLM Exploration',
    distanceLabel: '5.20 AU',
    xPos: 260,
    yPos: 42,
    zPos: 910,
    baseRadius: 82,
    description:
      'Passionate about fundamental language-modeling research—specifically studying how tokenization and transformer scaling govern next-token prediction performance rather than treating it as just an app.',
    highlights: [
      'Researched Character, Word, and Byte-Level BPE tokenization trade-offs on TinyStories',
      'Studied BPE GPT scaling dynamics across 1M, 2M, 5M, and 10M parameters',
      'Used Bits Per Character (BPC) for normalized cross-tokenizer empirical comparison in PyTorch & Colab',
    ],
    tags: ['Research Interest', 'Next-Token Prediction', 'PyTorch', 'BPE & BPC'],
  },
  {
    id: 'saturn',
    order: 6,
    name: 'Saturn',
    subtitle: 'Key Engineering Builds (At a Glance)',
    category: 'Projects Overview',
    period: '2025 — 2026',
    distanceLabel: '9.58 AU',
    xPos: 570,
    yPos: 76,
    zPos: 1080,
    baseRadius: 62,
    description:
      'A high-level snapshot of engineering systems built across AI workflows, defensive API infrastructure, 3D vision, and graph algorithms.',
    highlights: [
      'End-to-End Interview Agent — CLI flow & FastAPI placement portal with Gemini and webcam proctoring',
      'Intelligent Traffic Monitor & Anomaly Detector — Redis sliding-window limits, Isolation Forest & WebSockets',
      'Multi-View 3D Reconstruction — Structure-from-Motion (SIFT, RANSAC & bundle adjustment) pipeline',
      'Automated Exam Scheduling Engine — Conflict-free Graph Vertex Coloring for 622 students & 56 courses',
    ],
    tags: ['AI Agents', 'API Security', '3D SfM Vision', 'Graph Coloring'],
  },
  {
    id: 'uranus',
    order: 7,
    name: 'Uranus',
    subtitle: 'Looking Ahead · Opportunities & Collaboration',
    category: 'Upcoming',
    period: 'Next Chapter',
    distanceLabel: '19.22 AU',
    xPos: 860,
    yPos: 104,
    zPos: 1180,
    baseRadius: 44,
    description:
      'Excited to take on challenging Software Engineering and Applied AI/ML opportunities and collaborate with builders working on interesting, high-impact projects.',
    highlights: [
      'Actively seeking SWE / Backend / AI-ML Internships & Graduating 2027 Engineering Roles',
      'Open to collaborating on ambitious open-source builds, LLM tooling, backend systems & 3D vision',
      'Focused on writing clean, observable, well-tested production code that solves real problems',
    ],
    tags: ['Open to Roles', 'Collaborations Welcome', 'SWE & AI/ML', '2027 Grad'],
  },
  {
    id: 'neptune',
    order: 8,
    name: 'Neptune',
    subtitle: 'Connect Directly',
    category: 'Contact Hub',
    period: 'Let us Talk',
    distanceLabel: '30.05 AU',
    xPos: 1140,
    yPos: 132,
    zPos: 1260,
    baseRadius: 42,
    isConnectHub: true,
    description:
      'Reach out directly for engineering roles, collaborative project ideas, or technical conversations using any channel below.',
    highlights: [
      'Direct email goes straight to my inbox for roles & project collaborations',
      'Explore full codebases, experiments & docs on GitHub, LinkedIn & LeetCode',
    ],
    tags: ['Email', 'GitHub', 'LinkedIn', 'LeetCode', 'Resume'],
  },
  {
    id: 'pluto',
    order: 9,
    name: 'Pluto',
    subtitle: 'Thank You for Viewing Until Here! 🚀✨',
    category: 'Thank You',
    period: 'End of Voyage',
    distanceLabel: '39.48 AU',
    xPos: 1410,
    yPos: 156,
    zPos: 1320,
    baseRadius: 28,
    isEndingSlide: true,
    description:
      'Thank you sincerely for flying across every station to learn about my journey, scores, research interests, and engineering builds! 🙏🌌 If you have an interesting project or opportunity in mind, I would love to collaborate. 🚀✨',
    highlights: [
      '🙏 Thank you for exploring every chapter from foundations to the grand finale!',
      '🚀 Excited for new engineering challenges, internships & meaningful collaborations',
      '🪐 Head back one step to the Connect Hub anytime or return Home below',
    ],
    tags: ['Thank You 🙏', 'Collaborate 🚀', 'Stay Curious ✨'],
  },
];
