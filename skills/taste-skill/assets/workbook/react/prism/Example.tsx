'use client'

import {useState} from 'react'
import {Prism, type Frame} from './Prism'

// Optional title mask traced in a 1170 px reference view.
// Replace this geometry with an outline in your own photo's pixels.
const subject='M550 105 Q555 99 570 109 L602 140 Q648 147 691 139 L734 120 Q750 118 741 137 L714 192 L721 243 L717 278 L722 313 L721 348 L740 410 L770 547 L792 626 L436 644 Q414 573 540 556 Q540 516 531 480 Q520 428 538 381 L537 320 L550 276 Q539 254 565 215 L563 186 Z'
const outline=subject.replace(/\d+/g,n=>String(+n*6501/1170))

export default function Example({onSelect}:{onSelect?:(frame:Frame)=>void}={}){
  return <Prism onSelect={onSelect} src="./fox.jpg"
    alt="A red fox on a snowy slope in Yellowstone National Park."
    matte title={['Red','fox']} outline={outline}
    focus={{x:.557,y:.305}} center={{x:.55,y:.475}}
    credit={{author:'Jacob W. Frank',href:'https://commons.wikimedia.org/wiki/File:Red_fox_sitting_in_the_snow_(55104387112).jpg'}}/>
}

// Only the chosen frame goes into the print, never the transient viewfinder.
// Read the original image with the same crop in its own pixel coordinates.
export function WithResult(){
  const [choice,select]=useState<Frame>()
  const [size,measure]=useState({w:0,h:0})
  const crop=choice?.source
  return <>
    <Example onSelect={select} />
    {crop && <figure style={{maxWidth:'44rem',margin:'2rem auto'}}>
      <svg role="img" aria-label="Your selected crop" width="100%"
        viewBox={[crop.x,crop.y,crop.width,crop.height].join(' ')}
        style={{display:'block',overflow:'hidden'}}>
        {size.w>0 && <image href="./fox.jpg" width={size.w} height={size.h} />}
      </svg>
      <figcaption>Red fox in Yellowstone. Photograph by Jacob W. Frank.</figcaption>
    </figure>}
    <img hidden alt="" src="./fox.jpg" onLoad={e=>measure({
      w:e.currentTarget.naturalWidth,h:e.currentTarget.naturalHeight
    })} />
  </>
}
