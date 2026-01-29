'use client';

import { motion } from 'framer-motion';

interface SpinButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isSpinning?: boolean;
}

export default function SpinButton({ onClick, disabled = false, isSpinning = false }: SpinButtonProps) {
  return (
    <div className="relative">
      {/* Glow effect - static for performance */}
      <div
        className="absolute inset-0 rounded-full blur-xl"
        style={{
          background: 'linear-gradient(135deg, rgba(255,107,53,0.4), rgba(253,200,48,0.4))',
          opacity: 0.6,
        }}
      />

      <motion.button
        onClick={onClick}
        disabled={disabled}
        whileHover={!disabled ? {
          scale: 1.05,
          y: -2,
        } : {}}
        whileTap={!disabled ? {
          scale: 0.95,
          y: 0,
        } : {}}
        className={`
          relative px-16 py-6
          rounded-full
          text-white text-xl font-black tracking-wide
          transition-all duration-300
          ${disabled
            ? 'opacity-60 cursor-not-allowed'
            : 'cursor-pointer'
          }
        `}
        style={{
          background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FDC830 100%)',
          boxShadow: `
            0 20px 60px rgba(255,107,53,0.4),
            0 8px 20px rgba(0,0,0,0.2),
            inset 0 -4px 8px rgba(0,0,0,0.2),
            inset 0 2px 4px rgba(255,255,255,0.3)
          `,
        }}
      >
        {/* Top highlight */}
        <div
          className="absolute top-0 left-0 right-0 h-1/2 rounded-t-full opacity-30"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 100%)',
          }}
        />

        {/* Content */}
        <span className="relative flex items-center gap-3 z-10">
          {isSpinning ? (
            <>
              <motion.svg
                className="w-7 h-7"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
                style={{
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
                }}
              >
                <circle cx="12" cy="12" r="10" strokeWidth="2.5" />
                <path strokeLinecap="round" strokeWidth="2.5" d="M12 2v4m0 12v4M2 12h4m12 0h4" />
              </motion.svg>
              <span style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
                Spinning...
              </span>
            </>
          ) : (
            <>
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
                style={{
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
                }}
              >
                <circle cx="12" cy="12" r="10" strokeWidth="2.5" />
                <path strokeLinecap="round" strokeWidth="2.5" d="M12 2v4m0 12v4M2 12h4m12 0h4" />
              </svg>
              <span style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
                SPIN THE WHEEL!
              </span>
              <span style={{ fontSize: '1.5rem', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>
                🎯
              </span>
            </>
          )}
        </span>

        {/* Shimmer removed for performance */}
      </motion.button>
    </div>
  );
}
