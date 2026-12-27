'use client'

import { Dispatch, dispatchWorkers } from './Dispatch'

export default function Example() {
  return <Dispatch workers={dispatchWorkers} initialWorkerId="payments" />
}
