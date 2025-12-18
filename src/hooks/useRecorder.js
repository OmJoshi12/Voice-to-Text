import { useCallback, useMemo, useRef, useState } from 'react'
import { createMicRecorder } from '../audio/recorder'
import { createDeepgramClient } from '../services/deepgram'

export function useRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const [finalText, setFinalText] = useState('')
  const [interimText, setInterimText] = useState('')
  const [error, setError] = useState('')
  const [connectionState, setConnectionState] = useState('closed')

  const recorderRef = useRef(null)
  const deepgramRef = useRef(null)
  const sessionRef = useRef(0)

  const apiKey = useMemo(() => import.meta.env.VITE_DEEPGRAM_API_KEY, [])

  const clearError = useCallback(() => setError(''), [])

  const start = useCallback(async () => {
    if (isRecording) return

    clearError()

    setFinalText('')
    setInterimText('')

    const sessionId = sessionRef.current + 1
    sessionRef.current = sessionId
    const isActive = () => sessionRef.current === sessionId

    if (!apiKey || !apiKey.trim()) {
      setError('Deepgram API key is missing. Set VITE_DEEPGRAM_API_KEY in your .env file.')
      return
    }

    try {
      setIsRecording(true)

      const deepgram = createDeepgramClient({
        apiKey,
        // createMicRecorder always resamples to 16kHz.
        sampleRate: 16000,
        onTranscript: ({ transcript, isFinal }) => {
          if (!isActive()) return
          if (isFinal) {
            setFinalText((prev) => {
              const next = (prev + ' ' + transcript).trim()
              return next
            })
            setInterimText('')
          } else {
            setInterimText(transcript)
          }
        },
        onError: (e) => {
          if (!isActive()) return
          setError(e && e.message ? e.message : 'Deepgram error occurred.')
        },
        onConnectionStateChange: (s) => {
          if (!isActive()) return
          setConnectionState(s)
        }
      })

      deepgramRef.current = deepgram
      const connectPromise = deepgram.connect()

      let audioChunkCount = 0
      const audioWatchdog = setTimeout(() => {
        if (!isActive()) return
        if (audioChunkCount > 0) return
        setError(
          'No audio detected from your microphone. Please make sure mic permission is allowed, your microphone is selected in Windows settings, and click the app window before starting.'
        )
      }, 1400)

      const mic = await createMicRecorder({
        onAudioChunk: (pcm16ArrayBuffer) => {
          if (!isActive()) return
          audioChunkCount += 1
          if (audioChunkCount === 1) clearTimeout(audioWatchdog)
          deepgram.sendAudio(pcm16ArrayBuffer)
        },
        onError: (e) => {
          if (!isActive()) return
          setError(e && e.message ? e.message : 'Microphone error occurred.')
        }
      })

      recorderRef.current = mic

      await connectPromise

      if (!isActive()) {
        try {
          if (recorderRef.current) await recorderRef.current.stop()
        } catch (_) {}
        try {
          if (deepgramRef.current) deepgramRef.current.close()
        } catch (_) {}
        recorderRef.current = null
        deepgramRef.current = null
        setIsRecording(false)
        setConnectionState('closed')
        setInterimText('')
      }
    } catch (e) {
      setError(e && e.message ? e.message : 'Failed to start recording.')
      try {
        if (recorderRef.current) await recorderRef.current.stop()
      } catch (_) {}
      try {
        if (deepgramRef.current) deepgramRef.current.close()
      } catch (_) {}
      recorderRef.current = null
      deepgramRef.current = null
      setIsRecording(false)
      setConnectionState('closed')
    }
  }, [apiKey, clearError, isRecording])

  const stop = useCallback(async () => {
    if (!isRecording) return

    sessionRef.current += 1

    setIsRecording(false)

    try {
      if (recorderRef.current) await recorderRef.current.stop()
    } catch (_) {}

    try {
      if (deepgramRef.current) deepgramRef.current.close()
    } catch (_) {}

    recorderRef.current = null
    deepgramRef.current = null

    setConnectionState('closed')
    setInterimText('')
  }, [isRecording])

  const clear = useCallback(() => {
    setFinalText('')
    setInterimText('')
    setError('')
  }, [])

  const copy = useCallback(async () => {
    const text = (finalText + (interimText ? ' ' + interimText : '')).trim()
    if (!text) return

    try {
      await navigator.clipboard.writeText(text)
    } catch (_) {
      setError('Copy failed. Your system may block clipboard access.')
    }
  }, [finalText, interimText])

  return {
    isRecording,
    finalText,
    interimText,
    error,
    connectionState,
    start,
    stop,
    clear,
    copy,
    clearError
  }
}
