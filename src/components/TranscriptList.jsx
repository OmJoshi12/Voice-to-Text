import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../state/appStore'

function formatTime(ts) {
  try {
    const d = new Date(ts)
    return d.toLocaleString()
  } catch (_) {
    return ''
  }
}

function PreviewText({ text }) {
  const preview = useMemo(() => {
    const t = (text || '').trim()
    if (!t) return ''
    return t.length > 96 ? t.slice(0, 96).trim() + '…' : t
  }, [text])

  return <div className="mt-1 text-sm text-secondary">{preview}</div>
}

export default function TranscriptList() {
  const { state, actions } = useApp()
  const { items, selectedId } = state.transcripts

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium tracking-[0.16em] text-secondary/80">HISTORY</div>
          <div className="mt-2 text-xl font-semibold text-primary">Transcripts</div>
        </div>

        <div className="text-xs text-secondary">{items.length} items</div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto pr-1">
        <div className="flex flex-col gap-3">
          {items.map((item) => {
            const active = item.id === selectedId
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => actions.selectTranscript(item.id)}
                className={
                  'group relative w-full rounded-3xl border p-5 text-left transition ' +
                  (active
                    ? 'border-border/20 bg-overlay/5'
                    : 'border-border/10 bg-surface/60 hover:bg-overlay/5')
                }
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
              >
                {active ? (
                  <div className="pointer-events-none absolute -inset-px rounded-3xl bg-gradient-to-r from-accentCyan/15 to-accentViolet/15 blur-[10px]" />
                ) : null}

                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-secondary">{formatTime(item.createdAt)}</div>
                    <div className="flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        className="rounded-xl border border-border/10 bg-transparent px-2.5 py-1.5 text-xs text-secondary hover:bg-overlay/5"
                        onClick={async (e) => {
                          e.stopPropagation()
                          try {
                            await navigator.clipboard.writeText(item.text)
                            actions.toast('Copied to clipboard', 'ok')
                          } catch (_) {
                            actions.toast('Copy failed (clipboard blocked)', 'danger')
                          }
                        }}
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        className="rounded-xl border border-border/10 bg-transparent px-2.5 py-1.5 text-xs text-secondary hover:bg-overlay/5"
                        onClick={(e) => {
                          e.stopPropagation()
                          actions.deleteTranscript(item.id)
                          actions.toast('Deleted', 'neutral')
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <PreviewText text={item.text} />
                </div>
              </motion.button>
            )
          })}

          {!items.length ? (
            <div className="rounded-3xl border border-border/10 bg-surface/60 p-6 text-sm text-secondary">
              No transcripts yet. Record a dictation to see history here.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
