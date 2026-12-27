'use client'

import * as React from 'react'
import { Panorama, type PanoramaWork } from './Panorama'

const photographs = [
  {
    src: './nord.jpg',
    title: 'Nord Glacier',
    alt: 'A view along Northwest Fjord toward Nord Glacier in Greenland.',
  },
  {
    src: './iceberg.jpg',
    title: 'Iceberg',
    alt: 'An iceberg caught in sea ice in a fjord in eastern Greenland.',
  },
  {
    src: './north.jpg',
    title: 'North Greenland',
    alt: 'A glacier in northern Greenland seen from the air.',
  },
  {
    src: './east.jpg',
    title: 'East Greenland',
    alt: 'Crevassed ice beside a rock wall in eastern Greenland.',
  },
] as const satisfies readonly PanoramaWork[]

export default function Example(): React.JSX.Element {
  return <Panorama label="Greenland from above" works={photographs} />
}
