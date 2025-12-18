import React, { useMemo } from 'react'
import { motion } from 'framer-motion'

export default function TranscriptPreview({ finalText, interimText, status }) {
  const hasText = (finalText || '').trim().length > 0 || (interimText || '').trim().length > 0

  const hint = useMemo(() => {
    if (status === 'listening') return 'Transcribing in realtime…'
    if (status === 'processing') return 'Finalizing…'
    return 'Press the microphone to start dictation.'
  }, [status])

  return (
    <div className="rounded-3xl border border-border/10 bg-surface/80 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.25)]">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-medium tracking-[0.14em] text-secondary/80">LIVE TRANSCRIPT</div>
        <div className="text-xs text-secondary">{hint}</div>
      </div>

      {!hasText ? (
        <div className="rounded-2xl border border-border/10 bg-transparent p-5 text-sm text-secondary">
          Your transcript will appear here. Use the History screen to review previous dictations.
        </div>
      ) : (
        <motion.div
          className="min-h-[124px] rounded-2xl border border-border/10 bg-bg p-5 text-[17px] leading-relaxed text-primary"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0.9, 0.2, 1] }}
        >
          <span>{finalText}</span>
          {interimText ? <span className="text-secondary"> {interimText}</span> : null}
        </motion.div>
      )}
    </div>
  )
}
