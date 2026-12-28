export const meta={
  id:'bracken-blind',title:'Bracken blind',kind:'component',
  tags:['wildlife','depth of field','navigation','parallax'],
  use:'Select an animal portrait from a hide, through a moving screen of grass.',
  interaction:'Choose a species or swipe the portrait. Move over the clearing to shift the nearby grass. Arrow keys change species.',
  ratio:1.72,
  defaults:{paper:'#0c100b',ink:'#fffae5',accent:'#bec979',font:'Newsreader, Georgia, serif',
    images:['@wild/1','@wild/7','@wild/8'],species:['Lynx','Red fox','Jaguar'],duration:2440}
}
export function mount(root,p,api){
  api.css(`
   .hide,.field,.shade,.grass{position:absolute;inset:0}
   .hide{touch-action:pan-y pinch-zoom;user-select:none;cursor:grab}
   .hide:active{cursor:grabbing}
   .field,.shade,.grass{pointer-events:none}
   .field{left:18%;mask-image:linear-gradient(95deg,transparent 0%,black 37%,black 97%)}
   .field img{position:absolute;width:100%;height:100%;object-fit:cover;display:block}
   .shade{background:linear-gradient(90deg,var(--paper) 0%,transparent 42%),linear-gradient(0deg,color-mix(in srgb,var(--paper) 64%,transparent),transparent 30%,transparent 78%,color-mix(in srgb,var(--paper) 35%,transparent))}
   .grass{overflow:visible}
   .menu{position:absolute;left:6.7%;width:48%;top:50%;transform:translateY(-46%);display:flex;flex-direction:column;align-items:flex-start}
   button{display:block;position:relative;text-align:left;white-space:nowrap;line-height:1;letter-spacing:-.045em;border:0;background:none;cursor:pointer;padding:.16em .1em .08em 0;max-width:100%;min-height:min(10cqh,38px);overflow:hidden;text-overflow:ellipsis}
   button:focus-visible{outline-color:var(--accent)}
   button:hover,button:focus-visible{color:var(--accent)}
   @container (max-aspect-ratio:1/1){
      .field{inset:0 -16% 16% -16%;mask-image:linear-gradient(black 55%,transparent 99%)}
      .menu{top:auto;bottom:6%;width:85%;transform:none}
      .shade{background:linear-gradient(0deg,var(--paper) 0%,transparent 54%)}
   }
  `)
  const {el,svg,on}=api
  const scene=el('div',{class:'hide'},root)
  const field=el('div',{class:'field','aria-hidden':true},scene)
  el('div',{class:'shade'},scene)
  const near=svg('svg',{class:'grass',width:'100%',height:'100%',viewBox:'0 0 1000 700',preserveAspectRatio:'none','aria-hidden':true},scene)
  // Closest blades are broad and very far out of focus. Roots remain fixed.
  const blades=[
    ['M-65 780 Q215 117 491 -112 Q162 299 48 775Z',4,739,17,.92,-30],
    ['M221 795 Q510 263 249 -97 Q410 275 125 784Z',211,738,10,.89,35],
    ['M292 750 Q441 263 353 73 Q392 372 248 747Z',286,738,5,.82,13],
    ['M458 772 Q707 657 792 678 Q674 622 432 722Z',423,741,10,.83,19],
    ['M877 743 Q925 479 1176 234 Q907 406 774 795Z',856,752,19,.87,-27],
    ['M1038 750 Q801 258 1044 -118 Q899 222 1152 776Z',1034,728,9,.93,-55],
    ['M1068 317 Q939 91 545 -19 Q901 18 1057 139Z',1088,175,18,.84,30]
  ].map(([d,x,y,blur,opacity,angle],i)=>{
    const node=svg('path',{d,fill:'var(--paper)',opacity},near)
    return {node,x,y,blur,angle,depth:1+i%3}
  })
  const menu=el('div',{class:'menu',role:'group','aria-label':'Animal portraits'},scene)
  const entries=meta.defaults.species.map((label,i)=>{
    const name=String(p.species?.[i]||label)
    const photo=el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},field)
    photo.style.objectPosition=['46% 42%','54% 46%','59% 39%'][i]
    const button=el('button',{type:'button'},menu,name)
    on(button,'click',()=>travel(i))
    return {button,name,photo}
  })
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>x*x*(3-2*x)
  let w=1,h=1,pos=0,index=0,peek=0,grab
  function breeze(q){
    const sweep=Math.sin(q*Math.PI)**2
    for(const {node,x,y,angle,depth} of blades){
      const offset=angle*sweep+peek*depth*3.1
      node.setAttribute('transform','rotate('+offset+' '+x+' '+y+')')
    }
    field.style.transform='translateX('+(-peek*.78)+'%) scale(1.02)'
  }
  function show(q){
    pos=q
    const phone=w<h
    entries.forEach(({button,name,photo},i)=>{
      const d=i-q,a=Math.abs(d),near=1-ease(clamp(a))
      const mix=ease(clamp((.69-a)/.38))
      photo.style.visibility=mix?'visible':'hidden'
      if(mix){
        photo.style.opacity=i===Math.floor(q)?1:mix
        photo.style.transform='translate('+(-3.3*d)+'%,0) scale('+(1.04+.26*a*a)+')'
        photo.style.filter='blur('+(w*.022*a*a)+'px) saturate(.86) brightness('+(1-.32*a)+')'
      }
      const em=Math.min(w*(phone?.075:.048),h*.086)*(1+near*1.14)
      button.style.fontSize=Math.min(em,w*(phone?1.54:.84)/Math.max(1,name.length))+'px'
      button.style.opacity=.69+.31*near
      button.style.transform='translateX('+((1-near)*w*.009)+'px)'
      button.setAttribute('aria-pressed',String(i===Math.round(q)))
    })
    breeze(q)
  }
  api.resize((W,H)=>{
    w=W||1;h=H||1
    blades.forEach(({node,blur})=>node.style.filter='blur('+(blur*Math.min(w/900,h/620))+'px)')
    show(pos)
  })
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function travel(i){
    const from=pos
    commit(i)
    api.tween(p.duration*(.25+.14*Math.abs(i-from)),t=>show(from+(i-from)*ease(t)))
  }
  on(menu,'keydown',e=>{
    const i=({ArrowUp:(index+2)%3,ArrowLeft:(index+2)%3,ArrowRight:(index+1)%3,ArrowDown:(index+1)%3,Home:0,End:2})[e.key]
    if(typeof i==='number'){e.preventDefault();entries[i].button.focus({preventScroll:true});travel(i)}
  })
  on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||menu.contains(e.target))return
    api.stop();grab={x:e.clientX,q:pos,id:e.pointerId};scene.setPointerCapture(e.pointerId)
  })
  on(scene,'pointermove',e=>{
    if(grab?.id===e.pointerId)show(2*clamp((grab.q+(grab.x-e.clientX)/(.57*w))/2))
    else if(!api.reduced&&e.pointerType==='mouse'){
      peek=(e.clientX-scene.getBoundingClientRect().left)/w-.5;breeze(pos)
    }
  })
  on(scene,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=grab.x-e.clientX
    grab=null
    travel(Math.abs(dx)<6?(index+1)%3:Math.round(2*clamp((pos+Math.sign(dx)*.24)/2)))
  })
  on(scene,'pointercancel',()=>{if(grab){grab=null;travel(index)}})
  function seek(t){peek=0;show(2*t);index=Math.round(pos)}
  function play(){api.tween(p.duration,t=>{peek=0;show(2*ease(t));commit(Math.round(pos))})}
  return {seek,play}
}
