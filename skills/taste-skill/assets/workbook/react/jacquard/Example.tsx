'use client'

import { useState } from 'react'
import { Jacquard, jacquardPatterns, type JacquardValue } from './Jacquard'

function Lisiere() {
  return (
    <>
      <svg className="jacq-emblem" aria-hidden="true" viewBox="0 0 40 40" fill="currentColor">
        <path d="M2 14 14 2h7L2 21zm0 10L24 2h7L2 31zm7 14L38 9v7L16 38zm10 0 19-19v7L26 38z" />
        <path d="M8 5h8l6 6-4 4zm13 13 4-4 11 11v8zM3 16v8l11 11 4-4zm14 11 4-4 12 12h-8z"
          stroke="var(--jacq-stock)" strokeWidth="2" paintOrder="stroke" />
      </svg>
      <span>Lisière</span>
    </>
  )
}

export default function Example() {
  const [fabric, setFabric] = useState<JacquardValue>({
    draft: jacquardPatterns[0]!.draft,
    warp: '#214ac6',
    weft: '#d3e4fc',
  })

  return (
    <Jacquard
      className="jacq-example"
      brand={<Lisiere />}
      value={fabric}
      onChange={setFabric}
      threadsPerCm={10}
    />
  )
}
