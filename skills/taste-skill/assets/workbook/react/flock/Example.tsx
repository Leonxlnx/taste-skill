'use client'

import { useRef } from 'react'
import { Flock, type FlockObservation } from './Flock'

/** Serve the credited recording from the same directory as this page. */
export async function readAudio(name: string, signal: AbortSignal) {
  const response = await fetch(name, { signal, mode: 'same-origin' })
  if (!response.ok) throw new Error('Audio unavailable')
  return response.arrayBuffer()
}

/** In-memory field notebook for one visit. A host may persist the typed observations. */
export function WithResult() {
  const notebook = useRef(new Map<number, FlockObservation>())

  return <Flock
    src="./sandhillcrane.mp3"
    readAudio={readAudio}
    onSave={observation => {
      notebook.current.set(observation.call, observation)
    }}
  />
}

export default WithResult
