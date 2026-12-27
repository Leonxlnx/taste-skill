"use client"

import { useEffect, useRef, useState } from "react"
import { Foundry, foundryPixels, type FoundryDesign, initialFoundryDesign } from "./Foundry"

export default function Example() {
  const [design, setDesign] = useState(initialFoundryDesign)
  return <Foundry value={design} onChange={setDesign} />
}

export function PixelProof({ value, size }: { value: FoundryDesign; size: number }) {
  const full = useRef<HTMLCanvasElement>(null)
  const detail = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const pixels = foundryPixels(value, size)
    for (const canvas of [full.current, detail.current]) {
      canvas?.getContext("2d")?.putImageData(pixels, 0, 0)
    }
  }, [value, size])
  return (
    <figure className="fdy-inspector">
      <canvas ref={detail} width={size} height={size} role="img"
        aria-label={`Enlarged pixels of a ${size} by ${size} icon`} />
      <figcaption>
        <canvas ref={full} width={size} height={size} aria-hidden="true" />
        {size} pixels
      </figcaption>
    </figure>
  )
}

export function WithResult() {
  const [design, setDesign] = useState(initialFoundryDesign)
  const [size, setSize] = useState(16)
  return (
    <>
      <Foundry value={design} onChange={setDesign} />
      <section className="fdy-proof" aria-label="Flat icon check">
        <h2>Will it fit in a browser tab?</h2>
        <div role="group" aria-label="Icon size in pixels">
          {[16, 32, 48].map(n => (
            <button type="button" aria-pressed={size === n} key={n}
              onClick={() => setSize(n)}>{n} px</button>
          ))}
        </div>
        <PixelProof value={design} size={size} />
      </section>
    </>
  )
}
