import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'

const AppStateContext = createContext(null)

const NAV_ITEMS = [
  { key: 'dictation', label: 'Dictation' },
  { key: 'history', label: 'History' },
  { key: 'shortcuts', label: 'Shortcuts' },
  { key: 'settings', label: 'Settings' },
  { key: 'help', label: 'Help / About' }
]

const DEFAULT_SHORTCUTS = {
  toggleDictation: 'Ctrl + Space',
  copyTranscript: 'Ctrl + Shift + C',
  toggleFloating: 'Ctrl + Shift + Space'
}

const DEFAULT_SETTINGS = {
  autoCopy: false,
  autoPunctuation: true,
  microphone: 'Default Microphone',
  themeVariant: 'Midnight',
  colorMode: 'dark',
  launchOnStartup: false,
  enableFloating: true
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch (_) {
    return fallback
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (_) {}
}

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16)
}

const initialState = {
  nav: {
    active: 'dictation',
    sidebarCollapsed: false
  },
  recording: {
    status: 'idle',
    finalText: '',
    interimText: '',
    level: 0,
    sessionId: 0,
    error: '',
    connectionState: 'closed'
  },
  overlay: {
    open: false
  },
  transcripts: {
    items: [],
    selectedId: null
  },
  settings: DEFAULT_SETTINGS,
  shortcuts: DEFAULT_SHORTCUTS,
  ui: {
    toast: null
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'INIT': {
      return {
        ...state,
        transcripts: {
          ...state.transcripts,
          items: action.payload.transcripts || state.transcripts.items
        },
        settings: { ...state.settings, ...(action.payload.settings || {}) },
        shortcuts: { ...state.shortcuts, ...(action.payload.shortcuts || {}) }
      }
    }

    case 'NAVIGATE': {
      return { ...state, nav: { ...state.nav, active: action.payload } }
    }

    case 'TOGGLE_SIDEBAR': {
      return { ...state, nav: { ...state.nav, sidebarCollapsed: !state.nav.sidebarCollapsed } }
    }

    case 'TOGGLE_OVERLAY': {
      return { ...state, overlay: { open: !state.overlay.open } }
    }

    case 'SET_OVERLAY': {
      return { ...state, overlay: { open: Boolean(action.payload) } }
    }

    case 'SET_RECORDING': {
      return {
        ...state,
        recording: {
          ...state.recording,
          ...action.payload
        }
      }
    }

    case 'CLEAR_DRAFT': {
      return {
        ...state,
        recording: {
          ...state.recording,
          finalText: '',
          interimText: ''
        }
      }
    }

    case 'ADD_TRANSCRIPT': {
      const nextItems = [action.payload, ...state.transcripts.items]
      return {
        ...state,
        transcripts: {
          items: nextItems,
          selectedId: action.payload.id
        }
      }
    }

    case 'ADD_TRANSCRIPT_FROM_TEXT': {
      const text = (action.payload && action.payload.text ? action.payload.text : '').trim()
      if (!text) return state
      const item = {
        id: uid(),
        createdAt: Date.now(),
        text
      }
      const nextItems = [item, ...state.transcripts.items]
      return {
        ...state,
        transcripts: {
          items: nextItems,
          selectedId: item.id
        }
      }
    }

    case 'SELECT_TRANSCRIPT': {
      return { ...state, transcripts: { ...state.transcripts, selectedId: action.payload } }
    }

    case 'DELETE_TRANSCRIPT': {
      const nextItems = state.transcripts.items.filter((t) => t.id !== action.payload)
      const nextSelected = state.transcripts.selectedId === action.payload ? null : state.transcripts.selectedId
      return { ...state, transcripts: { items: nextItems, selectedId: nextSelected } }
    }

    case 'UPDATE_SETTINGS': {
      return { ...state, settings: { ...state.settings, ...action.payload } }
    }

    case 'UPDATE_SHORTCUTS': {
      return { ...state, shortcuts: { ...state.shortcuts, ...action.payload } }
    }

    case 'TOAST': {
      return { ...state, ui: { ...state.ui, toast: action.payload } }
    }

    default:
      return state
  }
}

