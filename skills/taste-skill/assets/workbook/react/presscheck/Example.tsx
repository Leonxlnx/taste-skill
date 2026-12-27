'use client'

import { useState } from 'react'
import { Presscheck } from './Presscheck'
import type { PresscheckPrint } from './Presscheck'

export function Example() {
  return <Presscheck />
}

export default Example

/** Keep the first impression for comparison as the visitor pulls more prints. */
export function WithResult() {
  const [first, setFirst] = useState<PresscheckPrint | null>(null)

  return (
    <div className="pc-presscheck-example">
      <Presscheck onPrint={print => setFirst(previous => previous ?? print)} />
      {first && (
        <figure className="pc-first-print">
          <img alt="The first flying fish print" src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(first.svg)} />
          <figcaption>
            <strong>First print</strong>
            <span>Horizontal {first.x.toFixed(1)} mm</span>
            <span>Vertical {first.y.toFixed(1)} mm</span>
          </figcaption>
        </figure>
      )}
    </div>
  )
}
