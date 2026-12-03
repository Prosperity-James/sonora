/** Encode an AudioBuffer as a 16-bit PCM WAV file. */
export function encodeWav(buffer: AudioBuffer): Blob {
  const channels = Math.min(2, buffer.numberOfChannels)
  const frames = buffer.length
  const bytesPerSample = 2
  const dataSize = frames * channels * bytesPerSample
  const out = new ArrayBuffer(44 + dataSize)
  const view = new DataView(out)
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i))
  }

  text(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  text(8, 'WAVE')
  text(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, channels, true)
  view.setUint32(24, buffer.sampleRate, true)
  view.setUint32(28, buffer.sampleRate * channels * bytesPerSample, true)
  view.setUint16(32, channels * bytesPerSample, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, dataSize, true)

  const data: Float32Array[] = []
  for (let ch = 0; ch < channels; ch++) data.push(buffer.getChannelData(ch))
  const pcm = new Int16Array(out, 44, frames * channels)
  let o = 0
  for (let i = 0; i < frames; i++) {
    for (let ch = 0; ch < channels; ch++) {
      const s = Math.max(-1, Math.min(1, data[ch][i]))
      pcm[o++] = s < 0 ? s * 0x8000 : s * 0x7fff
    }
  }
  return new Blob([out], { type: 'audio/wav' })
}

/** Down-sample the buffer into `count` normalised peak values for the waveform seek bar. */
export function computePeaks(buffer: AudioBuffer, count: number): number[] {
  const left = buffer.getChannelData(0)
  const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left
  const bucket = Math.floor(left.length / count)
  const peaks: number[] = []
  let max = 0
  for (let b = 0; b < count; b++) {
    let sum = 0
    const start = b * bucket
    for (let i = start; i < start + bucket; i += 8) {
      const v = (left[i] + right[i]) / 2
      sum += v * v
    }
    const rms = Math.sqrt(sum / (bucket / 8))
    peaks.push(rms)
    if (rms > max) max = rms
  }
  return peaks.map((p) => (max > 0 ? p / max : 0))
}
