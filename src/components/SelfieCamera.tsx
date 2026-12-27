import { useEffect, useRef, useState } from 'react'
import type { Tile } from '../data/types'
import { GRID, toHueTile } from '../lib/selfie'

const CELL = 12
const GAP = 1.4

function draw(canvas: HTMLCanvasElement, tile: Tile) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const size = GRID * CELL
  if (canvas.width !== size * dpr) {
    canvas.width = size * dpr
    canvas.height = size * dpr
  }
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = '#d9d6cc'
  ctx.fillRect(0, 0, size, size)
  tile.rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      ctx.fillStyle = tile.palette[ch]
      ctx.beginPath()
      ctx.roundRect(x * CELL + GAP / 2, y * CELL + GAP / 2, CELL - GAP, CELL - GAP, 1.5)
      ctx.fill()
    }),
  )
}

/**
 * Live mosaic viewfinder: the front camera, already shown as subway tiles.
 * If the browser won't open the camera, falls back to the phone's own
 * camera sheet. Nothing leaves the phone; only the tile grid is returned.
 */
export function SelfieCamera({ hue, onCapture, onCancel }: { hue: string; onCapture: (t: Tile) => void; onCancel: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const last = useRef<Tile | null>(null)
  // ask: our own explainer before the browser's prompt. denied: how to turn it back on.
  const [state, setState] = useState<'check' | 'ask' | 'starting' | 'live' | 'denied' | 'fallback'>('check')
  // Bumped to (re)open the camera; 0 means not yet.
  const [attempt, setAttempt] = useState(0)
  const open = () => {
    setState('starting')
    setAttempt((a) => a + 1)
  }

  // If the camera is already allowed, skip the explainer.
  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) return setState('fallback')
    navigator.permissions
      ?.query({ name: 'camera' as PermissionName })
      .then((p) => (p.state === 'granted' ? open() : setState(p.state === 'denied' ? 'denied' : 'ask')))
      .catch(() => setState('ask'))
    if (!navigator.permissions) setState('ask')
  }, [])

  useEffect(() => {
    if (!attempt) return
    let stream: MediaStream | null = null
    let timer = 0
    let stopped = false
    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } }, audio: false })
        if (stopped) return stream.getTracks().forEach((t) => t.stop())
        const v = video.current!
        v.srcObject = stream
        await v.play()
        setState('live')
        const tick = () => {
          if (stopped) return
          if (v.videoWidth && canvas.current) {
            last.current = toHueTile(v, v.videoWidth, v.videoHeight, hue)
            draw(canvas.current, last.current)
          }
          timer = window.setTimeout(tick, 90)
        }
        tick()
      } catch (e) {
        if (stopped) return
        const name = (e as DOMException)?.name
        setState(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'fallback')
      }
    }
    start()
    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [attempt])

  const fromFile = (f: File) => {
    const img = new Image()
    const url = URL.createObjectURL(f)
    img.onload = () => {
      onCapture(toHueTile(img, img.naturalWidth, img.naturalHeight, hue, false))
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return (
    <div className="selfie">
      <video ref={video} className="selfie__video" playsInline muted aria-hidden="true" />
      {state === 'live' ? (
        <canvas ref={canvas} className="selfie__view mosaic" aria-label="Your selfie as tiles" role="img" />
      ) : state === 'ask' ? (
        <div className="selfie__view selfie__view--empty selfie__ask">
          <span className="selfie__cam" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="40" height="40">
              <path d="M4 7h3l2-2.5h6L17 7h3v12H4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
          <strong>See yourself in tiles</strong>
          <p>Funsub needs your camera to turn your selfie into station tiles. It happens on your phone; the photo is never saved or sent.</p>
          <button type="button" className="found-button" onClick={open}>
            Allow camera
          </button>
        </div>
      ) : state === 'denied' ? (
        <div className="selfie__view selfie__view--empty selfie__ask">
          <strong>Camera is off for Funsub</strong>
          <p>
            In Safari, tap <b>aA</b> in the address bar › <b>Website Settings</b> › <b>Camera</b> › <b>Allow</b>. Then try again.
          </p>
          <button
            type="button"
            className="found-button"
            onClick={open}
          >
            Try again
          </button>
          <button type="button" className="text-link" onClick={() => file.current?.click()}>
            Use the camera app instead
          </button>
        </div>
      ) : (
        <div className="selfie__view selfie__view--empty">
          <p>{state === 'fallback' ? 'Your browser didn’t open the camera here.' : 'Opening the camera…'}</p>
          {state === 'fallback' && (
            <button type="button" className="found-button" onClick={() => file.current?.click()}>
              Take a photo
            </button>
          )}
        </div>
      )}
      <input
        ref={file}
        type="file"
        accept="image/*"
        capture="user"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) fromFile(f)
        }}
      />
      <div className="selfie__controls">
        <button type="button" className="text-link text-link--plain" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="selfie__shutter"
          aria-label="Take selfie"
          disabled={state !== 'live'}
          onClick={() => last.current && onCapture(last.current)}
        />
        <span className="selfie__spacer" />
      </div>
    </div>
  )
}
