'use client'

import { useState } from 'react'
import type { ScopeComparison } from './Scope'
import Scope from './Scope'

export function Example() {
  return <main className="lscope-example">
    <Scope storageKey="scope.eagle.v1" />
  </main>
}

export default Example

/** Keep the latest answer for each question outside the reader for this session. */
export function WithResult() {
  const [saved, setSaved] = useState<ScopeComparison[]>([])
  return <>
    <main className="lscope-example">
      <Scope onSave={answer => setSaved(previous => [
        ...previous.filter(row => row.questionId !== answer.questionId), answer
      ])} />
    </main>
    {saved.length > 0 && <section aria-label="Reading notes">
      {saved.map(entry => <article key={entry.questionId}>
        <h2>{entry.question}</h2>
        <p>{entry.answer}</p>
        <ul>{entry.sources.map(source => <li key={source.url}>
          <a href={source.url}>{source.label}</a> {source.finding}
        </li>)}</ul>
      </article>)}
    </section>}
  </>
}
