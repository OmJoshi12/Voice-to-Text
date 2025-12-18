import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useApp } from '../state/appStore'

function toneClass(tone) {
  if (tone === 'ok') return 'border-ok/30 bg-ok/10 text-primary'
  if (tone === 'danger') return 'border-danger/30 bg-danger/10 text-primary'
  return 'border-border/15 bg-overlay/5 text-primary'
}

export default function Toast() {
  const { state } = useApp()
  const toast = state.ui.toast

  return (
    <AnimatePresence>
      {toast ? (
        <motion.div
          key={toast.id}
          className={
            'fixed bottom-6 left-1/2 z-50 w-[520px] max-w-[92vw] -translate-x-1/2 rounded-2xl border px-4 py-3 text-sm shadow-[0_20px_80px_rgba(0,0,0,0.45)] ' +
            toneClass(toast.tone)
          }
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.2, 0.9, 0.2, 1] }}
        >
          {toast.message}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
