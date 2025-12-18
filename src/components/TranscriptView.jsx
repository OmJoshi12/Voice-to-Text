import React from 'react'

export default function TranscriptView({ finalText, interimText, onCopy, onClear }) {
  const hasText = (finalText || '').trim().length > 0 || (interimText || '').trim().length > 0

  return (
    <div className="rounded-2xl bg-panel p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-muted">Transcript</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:text-slate-500"
            disabled={!hasText}
            onClick={onCopy}
          >
            Copy
          </button>
          <button
            type="button"
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:text-slate-500"
            disabled={!hasText}
            onClick={onClear}
          >
            Clear
          </button>
        </div>
      </div>

      {!hasText ? (
        <div className="rounded-xl bg-panel2 p-4 text-sm text-muted">
          Press and hold the button to start speaking. Your transcript will appear here.
        </div>
      ) : (
        <div className="rounded-xl bg-panel2 p-4 text-base leading-relaxed text-text">
          <span>{finalText}</span>
          {interimText ? <span className="text-muted"> {interimText}</span> : null}
        </div>
      )}
    </div>
  )
}
