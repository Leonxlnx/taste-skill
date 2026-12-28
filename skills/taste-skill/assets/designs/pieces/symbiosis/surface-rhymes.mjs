export const meta={
  id:'surface-rhymes',title:'Surface rhymes',kind:'component',ratio:1.55,
  tags:['typography','juxtaposition','textures','photography'],
  use:'Pair stripes with the edges of a book, petals with wool and a spotted coat with beads of water.',
  interaction:'Press the cut ampersand to exchange the surfaces. Follow the caption or use the arrow keys to browse other pairs.',
  defaults:{paper:'#160f0c',ink:'#ffeed8',accent:'#ff8559',font:'Bodoni Moda, Georgia, serif',
    images:['@wild/5','@material/3','@garden/3','@material/0','@wild/8','@material/7'],
    names:['Zebra','Paper','Peony','Wool','Rosettes','Rain'],duration:2300}
}

export function mount(root,p,api){
  api.css(`
    .essay,.page,.picture,.screen{position:absolute;inset:0;pointer-events:none;overflow:hidden}
    .page{background:var(--paper)}
    .screen{background:linear-gradient(to right,#11080b63,transparent 71%),linear-gradient(to top,#180c0dc9,transparent 23%)}
    .page img{position:absolute;object-fit:cover}
    .amp{position:absolute;width:480px;height:580px;transform-origin:50% 50%;background:var(--paper);clip-path:path(evenodd,"M411 338C387 390 362 427 338 455C359 480 383 493 406 493C437 493 455 470 461 445L474 450C462 511 431 554 380 554C339 554 300 532 279 512C235 544 199 564 136 564C60 564 4 514 4 436C4 348 71 294 147 255C116 202 103 170 103 128C103 53 161 7 232 7C300 7 336 50 336 98C336 159 293 197 221 235C252 297 290 383 328 441C378 380 390 328 383 311C378 297 364 293 337 293L337 281L469 281L469 293C444 294 428 301 411 338ZM210 217C263 187 292 160 292 100C292 56 270 24 233 24C192 24 172 59 172 94C172 128 191 181 210 217ZM156 272C117 305 88 346 88 406C88 472 127 528 192 528C218 528 247 515 266 500C222 435 194 347 156 272Z")}
    .amp img{inset:0;width:100%;height:100%;object-position:center}
    .swap,.read{position:absolute;background:transparent;border:0;padding:0;cursor:pointer}
    .swap{inset:0;width:100%;height:100%;display:block}
    .swap:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .read{display:flex;align-items:center;gap:.45em;left:5.7%;bottom:5.4%;max-width:89%;line-height:1.24;font-size:min(3cqw,5.25cqh);letter-spacing:-.04em}
    .read span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
    .read i{color:var(--accent);font-style:italic}
    .read svg{width:1.67em;height:.7em;color:var(--accent);flex:none;margin-left:.24em;transition:transform .35s}
    .read:hover svg{transform:translateX(.27em)}
    @container(aspect-ratio < 1){.read{font-size:6cqw}.screen{background:linear-gradient(to top,#130a09de,transparent 42%)}}
  `)
  const essay=api.el('div',{class:'essay','aria-hidden':true},root)
  const swap=api.el('button',{class:'swap',type:'button','aria-label':'Exchange surfaces'},root)
  const read=api.el('button',{class:'read',type:'button','aria-label':'Browse the next pair'},root)
  const first=api.el('span',{},read)
  api.el('i',{},read,'on')
  const last=api.el('span',{},read)
  const arrow=api.svg('svg',{viewBox:'0 0 64 24','aria-hidden':true},read)
  api.svg('path',{d:'M1 12H60M46 2Q54 10 62 12Q54 14 46 22',fill:'none',stroke:'currentColor','stroke-width':1.6},arrow)
  const labels=meta.defaults.names.map((name,i)=>String(p.names[i]??name))
  const crops=[[1.25,.757,.304],[1.5,.57,.53],[.667,.48,.42],[1.5,.49,.5],[1.5,.49,.4],[1.5,.48,.49]]
  const src=i=>p.images[i%p.images.length]
  let w=1,h=1,current=0,from=0,to=0,f=1
  const pages=Array.from({length:2},()=>{
    const page=api.el('div',{class:'page'},essay)
    const photo=api.el('img',{alt:''},api.el('div',{class:'picture'},page))
    api.el('div',{class:'screen'},page)
    const mark=api.el('div',{class:'amp'},page)
    const inset=api.el('img',{alt:''},mark)
    return {page,photo,mark,inset,id:-1}
  })
  function arrange({page,photo,mark,inset},id,amount,enter){
    const tall=w<h
    const [ratio,u,v]=crops[id]
    const open=amount===1?0:1-amount
    const W=Math.max(w,h*ratio)*(1.08+open*.135),H=W/ratio
    const x=Math.max(w-W,Math.min(0,w*(tall?.58:.737)-u*W))
    const y=Math.max(h-H,Math.min(0,h*(tall?.27:.42)-v*H))
    Object.assign(photo.style,{width:W+'px',height:H+'px',left:x+'px',top:y+'px',filter:id===0?'brightness(1.63)':'none'})
    const scale=Math.min(w*(tall?.645:.466)/480,h*(tall?.56:.722)/580)
    Object.assign(mark.style,{left:w*(tall?.367:.284)-240+'px',top:h*(tall?.557:.437)-290+'px',
      transform:'rotate('+open*(enter?-15:12)+'deg) scale('+scale*(1+.2*open)+')'})
    inset.style.transform='scale(1.18) translateY('+(enter?-1:1)*open*5+'%)'
    page.style.visibility=!enter&&amount===0?'hidden':'visible'
  }
  function show(a,b,v){
    from=a;to=b;f=v
    const smooth=x=>x*x*(3-2*x)
    const s=smooth(v),k=1-s
    pages.forEach((g,i)=>{
      const id=i?b:a
      if(g.id!==id){
        g.id=id
        if(src(id))g.photo.src=src(id)
        if(src(id^1))g.inset.src=src(id^1)
      }
      arrange(g,id,i?s:k,i)
    })
    // The change of photographic stock travels up the diagonal of the glyph.
    const pos=-38+176*s
    pages[1].page.style.clipPath='polygon(0 0,'+pos+'% 0,'+(pos-38)+'% 100%,0 100%)'
    const id=s>.29?b:a
    first.textContent=labels[id^1];last.textContent=labels[id]
    swap.setAttribute('aria-label','Exchange '+labels[id^1]+' and '+labels[id])
    read.setAttribute('aria-label',labels[id^1]+' on '+labels[id]+'. Next pair')
    read.style.transform='translateY('+Math.sin(s*Math.PI)*.34+'em)'
  }
  function choose(id){
    const start=f>.38?to:from
    current=id
    api.tween(Math.min(p.duration,1350),t=>show(start,id,t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:id},bubbles:true,composed:true}))
  }
  function step(sign){choose((current+2*sign+6)%6)}
  api.on(swap,'click',()=>choose(current^1))
  api.on(read,'click',()=>step(1))
  api.on(root,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(e.key==='ArrowRight'?1:-1)
    else choose(current^1)
  })
  api.resize((W,H)=>{w=W;h=H;show(from,to,f)})
  function seek(t){current=t<.5?0:2;show(0,2,t)}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
