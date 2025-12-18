const TARGET_SAMPLE_RATE = 16000

function clampToInt16(sample) {
  const s = Math.max(-1, Math.min(1, sample))
  return s < 0 ? s * 0x8000 : s * 0x7fff
}

function floatTo16BitPCM(float32Array) {
  const buffer = new ArrayBuffer(float32Array.length * 2)
  const view = new DataView(buffer)

  for (let i = 0; i < float32Array.length; i++) {
    view.setInt16(i * 2, clampToInt16(float32Array[i]), true)
  }

  return buffer
}

function resampleLinear(input, inputSampleRate, outputSampleRate) {
  if (inputSampleRate === outputSampleRate) return input
  if (input.length === 0) return input

  const ratio = inputSampleRate / outputSampleRate
  const outputLength = Math.floor(input.length / ratio)
  const output = new Float32Array(outputLength)

  let pos = 0
  for (let i = 0; i < outputLength; i++) {
    const left = Math.floor(pos)
    const right = Math.min(left + 1, input.length - 1)
    const frac = pos - left
    output[i] = input[left] + (input[right] - input[left]) * frac
    pos += ratio
  }

  return output
}

export async function createMicRecorder({
  onAudioChunk,
  onError
} = {}) {
  // Microphone permission is requested here using getUserMedia.
  // If the user denies permission, the promise rejects and we surface a user-friendly error.
  let stream
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    })
  } catch (e) {
    const msg =
      e && e.name === 'NotAllowedError'
        ? 'Microphone permission was denied. Please allow microphone access and try again.'
        : 'Unable to access microphone. Please check your microphone settings.'
    if (onError) onError(new Error(msg))
    throw new Error(msg)
  }

  const audioContext = new (window.AudioContext || window.webkitAudioContext)()
  try {
    if (audioContext.state === 'suspended') {
      await audioContext.resume()
    }
  } catch (e) {
    const msg = 'Audio system is blocked. Please click the app window and try again.'
    if (onError) onError(new Error(msg))
    throw new Error(msg)
  }
  const inputSampleRate = audioContext.sampleRate

  const source = audioContext.createMediaStreamSource(stream)

  // Chunking is required because realtime transcription needs a continuous stream of small pieces
  // of audio instead of one big upload at the end. Smaller chunks reduce latency.
  // ScriptProcessorNode is widely supported; an AudioWorklet would be ideal but adds setup overhead.
  const processor = audioContext.createScriptProcessor(4096, 1, 1)
  const sink = audioContext.createGain()
  sink.gain.value = 0

  processor.onaudioprocess = (event) => {
    try {
      const input = event.inputBuffer.getChannelData(0)
      const resampled = resampleLinear(input, inputSampleRate, TARGET_SAMPLE_RATE)
      const pcm16 = floatTo16BitPCM(resampled)
      if (onAudioChunk) onAudioChunk(pcm16)
    } catch (e) {
      if (onError) onError(e)
    }
  }

  source.connect(processor)
  processor.connect(sink)
  sink.connect(audioContext.destination)

  let stopped = false

  const stop = async () => {
    if (stopped) return
    stopped = true

    try {
      processor.disconnect()
    } catch (_) {}

    try {
      sink.disconnect()
    } catch (_) {}

    try {
      source.disconnect()
    } catch (_) {}

    try {
      stream.getTracks().forEach((t) => t.stop())
    } catch (_) {}

    try {
      await audioContext.close()
    } catch (_) {}
  }

  return {
    sampleRate: TARGET_SAMPLE_RATE,
    stop
  }
}
