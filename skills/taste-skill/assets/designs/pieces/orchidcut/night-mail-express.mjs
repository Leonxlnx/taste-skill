export const meta={
  id:'night-mail-express',title:'Night mail express',kind:'transition',ratio:1.84,
  tags:['railway','travel poster','streamliner','transport'],
  use:'Join two destinations with a passing sleeper train.',
  interaction:'A streamlined engine rounds the curve, pulls its lit windows into view and brings one of them level with the viewer.',
  defaults:{paper:'#162332',ink:'#f6e5bb',accent:'#e0452b',steel:'#5eacae',light:'#ffca50',duration:1980}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .rail{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const art=svg('svg',{class:'rail','aria-hidden':true},root)
  const put=(g,d,fill)=>svg('path',{d,fill},g)
  const place=(g,tr)=>g.setAttribute('transform',tr)
  const horizon=svg('g',{},art)
  const moon=svg('circle',{fill:p.light,r:151,cx:675,cy:231},horizon)
  const bank=put(horizon,'',p.paper)
  const ties=Array.from({length:13},()=>put(horizon,'',p.steel))
  const track=put(horizon,'',p.ink)
  const train=svg('g',{},art)
  const plume=svg('g',{},train)
  const steam=[
    'M352 181 C303 144 318 58 422 83 C461 4 558 29 564 62 C633 26 732 64 742 110 Q872 67 980 110 Q1157 91 1359 132 Q913 146 765 136 Q658 185 589 136 Q493 188 433 137 Q411 178 352 181Z',
    'M373 127 Q427 78 493 103 C511 43 600 100 635 98 Q763 96 828 122 Q706 114 672 127 Q578 121 526 122 Q443 99 373 127Z',
    'M527 78 Q573 53 599 79 Q626 66 665 85 Q586 77 527 78Z'
  ].map((d,i)=>put(plume,d,[p.paper,p.steel,p.ink][i]))
  const wheels=svg('g',{},train)
  const hubs=[[207,470,55],[317,455,65],[445,436,58],[548,418,47],[655,397,41],[743,385,34],[840,373,31],[910,367,28]].map(([x,y,r])=>{
    const g=svg('g',{transform:'translate('+x+' '+y+') scale('+r*.01+')'},wheels)
    svg('circle',{r:100,fill:p.paper},g)
    svg('circle',{r:78,fill:p.accent},g)
    svg('circle',{r:66,fill:p.paper},g)
    const hub=svg('g',{},g)
    for(let i=0;i<5;i++)put(hub,'M-9 -67 L9 -67 L6 67 L-6 67Z',p.steel).setAttribute('transform','rotate('+(i*36)+')')
    svg('circle',{r:19,fill:p.ink},hub)
    return hub
  })
  const cabin=svg('g',{},train)
  const railcar=(d,c)=>put(cabin,d,c)
  railcar('M540 409 L535 241 Q570 190 651 198 L1580 312 L1579 361 L734 406Z',p.paper)
  railcar('M532 382 L532 266 L1565 320 L1558 355Z',p.ink)
  railcar('M531 378 L536 352 L1592 349 L1566 356Z',p.accent)
  railcar('M547 265 L567 232 L1502 311Z',p.steel)
  railcar('M720 212 L735 214 L738 409 L724 414Z M914 231 L926 233 L932 397 L923 397Z M1063 254 L1070 255 L1074 392 L1068 393Z',p.paper)
  for(const [x,w] of [[635,66],[755,67],[839,57],[945,50],[1008,42],[1088,33],[1141,31],[1191,29],[1238,28],[1283,26],[1320,26],[1360,22],[1401,21]]){
    const y=275+.046*(x-715),h=65-.061*(x-715)
    const d='M'+x+' '+(y+11)+' q0 -11 9 -10 l'+(w-18)+' 2 q9 0 9 10 v'+(h-14)+' l'+(-w)+' 2Z'
    railcar(d,p.paper)
    railcar('M'+(x+6)+' '+(y+8)+' l'+(w-14)+' 2 v'+(h*.42)+' l'+(14-w)+' -1Z',p.light)
  }
  const engine=svg('g',{},train)
  const body=(d,c)=>put(engine,d,c)
  body('M316 158 L404 158 L414 226 L307 201Z M441 192 Q472 138 524 179 L531 221Z',p.paper)
  body('M312 150 Q359 143 403 150 L406 169 L311 164Z',p.ink)
  body('M109 461 Q24 269 175 190 C269 134 508 157 621 204 Q652 215 652 253 L676 398 L185 501Z',p.paper)
  body('M112 429 Q5 268 215 179 Q279 157 352 165 L591 207 Q292 198 248 334 L234 465Z',p.steel)
  body('M90 361 C62 235 214 159 293 174 Q167 207 144 351Z',p.ink)
  body('M105 417 Q33 335 128 257 Q214 187 306 266 Q352 308 331 428 Q312 484 141 488Z',p.accent)
  body('M183 243 C214 183 362 170 511 194 L629 213 Q297 195 278 271Z',p.ink)
  body('M317 280 Q391 212 602 225 L636 230 L641 270Z',p.steel)
  body('M333 281 Q377 242 423 241 L410 275Z M435 239 Q477 225 507 231 L508 273 L428 274Z M522 229 L579 233 L586 270 L527 271Z M591 233 L628 238 L633 267 L600 269Z',p.paper)
  body('M320 299 L644 283 L655 341 L300 393Z',p.accent)
  body('M249 345 L624 297 L662 314 L264 380Z M298 389 L655 333 L656 342 L295 409Z',p.ink)
  body('M138 469 L272 434 L661 354 L670 381 L258 474 L155 488Z',p.steel)
  body('M100 388 Q149 419 242 416 L170 499 L89 516 Q100 466 100 388Z',p.paper)
  body('M101 412 Q159 441 241 427 L215 452 Q125 463 103 441Z',p.ink)
  body('M99 462 Q177 479 250 442 L183 509 L80 544Z',p.accent)
  body('M106 479 L111 480 L99 519 L90 524Z M127 478 L133 478 L120 511 L113 515Z M148 474 L156 473 L144 501 L136 504Z M170 467 L178 466 L165 494 L157 498Z',p.paper)
  body('M99 342 Q128 290 215 295 Q256 298 340 333 Q221 312 211 335 L151 373Z',p.ink)
  svg('ellipse',{cx:155,cy:335,rx:54,ry:58,fill:p.paper},engine)
  svg('ellipse',{cx:151,cy:333,rx:41,ry:44,fill:p.light},engine)
  svg('ellipse',{cx:142,cy:329,rx:30,ry:34,fill:p.ink},engine)
  const light=body('M142 297 L142 363 L-850 578 L-860 152Z',p.ink)
  const frame=put(art,'',p.light)
  to.style.zIndex='2'
  let w=1,h=1,s=1,last=0
  function ease(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  function seek(t){
    last=t
    from.inert=t>=.53;to.inert=t<.53
    from.style.opacity=t<.991?'1':'0'
    to.style.opacity=t>.508?'1':'0'
    art.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){to.style.clipPath='none';return}
    const lo=540-w/(2*s),hi=1080-lo,top=300-h/(2*s),bottom=600-top
    const arrive=ease(t,.014,.512),leave=ease(t,.477,.964)
    const d=(bottom+97)*(1-ease(t,0,.341))
    place(horizon,'translate(0 '+d+')')
    moon.setAttribute('cy',231+53*(1-arrive))
    bank.setAttribute('d','M'+(lo-2)+' 574 Q618 411 '+(hi+2)+' 339 V'+(bottom+15)+' H'+(lo-2)+'Z')
    track.setAttribute('d','M'+(lo-2)+' 580 Q647 412 '+(hi+2)+' 348 Q545 446 '+(lo-2)+' 609Z')
    ties.forEach((g,i)=>{
      const u=((i+1-4.8*t)%13+13)%13/13
      const x=lo+(hi-lo)*(1-u*u)
      const y=356+222*u*u
      const depth=Math.max(111,bottom-y+34)
      g.setAttribute('d','M'+x+' '+y+' l'+(.007*depth*(93+29*u))+' '+depth+' h'+(-u*depth*.265)+'Z')
    })
    const zoom=.13+.87*arrive+1.48*leave
    const x=hi*(1-arrive)-13*arrive-(hi+994)*leave
    const y=246*(1-arrive)-445*leave
    place(train,'translate('+x+' '+y+') scale('+zoom+')')
    place(plume,'translate('+(-71+63*arrive+104*t)+' 0)')
    steam.forEach((g,i)=>place(g,'translate(0 '+(Math.sin(13*t+i)*7)+')'))
    hubs.forEach((g,i)=>place(g,'rotate('+(-803*t-13*i)+')'))
    light.setAttribute('opacity',.8*ease(t,.267,.441)*(1-ease(t,.529,.635)))
    // Lock onto the first full passenger window before its frame passes the lens.
    const windowPath=(u,X,Y)=>{
      const lock=ease(t,.55,.813)
      const cx=(788*zoom+x)*(1-lock)+540*lock
      const cy=(310*zoom+y)*(1-lock)+300*lock
      const open=ease(t,.508,.555)
      const rx=31*zoom*open+(hi-lo)*.62*u,ry=29*zoom*open+(bottom-top)*.62*u
      const e=(a,b)=>X(cx+a*rx)+' '+Y(cy+b*ry)+' '
      return 'M'+e(-1,1)+'L'+e(-1,-.64)+'Q'+e(-1,-1.07)+e(-.7,-1)+'L'+e(.7,-.94)+'Q'+e(1,-.94)+e(1,-.62)+'L'+e(1,.95)+'Z'
    }
    const progress=ease(t,.535,.991)
    frame.setAttribute('opacity',ease(t,.48,.536))
    frame.setAttribute('d',windowPath(ease(t,.507,.942),v=>v,v=>v))
    to.style.clipPath='path("'+windowPath(progress,v=>(v-lo)*s,v=>(v-top)*s)+'")'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w/1080,h/600)
    art.setAttribute('viewBox',[540-w/(2*s),300-h/(2*s),w/s,h/s].join(' '))
    seek(last)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
