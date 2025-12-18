import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../state/appStore'
import MicButton from './MicButton.jsx'
import Waveform from './Waveform.jsx'

export default function FloatingRecorder() {
  const { state, actions } = useApp()

  if (!state.settings.enableFloating) return null

  const open = state.overlay.open
  const { status, level } = state.recording

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed right-6 top-6 z-50 w-[320px] select-none"
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.22, ease: [0.2, 0.9, 0.2, 1] }}
        >
          <div className="rounded-[28px] border border-border/15 bg-sidebar/90 p-5 shadow-[0_30px_120px_rgba(0,0,0,0.35)] backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-xs font-medium tracking-[0.14em] text-secondary/80">FLOATING</div>
              <button
                type="button"
                onClick={() => actions.setOverlay(false)}
                className="rounded-xl border border-border/10 bg-transparent px-2 py-1 text-xs text-secondary transition hover:bg-overlay/5"
              >
                Close
              </button>
            </div>

            <div className="flex flex-col items-center">
              <MicButton
                status={status}
                level={level}
                onClick={() => (status === 'listening' ? actions.stopDictation() : actions.startDictation())}
              />
              <div className="mt-5">
                <Waveform status={status} level={level} />
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
