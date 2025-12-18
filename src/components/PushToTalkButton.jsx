import React, { useCallback } from 'react'

export default function PushToTalkButton({
  isRecording,
  disabled,
  onStart,
  onStop
}) {
  const handlePointerDown = useCallback(
    (e) => {
      e.preventDefault()
      if (disabled || isRecording) return
      onStart()
    },
    [disabled, isRecording, onStart]
  )

  const handlePointerUp = useCallback(
    (e) => {
      e.preventDefault()
      if (disabled || !isRecording) return
      onStop()
    },
    [disabled, isRecording, onStop]
  )

  const base =
    'select-none w-full rounded-2xl px-6 py-5 text-lg font-semibold transition duration-150 outline-none '

  const stateClass = disabled
    ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
    : isRecording
      ? 'bg-accent text-white shadow-[0_0_0_2px_rgba(124,58,237,0.35),0_0_24px_rgba(124,58,237,0.45)]'
      : 'bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.99]'

  return (
    <button
      type="button"
      className={base + stateClass}
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={(e) => {
        if (isRecording) handlePointerUp(e)
      }}
    >
      {isRecording ? 'Listening… (release to stop)' : 'Hold to Talk'}
    </button>
  )
}
