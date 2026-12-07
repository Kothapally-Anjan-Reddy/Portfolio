import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import launchRocketImg from '../assets/launch-rocket.png';

interface RocketSmokeTransitionProps {
  phase: 'idle' | 'entering' | 'exiting';
}

// Lightweight compositor-friendly smoke clouds (zero stacked CSS filter blurs)
const SMOKE_PUFFS = [
  { left: '8%', bottom: '-12%', size: 420, delay: 0.05 },
  { left: '34%', bottom: '-15%', size: 520, delay: 0.01 },
  { left: '66%', bottom: '-15%', size: 520, delay: 0.02 },
  { left: '92%', bottom: '-12%', size: 420, delay: 0.06 },
  { left: '50%', bottom: '20%', size: 580, delay: 0.08 },
];

export function RocketSmokeTransition({ phase }: RocketSmokeTransitionProps) {
  const prefersReducedMotion = useReducedMotion();
  const active = phase !== 'idle';

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-[70] pointer-events-none overflow-hidden"
        >
          {/* Fullscreen Bright Mist Veil */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.92, 1, 0.96] }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.2 : 0.95,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 bg-gradient-to-t from-white via-slate-50 to-sky-50 will-change-opacity"
          />

          {!prefersReducedMotion && (
            <>
              {/* Volumetric Exhaust Smoke Clouds using pure radial gradients */}
              {SMOKE_PUFFS.map((puff, idx) => (
                <motion.div
                  key={idx}
                  initial={{ scale: 0.35, opacity: 0, y: 120 }}
                  animate={{
                    scale: [0.4, 1.55, 2.2],
                    opacity: [0, 0.95, 0.9],
                    y: [120, -30, -140],
                  }}
                  transition={{
                    duration: 0.95,
                    delay: puff.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    left: puff.left,
                    bottom: puff.bottom,
                    width: puff.size,
                    height: puff.size,
                    transform: 'translateX(-50%)',
                    background:
                      'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(241,245,249,0.88) 48%, rgba(255,255,255,0) 74%)',
                  }}
                  className="absolute rounded-full will-change-transform"
                />
              ))}

              {/* Warm Ignition Radial Glow */}
              <motion.div
                initial={{ opacity: 0.9, scale: 0.7, y: phase === 'entering' ? 110 : -200 }}
                animate={{
                  opacity: [0.95, 0.85, 0],
                  scale: [0.8, 1.75, 2.2],
                  y: phase === 'entering' ? [110, -240, -640] : [-200, 90, 420],
                }}
                transition={{ duration: 0.92, ease: 'easeInOut' }}
                className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[360px] h-[360px] rounded-full will-change-transform"
                style={{
                  background:
                    'radial-gradient(circle, rgba(254,240,138,0.88) 0%, rgba(249,115,22,0.58) 42%, rgba(56,189,248,0.22) 70%, transparent 92%)',
                }}
              />

              {/* Massive 75% Screen Height Photorealistic Rocket + Thruster Flame */}
              <motion.div
                initial={{
                  y: phase === 'entering' ? '92vh' : '-88vh',
                  rotate: phase === 'entering' ? 0 : 180,
                }}
                animate={{
                  y: phase === 'entering' ? '-88vh' : '94vh',
                  rotate: phase === 'entering' ? 0 : 180,
                }}
                transition={{ duration: 0.95, ease: [0.36, 0.04, 0.24, 1] }}
                className="absolute left-1/2 top-0 -translate-x-1/2 flex flex-col items-center will-change-transform"
              >
                <div className="relative flex flex-col items-center">
                  <img
                    src={launchRocketImg}
                    alt=""
                    draggable={false}
                    className="relative z-10 h-[75vh] w-auto max-w-none drop-shadow-[0_18px_36px_rgba(15,23,42,0.45)]"
                  />

                  <div
                    className="relative z-0 -mt-3 flex flex-col items-center"
                    style={{ height: '38vh', width: '18vh' }}
                  >
                    <div
                      className="h-full w-full rounded-full"
                      style={{
                        background:
                          'radial-gradient(ellipse at 50% 8%, #FFFFFF 0%, #FEF08A 24%, #FB923C 54%, rgba(239,68,68,0.25) 78%, transparent 95%)',
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            </>
          )}

          {/* Status Caption */}
          <div className="absolute inset-0 z-20 flex items-end justify-center pb-14">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: [0, 1, 1], y: 0 }}
              transition={{ duration: 0.45 }}
              className="px-5 py-2.5 rounded-full bg-slate-900/90 text-white font-mono text-label-sm uppercase tracking-widest shadow-xl border border-sky-400/45"
            >
              {phase === 'entering'
                ? 'IGNITION // LAUNCHING OVERVIEW'
                : 'REENTRY // GOING HOME'}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
