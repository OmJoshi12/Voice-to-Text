function buildDeepgramUrl({ sampleRate }) {
  const url = new URL('wss://api.deepgram.com/v1/listen')

  url.searchParams.set('model', 'nova-2')
  url.searchParams.set('language', 'en-US')
  url.searchParams.set('punctuate', 'true')
  url.searchParams.set('interim_results', 'true')
  url.searchParams.set('endpointing', '200')

  url.searchParams.set('encoding', 'linear16')
  url.searchParams.set('sample_rate', String(sampleRate))
  url.searchParams.set('channels', '1')

  return url.toString()
}

export function createDeepgramClient({
  apiKey,
  sampleRate,
  onTranscript,
  onError,
  onConnectionStateChange
}) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Deepgram API key is missing. Set VITE_DEEPGRAM_API_KEY in your .env file.')
  }

  let ws
  let state = 'closed'
  const pendingAudio = []
  const maxPendingBytes = 1024 * 1024
  let pendingBytes = 0
  let keepAliveIntervalId = null

  const setState = (next) => {
    state = next
    if (onConnectionStateChange) onConnectionStateChange(state)
  }

  const buildCloseError = (evt) => {
    const code = evt && typeof evt.code === 'number' ? evt.code : 0
    const reason = evt && evt.reason ? ` Reason: ${evt.reason}` : ''

    // Common cases we can hint at.
    let hint = ''
    if (code === 1006 || code === 0) {
      hint =
        ' This often indicates a network/proxy/WebSocket policy issue, or a blocked/invalid API key. If you are running in a browser, note that failed WebSocket upgrades do not expose Deepgram\'s dg-error header.'
    } else if (code === 4401) {
      hint = ' Unauthorized. This typically means your Deepgram API key is invalid or revoked.'
    } else if (code === 4403) {
      hint = ' Forbidden. Your Deepgram API key may not have access to this endpoint or may be restricted.'
    }

    return new Error(`Unable to connect to Deepgram (code ${code}).${reason}${hint}`)
  }

  const connect = () => {
    return new Promise((resolve, reject) => {
      try {
        setState('connecting')

        let didOpen = false
        let lastCloseEvent = null
        let settled = false

        const safeResolve = () => {
          if (settled) return
          settled = true
          resolve()
        }

        const safeReject = (err) => {
          if (settled) return
          settled = true
          reject(err)
        }

        // In browsers, you can’t set arbitrary headers on WebSocket.
        // Deepgram supports passing the API key as a WebSocket subprotocol pair: ['token', API_KEY].
        ws = new WebSocket(buildDeepgramUrl({ sampleRate }), ['token', apiKey])

        ws.binaryType = 'arraybuffer'

        ws.onopen = () => {
          didOpen = true
          setState('open')

          try {
            if (keepAliveIntervalId) clearInterval(keepAliveIntervalId)
            keepAliveIntervalId = setInterval(() => {
              try {
                if (ws && ws.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({ type: 'KeepAlive' }))
                }
              } catch (_) {}
            }, 8000)
          } catch (_) {}

          try {
            while (pendingAudio.length) {
              const buf = pendingAudio.shift()
              pendingBytes -= buf.byteLength
              ws.send(buf)
            }
          } catch (_) {
            // If flushing fails, Deepgram will error via onclose/onerror.
          }

          safeResolve()
        }

        ws.onerror = () => {
          // Browsers provide almost no info here (no status codes/headers). We'll reject using the
          // close event when possible; otherwise fall back to a generic message.
          setTimeout(() => {
            if (didOpen) return
            const err = lastCloseEvent
              ? buildCloseError(lastCloseEvent)
              : new Error(
                  "Unable to connect to Deepgram. The WebSocket handshake failed. Common causes: invalid API key, blocked WebSocket (proxy/firewall), or running in a restricted environment."
                )
            if (onError) onError(err)
            safeReject(err)
          }, 250)
        }

        ws.onclose = (evt) => {
          lastCloseEvent = evt
          setState('closed')

          try {
            if (keepAliveIntervalId) clearInterval(keepAliveIntervalId)
          } catch (_) {}
          keepAliveIntervalId = null

          if (!evt) return

          if (evt.code === 1000) return

          const err = buildCloseError(evt)
          if (onError) onError(err)

          // If we never reached open, treat this as a connection failure.
          if (!didOpen) {
            try {
              safeReject(err)
            } catch (_) {}
          }
        }

        ws.onmessage = (message) => {
          try {
            const data = JSON.parse(message.data)

            // Deepgram can send error/info events that don't include transcript text.
            if (data && (data.type === 'Error' || data.error || data.err_code)) {
              const description =
                (data.description || data.message || data.error || '').toString().trim() ||
                'Deepgram returned an error.'
              if (onError) onError(new Error(description))
              return
            }

            const alt =
              data &&
              data.channel &&
              data.channel.alternatives &&
              data.channel.alternatives[0]
                ? data.channel.alternatives[0]
                : null

            const transcript = alt && alt.transcript ? alt.transcript : ''
            if (!transcript) return

            const isFinal = Boolean(data.is_final)
            if (onTranscript) onTranscript({ transcript, isFinal })
          } catch (e) {
            // Deepgram occasionally sends non-JSON events; ignore parse errors.
          }
        }
      } catch (e) {
        const err = new Error('Failed to initialize Deepgram connection.')
        if (onError) onError(err)
        reject(err)
      }
    })
  }

  const sendAudio = (arrayBuffer) => {
    if (!arrayBuffer) return

    if (!ws || state !== 'open') {
      // Buffer initial audio chunks so the first words aren’t lost while connecting
      // (or if audio arrives before connect() is called).
      if (pendingBytes + arrayBuffer.byteLength <= maxPendingBytes) {
        pendingAudio.push(arrayBuffer)
        pendingBytes += arrayBuffer.byteLength
      }
      return
    }

    try {
      ws.send(arrayBuffer)
    } catch (e) {
      if (onError) onError(new Error('Failed to send audio to Deepgram.'))
    }
  }

  const close = () => {
    if (!ws) return
    try {
      try {
        // Ask Deepgram to finalize the stream before closing the socket.
        // This can help the last partial transcript become final.
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'CloseStream' }))
        }
      } catch (_) {}

      setState('closing')

      try {
        if (keepAliveIntervalId) clearInterval(keepAliveIntervalId)
      } catch (_) {}
      keepAliveIntervalId = null

      ws.close(1000)
    } catch (_) {}
  }

  return {
    connect,
    sendAudio,
    close
  }
}
