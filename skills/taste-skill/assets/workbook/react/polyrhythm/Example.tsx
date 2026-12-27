"use client"

import { useState } from "react"
import { Polyrhythm, initialPhrase, type PeckPhrase } from "./Polyrhythm"

export default function Example() {
  const [phrase, setPhrase] = useState<PeckPhrase>(initialPhrase)
  return <main className="pk-night-example">
    <Polyrhythm value={phrase} onChange={setPhrase}/>
  </main>
}
