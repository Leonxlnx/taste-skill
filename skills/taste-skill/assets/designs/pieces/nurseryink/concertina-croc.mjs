export const meta = {
  id:'concertina-croc', title:'Concertina crocodile', kind:'component',
  tags:['reading','onomatopoeia','paper engineering'],
  use:'Practice sound words with a crocodile whose folded middle spells out its appetite.',
  interaction:'Pull the snout left and let go to chew a word. Tap or use the arrow keys to change words.',
  ratio:1.88,
  defaults:{paper:'#2843b0',ink:'#142225',accent:'#d7ef52',font:'Anton, Impact, sans-serif',tongue:'#fe7863',words:['CRUNCH','MUNCH','GULP','SNAP'],duration:1560}
}
export function mount(root,p,api){
  const A=p.accent, K=p.ink, P=p.paper, R=p.tongue, W='#fffce7', G='#86b94b'
  const words=(Array.isArray(p.words)?p.words:[]).flatMap(word=>{
    const chars=Array.from(String(word).trim())
    const strips=[]
    while(chars.length) strips.push(chars.splice(0,9))
    return strips
  })
  if(!words.length)words.push(Array.from('SNAP'))
  api.css('button{all:unset;display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y;user-select:none}button:active{cursor:grabbing}button:focus-visible{outline:3px dashed var(--accent);outline-offset:-6px}svg{display:block;width:100%;height:100%}')
  const control=api.el('button',{type:'button','aria-label':'Chew the next word. Left arrow for previous.'},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':true},control),defs=s('defs',{},svg)
  const g=(parent,transform)=>s('g',{transform},parent)
  const path=(parent,d,fill,stroke,width)=>s('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round'},parent)
  const dot=(parent,cx,cy,r,fill)=>s('circle',{cx,cy,r,fill},parent)
  const tx=(el,v)=>el.setAttribute('transform',v)
  const lino=s('pattern',{id:'croc-scrapes',width:37,height:27,patternUnits:'userSpaceOnUse',patternTransform:'rotate(-19)'},defs)
  path(lino,'M0 0h19l-15 1.1zM23 7l13 -1 -9 1.7zM1 14h6l-7 1zM4 20h24l-23 1.4zM28 24l7 -1 -2 1z',K)
  const scrape=(el,d)=>path(el,d,'url(#croc-scrapes)').setAttribute('opacity','.24')
  const page=g(svg)
  const rear=g(page), front=g(page)
  const feet=[]
  function foot(parent,x,y,far){
    const leg=g(parent,'translate('+x+' '+y+')'),pivot=g(leg)
    const shape='M-39 -2Q-53 20 -29 58L-12 75L-30 98L-15 94L-8 107L10 100L23 111L56 98Q50 84 19 75C37 10 5 -34 -39 -2Z'
    path(pivot,shape,far?G:A)
    if(!far){
      scrape(pivot,shape)
      path(pivot,'M-27 94L-17 84L-15 94ZM-11 104L-4 93L9 99ZM23 110L29 98L41 103Z',W)
      path(pivot,'M-25 34l14 7m-6 7 11 4','none',K,3)
      dot(pivot,-1,8,7,K)
      dot(pivot,0,6,2.4,W)
    }
    feet.push({pivot,far})
  }
  foot(rear,205,296,true)
  foot(front,46,297,true)
  const tail='M256 178L252 340Q133 361 68 266L38 278L47 237L18 232L39 201L17 179L48 168L33 131L70 135L66 102L103 113L123 82L140 126L181 95L179 141L215 112L224 166L258 130Z'
  path(rear,tail,A)
  path(rear,'M217 184Q90 121 72 188Q53 265 211 300Q122 251 170 215Q182 207 216 218Z',P)
  path(rear,'M196 195Q108 148 83 178L121 176L109 198L144 185L136 205L168 194L163 207Z',A)
  path(rear,'M64 240Q122 327 241 309L252 340Q130 359 64 240Z',G)
  scrape(rear,tail)
  path(rear,'M217 184Q90 121 72 188Q53 265 211 300Q122 251 170 215Q182 207 216 218Z',P).setAttribute('opacity','.3')
  path(rear,'M188 245L206 230L219 252ZM208 270L222 261L225 282ZM192 163L209 149L214 172ZM52 166L68 147L76 163Z',K)
  const neck='M-18 159L19 128L38 169L89 161L133 264L105 324Q59 348 -24 339Z'
  path(front,neck,A)
  const jaw=g(front,'translate(72 256)')
  path(jaw,'M-26 -21L186 22Q213 25 201 43Q149 92 -22 77Z',A)
  path(jaw,'M-11 -7L197 27Q146 52 -6 52Z',K)
  path(jaw,'M-6 18Q44 -9 85 40L14 49Z',R)
  for(let i=0;i<5;i++){
    const x=58+i*26, y=47-i*2.7
    path(jaw,'M'+x+' '+y+'l10 -26 11 24Z',W)
  }
  path(jaw,'M51 67Q138 67 193 37Q153 76 41 75Z',G)
  const skull=g(front,'translate(47 245)')
  const head='M-60 61L-49 -71L-21 -81C-13 -178 46 -175 60 -124Q110 -185 123 -83L192 -76Q197 -104 215 -94Q253 -82 230 -12Q225 8 203 7L26 8Q18 50 -11 60Z'
  path(skull,head,A)
  scrape(skull,head)
  path(skull,'M15 5L229 -10L217 7L39 13Q21 39 -5 26Q8 23 15 5Z',K)
  for(let i=0;i<6;i++)path(skull,'M'+(39+30*i)+' '+(9-i*1.6)+'l13 27 13 -29Z',W)
  path(skull,'M-15 -75Q-7 -164 29 -147Q56 -135 51 -76ZM58 -76Q74 -154 104 -122Q118 -110 115 -78Z',W)
  dot(skull,30,-100,16,K);dot(skull,95,-99,15,K)
  dot(skull,34,-108,4,W);dot(skull,99,-106,4,W)
  path(skull,'M204 -77Q214 -91 222 -74L225 -61L207 -66Z',K)
  dot(skull,7,-24,18,R)
  path(skull,'M105 -47l19 2 -12 12ZM139 -42l12 1 -10 8ZM122 -59l11 1 -7 7Z',G)
  path(skull,'M-17 -155l-13 -21M10 -161l-4 -28M38 -160l8 -16','none',A,6)
  const body=g(page)
  const folds=Array.from({length:9},(_,i)=>{
    const el=g(body)
    path(el,'M-1 -5L48 -38L72 -4L74 166L47 189L-1 166Z',A)
    path(el,'M49 -37L72 -4L74 166L47 189Z',G)
    path(el,'M3 -2L48 -32L44 -8Z',W)
    path(el,'M53 -9L67 5L69 151L51 168Z','url(#croc-scrapes)')
    const letter=s('text',{x:32,y:126,fill:K,'font-family':'var(--font)','font-size':112,'text-anchor':'middle',textLength:54,lengthAdjust:'spacingAndGlyphs'},el)
    return {el,letter}
  })
  const hind=g(page),fore=g(page)
  foot(hind,202,304,false)
  foot(fore,66,302,false)
  const sound=g(front)
  path(sound,'M294 204L325 179L329 201L296 213ZM300 231L341 227L338 248L297 239ZM289 254L329 274L315 289L285 263Z',R)
  api.resize((w,h)=>{
    const narrow=w<1.12*h
    svg.setAttribute('viewBox',narrow?'103 -204 751 904':'-12 -1 1015 510')
    tx(page,'rotate('+(narrow?-52:-5)+' 490 245)')
  })
  let index=-1, squeeze=0, down=null
  function pose(i,q){
    const chars=words[i],run=397-234*q,delta=(397-run)/2
    if(index!==i){
      index=i
      control.setAttribute('aria-label',chars.join('')+'. Chew the next word. Left arrow for previous.')
      folds.forEach(({el,letter},k)=>{
        el.style.display=k<chars.length?'':'none'
        letter.textContent=chars[k]||''
      })
    }
    squeeze=q
    const lift=27*q
    tx(rear,'translate('+delta+' '+(-lift)+')')
    tx(hind,'translate('+delta+' '+(-lift)+')')
    const tr='translate('+(244+run+delta)+' '+(-lift)+')'
    tx(front,tr);tx(fore,tr)
    tx(skull,'translate(47 245) rotate('+(-7+13*q)+')')
    tx(jaw,'translate(72 256) rotate('+(7-15*q)+')')
    tx(sound,'translate('+(-20*q)+' 0) scale('+(1-.2*q)+')')
    sound.style.opacity=String(Math.max(0,1-2*q))
    const dx=run/chars.length
    for(let k=0;k<chars.length;k++){
      const y=178-lift-(13+39*q)*Math.sin(Math.PI*(k+.5)/chars.length)
      tx(folds[k].el,'translate('+(244+delta+k*dx)+' '+y+') scale('+(dx/72)+' '+(1+.15*q)+')')
    }
    feet.forEach(({pivot,far},k)=>tx(pivot,'rotate('+((k%2?1:-1)*(far?-27+34*q:16-28*q))+')'))
  }
  const wrap=i=>(i+words.length)%words.length
  function announce(){root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))}
  const ease=t=>.5-.5*Math.cos(Math.PI*t)
  function chew(step){
    const initial=index, target=wrap(index+step), start=squeeze
    api.tween(p.duration*.63,t=>{
      const shut=t<.36?start+(1-start)*ease(t/.36):1-ease((t-.36)/.64)
      pose(t<.36?initial:target,shut)
      if(t===1&&target!==initial)announce()
    })
  }
  api.on(control,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();down={x:e.clientX,q:squeeze};control.setPointerCapture(e.pointerId)
  })
  api.on(control,'pointermove',e=>{
    if(!down||!e.isPrimary)return
    const dx=(down.x-e.clientX)/Math.max(1,control.clientWidth*.21)
    pose(index,Math.max(0,Math.min(1,down.q+dx)))
  })
  api.on(control,'pointerup',e=>{
    if(!down||!e.isPrimary)return
    const tap=Math.abs(e.clientX-down.x)<5
    down=null
    if(tap||squeeze>.42)chew(1)
    else {const q=squeeze;api.tween(p.duration*.2,t=>pose(index,q*(1-ease(t))))}
  })
  api.on(control,'pointercancel',()=>{down=null;pose(index,0)})
  api.on(control,'click',e=>{if(!e.detail)chew(1)})
  api.on(control,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();chew(e.key==='ArrowRight'?1:-1)}
  })
  function seek(t){pose(t<.43?0:wrap(1),t<.43?ease(t/.43):1-ease((t-.43)/.57))}
  pose(0,0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
