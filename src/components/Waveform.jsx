import React, { useMemo } from 'react'
import { motion } from 'framer-motion'

function Bar({ i, active, intensity }) {
  const base = 0.22
  const amp = active ? 0.48 + intensity * 0.85 : 0.18
  const delay = i * 0.03

  return (
    <motion.div
      className="h-10 w-1.5 rounded-full"
      style={{
        background:
          'linear-gradient(180deg, rgba(110,231,255,0.95), rgba(168,85,247,0.78))'
      }}
      animate={{
        scaleY: active ? [base, amp, base] : 0.18,
        opacity: active ? 0.85 : 0.22
      }}
      transition={{
        duration: active ? 1.1 : 0.3,
        delay,
        repeat: active ? Infinity : 0,
        ease: [0.2, 0.9, 0.2, 1]
      }}
    />
  )
}

export default function Waveform({ level, status }) {
  const active = status === 'listening'
  const processing = status === 'processing'

  const intensity = useMemo(() => {
    if (processing) return 0.25
    return level || 0
  }, [level, processing])

  return (
    <div className="flex items-center justify-center gap-2">
      {new Array(10).fill(0).map((_, i) => (
        <Bar key={i} i={i} active={active || processing} intensity={intensity} />
      ))}
    </div>
  )
}
