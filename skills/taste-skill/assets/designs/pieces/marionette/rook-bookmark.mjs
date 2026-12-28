export const meta={
  id:'rook-bookmark',title:'Rook bookmark',kind:'component',
  tags:['publishing','linocut','bird','favorite'],
  use:'Let readers keep an issue in their library with a pull on the journal’s ribbon.',
  interaction:'Pull the ribbon down, click the cover, or use Enter to save. Repeat to release it.',
  ratio:1.75,defaults:{paper:'#b4bff2',ink:'#11121b',accent:'#eb341c',font:'Newsreader, Georgia, serif',masthead:['Rook','Review'],actions:['Save issue','Issue saved'],duration:1100}
}

export function mount(root,p,api){
  api.css(`
  .keeper{position:absolute;inset:0;border:0;padding:0;display:block;width:100%;height:100%;background:var(--paper);color:var(--ink);cursor:pointer;touch-action:pan-y;user-select:none}
  .keeper svg{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
  .keeper:focus-visible{outline:3px solid var(--ink);outline-offset:-6px}
  .tab{cursor:grab;touch-action:none}.tab:active{cursor:grabbing}
  `)
  const cover=api.el('button',{class:'keeper',type:'button'},root)
  const svg=api.svg('svg',{'aria-hidden':'true'},cover)
  const ink='var(--ink)',paper='var(--paper)'
  const group=g=>api.svg('g',{},g),cut=(g,d,fill=ink)=>api.svg('path',{d,fill},g)
  const bird=group(svg),head=group(bird),body=group(bird)
  cut(head,'M98 294 Q119 245 133 189 C140 113 200 52 296 52 Q362 52 401 111 L421 158 Q388 184 373 219 Q350 277 381 322 L325 281 L302 319 L152 339Z')
  const tab=api.svg('g',{class:'tab'},head)
  const strip=cut(tab,'','var(--accent)')
  cut(tab,'M0 0 H58 V28 L0 56Z',ink).setAttribute('opacity','.18')
  api.svg('ellipse',{cx:29,cy:28,rx:5,ry:7,fill:paper},tab)
  cut(head,'M376 96 C449 111 515 136 551 185 L543 179 C541 171 478 167 413 156 L380 157Z')
  const jaw=cut(head,'M354 157 Q417 158 505 181 Q453 191 398 191 L365 224Z')
  cut(head,'M375 147 L445 151 L381 151Z M402 127 Q417 124 429 134 Q413 132 402 127Z',paper)
  cut(head,'M268 111 Q298 83 339 103 L361 105 Q338 107 327 122 Q303 142 268 111Z',paper)
  api.svg('circle',{cx:305,cy:110,r:16,fill:ink},head)
  api.svg('circle',{cx:312,cy:103,r:3.8,fill:paper},head)
  cut(head,'M163 187 Q174 111 247 83 Q192 116 163 187Z M168 206 Q188 144 223 122 Q184 166 168 206Z M310 176 L282 243 L301 184Z M328 178 L311 231 L319 187Z M338 194 L334 222 L331 205Z',paper)
  cut(body,'M-1320 2120 L-142 640 Q-31 390 121 239 Q152 211 192 193 L226 271 L264 226 L297 264 L341 225 L372 275 L356 270 Q407 345 378 436 Q370 496 291 639 L-720 2120Z')
  cut(body,'M-61 541 C49 391 140 272 245 292 C349 312 226 516 110 648 H-111Z')
  cut(body,'M-41 520 C58 383 175 254 246 302 Q268 316 262 358 Q257 327 240 319 C195 293 100 367 -41 520Z M122 578 Q241 392 242 345 Q249 414 122 578Z M45 573 Q198 386 219 342 Q206 407 45 573Z M-21 568 Q155 375 198 343 Q166 396 -21 568Z M-16 499 Q90 377 148 359Z',paper)
  for(let i=0;i<5;i++){
    const x=283+i*13,y=345+i*6
    cut(body,'M'+x+' '+y+'q14 27 -12 66q17 -38 12 -66Z',paper)
  }
  const type=group(svg),act=group(type)
  const mast=p.masthead?.length?p.masthead:meta.defaults.masthead
  function letter(g,t,y,size,width,attrs={}){
    const s=String(t)
    return api.svg('text',{x:0,y,fill:ink,'font-size':Math.min(size,width/Math.max(1,s.length*.49)),'letter-spacing':'-.065em',...attrs},g,s)
  }
  letter(type,mast[0],95,115,346)
  letter(type,mast[1]||'',185,115,346)
  const words=p.actions?.length>=2?p.actions:meta.defaults.actions
  const lines=words.slice(0,2).map(s=>letter(act,s,22,23,169,{'font-family':'Manrope, sans-serif','font-weight':650,'letter-spacing':'-.03em'}))
  cut(act,'M0 36H213V38H0Z')
  const tick=api.svg('path',{fill:'none',stroke:ink,'stroke-width':2.5,'stroke-linejoin':'round'},act)
  act.setAttribute('transform','translate(5 235)')
  const trans=(g,a)=>g.setAttribute('transform',a)
  let current=0,saved=false,pull=null
  api.resize((w,h)=>{
    const tall=w/h<.94,W=tall?595:960,H=Math.max(1,h)*W/Math.max(1,w)
    const span=tall?925:550,y=(H-span)/2
    svg.setAttribute('viewBox','0 0 '+W+' '+H)
    const fit=Math.min(1,H/span),k=(W-W*fit)/2
    trans(bird,'translate('+(tall?k:k-28)+' '+(Math.max(y,0)+(tall?316:0)*fit)+') scale('+fit+')')
    trans(type,'translate('+(k+(tall?135:562)*fit)+' '+(Math.max(y,0)+(tall?22:142)*fit)+') scale('+fit+')')
  })
  function render(t){
    current=t
    const a=Math.sin(Math.PI*t),end=133+169*t
    trans(head,'rotate('+(-6*a+2*t)+' 301 214)')
    trans(jaw,'rotate('+(5*a)+' 370 176)')
    trans(tab,'translate(467 161) rotate('+(8*a-4*(1-t))+' 29 0)')
    strip.setAttribute('d','M0 0H58V'+end+'L29 '+(end-23)+'L0 '+end+'Z')
    const mix=Math.min(1,Math.max(0,2.4*t-.7))
    lines.forEach((v,i)=>{v.setAttribute('opacity',i?mix:1-mix);trans(v,'translate(0 '+((mix-i)*25)+')')})
    tick.setAttribute('d','M'+(190-2*t)+' '+(14-1*t)+'L'+(209-12*t)+' '+(14+7*t)+' M'+(199.5-2.5*t)+' '+(4.5+16.5*t)+'L'+(199.5+13*t)+' '+(23.5-18*t))
  }
  function mark(value,notify){
    const changed=saved!==value
    saved=value
    cover.setAttribute('aria-pressed',String(saved))
    cover.setAttribute('aria-label',saved?'Remove saved issue':String(words[0]))
    if(notify&&changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:Number(saved)},bubbles:true,composed:true}))
  }
  function go(value){
    const start=current
    mark(value,true)
    api.tween(p.duration*.63,t=>render(start+(Number(value)-start)*(1-Math.pow(1-t,3)*Math.cos(5.2*t))))
  }
  api.on(cover,'click',e=>{if(e.detail&&pull?.moved){pull=null;return}pull=null;go(!saved)})
  api.on(tab,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    pull={id:e.pointerId,y:e.clientY,t:current,moved:false}
    tab.setPointerCapture(e.pointerId)
  })
  api.on(tab,'pointermove',e=>{
    if(pull?.id!==e.pointerId||!tab.hasPointerCapture(e.pointerId))return
    const dy=e.clientY-pull.y
    if(Math.abs(dy)>4)pull.moved=true
    if(pull.moved)render(Math.min(1,Math.max(0,pull.t+dy/Math.max(60,svg.getBoundingClientRect().height*.27))))
  })
  api.on(tab,'pointerup',e=>{if(pull?.id===e.pointerId&&pull.moved)go(current>.5)})
  api.on(tab,'pointercancel',()=>{pull=null;go(saved)})
  function seek(t){render(t);mark(t>=.5,false)}
  seek(0)
  return{seek,play(){api.tween(p.duration,t=>seek(t*t*(3-2*t)))}}
}
