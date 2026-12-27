'use client'

import { useState } from 'react'
import type { CastResult } from './Cast'
import Cast from './Cast'
import type { CastProps } from './Cast'

export function Example(props: Pick<CastProps, 'onExtract'> = {}) {
  return <main className="cast-example">
    <Cast {...props} />
  </main>
}

export default Example

/** A second consumer of the same selected columns, independent of the inspector. */
export function WithResult() {
  const [selection, setSelection] = useState<CastResult>()
  return <>
    <Example onExtract={setSelection} />
    {selection && <section aria-label="Export preview">
      <h2>Selected fields</h2>
      <p>{selection.events.length} concerts from {selection.season}</p>
      <pre style={{ overflow: 'auto', maxWidth: '100%' }}>{JSON.stringify(selection.events, null, 2)}</pre>
    </section>}
  </>
}
