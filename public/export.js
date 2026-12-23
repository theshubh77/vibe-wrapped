import { draw } from './scenes.js'
import { starts, slideAt, storySeconds, slideNumber } from './timeline.js'
import { rate, soundtrack } from './music.js'
import { Muxer, ArrayBufferTarget, zipSync } from './media.js'

const width = 720,
  height = 1280,
  frameRate = 30
const video = {
  codec: 'avc1.42001f',
  width,
  height,
  framerate: frameRate,
  bitrate: 4200000,
  latencyMode: 'realtime',
}
const audio = { codec: 'mp4a.40.2', numberOfChannels: 1, sampleRate: rate, bitrate: 96000 }
const delay = (ms) => new Promise((r) => setTimeout(r, ms))
function context(w) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = (w * 16) / 9
  return canvas.getContext('2d', { alpha: false })
}
async function png(canvas) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  return new Uint8Array(await blob.arrayBuffer())
}
export async function carousel(scene, progress, signal) {
  const ctx = context(1080),
    files = {}
  for (let i = 0; i < scene.slides.length; i++) {
    signal.throwIfAborted()
    draw(ctx, scene, i, 2.2)
    files[slideNumber(i) + '-vibe-wrapped.png'] = await png(ctx.canvas)
    progress((i + 1) / scene.slides.length)
  }
  return new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' })
}
function frame(ctx, scene, time) {
  const index = slideAt(time)
  draw(ctx, scene, index, time - starts[index])
}

async function mp4(scene, music, progress, signal) {
  const ctx = context(width)
  const target = new ArrayBufferTarget()
  const muxer = new Muxer({
    target,
    video: { codec: 'avc', width, height, frameRate },
    ...(music ? { audio: { codec: 'aac', sampleRate: rate, numberOfChannels: 1 } } : {}),
    firstTimestampBehavior: 'offset',
    fastStart: 'in-memory',
  })
  let error
  const fail = (e) => (error = e)
  const enc = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: fail,
  })
  const sound = music
    ? new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: fail })
    : null
  const n = storySeconds * frameRate
  try {
    enc.configure(video)
    if (sound) {
      sound.configure(audio)
      const samples = soundtrack()
      for (let i = 0; i < samples.length; i += 8192) {
        const block = samples.subarray(i, i + 8192)
        const data = new AudioData({
          format: 'f32',
          sampleRate: rate,
          numberOfFrames: block.length,
          numberOfChannels: 1,
          timestamp: Math.round((i * 1e6) / rate),
          data: block,
        })
        sound.encode(data)
        data.close()
      }
      await sound.flush()
    }
    for (let i = 0; i < n; i++) {
      signal.throwIfAborted()
      if (error) throw error
      frame(ctx, scene, i / frameRate)
      const chunk = new VideoFrame(ctx.canvas, {
        timestamp: Math.round((i * 1e6) / frameRate),
        duration: Math.round(1e6 / frameRate),
      })
      try {
        enc.encode(chunk, { keyFrame: starts.includes(i / frameRate) })
      } finally {
        chunk.close()
      }
      if (i % 6 === 0) {
        progress(i / n)
        await delay(0)
      }
      while (enc.encodeQueueSize > 8 && !error) {
        signal.throwIfAborted()
        await delay(5)
      }
    }
    await enc.flush()
    if (error) throw error
    muxer.finalize()
    return new Blob([target.buffer], { type: 'video/mp4' })
  } finally {
    if (enc.state !== 'closed') enc.close()
    if (sound && sound.state !== 'closed') sound.close()
  }
}
// Browsers without suitable WebCodecs can capture the same timeline in real time.
async function record(scene, music, progress, signal) {
  const ctx = context(width)
  const stream = ctx.canvas.captureStream(frameRate)
  let audioContext
  try {
    const types = music
      ? ['video/mp4;codecs=avc1.42001f,mp4a.40.2', 'video/webm;codecs=vp8,opus']
      : ['video/mp4;codecs=avc1.42001f', 'video/webm;codecs=vp8']
    const mimeType = types.find((t) => MediaRecorder.isTypeSupported(t))
    if (!mimeType) throw new Error('No video format')
    let source
    if (music) {
      audioContext = new AudioContext({ sampleRate: rate })
      await audioContext.resume()
      const output = audioContext.createMediaStreamDestination()
      source = audioContext.createBufferSource()
      source.buffer = audioContext.createBuffer(1, soundtrack().length, rate)
      source.buffer.copyToChannel(soundtrack(), 0)
      source.connect(output)
      stream.addTrack(output.stream.getAudioTracks()[0])
    }
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: video.bitrate })
    const chunks = []
    let failed = false
    recorder.ondataavailable = (e) => chunks.push(e.data)
    recorder.onerror = () => (failed = true)
    const done = new Promise((resolve) => (recorder.onstop = resolve))
    frame(ctx, scene, 0)
    recorder.start()
    source?.start()
    const start = performance.now()
    try {
      while (!failed) {
        signal.throwIfAborted()
        const t = (performance.now() - start) / 1000
        if (t >= storySeconds) break
        frame(ctx, scene, t)
        progress(t / storySeconds)
        await delay(1000 / frameRate)
      }
    } finally {
      if (recorder.state !== 'inactive') recorder.stop()
    }
    await done
    if (failed || !chunks.length) throw new Error('Recording failed')
    return new Blob(chunks, { type: mimeType.split(';')[0] })
  } finally {
    stream.getTracks().forEach((track) => track.stop())
    audioContext?.close()
  }
}
export async function videoFile(scene, music, progress, signal) {
  try {
    if (
      (await VideoEncoder.isConfigSupported(video)).supported &&
      (!music || (await AudioEncoder.isConfigSupported(audio)).supported)
    )
      return await mp4(scene, music, progress, signal)
  } catch (e) {
    signal.throwIfAborted()
    console.warn('Using live video capture instead', e)
  }
  return record(scene, music, progress, signal)
}
