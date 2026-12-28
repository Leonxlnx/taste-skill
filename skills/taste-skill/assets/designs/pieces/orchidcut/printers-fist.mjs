export const meta = {
  id:'printers-fist', title:'The printer’s fist', kind:'transition',
  tags:['publisher','woodcut','manicule','index','press'],
  use:'Point to a new chapter with a carved marginal hand and a punch of red ink.',
  interaction:'A lace cuff pulls the sheet across. The index finger depresses a rosette and the new page springs out past the fingertip.',
  ratio:1.64,defaults:{paper:'#fff4d8',ink:'#201916',accent:'#ea392b',duration:1530}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .fist{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const art=svg('svg',{class:'fist','aria-hidden':true},root)
  const set=(el,d)=>el.setAttribute('d',d)
  const pose=(el,tr)=>el.setAttribute('transform',tr)
  const shape=(g,d,fill=p.ink)=>svg('path',{d,fill},g)
  const block=svg('g',{},art)
  const sheet=shape(block,'',p.paper)
  const hand=svg('g',{},block)
  const cuff=svg('g',{},block)
  const coat=shape(cuff,'')
  const pinstripes=Array.from({length:11},()=>shape(cuff,'',p.paper))
  shape(cuff,'M157 197 Q169 156 194 171 Q244 211 260 400 Q274 493 231 506 C191 500 141 249 157 197Z',p.paper)
  shape(cuff,'M168 194 Q176 168 190 185 Q234 242 250 411 Q251 467 234 488 Q190 453 168 194Z')
  // Outer relief, thumb crossing the palm and three curled fingers.
  shape(hand,'M184 246 Q260 245 348 197 Q418 139 526 176 L625 172 Q702 163 763 180 C807 191 797 234 765 242 L586 262 Q616 313 571 330 Q593 369 548 393 Q552 428 505 437 L428 439 C371 450 303 398 218 420Z')
  shape(hand,'M188 258 Q274 255 355 207 C412 160 476 173 522 187 Q578 185 625 184 Q715 172 756 190 C790 197 790 225 757 228 L565 247 Q587 269 569 279 C541 298 506 265 460 288 C432 303 441 343 403 359 Q447 344 454 307 Q459 326 469 329 Q455 351 470 364 Q451 387 473 414 Q415 430 363 402 Q306 377 220 395Z',p.paper)
  shape(hand,'M520 201 Q572 192 636 192 L551 202Z M726 194 Q697 207 727 218 Q683 215 705 193Z M663 232 L559 244 L576 228Z M497 213 Q493 240 514 245 Q484 248 497 213Z M522 215 Q512 231 528 242 Q504 236 522 215Z')
  shape(hand,'M577 285 Q596 319 539 321 L490 320 Q457 315 473 296 Q501 283 541 294 Q568 298 577 285Z M565 330 C582 363 543 379 507 374 Q461 373 474 340 Q490 330 520 335 Q545 338 565 330Z M536 386 C538 423 500 433 482 406 Q464 382 496 386Z',p.paper)
  shape(hand,'M534 299 Q561 303 563 297 Q561 313 534 299Z M513 344 Q552 351 555 339 Q547 361 513 344Z M512 396 L528 393 Q521 403 512 396Z M340 249 Q390 185 456 205 Q397 204 340 249Z M327 263 Q434 225 467 259 Q418 238 327 263Z M310 372 C376 372 367 393 418 387 Q372 401 310 372Z')
  for(let i=0;i<11;i++){
    const x=234+12*i,y=294+3*i
    shape(hand,'M'+x+' '+y+' q14 41 45 63 q-29 -11 -45 -63Z')
  }
  for(let i=0;i<7;i++){
    const x=409+i*7
    shape(hand,'M'+x+' '+(414-i*.46)+' l'+(23-i*1.7)+' -43 l'+(-17+i*1.7)+' 43Z')
  }
  shape(cuff,'M181 219 Q210 179 221 204 Q261 221 256 261 Q286 278 271 310 Q304 334 286 359 Q314 388 297 403 Q312 446 255 473 Q243 448 237 405 Q221 289 181 219Z',p.ink)
  shape(cuff,'M196 219 Q213 195 223 218 Q252 238 244 264 Q276 287 261 312 Q292 335 273 362 Q302 388 284 405 Q305 425 262 457 Q244 414 245 389 Q232 292 196 219Z',p.paper)
  for(let i=0;i<8;i++){
    const x=210+8*i,y=222+28*i
    shape(cuff,'M'+x+' '+y+'q30 10 5 19q13 -9 -5 -19Z')
  }
  // The leading rosette compresses beneath the fingertip.
  const stamp=svg('g',{},art)
  const star=shape(stamp,'',p.accent)
  const ring=svg('circle',{r:39,stroke:p.paper,'stroke-width':5,fill:'none'},stamp)
  const burst=Array.from({length:9},(_,i)=>shape(art,'',i%3===0?p.ink:p.accent))
  const pull=shape(art,'',p.accent)
  let w=1,h=1,s=1,current=0
  function ease(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  function seek(t){
    current=t
    from.inert=t>=.52;to.inert=t<.52
    from.style.opacity=t<.85?'1':'0'
    to.style.opacity=t<=.506?'0':'1'
    art.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){to.style.clipPath='none';return}
    const left=500-w/(2*s),right=1000-left,top=300-h/(2*s),bottom=600-top
    const inking=ease(t,.005,.354)
    const press=ease(t,.354,.506)-ease(t,.51,.622)
    const release=ease(t,.54,.994)
    const x=(left-821)*(1-inking)+press*55+(left-915)*release
    pose(block,'translate('+x+' 0)')
    set(sheet,'M'+(left-75)+' '+(top-2)+'H386 C323 80 668 144 527 349 C416 495 537 511 435 '+(bottom+2)+' H'+(left-75)+'Z')
    set(coat,'M'+(left-76)+' 133 L183 166 Q238 293 241 500 L'+(left-76)+' 561Z')
    pinstripes.forEach((g,i)=>set(g,'M'+(left-77)+' '+(155+i*37)+' L'+(158+i*6)+' '+(188+i*28)+' L'+(157+i*6)+' '+(197+i*28)+' L'+(left-77)+' '+(171+i*37)+'Z'))
    const stampIn=ease(t,.243,.425)
    const grow=stampIn*(1-ease(t,.496,.657))
    const spin=-34*(1-stampIn)+98*ease(t,.489,.677)
    pose(stamp,'translate('+(895+press*8)+' 201) rotate('+spin+') scale('+(grow*(1-.39*press))+' '+(grow*(1+.175*press))+')')
    let d=''
    for(let i=0;i<28;i++){
      const a=i*Math.PI/14,r=i%2?70:98
      d+=(i?'L':'M')+r*Math.cos(a)+' '+r*Math.sin(a)
    }
    set(star,d+'Z')
    ring.setAttribute('r',39+press*9)
    burst.forEach((g,i)=>{
      const u=ease(t,.428+.004*i,.673+.008*i)
      const length=75*Math.sin(Math.PI*u),r=106+u*110
      pose(g,'translate(889 201) rotate('+(104+29*i)+')')
      set(g,'M'+r+' 0 l'+length+' -9 l0 18Z')
    })
    // The change of page starts where the finger drives the sort into the paper.
    const slide=ease(t,.506,.851)
    const lead=right+220-(right-left+640)*slide
    const edge=(X,Y,P)=>'M'+X(lead+181)+' '+Y(top-5)+' Q'+X(lead+159)+' '+Y(123)+' '+X(lead)+' '+Y(202)+' C'+X(lead+256)+' '+Y(227)+' '+X(lead+122)+' '+Y(430)+' '+X(lead+273)+' '+Y(bottom+5)+' H'+X(right+600)+' V'+Y(top-5)+' Z'
    set(pull,edge(v=>v,v=>v))
    art.style.zIndex='1'
    to.style.zIndex='2'
    to.style.clipPath='path("'+edge(v=>(v-left+70*Math.sin(slide*Math.PI))*s,v=>(v-top)*s)+'")'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w/1040,h/600)
    art.setAttribute('viewBox',[500-w/(2*s),300-h/(2*s),w/s,h/s].join(' '))
    seek(current)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
