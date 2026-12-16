import { useEffect, useRef, useState } from 'react'
import type { Tile } from '../data/types'
import { GRID, toTile } from '../lib/selfie'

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
export function SelfieCamera({ onCapture, onCancel }: { onCapture: (t: Tile) => void; onCancel: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const last = useRef<Tile | null>(null)
  const [state, setState] = useState<'starting' | 'live' | 'fallback'>('starting')

  useEffect(() => {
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
            last.current = toTile(v, v.videoWidth, v.videoHeight)
            draw(canvas.current, last.current)
          }
          timer = window.setTimeout(tick, 90)
        }
        tick()
      } catch {
        if (!stopped) setState('fallback')
      }
    }
    start()
    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  const fromFile = (f: File) => {
    const img = new Image()
    const url = URL.createObjectURL(f)
    img.onload = () => {
      onCapture(toTile(img, img.naturalWidth, img.naturalHeight, false))
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return (
    <div className="selfie">
      <video ref={video} className="selfie__video" playsInline muted aria-hidden="true" />
      {state === 'live' ? (
        <canvas ref={canvas} className="selfie__view mosaic" aria-label="Your selfie as tiles" role="img" />
      ) : (
        <div className="selfie__view selfie__view--empty">
          <p>{state === 'starting' ? 'Opening the camera…' : 'Your browser didn’t open the camera here.'}</p>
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
        <button type="button" className="text-link" onClick={onCancel}>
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
