'use client'

import { useState } from 'react'
import { Dispatch, dispatchWorkers, type DispatchEvent } from './Dispatch'

export default function Example() {
  return <Dispatch workers={dispatchWorkers} initialWorkerId="payments" />
}

// The incident belongs to the worker that missed a run. Selecting a different
// worker must never relabel the record or reset an open incident's clock.
export function WithResult() {
  const [incident,setIncident] = useState<DispatchEvent>()
  function record(e:DispatchEvent) {
    if (e.type === 'incident-opened' || e.type === 'incident-resolved') setIncident(e)
  }
  const worker = dispatchWorkers.find(w => w.id === incident?.workerId)
  return <>
    <Dispatch workers={dispatchWorkers} initialWorkerId="payments" onEvent={record} />
    {incident && worker && <section aria-label="Latest incident" aria-live="polite">
      <h2>{worker.name}</h2>
      <p>The alert opened {seconds(incident.deadlineMs - incident.expectedAtMs)} after the missed run.</p>
      {incident.type === 'incident-resolved' &&
        <p>The worker recovered {seconds(incident.atMs - incident.deadlineMs)} after the alert.</p>}
    </section>}
  </>
}
function seconds(ms:number) {
  const value = Number((ms / 1000).toFixed(2))
  return value === 1 ? '1 second' : value + ' seconds'
}