const WORDS = [
  'hello',
  'this',
  'is',
  'a',
  'premium',
  'desktop',
  'dictation',
  'experience',
  'with',
  'live',
  'transcription',
  'smooth',
  'animations',
  'and',
  'clean',
  'layout',
  'similar',
  'to',
  'Wispr',
  'Flow'
]

function randomWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)]
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const engineRef = useRef({ start: null, stop: null, clear: null })

  const timersRef = useRef({
    level: null,
    stream: null,
    finalize: null
  })

  const finalizeRecordingRef = useRef(null)

  useEffect(() => {
    const saved = {
      transcripts: loadJson('vt_transcripts', null),
      settings: loadJson('vt_settings', null),
      shortcuts: loadJson('vt_shortcuts', null)
    }

    dispatch({
      type: 'INIT',
      payload: {
        transcripts: Array.isArray(saved.transcripts) ? saved.transcripts : [],
        settings: saved.settings && typeof saved.settings === 'object' ? saved.settings : {},
        shortcuts: saved.shortcuts && typeof saved.shortcuts === 'object' ? saved.shortcuts : {}
      }
    })
  }, [])

  useEffect(() => {
    saveJson('vt_transcripts', state.transcripts.items)
  }, [state.transcripts.items])

  useEffect(() => {
    saveJson('vt_settings', state.settings)
  }, [state.settings])

  useEffect(() => {
    saveJson('vt_shortcuts', state.shortcuts)
  }, [state.shortcuts])

  useEffect(() => {
    const root = document.documentElement
    const mode = state.settings.colorMode || 'dark'
    if (mode === 'light') {
      root.classList.add('theme-light')
      root.classList.remove('theme-dark')
    } else {
      root.classList.add('theme-dark')
      root.classList.remove('theme-light')
    }
  }, [state.settings.colorMode])

  useEffect(() => {
    const root = document.documentElement
    const variant = state.settings.themeVariant || 'Midnight'
    root.setAttribute('data-variant', variant)
  }, [state.settings.themeVariant])

  const toast = useCallback((message, tone = 'neutral') => {
    dispatch({ type: 'TOAST', payload: { id: uid(), message, tone } })
    setTimeout(() => {
      dispatch({ type: 'TOAST', payload: null })
    }, 2200)
  }, [])

  const stopSimulation = useCallback(() => {
    const t = timersRef.current
    if (t.level) clearInterval(t.level)
    if (t.stream) clearInterval(t.stream)
    if (t.finalize) clearTimeout(t.finalize)
    timersRef.current = { level: null, stream: null, finalize: null }
  }, [])

  useEffect(() => {
    const listening = state.recording.status === 'listening'
    const processing = state.recording.status === 'processing'

    if (listening) {
      if (!timersRef.current.level) {
        timersRef.current.level = setInterval(() => {
          const level = 0.15 + Math.random() * 0.85
          dispatch({ type: 'SET_RECORDING', payload: { level } })
        }, 90)
      }
      return
    }

    if (timersRef.current.level) {
      clearInterval(timersRef.current.level)
      timersRef.current.level = null
    }

    if (processing) {
      dispatch({ type: 'SET_RECORDING', payload: { level: 0.18 } })
    } else if (state.recording.level !== 0) {
      dispatch({ type: 'SET_RECORDING', payload: { level: 0 } })
    }
  }, [state.recording.level, state.recording.status])

  const finalizeRecording = useCallback(
    async ({ autoCopy } = {}) => {
      const { finalText, interimText } = state.recording
      const text = (finalText + (interimText ? ' ' + interimText : '')).trim()

      stopSimulation()

      dispatch({
        type: 'SET_RECORDING',
        payload: { status: 'idle', interimText: '', level: 0 }
      })

      if (text) {
        const item = {
          id: uid(),
          createdAt: Date.now(),
          text
        }
        dispatch({ type: 'ADD_TRANSCRIPT', payload: item })

        if (autoCopy) {
          try {
            await navigator.clipboard.writeText(text)
            toast('Copied to clipboard', 'ok')
          } catch (_) {
            toast('Copy failed (clipboard blocked)', 'danger')
          }
        }
      }
    },
    [state.recording, stopSimulation, toast]
  )

  finalizeRecordingRef.current = finalizeRecording

  const startDictation = useCallback(() => {
    if (state.recording.status === 'listening' || state.recording.status === 'processing') return

    const engine = engineRef.current
    if (engine && engine.start) {
      dispatch({
        type: 'SET_RECORDING',
        payload: {
          status: 'listening',
          finalText: '',
          interimText: '',
          error: '',
          connectionState: 'connecting'
        }
      })
      try {
        engine.start()
      } catch (_) {}
      return
    }

    const nextSession = state.recording.sessionId + 1
    dispatch({
      type: 'SET_RECORDING',
      payload: {
        status: 'listening',
        finalText: '',
        interimText: '',
        level: 0,
        sessionId: nextSession
      }
    })

    stopSimulation()

    let interim = ''
    let finalChunks = []
    let tick = 0

    timersRef.current.stream = setInterval(() => {
      tick += 1
      interim = (interim + ' ' + randomWord()).trim()

      const shouldFinalizeChunk = tick % 6 === 0

      if (shouldFinalizeChunk) {
        finalChunks = [...finalChunks, interim]
        interim = ''
        dispatch({
          type: 'SET_RECORDING',
          payload: {
            finalText: finalChunks.join(' '),
            interimText: ''
          }
        })
      } else {
        dispatch({ type: 'SET_RECORDING', payload: { interimText: interim } })
      }
      if (tick === 34) {
        if (timersRef.current.stream) clearInterval(timersRef.current.stream)
        dispatch({ type: 'SET_RECORDING', payload: { status: 'processing', level: 0.18 } })

        timersRef.current.finalize = setTimeout(() => {
          if (finalizeRecordingRef.current) finalizeRecordingRef.current({ autoCopy: state.settings.autoCopy })
        }, 620)
      }
    }, 240)
  }, [state.recording.status, state.recording.sessionId, state.settings.autoCopy, stopSimulation])

  const stopDictation = useCallback(() => {
    if (state.recording.status !== 'listening') return

    const engine = engineRef.current
    if (engine && engine.stop) {
      dispatch({ type: 'SET_RECORDING', payload: { status: 'processing', level: 0.18 } })
      try {
        engine.stop()
      } catch (_) {}
      return
    }

    dispatch({ type: 'SET_RECORDING', payload: { status: 'processing', level: 0.18 } })

    if (timersRef.current.stream) clearInterval(timersRef.current.stream)

    timersRef.current.finalize = setTimeout(() => {
      if (finalizeRecordingRef.current) finalizeRecordingRef.current({ autoCopy: state.settings.autoCopy })
    }, 420)
  }, [state.recording.status, state.settings.autoCopy])

  const value = useMemo(() => {
    return {
      state,
      dispatch,
      navItems: NAV_ITEMS,
      actions: {
        registerEngine: (engine) => {
          engineRef.current = engine || { start: null, stop: null, clear: null }
        },
        navigate: (key) => dispatch({ type: 'NAVIGATE', payload: key }),
        toggleSidebar: () => dispatch({ type: 'TOGGLE_SIDEBAR' }),
        toggleOverlay: () => dispatch({ type: 'TOGGLE_OVERLAY' }),
        setOverlay: (open) => dispatch({ type: 'SET_OVERLAY', payload: open }),
        startDictation,
        stopDictation,
        clearDraft: () => dispatch({ type: 'CLEAR_DRAFT' }),
        addTranscriptFromText: (text) => dispatch({ type: 'ADD_TRANSCRIPT_FROM_TEXT', payload: { text } }),
        selectTranscript: (id) => dispatch({ type: 'SELECT_TRANSCRIPT', payload: id }),
        deleteTranscript: (id) => dispatch({ type: 'DELETE_TRANSCRIPT', payload: id }),
        updateSettings: (patch) => dispatch({ type: 'UPDATE_SETTINGS', payload: patch }),
        updateShortcuts: (patch) => dispatch({ type: 'UPDATE_SHORTCUTS', payload: patch }),
        toast
      }
    }
  }, [startDictation, state, stopDictation, toast])

  return React.createElement(AppStateContext.Provider, { value }, children)
}

export function useApp() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
