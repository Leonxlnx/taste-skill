export const meta = {
  id:'trellis-dissection', title:'Trellis dissection', kind:'component',
  tags:['collection','glass','botanical','detail'],
  use:'Isolate individual motifs in the leadwork of a Tiffany shade.',
  interaction:'Choose a motif by name or on the shade. Left and right move between the studies.',
  ratio:1.55,
  defaults:{
    paper:'#15131c',ink:'#f8ead0',accent:'#deb46f',font:'"Instrument Serif", Georgia, serif',
    images:['@studio/6'],title:'Grape Trellis',credit:'Tiffany Studios, c. 1905–10',
    motifs:['Leaf','Grapes','Trellis'],duration:2400
  }
}

export function mount(root,p,api) {
  api.css(`
    .drawing {position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .study {position:absolute;left:55%;width:43%;top:9%;text-align:center;pointer-events:none}
    .name {white-space:nowrap;letter-spacing:-.043em;font-size:min(8.15cqw,14cqh);line-height:1.04;overflow:hidden;text-overflow:ellipsis}
    .maker {font:500 min(1.34cqw,2.7cqh) Manrope,Arial,sans-serif;letter-spacing:.03em;margin-top:1.9cqh}
    .motifs {position:absolute;display:flex;align-items:baseline;justify-content:center;bottom:10%;left:55%;width:43%;gap:3.1cqw}
    button {border:0;background:none;padding:.25em 0;cursor:pointer;font-size:min(3.2cqw,6cqh);max-width:30%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    button[aria-pressed=true], button:hover {color:var(--accent);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em}
    .motif {cursor:pointer;pointer-events:all;fill:transparent;stroke-width:1.7;vector-effect:non-scaling-stroke}
    .motif:hover {stroke:var(--ink)}
    @container (max-aspect-ratio: 1/1){
      .study {width:98%;left:1%;top:5%}
      .name {font-size:min(14cqw,9.5cqh)}
      .maker {font-size:min(3cqw,2.1cqh);margin-top:1cqh}
      .motifs {left:4%;bottom:4%;width:92%;gap:8cqw}
      button {font-size:min(7cqw,5.3cqh)}
    }
  `)
  const study=api.el('div',{class:'study'},root)
  const title=api.el('div',{class:'name'},study,p.title)
  title.style.fontSize=String(p.title).length>14?'min('+82/String(p.title).length+'cqw,8cqh)':''
  const maker=api.el('div',{class:'maker'},study,p.credit)
  maker.style.overflowWrap='anywhere'
  if (String(p.credit).length>54) maker.style.fontSize='min(2cqw,1.7cqh)'
  const panel=api.el('div',{class:'motifs',role:'group','aria-label':'Glass studies'},root)
  const svg=api.svg('svg',{class:'drawing','aria-hidden':'true'},root)
  const defs=api.svg('defs',{},svg)
  const rim=api.svg('clipPath',{id:'trellis-rim'},defs)
  api.svg('circle',{cx:801,cy:785,r:612},rim)
  const image=parent=>api.svg('image',{href:p.images[0]||null,width:1600,height:1539,preserveAspectRatio:'xMidYMid slice'},parent)
  const shade=api.svg('g',{},svg)
  image(api.svg('g',{'clip-path':'url(#trellis-rim)'},shade))
  api.svg('circle',{cx:801,cy:785,r:615,fill:'none',stroke:'var(--accent)','stroke-width':1.4},shade)
  api.svg('circle',{cx:801,cy:785,r:628,fill:'none',stroke:'var(--accent)','stroke-width':.85},shade)
  const guides=api.svg('g',{stroke:'var(--accent)','stroke-width':.8,'pointer-events':'none'},svg)
  const cutouts=api.svg('g',{'pointer-events':'none'},svg)
  const regions=[
    {x:1233,y:706,width:193,height:165,tips:[[1156,622],[1334,773]],
     d:'M1156 622 Q1171 614 1193 633 L1232 658 Q1275 675 1293 707 L1327 738 Q1338 749 1334 773 Q1313 769 1283 787 L1231 777 L1212 755 L1194 750 L1161 745 Q1136 680 1156 622 Z'},
    {x:1044,y:1016,width:138,height:132,tips:[[992,962],[1099,1077]],
     d:'M992 962 Q1009 959 1018 971 Q1042 959 1055 977 Q1081 965 1084 1000 Q1108 1013 1097 1043 Q1107 1061 1099 1077 Q1081 1086 1065 1066 Q1045 1077 1029 1052 Q1001 1055 997 1033 Q979 1026 984 1005 Q972 974 992 962 Z'},
    {x:1060,y:605,width:96,height:169,tips:[[1020,524],[1102,679]],
     d:'M1020 524 L1069 539 Q1064 561 1091 579 L1078 594 Q1092 616 1110 680 L1055 690 Q1047 652 1024 620 L1010 598 Q1028 563 1020 524 Z'}
  ]
  const parts=regions.map(({d,...data},i)=>{
    const label=p.motifs[i]||meta.defaults.motifs[i]
    const button=api.el('button',{type:'button','aria-label':'Isolate '+label},panel,label)
    const clip=api.svg('clipPath',{id:'trellis-cut-'+i},defs)
    api.svg('path',{d},clip)
    const hole=api.svg('path',{d,fill:'var(--paper)',stroke:'var(--accent)','stroke-width':2},shade)
    const hit=api.svg('path',{d,class:'motif'},shade)
    const fragment=api.svg('g',{},cutouts)
    image(api.svg('g',{'clip-path':'url(#trellis-cut-'+i+')'},fragment))
    api.svg('path',{d,fill:'none',stroke:'var(--accent)','stroke-width':.9},fragment)
    const lines=data.tips.map(()=>api.svg('path',{},guides))
    api.on(button,'click',()=>select(i))
    api.on(hit,'click',()=>select(i))
    return {...data,button,hole,fragment,lines}
  })
  let w=1,h=1,state=[1,0,0],active=0
  function draw(values) {
    state=values
    const portrait=w<=h
    const r=portrait?Math.min(w*.44,h*.29):Math.min(w*.342,h*.63)
    const a=r/612,x=(portrait?w*.64:w*.535)-r,y=h*(portrait?.53:.5)
    shade.setAttribute('transform',`translate(${x} ${y}) scale(${a}) translate(-801 -785)`)
    parts.forEach(({x:cx,y:cy,width,height,tips,hole,fragment,lines,button},i)=>{
      const t=values[i],z=a+t*(Math.min(w*(portrait?.27:.235)/width,h*(portrait?.30:.34)/height)-a)
      const sx=x+(cx-801)*a,sy=y+(cy-785)*a
      const dx=sx+t*(w*(portrait?.812:.765)-sx)
      const dy=sy+t*(h*(portrait?.53:.56)-sy)-(i===1?-1:1)*r*.09*Math.sin(Math.PI*t)
      hole.setAttribute('opacity',Math.min(1,t*5))
      fragment.setAttribute('transform',`translate(${dx} ${dy}) scale(${z}) translate(${-cx} ${-cy})`)
      fragment.setAttribute('opacity',Math.min(1,t*12))
      button.setAttribute('aria-pressed',String(i===active))
      lines.forEach((line,j)=>{
        const u=tips[j][0]-cx,v=tips[j][1]-cy
        line.setAttribute('d',`M${sx+u*a} ${sy+v*a}L${dx+u*z} ${dy+v*z}`)
        line.setAttribute('opacity',t*.79)
      })
    })
  }
  function move(from,index,t) {
    const next=from.map((v,i)=>{
      const k=Math.min(1,Math.max(0,i===index?(t-.32)/.68:t/.66))
      return v+((i===index?1:0)-v)*k*k*(3-2*k)
    })
    draw(next)
  }
  function select(index,focus=false) {
    const from=state.slice()
    if(focus) parts[index].button.focus({preventScroll:true})
    if(active===index&&state[index]===1)return
    active=index
    api.tween(p.duration*.38,t=>move(from,index,t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(panel,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    select((active+(e.key==='ArrowRight'?1:2))%3,true)
  })
  api.resize((width,height)=>{w=width;h=height;draw(state)})
  function seek(t) {
    const step=t<.52?0:1, k=step===0?Math.min(1,t/.42):Math.min(1,(t-.52)/.45)
    active=step+Number(k>.5)
    move(step===0?[1,0,0]:[0,1,0],step+1,k)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
