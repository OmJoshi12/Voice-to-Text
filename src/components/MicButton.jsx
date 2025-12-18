import React, { useMemo } from 'react'
import { motion } from 'framer-motion'

export default function MicButton({ status, level, onClick }) {
  const isActive = status === 'listening'
  const isProcessing = status === 'processing'

  const ringOpacity = useMemo(() => {
    if (isProcessing) return 0.55
    if (!isActive) return 0.35
    return 0.55 + level * 0.45
  }, [isActive, isProcessing, level])

  const scale = useMemo(() => {
    if (isProcessing) return 0.98
    if (!isActive) return 1
    return 1 + level * 0.06
  }, [isActive, isProcessing, level])

  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="relative grid h-[132px] w-[132px] place-items-center rounded-[42px] bg-surface shadow-[0_18px_60px_rgba(0,0,0,0.55)] outline-none"
      whileTap={{ scale: 0.985 }}
      animate={{ scale }}
      transition={{ duration: 0.18, ease: [0.2, 0.9, 0.2, 1] }}
      aria-label={isActive ? 'Stop dictation' : 'Start dictation'}
    >
      <motion.div
        className="absolute inset-0 rounded-[42px]"
        style={{
          background:
            'radial-gradient(120px 120px at 30% 20%, rgba(110,231,255,0.18), transparent 62%), radial-gradient(120px 120px at 70% 80%, rgba(168,85,247,0.16), transparent 60%)'
        }}
        animate={{ opacity: ringOpacity }}
        transition={{ duration: 0.18, ease: [0.2, 0.9, 0.2, 1] }}
      />

      <motion.div
        className="absolute -inset-3 rounded-[48px]"
        style={{
          background: 'linear-gradient(90deg, rgba(110,231,255,0.20), rgba(168,85,247,0.22))',
          filter: 'blur(18px)'
        }}
        animate={{ opacity: isActive || isProcessing ? 1 : 0.35 }}
        transition={{ duration: 0.22, ease: [0.2, 0.9, 0.2, 1] }}
      />

      <div className="relative z-10 grid h-[92px] w-[92px] place-items-center rounded-[34px] bg-bg">
        <motion.div
          className={
            'grid h-[58px] w-[58px] place-items-center rounded-[22px] ' +
            (isActive ? 'bg-gradient-to-r from-accentCyan to-accentViolet' : 'bg-overlay/5')
          }
          animate={{ opacity: isProcessing ? 0.65 : 1 }}
          transition={{ duration: 0.18, ease: [0.2, 0.9, 0.2, 1] }}
        >
          <svg
            className={'h-7 w-7 ' + (isActive ? 'text-[#031018]' : 'text-primary/80')}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M7 11a5 5 0 0 0 10 0"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      </div>

      <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-secondary">
        {isProcessing ? 'Processing…' : isActive ? 'Click to stop' : 'Click to start'}
      </div>
    </motion.button>
  )
}
