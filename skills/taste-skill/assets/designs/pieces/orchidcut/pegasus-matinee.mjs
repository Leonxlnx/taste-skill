export const meta = {
  id:'pegasus-matinee', title:'Pegasus at the matinée', kind:'transition',
  tags:['cinema','studio','wing','gallop','engraving'],
  use:'Give a repertory cinema a short flying horse ident between films.',
  interaction:'The horse overtakes three banks of cloud. Its flight feathers fan out and carry the second shot overhead.',
  ratio:1.75, defaults:{paper:'#231637',ink:'#fff1d2',accent:'#ff684d',gold:'#f4b77a',duration:1820}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  api.css('[data-taste-plane]{isolation:isolate} .sky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const sky=svg('svg',{class:'sky','aria-hidden':true},root)
  to.style.zIndex='2'
  const cloud=svg('g',{},sky)
  const path=(g,d,fill)=>svg('path',{d,fill},g)
  const bands=[p.accent,p.gold,p.paper].map(c=>path(cloud,'',c))
  const sun=svg('g',{},sky)
  const beams=Array.from({length:15},(_,i)=>path(sun,'M-4 0 L-42 -800 Q0 -821 42 -800 L4 0Z',i%3===0?p.gold:p.accent))
  svg('circle',{r:182,fill:p.paper},sun)
  svg('circle',{r:174,fill:p.accent},sun)
  for(let k=0;k<8;k++){
    const y=42+17*k, x=Math.sqrt(174**2-y*y)
    path(sun,'M'+(-x-3)+' '+y+' L'+(x+3)+' '+(y-3)+' L'+(x+3)+' '+(y+2+k*1.6)+' L'+(-x-3)+' '+(y+2+k*1.6)+'Z',p.paper)
  }
  const horse=svg('g',{fill:p.ink,'stroke-linejoin':'round'},sky)
  const tail=svg('g',{},horse)
  path(tail,'M418 328 C365 263 303 359 201 328 C157 316 115 320 66 356 C142 336 182 400 258 366 C198 411 140 360 69 432 C149 383 225 472 312 378 C286 420 252 437 204 449 C335 460 338 337 419 357Z',p.ink)
  path(tail,'M106 343 C221 319 227 397 365 327 C237 418 215 344 106 343Z',p.paper)
  const legs=svg('g',{},horse)
  path(legs,'M380 346 C374 385 407 423 361 452 L269 500 L243 532 L271 521 L279 511 L288 504 L375 474 C394 465 421 445 444 409 L458 373Z M586 355 C611 379 636 376 680 364 L744 350 Q756 350 769 365 L822 411 L856 416 L837 396 L826 395 L773 333 Q767 323 752 324 L634 331Z',p.gold)
  const wing=svg('g',{},horse)
  const primaries=[
    'M537 323 C415 315 264 204 155 43 C280 110 429 77 512 207 C537 244 543 279 537 323Z',
    'M524 317 C369 328 236 191 147 115 C260 167 417 126 524 317Z',
    'M519 327 C411 349 235 270 148 179 C281 251 351 173 519 327Z',
    'M508 335 C406 355 268 325 173 252 C295 284 378 218 508 335Z'
  ].map(d=>path(wing,d,p.ink))
  path(wing,'M492 258 C398 145 298 192 219 93 C318 169 421 122 492 258Z M499 285 C383 183 309 236 211 166 C326 223 392 155 499 285Z M489 304 C382 247 334 305 221 231 C323 283 420 228 489 304Z',p.paper)
  const body=svg('g',{},horse)
  path(body,'M331 443 L233 480 L217 498 L180 509 L202 481 L216 479 L223 469 L313 426 Q322 418 334 395 C355 357 345 332 391 311 C433 293 471 329 517 306 C566 283 565 215 609 173 C632 149 674 147 698 137 L714 105 L720 139 L737 116 L737 149 C755 156 754 168 773 184 L809 217 Q815 226 800 238 L780 244 L741 220 Q713 223 690 197 C662 215 678 281 651 316 Q642 326 622 334 C619 357 596 380 568 386 C520 397 466 364 431 379 C399 414 397 423 362 438Z',p.ink)
  path(body,'M670 153 C591 119 568 204 497 168 Q529 211 577 199 C558 220 524 226 496 214 Q531 251 561 235 Q539 266 492 258 Q531 287 567 262 C590 229 590 174 670 153Z',p.ink)
  const fore=svg('g',{},body)
  path(fore,'M572 340 Q628 276 695 280 L809 287 L870 262 L887 265 L918 247 L907 276 L885 281 L877 286 L815 307 L693 314 L605 355Z',p.ink)
  path(body,'M738 167 L719 166 Q728 180 738 167Z M791 216 Q806 217 798 226Z M688 186 C638 184 650 253 624 280 C664 256 644 207 688 186Z M691 285 Q620 285 601 322 Q628 296 691 285Z M375 386 C371 340 402 319 444 333 C410 308 361 328 375 386Z M459 348 Q506 372 547 333 Q508 385 459 348Z',p.paper)
  path(body,'M313 445 L240 475 L310 458Z',p.paper)
  const lift=[p.gold,p.accent].map(c=>path(sky,'',c))

  let w=1,h=1,s=1,time=0
  const phase=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
  const pose=(g,x)=>g.setAttribute('transform',x)
  function seek(t){
    time=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.opacity=t<.5?'1':'0'
    to.style.opacity=t<=.215?'0':'1'
    sky.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){to.style.clipPath='none';return}
    const l=480-w*.5/s,r=960-l,top=300-h*.5/s,bottom=600-top
    const rise=phase(t,.08,.42),depart=phase(t,.56,.95)
    bands.forEach((node,i)=>{
      const x=l-158+(r-l+334)*phase(t,i*.036,.336+i*.036)
      node.setAttribute('d','M'+(l-50)+' '+(top-5)+'H'+x+'V64 c90 31 50 91 0 101 c116 -18 164 83 48 140 c98 46 64 131 -27 137 q68 61 -21 110 V'+(bottom+5)+' H'+(l-50)+' Z')
    })
    pose(sun,'translate(530 '+(993-716*rise-88*depart)+') scale('+rise+')')
    beams.forEach((beam,i)=>pose(beam,'rotate('+(-83+i*11.7+5*phase(t,.14,.76))+') scale(1 '+(Math.max(w,h)/s/680+.2*Math.cos(i*2.7))+')'))
    const fly=phase(t,.025,.452), kick=Math.sin(Math.PI*phase(t,.31,.69))
    const dx=(l-966)*(1-fly)+(r+17)*depart+44*(t-.48)
    pose(horse,'translate('+dx+' '+(142*(1-fly)-251*depart+15-15*kick)+') rotate('+(-12+12*kick-5*depart)+' 478 334)')
    pose(legs,'rotate('+(28*(1-kick))+' 438 350)')
    pose(fore,'rotate('+(-19*(1-kick))+' 607 313)')
    pose(tail,'rotate('+(11*Math.sin(10*t+1))+' 398 344)')
    pose(wing,'rotate('+(-30*(1-kick))+' 525 324)')
    primaries.forEach((n,i)=>pose(n,'rotate('+((3-i)*8*(1-phase(t,.18+.026*i,.42+.014*i)))+' 524 321)'))
    // A small corner of the next shot catches the first wingbeat. Its
    // leading feathers then climb with the horse as it leaves the frame.
    const feather=u=>{
      const height=bottom-top
      const beat=phase(u,.215,.65), climb=phase(u,.529,.984)
      return bottom+238+height*(.055-.336*beat)-(.719*height+538)*climb
    }
    lift.forEach((node,i)=>{
      const y=feather(t+.015*(2-i))
      node.setAttribute('d','M'+(l-4)+' '+(bottom+6)+'V'+(y+164)+'H20 q260 -11 444 -194 Q392 '+(y+58)+' 321 '+(y+93)+' Q602 '+(y+52)+' 716 '+(y-126)+' Q700 '+(y-66)+' 644 '+(y-8)+' Q829 '+(y-83)+' 948 '+(y-238)+' L'+(r+4)+' '+(y-238)+' V'+(bottom+6)+'Z')
    })
    // The last bank is a hole all the way through the ident.
    const y=feather(t)
    const X=x=>(x-l)*s,Y=v=>(v-top)*s
    to.style.clipPath='path("M-2 '+(h+2)+' H'+(w+2)+' V'+Y(y-238)+' H'+X(948)+' Q'+X(829)+' '+Y(y-83)+' '+X(644)+' '+Y(y-8)+' Q'+X(700)+' '+Y(y-66)+' '+X(716)+' '+Y(y-126)+' Q'+X(602)+' '+Y(y+52)+' '+X(321)+' '+Y(y+93)+' Q'+X(392)+' '+Y(y+58)+' '+X(464)+' '+Y(y-30)+' Q'+X(280)+' '+Y(y+153)+' '+X(20)+' '+Y(y+164)+' H-2Z")'
  }
  api.resize((a,b)=>{
    w=Math.max(1,a);h=Math.max(1,b);s=Math.min(w/960,h/600)
    sky.setAttribute('viewBox',[480-w/(2*s),300-h/(2*s),w/s,h/s].join(' '))
    seek(time)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
