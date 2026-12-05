import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import launchRocketImg from '../assets/launch-rocket.png';

interface RocketSmokeTransitionProps {
  phase: 'idle' | 'entering' | 'exiting';
}

const SMOKE_PUFFS = [
  { left: '4%', bottom: '-14%', size: 380, delay: 0.06 },
  { left: '20%', bottom: '-18%', size: 460, delay: 0.02 },
  { left: '40%', bottom: '-12%', size: 520, delay: 0.0 },
  { left: '60%', bottom: '-16%', size: 460, delay: 0.03 },
  { left: '80%', bottom: '-14%', size: 410, delay: 0.05 },
  { left: '96%', bottom: '-12%', size: 360, delay: 0.08 },
  { left: '14%', bottom: '18%', size: 440, delay: 0.12 },
  { left: '48%', bottom: '24%', size: 540, delay: 0.09 },
  { left: '82%', bottom: '20%', size: 440, delay: 0.13 },
  { left: '32%', bottom: '50%', size: 480, delay: 0.17 },
  { left: '70%', bottom: '50%', size: 470, delay: 0.19 },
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
          transition={{ duration: 0.36 }}
          className="fixed inset-0 z-[70] pointer-events-none overflow-hidden"
        >
          {/* Fullscreen Volumetric White Smoke & Mist Curtain */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.88, 1, 0.96] }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.25 : 1.15,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 bg-gradient-to-t from-white via-slate-50 to-sky-50"
          />

          {!prefersReducedMotion && (
            <>
              {/* Dense Layered Exhaust Smoke Plumes */}
              {SMOKE_PUFFS.map((puff, idx) => (
                <motion.div
                  key={idx}
                  initial={{ scale: 0.25, opacity: 0, y: 150 }}
                  animate={{
                    scale: [0.3, 1.6, 2.35],
                    opacity: [0, 0.98, 0.94],
                    y: [150, -40, -180],
                  }}
                  transition={{
                    duration: 1.15,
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
                      'radial-gradient(circle, rgba(255,255,255,0.99) 0%, rgba(241,245,249,0.90) 52%, rgba(255,255,255,0) 76%)',
                  }}
                  className="absolute rounded-full"
                />
              ))}

              {/* Broad Thermal Ignition Bloom */}
              <motion.div
                initial={{ opacity: 0.92, scale: 0.65, y: phase === 'entering' ? 120 : -220 }}
                animate={{
                  opacity: [0.95, 0.9, 0.15],
                  scale: [0.75, 1.75, 2.4],
                  y: phase === 'entering' ? [120, -260, -680] : [-220, 80, 420],
                }}
                transition={{ duration: 1.1, ease: 'easeInOut' }}
                className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[360px] h-[360px] rounded-full blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(254,240,138,0.95) 0%, rgba(249,115,22,0.78) 44%, rgba(56,189,248,0.32) 74%, transparent 100%)',
                }}
              />

              {/* Massive 75% Viewport Height Photorealistic Rocket + Incandescent Thruster Plume */}
              <motion.div
                initial={{
                  y: phase === 'entering' ? '96vh' : '-92vh',
                  rotate: phase === 'entering' ? 0 : 180,
                }}
                animate={{
                  y: phase === 'entering' ? '-92vh' : '98vh',
                  rotate: phase === 'entering' ? 0 : 180,
                }}
                transition={{ duration: 1.15, ease: [0.36, 0.04, 0.24, 1] }}
                className="absolute left-1/2 top-0 -translate-x-1/2 flex flex-col items-center will-change-transform"
              >
                <div className="relative flex flex-col items-center">
                  <img
                    src={launchRocketImg}
                    alt=""
                    draggable={false}
                    className="relative z-10 h-[75vh] w-auto max-w-none drop-shadow-[0_24px_48px_rgba(15,23,42,0.5)]"
                  />

                  {/* Towering Supersonic Exhaust Plume Behind Triple Nozzles */}
                  <div
                    className="relative z-0 -mt-3 flex flex-col items-center"
                    style={{ height: '38vh', width: '18vh' }}
                  >
                    <div
                      className="h-full w-full rounded-full blur-md"
                      style={{
                        background:
                          'radial-gradient(ellipse at 50% 6%, #FFFFFF 0%, #FEF08A 22%, #FB923C 54%, rgba(239,68,68,0.45) 78%, transparent 100%)',
                      }}
                    />
                    <div
                      className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full blur-[2px]"
                      style={{
                        width: '7vh',
                        height: '20vh',
                        background:
                          'linear-gradient(to bottom, #FFFFFF 0%, #FEF9C3 40%, rgba(251,146,60,0.45) 85%, transparent 100%)',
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: [0, 1, 1], y: 0 }}
              transition={{ duration: 0.55 }}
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
