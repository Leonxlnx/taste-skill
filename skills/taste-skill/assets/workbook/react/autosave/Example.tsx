'use client'

import { useState } from 'react'
import { Autosave } from './Autosave'
import type { AutosaveResult } from './Autosave'

export function Example() {
  return <Autosave />
}

export default Example

export function WithResult() {
  const [message, setMessage] = useState('')

  function checkReplay({ note, saved, offline }: AutosaveResult) {
    const savedOnce = saved.copy === note && saved.draft === ''
    const keptHere = offline.copy === null && offline.draft === note
    setMessage(savedOnce && keptHere
      ? 'The last replay matched your original note on both paths.'
      : 'The last replay lost part of the note.')
  }

  return (
    <div className="asv26-example">
      <Autosave onFix={checkReplay} />
      <output aria-live="polite">{message}</output>
    </div>
  )
}
