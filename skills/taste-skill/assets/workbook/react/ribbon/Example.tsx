"use client"

import {useState} from "react"
import {Ribbon, type Palette, type Trace} from "./Ribbon"

// Choose three visible points on your own local photograph. They are
// fractions of the entire image, from left to right and top to bottom.
const line: Trace=[[.17,.43],[.48,.55],[.82,.64]]
export default function Example(){
  const [path,update]=useState<Trace>(line)
  return <Ribbon src="./photo.jpg" alt="The feather used to make the gradient"
    value={path} onChange={update}/>
}

export function WithResult(){
  const [path,update]=useState<Trace>(line)
  const [result,set]=useState<Palette|null>(null)
  return <section>
    <Ribbon src="./photo.jpg" alt="The feather used to make the gradient"
      value={path} onChange={update} onSample={set}/>
    {result&&<label style={{display:"grid",gap:12}}>
      CSS for the current gradient
      <textarea readOnly value={'background: '+result.css+';'} rows={3}
        style={{font:'inherit',color:'inherit',background:'inherit',padding:12,border:'1px solid currentColor'}}/>
    </label>}
  </section>
}
