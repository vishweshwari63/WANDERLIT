import { motion, useReducedMotion } from 'framer-motion';

const SPARKLE_PARTICLES = Array.from({ length: 50 }, (_, i) => {
  const isStar = i % 3 === 0;
  return {
    id: i,
    isStar,
    left: `${((i * 41 + 7) % 96) + 2}%`,
    startTop: `${((i * 29 + 13) % 92) + 4}%`,
    size: isStar ? 10 + (i % 4) * 3 : 2 + (i % 4),
    duration: 9 + (i % 9) * 1.4,
    delay: (i % 10) * 0.65,
    driftX: (i % 2 === 0 ? 1 : -1) * (10 + (i % 5) * 6),
    peakOpacity: isStar ? 0.55 + (i % 4) * 0.1 : 0.3 + (i % 5) * 0.12,
  };
});

/**
 * Full-screen ambient portal backdrop with 50 floating champagne-gold
 * dust motes and 4-point star twinkles.
 */
export default function SparkleBackground() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#0B0A0C]"
    >
      {/* #0B0A0C and #3D101C radial portal background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(229, 193, 88, 0.14) 0%, rgba(61, 16, 28, 0.76) 40%, #0B0A0C 82%)',
        }}
      />

      {/* Secondary soft wine-burgundy portal halo */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full blur-3xl opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(229, 193, 88, 0.16) 0%, rgba(61, 16, 28, 0.55) 48%, transparent 72%)',
        }}
      />

      {/* 50 floating champagne-gold dust motes & 4-point star twinkles */}
      {SPARKLE_PARTICLES.map((particle) => {
        if (particle.isStar) {
          return (
            <motion.svg
              key={particle.id}
              viewBox="0 0 24 24"
              fill="none"
              className="absolute"
              style={{
                left: particle.left,
                top: prefersReducedMotion ? particle.startTop : undefined,
                bottom: prefersReducedMotion ? undefined : '-28px',
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                filter: 'drop-shadow(0 0 6px rgba(229, 193, 88, 0.85))',
              }}
              initial={{
                y: 0,
                x: 0,
                opacity: prefersReducedMotion ? particle.peakOpacity * 0.6 : 0,
                scale: 0.7,
                rotate: 0,
              }}
              animate={
                prefersReducedMotion
                  ? { opacity: particle.peakOpacity * 0.6 }
                  : {
                      y: ['0vh', '-112vh'],
                      x: [0, particle.driftX, -particle.driftX * 0.5, 0],
                      opacity: [
                        0,
                        particle.peakOpacity,
                        particle.peakOpacity * 0.35,
                        particle.peakOpacity,
                        0,
                      ],
                      scale: [0.65, 1.15, 0.8, 1.1, 0.7],
                      rotate: [0, 45, 90],
                    }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : {
                      duration: particle.duration,
                      delay: particle.delay,
                      repeat: Infinity,
                      ease: 'linear',
                    }
              }
            >
              <path
                d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                fill="#E5C158"
              />
            </motion.svg>
          );
        }

        return (
          <motion.span
            key={particle.id}
            className="absolute rounded-full bg-[#E5C158]"
            style={{
              left: particle.left,
              top: prefersReducedMotion ? particle.startTop : undefined,
              bottom: prefersReducedMotion ? undefined : '-18px',
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              boxShadow: '0 0 10px rgba(229, 193, 88, 0.85)',
            }}
            initial={{
              y: 0,
              x: 0,
              opacity: prefersReducedMotion ? particle.peakOpacity * 0.6 : 0,
              scale: 0.75,
            }}
            animate={
              prefersReducedMotion
                ? { opacity: particle.peakOpacity * 0.6 }
                : {
                    y: ['0vh', '-110vh'],
                    x: [0, particle.driftX, -particle.driftX * 0.4, 0],
                    opacity: [
                      0,
                      particle.peakOpacity,
                      particle.peakOpacity * 0.4,
                      particle.peakOpacity,
                      0,
                    ],
                    scale: [0.75, 1.2, 0.85, 1.1, 0.75],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: particle.duration,
                    delay: particle.delay,
                    repeat: Infinity,
                    ease: 'linear',
                  }
            }
          />
        );
      })}
    </div>
  );
}
