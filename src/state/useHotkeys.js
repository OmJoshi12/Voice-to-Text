import { useEffect } from 'react'

function matchHotkey(e, combo) {
  if (!combo) return false

  const parts = combo
    .split('+')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean)

  const keyPart = parts[parts.length - 1]
  const wantsCtrl = parts.includes('ctrl') || parts.includes('control')
  const wantsShift = parts.includes('shift')
  const wantsAlt = parts.includes('alt')
  const wantsMeta = parts.includes('meta') || parts.includes('cmd') || parts.includes('command')

  if (wantsCtrl !== e.ctrlKey) return false
  if (wantsShift !== e.shiftKey) return false
  if (wantsAlt !== e.altKey) return false
  if (wantsMeta !== e.metaKey) return false

  const k = (e.key || '').toLowerCase()
  if (keyPart === 'space') return k === ' '
  return k === keyPart
}

export function useHotkeys({
  enabled,
  shortcuts,
  onToggleDictation,
  onCopy,
  onToggleFloating
}) {
  useEffect(() => {
    if (!enabled) return

    const handler = (e) => {
      if (matchHotkey(e, shortcuts.toggleDictation)) {
        e.preventDefault()
        onToggleDictation()
        return
      }

      if (matchHotkey(e, shortcuts.copyTranscript)) {
        e.preventDefault()
        onCopy()
        return
      }

      if (matchHotkey(e, shortcuts.toggleFloating)) {
        e.preventDefault()
        onToggleFloating()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [enabled, onCopy, onToggleDictation, onToggleFloating, shortcuts])
}
