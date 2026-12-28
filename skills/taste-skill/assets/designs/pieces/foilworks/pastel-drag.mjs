export const meta={
  id:'pastel-drag',title:'Pastel drag',kind:'component',ratio:1.55,
  tags:['pigments','materials','palette','art supplies'],
  use:'Sample a set of soft pastels on a dark sheet of laid paper.',
  interaction:'Press a pastel to draw a fresh colour sample, or choose one with the arrow keys.',
  defaults:{paper:'#1a2529',ink:'#f6efd9',accent:'#f2a0a9',font:'Barlow Condensed, Impact, sans-serif',text:'CONTÉ',colors:['#a4a8f3','#ee6547','#f2d972','#79bfa4','#86b6db','#d7d4be'],names:['Wisteria','Vermilion','Sulphur','Rose madder','Celadon','Cerulean','Chalk'],duration:1750}
}

export function mount(root,p,api){
  api.css(`
    svg{width:100%;height:100%;display:block;touch-action:pan-y;user-select:none;background:repeating-linear-gradient(3deg,#fff1 0 .4px,transparent 1px 3.2px),repeating-linear-gradient(85deg,#0002 0 .5px,transparent .8px 4px)}
    g[role]{cursor:pointer;outline:none}
    g[role]:focus-visible .focus{stroke:var(--ink);stroke-width:3}
    .type{letter-spacing:.015em;font-weight:700}
    .stick{filter:drop-shadow(3px 4px 1.7px #040b0d7a) drop-shadow(7px 7px 4px #040b0d52)}
  `)
  const s=api.svg,svg=s('svg',{viewBox:'-422 0 844 540',role:'group','aria-label':p.text+' pastels'},root)
  const defs=s('defs',{},svg)
  const colors=Array.from({length:7},(_,i)=>i===3?p.accent:(p.colors?.[i-(i>3)]||meta.defaults.colors[i-(i>3)]))
  const names=colors.map((_,i)=>p.names?.[i]||meta.defaults.names[i])
  let seed=72931
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const grad=s('linearGradient',{id:'pastel-round'},defs)
  for(const [offset,c,v] of [[0,'#000',.44],[.12,'#000',.03],[.26,'#fff',.29],[.45,'#fff',.08],[.64,'#000',.04],[.92,'#000',.24],[1,'#000',.51]])s('stop',{offset,'stop-color':c,'stop-opacity':v},grad)
  const tooth=s('pattern',{id:'pastel-grit',width:41,height:39,patternUnits:'userSpaceOnUse'},defs)
  for(let i=0;i<48;i++)s('ellipse',{cx:rand()*41,cy:rand()*39,rx:rand()*1.8,ry:.34+rand()*.45,fill:i%2?'#fff':'#000',opacity:rand()*.22},tooth)
  const swatch=s('g',{transform:'rotate(-3 0 116)'},svg)
  const dust=s('g',{id:'pastel-fibre'},defs)
  // Group fibres by pressure so the stroke stays dry at the ragged ends.
  for(let pass=0;pass<6;pass++){
    let lines=''
    for(let i=0;i<54;i++){
      const y=49+rand()*127,edge=Math.abs(112-y)/64,x=-328+edge**3*37+rand()*78
      lines+='M'+x+' '+y+'q160 '+(rand()*10-8)+' 310 '+(rand()*6-4)+'t'+(302-rand()*85-edge*30)+' '+(rand()*6-1)
    }
    s('path',{d:lines,fill:'none',stroke:'currentColor','stroke-width':1.4+rand()*2.9,opacity:.26+pass*.09,'stroke-dasharray':pass%3===0?'3 2 47 4 120 2':'none'},dust)
  }
  const clip=s('rect',{x:-370,y:20,width:740,height:190},s('clipPath',{id:'pastel-tip'},defs))
  const tail=s('rect',{x:-370,y:20,width:740,height:190},s('clipPath',{id:'pastel-tail'},defs))
  const sample=(front)=>{
    const g=s('g',{'clip-path':front?'url(#pastel-tip)':'url(#pastel-tail)'},swatch)
    s('use',{href:'#pastel-fibre'},g)
    return i=>g.setAttribute('color',colors[i])
  }
  const previous=sample(false),current=sample(true)
  // Keep the lettering on one intact layer as the two pigments meet beneath it.
  const name=s('text',{class:'type',x:-14,y:137,'text-anchor':'middle',fill:'var(--paper)',lengthAdjust:'spacingAndGlyphs'},swatch)
  let labelled=-1
  function label(i){
    if(i===labelled)return
    labelled=i
    const value=String(names[i]).toUpperCase()
    name.textContent=value
    name.setAttribute('textLength',Math.min(390,value.length*36))
    name.setAttribute('font-size',Math.max(28,Math.min(79,1060/value.length)))
  }
  const tray=s('g',{},svg),moving=s('g',{'pointer-events':'none'},svg)
  const pieces=colors.map((color,i)=>{
    const group=s('g',{role:'button','aria-label':names[i],tabindex:0},tray)
    s('rect',{class:'focus',x:-47,y:-15,width:94,height:276,rx:8,fill:'transparent'},group)
    const chalk=s('g',{class:'stick',id:'pastel-stick-'+i},group)
    const d='M-37 5 Q-32 -6 -21 -3 L-11 0 Q17 -6 35 1 L38 9 L36 230 Q34 243 5 241 L-25 242 L-36 236Z'
    s('path',{d,fill:color},chalk)
    s('path',{d:'M-36 9 Q-5 20 37 10 L36 4 Q3 -8 -34 3Z',fill:'#ffffff4c'},chalk)
    s('path',{d,fill:'url(#pastel-grit)'},chalk)
    const band=s('g',{},chalk)
    s('path',{d:'M-38 82 Q0 93 38 82V213 Q0 224 -38 213Z',fill:'var(--ink)',stroke:'#15100833','stroke-width':1.5},band)
    for(const y of [92,96,201,205])s('path',{d:'M-38 '+y+'q38 10 76 0',stroke:'var(--paper)','stroke-width':1.4,fill:'none'},band)
    s('text',{class:'type',transform:'translate(13 153) rotate(-90)','text-anchor':'middle',textLength:87,lengthAdjust:'spacingAndGlyphs','font-size':36,fill:'var(--paper)'},band,p.text)
    s('path',{d,fill:'url(#pastel-round)'},chalk)
    return group
  })
  const duplicate=s('use',{},moving)
  const smooth=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  const center=i=>(i-3)*103
  const seat=(i,amount)=>[center(i),254+(i%3)*7-amount*42,(i%3-1)*1.8-amount*4]
  const set=(el,values)=>el.setAttribute('transform','translate('+values[0]+' '+values[1]+') rotate('+values[2]+')')
  let selected=3,painting=-1,under=-1
  function draw(from,to,t){
    if(under!==from){previous(from);under=from}
    if(painting!==to){current(to);painting=to;duplicate.setAttribute('href','#pastel-stick-'+to)}
    const sweep=smooth((t-.24)/.48),reach=smooth(t/.24)-smooth((t-.72)/.28)
    label(sweep<.8?from:to)
    clip.setAttribute('width',740*sweep)
    tail.setAttribute('x',-370+740*sweep)
    for(let i=0;i<7;i++){
      const g=pieces[i]
      g.setAttribute('aria-pressed',String(i===selected))
      set(g,seat(i,i===to?(from===to?1:smooth(t/.3)):i===from?1-smooth(t/.38):0))
      g.style.opacity=i===to&&reach>0?'0':'1'
    }
    // A reference to the drawing is lifted clear of the resting sticks.
    moving.style.display=reach>0?'':'none'
    duplicate.style.visibility='visible'
    const a=seat(to,from===to||t>.5?1:0),b=[-294+591*sweep,162-31*(sweep-.5),-32+sweep*56]
    set(moving,b.map((z,i)=>a[i]+(z-a[i])*reach))
  }
  function choose(i){
    const from=selected
    selected=i
    api.tween(p.duration,t=>draw(from,i,t))
    if(from!==i)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  pieces.forEach((g,i)=>{
    api.on(g,'click',()=>choose(i))
    api.on(g,'keydown',e=>{
      const key=e.key
      if(key==='Enter'||key===' '){e.preventDefault();choose(i);return}
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key))return
      e.preventDefault()
      const j=key==='Home'?0:key==='End'?6:(i+(key==='ArrowLeft'||key==='ArrowUp'?6:1))%7
      pieces[j].focus({preventScroll:true});choose(j)
    })
  })
  function seek(t){selected=t<.5?3:4;draw(3,4,t)}
  draw(3,3,1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
