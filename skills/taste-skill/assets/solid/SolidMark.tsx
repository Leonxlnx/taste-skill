'use client'

import { useEffect, useRef } from 'react'
import type { Control, Pose } from './solid.mjs'

type Props = {
  poster: string
  alt: string
  pose?: Pose
  className?: string
  width: number
  height: number
}

/** Pass the exported PNG and its pixel dimensions. Supply the word as
 * alt text unless this is decoration next to the same words, then use "". */
export default function SolidMark({ poster, alt, className, pose, width, height }: Props) {
  const image = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const control = useRef<Control | null>(null)
  const latest = useRef(pose)
  useEffect(() => {
    latest.current = pose
    control.current?.set(pose)
  }, [pose])
  useEffect(() => {
    let closed = false
    const stop = () => {
      closed = true
      control.current?.destroy()
      control.current = null
    }
    import('./solid.mjs').then(({ attach }) => {
      if (closed || !canvas.current || !image.current) return
      control.current = attach(canvas.current, image.current)
      control.current.set(latest.current)
    }).catch(() => { if (!closed) stop() })
    return stop
  }, [poster])
  return (
    <span className={className} style={{ display: 'block', position: 'relative', aspectRatio: width + ' / ' + height }}>
      <img ref={image} alt={alt} src={poster} width={width} height={height}
        style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} />
      <canvas ref={canvas} aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, pointerEvents: 'none' }} />
    </span>
  )
}
