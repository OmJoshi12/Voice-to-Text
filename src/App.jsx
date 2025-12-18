import React, { useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './components/Sidebar.jsx'
import FloatingRecorder from './components/FloatingRecorder.jsx'
import Toast from './components/Toast.jsx'
import DictationScreen from './screens/DictationScreen.jsx'
import HistoryScreen from './screens/HistoryScreen.jsx'
import ShortcutsScreen from './screens/ShortcutsScreen.jsx'
import SettingsScreen from './screens/SettingsScreen.jsx'
import HelpScreen from './screens/HelpScreen.jsx'
import { useApp } from './state/appStore'
import { useHotkeys } from './state/useHotkeys'
import { useRecorder } from './hooks/useRecorder'

function ScreenContainer({ screenKey }) {
  const Screen = useMemo(() => {
    if (screenKey === 'history') return HistoryScreen
    if (screenKey === 'shortcuts') return ShortcutsScreen
    if (screenKey === 'settings') return SettingsScreen
    if (screenKey === 'help') return HelpScreen
    return DictationScreen
  }, [screenKey])

  return (
    <motion.div
      className="h-full w-full"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.18, ease: [0.2, 0.9, 0.2, 1] }}
    >
      <Screen />
    </motion.div>
  )
}

export default function App() {
  const { state, actions, dispatch } = useApp()
  const recorder = useRecorder()
  const prevIsRecordingRef = useRef(false)
  const pendingFinalizeRef = useRef(false)

  useEffect(() => {
    actions.registerEngine({
      start: recorder.start,
      stop: recorder.stop,
      clear: recorder.clear
    })
  }, [actions, recorder.clear, recorder.start, recorder.stop])

  useEffect(() => {
    if (state.recording.status === 'processing') pendingFinalizeRef.current = true
  }, [state.recording.status])

  useEffect(() => {
    dispatch({
      type: 'SET_RECORDING',
      payload: {
        finalText: recorder.finalText,
        interimText: recorder.interimText,
        error: recorder.error,
        connectionState: recorder.connectionState
      }
    })
  }, [dispatch, recorder.connectionState, recorder.error, recorder.finalText, recorder.interimText])

  useEffect(() => {
    const prev = prevIsRecordingRef.current
    const now = recorder.isRecording

    prevIsRecordingRef.current = now
  }, [actions, dispatch, recorder, state.recording.status])

  useEffect(() => {
    if (
      pendingFinalizeRef.current &&
      recorder.connectionState === 'closed' &&
      !recorder.isRecording
    ) {
      pendingFinalizeRef.current = false
      const text = (recorder.finalText + (recorder.interimText ? ' ' + recorder.interimText : '')).trim()
      if (text) actions.addTranscriptFromText(text)
      recorder.clear()
      actions.clearDraft()
      dispatch({ type: 'SET_RECORDING', payload: { status: 'idle', connectionState: 'closed' } })
    }
  }, [actions, dispatch, recorder.connectionState, recorder.finalText, recorder.interimText, recorder.isRecording])

  useEffect(() => {
    if (state.recording.status === 'listening' && !recorder.isRecording && recorder.error) {
      dispatch({ type: 'SET_RECORDING', payload: { status: 'idle', connectionState: 'closed' } })
    }
  }, [dispatch, recorder.error, recorder.isRecording, state.recording.status])

  useHotkeys({
    enabled: true,
    shortcuts: state.shortcuts,
    onToggleDictation: () =>
      state.recording.status === 'listening' ? actions.stopDictation() : actions.startDictation(),
    onCopy: async () => {
      const latest = state.transcripts.items[0]
      if (!latest) {
        actions.toast('Nothing to copy yet', 'neutral')
        return
      }
      try {
        await navigator.clipboard.writeText(latest.text)
        actions.toast('Copied to clipboard', 'ok')
      } catch (_) {
        actions.toast('Copy failed (clipboard blocked)', 'danger')
      }
    },
    onToggleFloating: () => actions.toggleOverlay()
  })

  return (
    <div className="h-screen w-screen bg-bg text-primary">
      <div className="flex h-full w-full overflow-hidden">
        <Sidebar />

        <main className="relative h-full flex-1 overflow-hidden">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-32 left-16 h-[360px] w-[360px] rounded-full bg-accentCyan/10 blur-[80px]" />
            <div className="absolute -bottom-40 right-10 h-[420px] w-[420px] rounded-full bg-accentViolet/10 blur-[90px]" />
          </div>

          <div className="relative h-full w-full overflow-hidden">
            <AnimatePresence mode="wait">
              <ScreenContainer key={state.nav.active} screenKey={state.nav.active} />
            </AnimatePresence>
          </div>
        </main>
      </div>

      <FloatingRecorder />
      <Toast />
    </div>
  )
}
