export const meta={
  id:'the-other-side',title:'The Other Side',brand:'The Other Side',role:'gallery',
  kind:'layout',parts:['aperture-passage'],ratio:1.55,
  tags:['digital exhibition','painting','perspective','landscape','portraiture'],
  use:'Walk through nested paintings on two routes through works from the Cleveland Museum of Art.',
  interaction:'Press an arch to enter it. Swipe left or right, or use the arrow keys to walk in either direction. Open air and Quiet rooms lead to different paintings.',
  defaults:{brandName:'The Other Side',
    paper:'#112318',ink:'#FFF9E6',accent:'#FCDF91',font:'"Instrument Serif",Georgia,serif',duration:5150,
    images:[5,1,6,2,4,9,0,8,7,3].map(i=>'@art/'+i),
    routes:['Open air','Quiet rooms'],
    works:[
      'Henri Rousseau, Fight Between a Tiger and a Buffalo, 1908',
      'Félix Vallotton, Corn Fields, 1900',
      'Maxime Maufra, The Cliffs at Beg-ar-Fry, Saint-Jean-du-Doigt, 1895',
      'Claude Monet, Water Lilies, c. 1915–26',
      'Paul Cezanne, Mount Sainte-Victoire, c. 1904',
      'Claude Monet, The Red Kerchief, c. 1868–73',
      'Vincent van Gogh, Adeline Ravoux, 1890',
      'Claude Monet, Spring Flowers, 1864',
      'Frédéric Bazille, Portrait of Renoir, 1867',
      'Berthe Morisot, Reading, 1873'
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .garden{position:absolute;inset:0;isolation:isolate;overflow:hidden}
    .doorways{position:absolute;top:0;left:-11.82%;width:112%;height:100%;transform-origin:55.2% 53%}
    .garden::after{content:'';position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(to top,#030c09dc,transparent 23%),
      radial-gradient(ellipse at 50% 54%,transparent 25%,#070d091f 46%,#08120c96 82%)}
    .doorways:focus-within{outline:2px solid var(--accent);outline-offset:-2px}
    .lettering{position:absolute;inset:0;display:block;width:100%;height:100%;z-index:1;pointer-events:none;
      fill:currentColor;text-shadow:0 .018em .1em #02080675;font-weight:400;font-kerning:normal}
    .routes{position:absolute;z-index:2;display:flex;align-items:center;justify-content:center;bottom:3.8%;left:5%;right:5%;
      gap:.66em;font-size:min(3.55cqw,5.25cqh);line-height:1;letter-spacing:-.02em;pointer-events:none}
    .routes button{font:inherit;letter-spacing:inherit;pointer-events:auto;
      cursor:pointer;background:none;border:0;padding:.15em 0;max-width:37cqw;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:min(44px,9cqh);text-shadow:0 1px 5px #03060491}
    .routes button[aria-pressed=true]{color:var(--accent);text-decoration:underline;
      text-underline-offset:.14em;text-decoration-thickness:.035em;text-decoration-skip-ink:none}
    .routes button:hover{color:var(--accent)}
    .routes svg{display:block;color:var(--accent);width:1.1em;height:1.1em;flex:none}
    @container(max-aspect-ratio:1/1){
      .routes{bottom:5%;font-size:min(7.7cqw,5.4cqh);gap:.45em}
      .routes button{max-width:36cqw}
      .garden::after{background:linear-gradient(to top,#030c09e0,transparent 27%),radial-gradient(ellipse at 50% 53%,transparent 28%,#08120c99 81%)}
    }
  `)
  const garden=api.el('div',{class:'garden'},root)
  const host=api.el('div',{class:'doorways'},garden)
  const arch=api.svg('svg',{class:'lettering',role:'img','aria-label':brandName},garden)
  const line=api.svg('path',{id:'walk-arch',fill:'none'},arch)
  const title=api.svg('text',{'text-anchor':'middle'},arch)
  const letters=api.svg('textPath',{href:'#walk-arch',startOffset:'50%',lengthAdjust:'spacingAndGlyphs'},title,brandName.toUpperCase())
  const meter=brandName===meta.brand?null:api.el('canvas').getContext('2d')
  // Set the cap line around the first opening. Leave a long straight return on a narrow page.
  api.resize((w,h)=>{
    w=Math.max(w,1);h=Math.max(h,1)
    const x=w*.5,rx=w*Math.min(.353,Math.max(.296,.474*h/w))
    const y=h*.499,ry=h*.343,tail=Math.max(0,Math.min(.185,.22-.094*w/h))*h
    arch.setAttribute('viewBox','0 0 '+w+' '+h)
    line.setAttribute('d','M'+(x-rx)+' '+(y+tail)+'V'+y+'A'+rx+' '+ry+' 0 0 1 '+(x+rx)+' '+y+'V'+(y+tail))
    const length=.5*Math.PI*(3*(rx+ry)-Math.sqrt((3*rx+ry)*(rx+3*ry)))+tail*2
    let advance=8.15
    if(meter){
      meter.font='100px '+p.font
      advance=Math.max(.1,meter.measureText(letters.textContent).width/100+.06*Array.from(letters.textContent).length)
    }
    const size=Math.min(.15*h,.149*w,length/7.6,meter?length*.99/advance:Infinity)
    title.setAttribute('font-size',size)
    title.setAttribute('letter-spacing',size*.06)
    letters.setAttribute('textLength',Math.min(size*advance,length*.953))
  })
  const route=api.el('div',{class:'routes',role:'group','aria-label':'Painting route'},garden)
  let iris
  const buttons=[0,1].map(i=>{
    if(i===1){
      iris=api.svg('svg',{viewBox:'-27 -27 54 54','aria-hidden':true},route)
      api.svg('path',{d:'M-24 0Q0 -30 24 0Q0 30 -24 0ZM0 -24V-15M0 24V15M-16 -19L-11 -13M16 -19L11 -13M-16 19L-11 13M16 19L11 13',
        stroke:'currentColor','stroke-width':1.8,fill:'none'},iris)
      api.svg('circle',{r:8,fill:'currentColor'},iris)
    }
    const b=api.el('button',{type:'button','aria-pressed':String(i===0)},route,p.routes?.[i]??meta.defaults.routes[i])
    api.on(b,'click',()=>choose(i))
    return b
  })
  const source=p.images||[]
  function trip(i){
    const order=Array.from({length:5},(_,k)=>i*5+k)
    return {
      images:order.map(k=>source[k%source.length]).filter(Boolean),
      alts:order.map(k=>p.works?.[k]??meta.defaults.works[k])
    }
  }
  let active=0
  const passage=api.part('aperture-passage',host,{...trip(0),paper:p.paper,ink:p.ink,accent:p.accent,duration:p.duration})
  function arrive(t){
    const r=(1-t)**3
    iris.style.rotate=(active*180+(active?-180:180)*r)+'deg'
    host.style.scale=String(1+r*.27)
    host.style.opacity=String(1-r*.66)
    letters.setAttribute('startOffset',(50+(active?1:-1)*r*1.95)+'%')
  }
  function choose(i){
    if(i===active)return
    active=i
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
    passage.update(trip(i))
    api.tween(830,arrive)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  return {seek(t){arrive(1);passage.seek(t)},play(){arrive(1);passage.play()}}
}
