'use client'

import {useState} from 'react'
import {Landmark, type Plate} from './Landmark'

const prints: readonly [Plate,Plate] = [
  {src:'./plate-0.webp',title:'The Great Wave',alt:'White foam surrounds a distant snowy mountain.',at:[.648,.633],span:.081},
  {src:'./plate-3.webp',title:'Mannen Bridge',alt:'A mountain rises between the bridge supports.',at:[.380,.564],span:.07}
]

export default function Example() {
  const [pose,setPose]=useState({aligned:false,reveal:.37})
  return <section style={{width:'min(100%,1340px)',margin:'auto'}}>
    <Landmark pair={prints} value={pose} onChange={setPose}
      label="Mount Fuji in two woodblock prints" alignLabel="Line up the peaks"
      apartLabel="View both prints" />
    <p>{pose.aligned
      ? 'Drag the circle over Fuji. The snow at the top stays in place while the view around it changes.'
      : 'Look for the same mountain under the crest and between the bridge supports.'}</p>
  </section>
}
