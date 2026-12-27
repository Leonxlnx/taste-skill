'use client'

import { useState } from 'react'
import { Relief, type ReliefSelection } from './Relief'

export function Example() {
  return <Relief />
}

export default Example

export function WithResult() {
  const [stop, setStop] = useState<ReliefSelection | null>(null)
  return (
    <>
      <Relief onSelect={setStop} />
      {stop && <p className="vr-result" role="status">
        You chose {stop.name}, {stop.distanceKm.toFixed(1)} km from the start
        at an elevation of {Math.round(stop.elevationM).toLocaleString('en-US')} m.
      </p>}
    </>
  )
}
