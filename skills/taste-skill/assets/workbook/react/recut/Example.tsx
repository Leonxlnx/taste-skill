'use client'

import { useState } from 'react'
import { Recut } from './Recut'
import type { RecutResult } from './Recut'

export function Example() {
  return <Recut />
}

export default Example

export function WithResult() {
  const [last, setLast] = useState<RecutResult | null>(null)
  return (
    <>
      <Recut onSave={setLast} />
      {last && (
        <output className="live-recut-result">
          Saved {last.cuts.length} versions of “{last.title}” with the focus at {Math.round(last.focus.x * 100)}%
          across and {Math.round(last.focus.y * 100)}% down.
        </output>
      )}
    </>
  )
}
