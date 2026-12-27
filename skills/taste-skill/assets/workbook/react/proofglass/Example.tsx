'use client'

import { useState } from 'react'
import { Proofglass, type ProofglassFinding } from './Proofglass'

export function Example() {
  return <Proofglass />
}

export default Example

export function WithResult() {
  const [last, setLast] = useState<ProofglassFinding | null>(null)
  return (
    <div className="pg-example">
      <Proofglass onSave={setLast} />
      <output aria-live="polite">
        {last && <>
          Last saved · {last.detail} · {last.source.title}, {last.source.year}
          {last.comparison && <> and {last.comparison.title}, {last.comparison.year}</>}
          {' · '}{last.zoom === '1:1' ? last.zoom : last.zoom + '×'}
        </>}
      </output>
    </div>
  )
}
