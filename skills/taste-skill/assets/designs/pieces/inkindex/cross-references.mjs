export const meta={
  id:'cross-references',title:'Cross references',kind:'component',ratio:1.75,
  tags:['credits','architecture','directory','index','photography'],
  use:'Connect two independently sorted lists of places and photographers through an architectural portrait.',
  interaction:'Follow a name or city with hover or focus. Tap to retain it. Left and Right jump to the matching credit, Up and Down follow the current list.',
  defaults:{paper:'#eef0f4',ink:'#24293a',accent:'#1937bc',font:'"Newsreader",Georgia,serif',
    cities:['Berlin','Cologne','Lisbon','London','Nantes','Paris'],
    credits:['Tim Altmann','Julia Taubitz','Ivan Rohovchenko','Mike Hindle','Sébastien Lavalaye','Sophia Sideri'],
    images:['@city/0','@city/7','@city/2','@city/5','@city/3','@city/1'],duration:3850}
}
export function mount(root,p,api){
  const cities=(Array.isArray(p.cities)&&p.cities.length?p.cities:meta.defaults.cities).map(String)
  const n=cities.length,initial=Math.min(n-1,1)
  const credits=cities.map((_,i)=>String(p.credits?.[i]??''))
  const order=[cities,credits].map(list=>list.map((_,i)=>i).sort((a,b)=>list[a].localeCompare(list[b],'en')))
  const weights=i=>cities.map((_,j)=>Number(j===i))
  let w=1,h=1,narrow=false,selected=initial,target=initial,state=weights(initial)
  api.css(`
    .credits{position:absolute;inset:0;user-select:none;touch-action:manipulation}
    .cords,.vault{position:absolute;pointer-events:none}
    .cords{inset:0;width:100%;height:100%;overflow:visible}
    .vault{overflow:hidden;background:var(--ink);border-radius:50% 50% 0 0 / 35% 35% 0 0}
    .vault img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .col button{position:absolute;display:flex;align-items:center;font-weight:450;letter-spacing:-.043em;background:none;padding:0;border:0;cursor:pointer;line-height:1;text-align:left}
    .col button span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;padding:.18em 0}
    .people button{justify-content:flex-end;text-align:right}
    .col button:focus-visible{outline:2px solid var(--accent);outline-offset:-1px}
  `)
  const stage=api.el('div',{class:'credits'},root)
  const linework=api.svg('svg',{class:'cords','aria-hidden':true},stage)
  const vault=api.el('div',{class:'vault','aria-hidden':true},stage)
  const data=cities.map((_,i)=>{
    const wire=api.svg('path',{fill:'none','stroke-linecap':'round'},linework)
    const photo=api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},vault)
    return {wire,photo,buttons:[],spans:[]}
  })
  order.forEach((seq,side)=>{
    const col=api.el('div',{class:side?'col people':'col',role:'group','aria-label':side?'Photographers':'Cities'},stage)
    seq.forEach((i,j)=>{
      const copy=side?credits[i]:cities[i]
      const b=api.el('button',{type:'button','aria-label':[cities[i],credits[i]].join(', ')},col)
      data[i].buttons[side]=b
      data[i].spans[side]=api.el('span',{},b,copy||'—')
      api.on(b,'pointerenter',e=>{if(e.pointerType==='mouse')aim(i)})
      api.on(b,'focus',()=>aim(i))
      api.on(b,'click',()=>{
        remember(i);aim(i)
        root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
      })
      api.on(b,'keydown',e=>{
        if(e.key==='Escape'){aim(selected);return}
        const dest=({ArrowUp:seq[(j+n-1)%n],ArrowDown:seq[(j+1)%n],Home:seq[0],End:seq[n-1],ArrowLeft:i,ArrowRight:i})[e.key]
        if(!Number.isInteger(dest))return
        const s=e.key==='ArrowLeft'?0:e.key==='ArrowRight'?1:side
        e.preventDefault();data[dest].buttons[s].focus({preventScroll:true})
      })
    })
  })
  function layout(width,height){
    w=Math.max(1,width);h=Math.max(1,height);narrow=w<1.26*h
    const pad=.042*w,top=(narrow?.544:.106)*h,step=(narrow?.422:.79)*h/n
    const wide=(narrow?.345:.255)*w
    const fw=narrow?Math.min(.62*w,.43*h):Math.min(.302*w,.52*h)
    const fh=(narrow?.46:.736)*h
    Object.assign(vault.style,{width:fw+'px',height:fh+'px',left:(w-fw)/2+'px',top:(narrow?.037:.132)*h+'px'})
    data.forEach(({buttons},i)=>buttons.forEach((b,side)=>{
      const max=Math.min(step*.71,w*(narrow?(side?.042:.056):(side?.028:.049)))
      Object.assign(b.style,{left:(side?w-pad-wide:pad)+'px',top:(top+order[side].indexOf(i)*step)+'px',height:step+'px',width:wide+'px',fontSize:max+'px'})
    }))
    data.forEach(({spans,wire},i)=>{
      const x1=pad+spans[0].offsetWidth+.013*w,x2=w-pad-spans[1].offsetWidth-.013*w
      const y1=top+(order[0].indexOf(i)+.5)*step,y2=top+(order[1].indexOf(i)+.5)*step
      const c=(x2-x1)*.52
      wire.setAttribute('d','M'+x1+' '+y1+' C'+(x1+c)+' '+y1+' '+(x2-c)+' '+y2+' '+x2+' '+y2)
    })
    draw(state)
  }
  function draw(values){
    state=values
    const sorted=data.map((_,i)=>i).sort((a,b)=>values[a]-values[b])
    const front=sorted[n-1]
    if(linework.lastChild!==data[front].wire){
      data.forEach((row,i)=>{if(i!==front)linework.appendChild(row.wire)})
      linework.appendChild(data[front].wire)
    }
    let cut=0
    data.forEach((_,i)=>{
      const {buttons,wire,photo}=data[i],q=values[i]
      const tone='color-mix(in srgb,var(--accent) '+100*q+'%,var(--ink))'
      buttons.forEach(b=>{b.style.color=tone;b.style.opacity=.69+.31*q})
      wire.setAttribute('stroke',q>.25?'var(--accent)':'var(--ink)')
      wire.setAttribute('opacity',.23+.77*q)
      wire.setAttribute('stroke-width',Math.max(.7,w*.0008)+q*w*.0014)
      photo.style.zIndex=i
      photo.style.visibility=q?'visible':'hidden'
      photo.style.clipPath='inset('+cut*100+'% 0 '+Math.max(0,1-cut-q)*100+'% 0)'
      cut+=q
      photo.style.transform='translateY('+((1-q)*4)+'%) scale('+(1+.22*(1-q))+')'
    })
  }
  function remember(i){
    selected=i;data.forEach((r,j)=>r.buttons.forEach(b=>b.setAttribute('aria-pressed',String(i===j))))
  }
  function aim(i){
    if(i===target)return
    target=i
    const from=state,to=weights(i)
    api.tween(Math.min(560,p.duration*.135),t=>{
      const v=t*t*(3-2*t)
      draw(from.map((q,j)=>q+(to[j]-q)*v))
    })
  }
  api.on(stage,'pointerleave',e=>{if(e.pointerType==='mouse')aim(selected)})
  api.on(stage,'focusout',e=>{if(!stage.contains(e.relatedTarget))aim(selected)})
  api.resize(layout);remember(initial)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)layout(w,h)})
  function seek(t){
    const deck=[initial,Math.min(5,n-1),0,Math.min(3,n-1)],f=t*3,k=Math.min(2,Math.floor(f))
    const v=Math.max(0,Math.min(1,(f-k-.16)/.68)),u=v*v*(3-2*v)
    const a=weights(deck[k]),b=weights(deck[k+1])
    draw(a.map((x,j)=>x+(b[j]-x)*u));remember(deck[k+Math.round(u)])
    target=u>0&&u<1?-1:selected
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
