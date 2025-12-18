import React from 'react'

function Dot({ color }) {
  return (
    <span
      className="inline-block h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: color }}
    />
  )
}

export default function StatusIndicator({ isRecording, connectionState }) {
  const label = isRecording ? 'Listening' : 'Idle'

  let wsLabel = 'Disconnected'
  let wsColor = '#ef4444'

  if (connectionState === 'connecting') {
    wsLabel = 'Connecting'
    wsColor = '#f59e0b'
  }

  if (connectionState === 'open') {
    wsLabel = 'Connected'
    wsColor = '#22c55e'
  }

  if (connectionState === 'closing') {
    wsLabel = 'Closing'
    wsColor = '#f59e0b'
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-panel2 px-4 py-3">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Dot color={isRecording ? '#7c3aed' : '#64748b'} />
        <span>
          <span className="text-text">{label}</span>
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted">
        <Dot color={wsColor} />
        <span>
          Deepgram: <span className="text-text">{wsLabel}</span>
        </span>
      </div>
    </div>
  )
}
