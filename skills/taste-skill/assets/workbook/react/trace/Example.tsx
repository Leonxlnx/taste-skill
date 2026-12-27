'use client'

import { useState } from 'react'
import Trace, { type TraceFix } from './Trace'

export function WithResult() {
  const [accepted, setAccepted] = useState<TraceFix | null>(null)

  return <main className="lt-example">
    <div className="lt-wrap">
      <Trace onFix={setAccepted} />
      <p className="lt-note" role="status">
        {accepted
          ? <>Kept <code>{accepted.after}</code> in {accepted.file} at line {accepted.line}. Both route checks passed.</>
          : <>Sample replay · Two coding agents, four edits</>}
      </p>
    </div>
  </main>
}

export default WithResult
