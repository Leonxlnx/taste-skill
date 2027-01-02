'use client'

import { useLayoutEffect, useRef } from 'react'
import { bindWordSpace, type WordSpaceControl, type WordSpaceOptions } from './word-space.mjs'
import './word-space.css'

type Props = Omit<WordSpaceOptions, 'autoplay'> & {
  as?: 'h1' | 'h2' | 'h3' | 'p'
  left: string
  right: string
  src: string
  className?: string
  progress?: number
  loading?: 'eager' | 'lazy'
}

export default function WordSpace({
  as: Tag = 'h2', left, right, src, className,
  duration = 1270, delay = 95, opening = .42, progress, loading = 'eager'
}: Props) {
  const box = useRef<HTMLHeadingElement & HTMLParagraphElement>(null)
  const handle = useRef<WordSpaceControl | null>(null)
  const autoplay = progress === undefined
  useLayoutEffect(() => {
    if (!box.current) return
    const play = bindWordSpace(box.current, { opening, duration, delay, autoplay })
    handle.current = play
    return () => { play(); handle.current = null }
  }, [Tag, left, right, src, opening, duration, delay, autoplay])
  useLayoutEffect(() => {
    if (typeof progress === 'number') handle.current?.scrub(progress)
  }, [Tag, left, right, src, opening, duration, delay, progress])
  return (
    <Tag ref={box} className={className} data-motion="T036" data-word-space="">
      <span>{left}</span>{' '}
      <i aria-hidden="true"><img src={src} alt="" loading={loading} /></i>
      <span>{right}</span>
    </Tag>
  )
}
