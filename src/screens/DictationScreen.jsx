import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import MicButton from '../components/MicButton.jsx'
import Waveform from '../components/Waveform.jsx'
import TranscriptPreview from '../components/TranscriptPreview.jsx'
import { useApp } from '../state/appStore'

export default function DictationScreen() {
  const { state, actions } = useApp()
  const { status, finalText, interimText, level, error, connectionState } = state.recording

  const title = useMemo(() => {
    if (status === 'listening') return 'Listening'
    if (status === 'processing') return 'Processing'
    return 'Ready'
  }, [status])

  const subtitle = useMemo(() => {
    if (status === 'listening') return 'Speak naturally. Silence will stop.'
    if (status === 'processing') return 'Finalizing transcript…'
    return 'Click the microphone or use your shortcut.'
  }, [status])

  return (
    <div className="h-full w-full">
      <div className="mx-auto flex h-full w-full max-w-[980px] flex-col px-8 py-10">
        {error ? (
          <div className="mb-6 rounded-3xl border border-danger/30 bg-danger/10 px-5 py-4 text-sm text-primary">
            {error}
          </div>
        ) : null}

        {!import.meta.env.VITE_DEEPGRAM_API_KEY ? (
          <div className="mb-6 rounded-3xl border border-border/30 bg-overlay/5 px-5 py-4 text-sm text-secondary">
            Set <span className="text-primary">VITE_DEEPGRAM_API_KEY</span> in your <span className="text-primary">.env</span> file, then restart dev.
          </div>
        ) : null}

        <div className="mb-10 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium tracking-[0.16em] text-secondary/80">DICTATION</div>
            <div className="mt-2 text-2xl font-semibold text-primary">{title}</div>
            <div className="mt-1 text-sm text-secondary">
              {subtitle}
              {connectionState && connectionState !== 'closed' ? (
                <span className="text-secondary"> {' '}({connectionState})</span>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              onClick={() => actions.updateSettings({ autoCopy: !state.settings.autoCopy })}
              className={
                'rounded-xl border px-3 py-2 text-xs font-medium transition ' +
                (state.settings.autoCopy
                  ? 'border-border/20 bg-surface text-primary'
                  : 'border-border/10 bg-transparent text-secondary hover:bg-overlay/5')
              }
              whileTap={{ scale: 0.98 }}
            >
              Auto-copy
              <span className={state.settings.autoCopy ? 'text-primary' : 'text-secondary'}>
                {state.settings.autoCopy ? ' On' : ' Off'}
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => actions.toggleOverlay()}
              className="rounded-xl border border-border/10 bg-transparent px-3 py-2 text-xs font-medium text-secondary transition hover:bg-overlay/5"
              whileTap={{ scale: 0.98 }}
            >
              Floating
            </motion.button>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="relative">
            <MicButton
              status={status}
              level={level}
              onClick={() => (status === 'listening' ? actions.stopDictation() : actions.startDictation())}
            />
            <div className="mt-6">
              <Waveform level={level} status={status} />
            </div>
          </div>

          <div className="mt-10 w-full">
            <TranscriptPreview finalText={finalText} interimText={interimText} status={status} />
          </div>

          <div className="mt-7 flex w-full items-center justify-between">
            <div className="text-xs text-secondary">
              Shortcut: <span className="text-primary">{state.shortcuts.toggleDictation}</span>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                className="rounded-xl border border-border/10 bg-transparent px-3 py-2 text-xs font-medium text-secondary transition hover:bg-overlay/5"
                whileTap={{ scale: 0.98 }}
                onClick={async () => {
                  const text = (finalText + (interimText ? ' ' + interimText : '')).trim()
                  if (!text) return
                  try {
                    await navigator.clipboard.writeText(text)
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
                  actions.clearDraft()
                  actions.toast('Cleared', 'neutral')
                }}
              >
                Clear
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
