import React from 'react';
import launchRocketImg from '../assets/launch-rocket.png';

interface RocketSpriteProps {
  size?: number;
  thrusting?: boolean;
  className?: string;
}

export const RocketSprite: React.FC<RocketSpriteProps> = ({
  size = 28,
  thrusting = false,
  className = '',
}) => {
  // Micro button glyph (< 20px) stays crisp alongside inline label text
  if (size < 20) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`inline-block shrink-0 ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="microHull" x1="8" y1="2" x2="16" y2="2" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="45%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        {thrusting && (
          <path
            d="M9.5 29 C9.5 32.5, 11 35, 12 36 C13 35, 14.5 32.5, 14.5 29 Z"
            fill="#F97316"
          />
        )}
        <path
          d="M12 1.5 C9.2 5.2, 8.6 9.5, 8.6 13 L8.6 25.8 L15.4 25.8 L15.4 13 C15.4 9.5, 14.8 5.2, 12 1.5 Z"
          fill="url(#microHull)"
        />
        <rect x="8.6" y="7" width="6.8" height="1.5" fill="#1D4ED8" />
        <rect x="8.6" y="13.5" width="6.8" height="2.6" fill="#1E293B" />
        <rect x="8.6" y="18.8" width="6.8" height="1.2" fill="#1D4ED8" />
        <path d="M8.6 22 L6.8 25.8 L8.6 25.8 Z" fill="#64748B" />
        <path d="M15.4 22 L17.2 25.8 L15.4 25.8 Z" fill="#334155" />
        <path d="M9.2 25.8 L8.8 28.6 L11.1 28.6 L11.1 25.8 Z" fill="#475569" />
        <path d="M12.9 25.8 L12.9 28.6 L15.2 28.6 L14.8 25.8 Z" fill="#475569" />
      </svg>
    );
  }

  // Photorealistic heavy launch vehicle render (height scaled smoothly to size)
  const heightPx = Math.round(size * 1.48);
  const flameH = Math.round(heightPx * 0.42);

  return (
    <span
      className={`relative inline-flex flex-col items-center justify-center shrink-0 select-none ${className}`}
      style={{
        width: Math.max(18, Math.round(heightPx * 0.24)),
        height: heightPx,
      }}
      aria-hidden="true"
    >
      <img
        src={launchRocketImg}
        alt=""
        draggable={false}
        className="relative z-10 h-full w-auto max-w-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
      />
      {thrusting && (
        <span
          className="pointer-events-none absolute left-1/2 z-0 -translate-x-1/2 rounded-full"
          style={{
            top: '94%',
            width: Math.max(12, Math.round(heightPx * 0.22)),
            height: flameH,
            background:
              'radial-gradient(ellipse at 50% 8%, #FFFFFF 0%, #FDE68A 26%, #FB923C 58%, rgba(239,68,68,0.35) 82%, transparent 100%)',
            filter: 'blur(2.5px)',
            mixBlendMode: 'screen',
          }}
        />
      )}
    </span>
  );
};
