export const meta={
  id:'canal-lanterns',title:'Canal lanterns',kind:'component',ratio:1.55,
  tags:['procession','meeting places','river','festival'],
  use:'Match departure times to meeting places along a lantern walk.',
  interaction:'Light a floating lantern by tapping it, or move between departure times with the arrow keys.',
  defaults:{
    paper:'#092839',ink:'#fff1d2',accent:'#ffcf73',font:'Instrument Serif, Georgia, serif',
    night:'#061a2a',ridge:'#456c75',lantern:'#ef7157',
    stops:['Mulberry Pier','The old bridge','Willow bend'],
    details:['Meet beside the steps','Collect a lantern','Launch from the east bank'],
    times:['5:40','6:15','7:00'],duration:1460
  }
}
export function mount(root,p,api){
  const stops=p.stops.length?p.stops:meta.defaults.stops
  const n=stops.length
  root.style.setProperty('--ridge',p.ridge)
  api.css(`
    .water{position:absolute;inset:0;width:100%;height:100%;background:linear-gradient(to bottom,var(--paper),var(--ridge) 43%,var(--paper) 78%)}
    .landing{position:absolute;left:6.5%;top:9%;width:63%;pointer-events:none}
    .stop{letter-spacing:-.03em;line-height:1.03;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .note{font:500 min(2.6cqmin,2.1cqw)/1.22 'DM Sans',system-ui,sans-serif;letter-spacing:.025em;margin:.72em 0;overflow-wrap:anywhere}
    .light{cursor:pointer;outline:none}
    .light:hover .tray,.light:focus-visible .tray{stroke:var(--ink);stroke-width:4}
    @container(max-aspect-ratio:1/1){.landing{top:12%;width:68%}.note{font-size:3.4cqw}}
  `)
  const svg=api.svg('svg',{class:'water',viewBox:'0 0 1000 655',preserveAspectRatio:'none'},root)
  const shore=api.svg('g',{},svg)
  const landing=api.el('div',{class:'landing','aria-live':'polite'},root)
  const stop=api.el('div',{class:'stop'},landing),note=api.el('div',{class:'note'},landing)
  function path(parent,d,fill,attrs={}){return api.svg('path',{d,fill,...attrs},parent)}
  function paintLandscape(h){
    shore.replaceChildren()
    const mid=h*.44
    api.svg('circle',{cx:819,cy:h*.19,r:Math.min(76,h*.112),fill:p.ink},shore)
    for(let i=0;i<3;i++){
      const points=Array.from({length:39},(_,q)=>{
        const x=q*27-12,y=mid-h*(.125-i*.038)*(.37+.27*Math.sin(q*.41+i*3)+.25*Math.cos(q*.15+i))+6*Math.sin(q*7)
        return 'L'+x+' '+y
      })
      path(shore,`M-10 ${mid} ${points.join(' ')} V${mid} Z`,[p.ridge,p.paper,p.night][i])
    }
    const trees=api.svg('g',{transform:`translate(1050 ${-10}) scale(-1 1)`},shore)
    path(trees,'M0 -10 L383 -10 Q266 21 217 23 Q153 22 103 41 L0 105 Z',p.night)
    for(let j=0;j<14;j++){
      const x=j*22+16,y=Math.max(0,63-x*.19)
      const twig=api.svg('g',{transform:`translate(${x} ${y}) rotate(${j*2-12}) scale(${Math.max(.15,.83-.002*x)+.19*Math.sin(j*13)})`},trees)
      path(twig,'M0 -45 Q14 53 6 115 Q16 37 4 -45 Z',p.night)
      for(let r=0;r<7;r++){
        path(twig,'M0 0 Q28 5 31 50 Q8 28 0 0',p.night,{transform:`translate(6 ${r*16}) scale(${r%2?1:-1} 1)`})
      }
    }
    for(let i=0;i<53;i++){
      const y=mid+(h-mid)*((i*.618)%1)
      const x=500+490*Math.sin(i*28.3)
      path(shore,`M${x} ${y} q${36+i%8*9} -2 ${72+i%8*18} .8 q-37 1 -56 .5Z`,i%3?p.ridge:p.night,{opacity:.44})
    }
    for(let i=0;i<21;i++){
      const x=818+Math.sin(i*1.8)*26,y=mid+i*i*.54
      const length=14+43*Math.abs(Math.sin(i*5))
      path(shore,`M${x-length} ${y} q${length} -2 ${length*2} 1 l-${length} 2Z`,p.ink,{opacity:.32-.012*i})
    }
  }
  const boats=stops.map((place,i)=>{
    const ripples=api.svg('g',{'pointer-events':'none'},svg)
    const rings=[0,1,2].map(()=>api.svg('ellipse',{rx:133,ry:18,fill:'none',stroke:p.accent,'stroke-width':1.2},ripples))
    const shine=api.svg('g',{fill:p.accent},ripples)
    for(let j=0;j<16;j++){
      const y=23+j*7.8,w=106-j*4+10*Math.sin(52*j),dx=17*Math.cos(j*11)
      path(shine,`M${dx-w} ${y} Q${dx} ${y-3} ${dx+w} ${y} Q${dx} ${y+4} ${dx+w*.32} ${y+6} L${dx-w*.82} ${y+4}Z`,j%4?p.accent:p.ink,{opacity:.58-.033*j})
    }
    const light=api.svg('g',{class:'light',role:'button',tabindex:0,'aria-label':[p.times[i],place,p.details[i]].filter(Boolean).join(', ')},svg)
    api.svg('rect',{x:-126,y:-208,width:252,height:224,fill:'transparent'},light)
    path(light,'M-136 -24 L55 -47 L137 -12 L-54 15Z',p.night)
    path(light,'M-103 -183 L-41 -204 L107 -188 L41 -168 Z',p.lantern)
    path(light,'M-86 -182 L-40 -198 L94 -187 L41 -174Z',p.ink)
    path(light,'M-103 -183 L41 -168 L41 -9 L-103 -26Z M41 -168 L107 -188 L107 -32 L41 -9Z',p.lantern)
    const paper=path(light,'M-103 -183 L41 -168 L41 -9 L-103 -26Z M41 -168 L107 -188 L107 -32 L41 -9Z',p.accent)
    const core=api.svg('g',{},light)
    for(let s=0;s<9;s++)api.svg('ellipse',{cx:-32,cy:-96,rx:70-5*s,ry:71-6*s,fill:p.ink,opacity:.09},core)
    path(light,'M41 -168 L107 -188 L107 -32 L41 -9Z',p.night,{opacity:.22})
    const brush=api.svg('g',{transform:`translate(56 -58) rotate(${-8+i%3*8})`},light)
    path(brush,'M-4 33 Q-3 -10 32 -78 Q-1 -16 -4 33',p.night,{stroke:p.night,'stroke-width':2})
    for(let j=0;j<7;j++){
      path(brush,'M0 0 Q3 -25 18 -34 Q16 -5 0 0',p.night,{transform:`translate(${j*4} ${-j*10}) scale(${(j%2?-1:1)*.84} ${.68+.12*Math.cos(j*i)})`})
    }
    path(light,'M-101 -182 V-25 M40 -168 V-10 M106 -186 V-29', 'none',{stroke:p.night,'stroke-width':3})
    path(light,'M-136 -24 L40 -4 L137 -12 L129 3 L33 19 L-125 -3Z',p.night,{class:'tray'})
    api.svg('text',{x:-31,y:-74,transform:'skewY(6)',fill:p.night,'text-anchor':'middle','font-size':Math.min(62,260/Math.max(1,String(p.times[i]||'').length))},light,p.times[i]||'')
    api.on(light,'click',()=>choose(i))
    api.on(light,'keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(i)}
      else if(e.key.startsWith('Arrow')){
        e.preventDefault()
        const j=(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+n)%n
        boats[j].light.focus({preventScroll:true})
        choose(j)
      }
    })
    return {ripples,rings,light,core,paper,shine}
  })
  let active=-1,position=0,H=655,phase=0
  function pose(a,t){
    position=a;phase=t
    const index=Math.max(0,Math.min(n-1,Math.round(a)))
    if(active!==index){
      active=index
      stop.textContent=stops[index]
      stop.style.fontSize=`min(15cqh,${Math.min(13,145/Math.max(1,String(stops[index]).length))}cqw)`
      note.textContent=p.details[index]||''
      boats.forEach(({light},i)=>{
        light.setAttribute('aria-pressed',i===active)
        light.setAttribute('tabindex',i===active?0:-1)
      })
    }
    boats.forEach(({light,ripples,rings,paper,core,shine},i)=>{
      const weight=Math.max(0,1-Math.abs(a-i))
      const x=(i+.5)*1000/n
      const y=H*(.722+.079*Math.sin(i*3.92+.83))
      const s=Math.min(H/630,3.24/n)*(1+.045*Math.sin(i*9))
      const bob=Math.sin(t*Math.PI)*Math.cos(i+t*6)*weight
      light.setAttribute('transform',`translate(${x} ${y+bob*10}) scale(${s}) rotate(${bob*6+i%3*1.7-1.6})`)
      ripples.setAttribute('transform',`translate(${x} ${y+8*s}) scale(${s})`)
      paper.setAttribute('opacity',.22+.78*weight)
      core.setAttribute('opacity',.13+.87*weight)
      shine.setAttribute('opacity',.25+.75*weight)
      rings.forEach((v,j)=>{
        v.setAttribute('transform',`scale(${1+j*.16+.25*t} ${1+j*.57+1.6*t})`)
        v.setAttribute('opacity',(.45+.45*weight)*(1-j*.26)*(1-.32*t))
      })
    })
  }
  function choose(i){
    const from=position
    api.tween(.66*p.duration,t=>pose(from+(i-from)*t*t*(3-2*t),t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function seek(t){pose((n-1)*t*t*(3-2*t),t)}
  function play(){api.tween(p.duration,seek)}
  api.resize((w,h)=>{
    // The wharf needs equal scale on both axes for the moon and the printed times.
    const height=h*1000/(w||1)
    H=p.naturalAspect&&w>0&&h>0?height:Math.max(510,Math.min(965,height))
    svg.setAttribute('viewBox',`0 0 1000 ${H}`)
    paintLandscape(H);pose(position,phase)
  })
  return {seek,play}
}
