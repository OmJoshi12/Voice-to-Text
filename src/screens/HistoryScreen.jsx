import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import TranscriptList from '../components/TranscriptList.jsx'
import { useApp } from '../state/appStore'

function formatTime(ts) {
  try {
    const d = new Date(ts)
    return d.toLocaleString()
  } catch (_) {
    return ''
  }
}

export default function HistoryScreen() {
  const { state, actions } = useApp()

  const selected = useMemo(() => {
    return state.transcripts.items.find((t) => t.id === state.transcripts.selectedId) || null
  }, [state.transcripts.items, state.transcripts.selectedId])

  return (
    <div className="h-full w-full">
      <div className="mx-auto flex h-full w-full max-w-[1120px] flex-col px-8 py-10">
        <div className="grid h-full min-h-0 grid-cols-1 gap-6 lg:grid-cols-[420px_1fr]">
          <div className="min-h-0">
            <TranscriptList />
          </div>

          <div className="min-h-0">
            <div className="flex h-full min-h-0 flex-col rounded-3xl border border-border/10 bg-surface/60 p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium tracking-[0.16em] text-secondary/80">DETAILS</div>
                  <div className="mt-2 text-xl font-semibold text-primary">Transcript</div>
                </div>
                {selected ? (
                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      className="rounded-xl border border-border/10 bg-transparent px-3 py-2 text-xs font-medium text-secondary transition hover:bg-overlay/5"
                      whileTap={{ scale: 0.98 }}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(selected.text)
                          actions.toast('Copied to clipboard', 'ok')
                        } catch (_) {
                          actions.toast('Copy failed (clipboard blocked)', 'danger')
                        }
                      }}
                    >
                      Copy
                    </motion.button>
                    <motion.button
                      type="button"
                      className="rounded-xl border border-border/10 bg-transparent px-3 py-2 text-xs font-medium text-secondary transition hover:bg-overlay/5"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        actions.deleteTranscript(selected.id)
                        actions.toast('Deleted', 'neutral')
                      }}
                    >
                      Delete
                    </motion.button>
                  </div>
                ) : null}
              </div>

              {!selected ? (
                <div className="grid flex-1 place-items-center rounded-2xl border border-border/10 bg-bg p-6 text-sm text-secondary">
                  Select a transcript from the list to view details.
                </div>
              ) : (
                <>
                  <div className="mb-3 text-xs text-secondary">{formatTime(selected.createdAt)}</div>
                  <motion.div
                    className="min-h-0 flex-1 overflow-auto rounded-2xl border border-border/10 bg-bg p-5 text-[16px] leading-relaxed text-primary"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.2, 0.9, 0.2, 1] }}
                  >
                    {selected.text}
                  </motion.div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
