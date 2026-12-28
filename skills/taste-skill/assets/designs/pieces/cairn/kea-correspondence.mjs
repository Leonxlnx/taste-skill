export const meta={
  id:'kea-correspondence',title:'Kea correspondence',kind:'component',ratio:1.55,
  tags:['kea','ornithology','poetry','linocut','paper'],
  use:'Pass short pieces of nature writing between a reader and an illustrated alpine parrot. Each slip holds a separate observation.',
  interaction:'Pull a slip from the bill, click it or use the arrow keys to read another.',
  defaults:{font:'Newsreader, Georgia, serif',paper:'#f4a081',ink:'#142e27',accent:'#fff2a1',plumage:'#878f3a',name:'Kea',
    slips:['At lunch the small thief takes just the corner of my map.','A neat green coat, until the wind gets under it.','He tries the zip. I hold the other end of the tent.'],duration:1250}
}
export function mount(root,p,api){
  api.css(`
    .name{position:absolute;left:5%;top:5%;max-width:51%;overflow:hidden;white-space:nowrap;line-height:1.2;font-size:min(25cqw,38cqh);letter-spacing:-.08em}
    .bird,.bill{position:absolute;inset:0;pointer-events:none}
    .slip{position:absolute;border:0;background:var(--accent);color:var(--ink);padding:0;clip-path:polygon(0 1%,5% 0,31% .7%,49% 0,78% .5%,100% 0,99.9% 9%,99% 14%,99.8% 17%,99% 24%,100% 34%,99.6% 52%,100% 66%,99% 72%,99.6% 79%,98.8% 91%,99.8% 99.7%,74% 99.3%,51% 100%,0 99%);cursor:grab;touch-action:pan-y;text-align:left;user-select:none;container-type:size}
    .slip:active{cursor:grabbing}
    .slip:focus-visible{outline:none;box-shadow:inset 0 0 0 3px var(--ink)}
    .words{position:absolute;inset:16% 19% 23% 10%;line-height:1.07;letter-spacing:-.033em;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;-webkit-line-clamp:3}
    .slip svg{position:absolute;left:10%;bottom:10%;height:8%;width:auto}
    @container(aspect-ratio < 1/1){
      .name{font-size:min(25cqw,21cqh);max-width:70%}
      .words{inset:27% 10% 18% 10%}
    }
  `)
  const slips=Array.isArray(p.slips)&&p.slips.length?p.slips.map(String):meta.defaults.slips
  const name=api.el('div',{class:'name'},root,p.name)
  const bird=api.svg('svg',{class:'bird',width:'100%',height:'100%',role:'img','aria-label':'Olive alpine parrot holding a scrap of paper in its hooked bill'},root)
  const card=api.el('button',{class:'slip',type:'button'},root)
  const words=api.el('span',{class:'words'},card)
  const arrow=api.svg('svg',{viewBox:'0 0 54 14','aria-hidden':true},card)
  api.svg('path',{d:'M1 7H52M44 1L52 7L44 13',stroke:'currentColor',fill:'none','stroke-width':1.8},arrow)
  const bill=api.svg('svg',{class:'bill',width:'100%',height:'100%','aria-hidden':true},root)
  const green=p.plumage,black=p.ink,light=p.accent,blue='#43605a',chartreuse='#c0c855'
  const group=(parent,attrs={})=>api.svg('g',attrs,parent)
  const path=(g,d,fill,attrs={})=>api.svg('path',{d,fill,...attrs},g)
  const circle=(g,cx,cy,r,fill)=>api.svg('circle',{cx,cy,r,fill},g)
  const base=group(bird),head=group(base),top=group(bill)
  const outline='M470 230Q501 134 574 99Q619 75 679 82Q776 88 832 167Q884 246 970 299Q1130 370 1400 490L1800 1380L-190 1380Q121 798 385 625Q501 493 493 406Q493 341 482 304Z'
  const clip=api.svg('clipPath',{id:'kea-mantle'},api.svg('defs',{},bird))
  path(clip,outline,black)
  path(head,outline,black)
  const feathers=group(head,{'clip-path':'url(#kea-mantle)'})
  // Slender olive feathers over the crown become broad dark scallops down the wing.
  let seed=68
  const rng=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
  const fields=new Map()
  function blade(x,y,w,h,angle,fill){
    const sn=Math.sin(angle),cs=Math.cos(angle)
    function q(u,v){return Math.round(x+u*w*cs-v*h*sn)+' '+Math.round(y+u*w*sn+v*h*cs)+' '}
    const body='M'+q(-.62,0)+'Q'+q(-.65,.91)+q(0,1)+'Q'+q(.59,.89)+q(.62,.03)+'L'+q(0,-.45)+'Z'
    const edge='M'+q(-.55,.29)+'Q'+q(-.36,.98)+q(.18,.92)+'Q'+q(-.52,1.02)+q(-.55,.29)
    const cut='M'+q(-.11,.05)+'L'+q(.04,.77)+q(.01,.29)+'Z M'+q(-.17,.43)+'L'+q(-.09,.67)+q(-.34,.42)+'Z'
    return[body,edge,cut,fill]
  }
  for(let j=17;j>=0;j--){
    let str='',edges='',cuts=''
    fields.clear()
    const y=30+j*42,step=34+j*2.7
    for(let i=-6;i<25;i++){
      const x=421+(i+(j%2)*.5)*step+(rng()-.5)*8
      let col=x>840&&y>310?blue:y<260?(rng()>.72?chartreuse:green):rng()>.83?blue:green
      if(y>500&&x>680)col=rng()>.78?green:blue
      const dir=-.83+.8*Math.cos((x-465)/249)+.29*Math.sin(y*.007)
      const [d,edge,cut]=blade(x,y,step*(.98+rng()*.18),step*(1.9+rng()*.57),dir,col)
      fields.set(col,(fields.get(col)||'')+d)
      str+=d;edges+=edge;cuts+=cut
    }
    path(feathers,str,black,{stroke:black,'stroke-width':8})
    for(const [color,d] of fields)path(feathers,d,color)
    path(feathers,edges,light,{opacity:.58});path(feathers,cuts,black,{opacity:.78})
  }
  path(feathers,'M652 887C631 605 788 343 1058 382L1710 618L1510 1440H571Z',black)
  for(let j=6;j>=0;j--){
    const y=389+j*70
    let d='',cuts='',edges=''
    for(let i=0;i<8;i++){
      const x=716+i*71-Math.min(j,3)*35+y*.18
      const f=blade(x,y+15*(i-2)**2,72,184,-.84+rng()*.25)
      d+=f[0];edges+=f[1];cuts+=f[2]
    }
    path(feathers,d,j%2?blue:green,{stroke:black,'stroke-width':6})
    path(feathers,edges,chartreuse);path(feathers,cuts,black)
  }
  path(feathers,'M474 263Q487 153 580 114L546 139L579 134L534 162L546 162L515 198L542 192L510 230L540 224L495 279Z',chartreuse)
  path(feathers,'M491 317Q558 282 562 231Q583 260 640 256L602 269L629 274L587 282L602 289L557 299L569 310L521 315L540 330L488 364Z',black)
  path(head,'M481 247C523 229 561 140 675 161Q637 163 618 178L650 176L625 191Q596 240 497 267Z',green)
  path(head,'M530 220Q562 164 627 181L602 184Q636 203 610 230L627 229Q595 247 556 231L536 248Z',black)
  circle(head,584,208,34,'#c8be74')
  circle(head,584,208,28,black)
  const eye=group(head)
  circle(eye,584,208,25,'#724630')
  circle(eye,582,209,21,'#101c19')
  circle(eye,573,198,5.6,'#fffdf2')
  circle(eye,583,199,2.1,light)
  path(head,'M548 200Q572 147 627 190Q589 169 548 200Z',black)
  path(head,'M438 313Q523 360 537 263L516 250L442 273Z',black)
  path(head,'M456 314Q490 326 508 310Q491 339 456 314Z',blue)
  path(top,'M517 220Q394 197 392 310Q394 345 415 366Q407 326 448 305Q505 285 530 251Q536 230 517 220Z',black)
  path(top,'M512 223C455 210 395 247 398 316Q406 270 469 263Q515 267 512 223Z',blue)
  path(top,'M403 277Q431 222 487 225Q426 236 403 277Z',light,{opacity:.76})
  path(top,'M510 216Q525 212 535 228L523 252L516 241L485 248Q472 219 510 216Z','#aaa575')
  path(top,'M489 235Q493 223 509 228Q513 236 489 235Z',black)
  path(top,'M425 296Q441 282 471 278Q443 287 425 296Z',green)
  let w=0,h=0,pos=0,active=-1,drag=null
  const wrap=i=>(i%slips.length+slips.length)%slips.length
  function pose(value,pull=0){
    pos=value
    const index=wrap(Math.round(value)),t=value-Math.round(value)
    const dip=Math.pow(Math.sin(Math.PI*t),2)
    if(index!==active){
      active=index
      const text=slips[index]
      words.textContent=text
      const dense=text.length>68
      words.style.fontSize=dense?'min(6.6cqw,13cqh)':'min(8.25cqw,18cqh)'
      words.style.webkitLineClamp=dense?'4':'3'
      card.setAttribute('aria-label',text+' Next slip')
      card.title=text
    }
    if(!w||!h)return
    const tall=w<h
    const size=tall?Math.min(w/636,h/802):Math.min(w/875,h/537)
    const x=(tall?.265:.447)*w+size*(dip*27+pull*20)
    const y=(tall?.52:.497)*h+size*(dip*35+pull*14)
    const theta=-5*dip-3*pull
    const tr='translate('+x+' '+y+') scale('+size+') rotate('+theta+') translate(-427 -312)'
    base.setAttribute('transform',tr);top.setAttribute('transform',tr)
    eye.setAttribute('transform','translate('+(-2*dip)+' '+(2*dip)+')')
    const cw=tall?Math.min(.764*w,.77*h):Math.min(.41*w,.759*h)
    const ch=cw*.57
    const fx=tall?.19:.955
    Object.assign(card.style,{left:x-cw*fx+'px',top:y-ch*.085+'px',width:cw+'px',height:ch+'px',transformOrigin:fx*100+'% 8.5%',
      transform:'rotate('+((tall?9:-9)+theta+dip*7+pull*9)+'deg) scale('+(1-.14*dip)+')'})
    words.style.opacity=1-.93*dip**8
    words.style.transform='translateY('+(-t*16)+'%)'
  }
  function next(target){
    const start=pos
    api.tween(p.duration*.68,t=>pose(start+(target-start)*(.5-.5*Math.cos(t*Math.PI))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:wrap(target)},bubbles:true,composed:true}))
  }
  api.on(card,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,from:Math.round(pos)}
    card.setPointerCapture(e.pointerId)
  })
  api.on(card,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    pose(drag.from,Math.max(-1,Math.min(1,(e.clientX-drag.x)/(w*.25||1))))
  })
  api.on(card,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const target=drag.from+(e.clientX-drag.x>w*.05?-1:1)
    drag=null;next(target)
  })
  api.on(card,'lostpointercapture',()=>{if(drag){pose(drag.from);drag=null}})
  api.on(card,'click',e=>{if(!e.detail)next(Math.round(pos)+1)})
  api.on(card,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();next(Math.round(pos)+(e.key==='ArrowRight'?1:-1))
  })
  api.resize((width,height)=>{
    w=width;h=height
    name.style.fontSize=String(p.name).length>3?'min('+Math.max(3,83/String(p.name).length)+'cqw,30cqh)':''
    pose(pos)
  })
  const seek=t=>pose(.5-.5*Math.cos(t*Math.PI))
  return{seek,play(){api.tween(p.duration,seek)}}
}
