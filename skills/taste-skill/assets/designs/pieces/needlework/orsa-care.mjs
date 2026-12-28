export const meta={
  id:'orsa-care',title:'Orsa care label',kind:'component',ratio:1.55,
  tags:['care','label','garment','knitwear'],
  use:'Put the fibre content and care instructions inside a woven maker’s label.',
  interaction:'Press a laundry symbol to pull its instruction into view, or use the arrow keys to browse.',
  defaults:{paper:'#fff8e0',ink:'#111e3c',accent:'#bf2a26',font:'Bodoni Moda, Georgia, serif',images:['@material/4'],text:'ORSA',line:'MAGLIFICIO DI BIELLA',fibre:'100% MERINO WOOL',instructions:['Wash gently by hand','Do not bleach','Reshape and dry flat','Cool iron','Do not dry clean'],duration:4100}
}
export function mount(root,p,api) {
  api.css(`
    .wool{position:absolute;inset:0;isolation:isolate;display:grid;place-items:center;user-select:none;background:var(--ink)}
    .wool img,.wool:before{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:-1}
    .wool img{filter:saturate(.88) brightness(.85)}
    .wool:before{content:'';background:linear-gradient(112deg,#30200c50,transparent 58%,#16040350);z-index:0}
    .tag{position:relative;width:min(78cqw,116cqh);aspect-ratio:880/516;color:var(--ink);background:var(--paper);transform:rotate(-6deg);
      box-shadow:.15cqmin .5cqmin .4cqmin #37280055,.7cqmin 2cqmin 2.4cqmin #170e0766}
    .tag:before,.tag:after{content:'';position:absolute;pointer-events:none;inset:0}
    .tag:before{background:linear-gradient(90deg,#40320944,transparent 3%,#62605435 6%,transparent 11%,transparent 90%,#463b302d 95%,#fff5 98%,#5f422336),
      linear-gradient(172deg,transparent 17%,#fff3 26%,#3b25140b 45%,transparent 60%,#642a1119 95%)}
    .tag:after{background:repeating-linear-gradient(0deg,#58482712 0 .11cqmin,transparent .11cqmin .26cqmin),
       repeating-linear-gradient(90deg,#fff3 0 .12cqmin,#4d220412 .13cqmin .24cqmin,transparent .24cqmin .39cqmin);
       mix-blend-mode:multiply}
    .tag svg{display:block;width:100%;height:100%;position:relative;overflow:visible}
    .care{cursor:pointer;outline:none;touch-action:manipulation}
    .care:hover,.care:focus-visible,.care[aria-pressed=true]{color:var(--accent)}
    .care .hail{opacity:0}.care:focus-visible .hail{opacity:1}
    .large{font:600 182px var(--font);letter-spacing:-.08em}
    .small{font:650 24px Archivo,Arial,sans-serif;letter-spacing:5px}
    .description{font:600 29px Archivo,Arial,sans-serif;letter-spacing:1.4px}
    .care[aria-pressed=true] .marker{opacity:1}
  `)
  const w=api.el('div',{class:'wool'},root)
  api.el('img',{src:p.images?.[0],alt:'',draggable:false},w)
  const patch=api.el('div',{class:'tag'},w),s=api.svg
  const tag=s('svg',{viewBox:'0 0 880 516',role:'group','aria-label':p.text+' garment care'},patch)
  const def=s('defs',{},tag)
  const clip=s('clipPath',{id:'legend-window'},def)
  s('rect',{x:72,y:403,width:736,height:70},clip)
  for(const x of [30,850]) {
    s('path',{d:'M'+x+' 0V516',stroke:'#341100','stroke-width':6,'stroke-opacity':.14},tag)
    s('path',{d:'M'+x+' 2V515',stroke:'var(--paper)','stroke-width':4,'stroke-dasharray':'11 3'},tag)
    s('path',{d:'M'+(x+(x<440?7:-7))+' 0V516',stroke:'#412810','stroke-width':1.5,'stroke-dasharray':'2 12','stroke-opacity':.6},tag)
  }
  for(const y of [0,516]) {
    let edge=''
    for(let i=0;i<880;i+=3)edge+='M'+i+' '+y+'l'+(1+Math.sin(i*.22)*2.1)+' '+((y?1:-1)*(2.1+Math.sin(i*.84)*2.6))
    s('path',{d:edge,stroke:'var(--paper)','stroke-width':2.2,opacity:.91},tag)
    s('path',{d:'M0 '+(y?510:6)+'H880',stroke:'#3c251621','stroke-width':3},tag)
  }
  const lines=s('g',{fill:'currentColor','text-anchor':'middle'},tag)
  function label(parent,text,x,y,cls,len) {
    return s('text',{x,y,class:cls,textLength:len,lengthAdjust:'spacingAndGlyphs'},parent,text)
  }
  label(lines,p.line,440,64,'small',Math.min(670,Math.max(145,String(p.line).length*20.8)))
  label(lines,p.text,431,223,'large',Math.min(690,Math.max(198,String(p.text).length*147)))
  const signs=[
    'M-39 -12L-30 20H30L39 -12 M-34 -2q9 -8 17 0t17 0t17 0t17 0 M-4 -28L-9 -10q-2 4 2 6q3 1 4 -2l5 -15 M2 -21L-2 -3q-1 6 4 4l5 -20 M7 -19L4 -3q3 5 6 0l6 -18 -3 -12 -11 -4Z',
    'M0 -34L-36 25H36Z M-34 -30L34 29M34 -30L-34 29',
    'M-30 -30H30V30H-30Z M-19 0H19',
    'M-25 -24H23L35 23H-37Q-30 -4 -10 -4H29 M5 10a2.5 2.5 0 1 1 -5 0a2.5 2.5 0 1 1 5 0',
    'M0 -31a31 31 0 1 1 0 62a31 31 0 1 1 0 -62 M-32 -32L32 32M32 -32L-32 32'
  ]
  const instructions=signs.map((_,i)=>String(p.instructions?.[i]||meta.defaults.instructions[i]))
  const grips=signs.map((d,i)=>{
    const g=s('g',{class:'care',role:'button',tabindex:0,'aria-label':instructions[i],'aria-pressed':'false',transform:'translate('+(166+137*i)+' 321)'},tag)
    s('rect',{x:-62,y:-52,width:124,height:104,fill:'transparent'},g)
    s('rect',{x:-52,y:-51,width:104,height:102,fill:'none',stroke:'currentColor','stroke-width':2,class:'hail'},g)
    s('path',{d,fill:'none',stroke:'currentColor','stroke-width':5.2,'stroke-linecap':'round','stroke-linejoin':'round'},g)
    s('path',{class:'marker',opacity:0,d:'M-16 46H16',stroke:'currentColor','stroke-width':5},g)
    return g
  })
  const window=s('g',{'clip-path':'url(#legend-window)','text-anchor':'middle'},tag)
  const legends=[p.fibre,...instructions].map((text,index)=>{
    const l=label(window,text,440,449,'description',Math.min(700,Math.max(80,String(text).length*18)))
    l.setAttribute('fill',index?'var(--accent)':'var(--ink)')
    return l
  })
  let chosen=0
  function pose(a,b,k) {
    chosen=k<.5?a:b
    const direction=a>b?-1:1
    legends.forEach((l,i)=>{
      const offset=a===b?0:i===a?-k:(1-k)
      l.style.display=i===a||i===b?'':'none'
      l.setAttribute('aria-hidden',i!==chosen)
      l.setAttribute('transform','translate(0 '+(direction*offset*78)+')')
    })
    grips.forEach((g,i)=>g.setAttribute('aria-pressed',chosen===i+1))
    patch.style.transform='rotate('+(-6+Math.sin(k*Math.PI)*.8*direction)+'deg) translateY('+(-1.4*Math.sin(k*Math.PI))+'%)'
  }
  pose(0,0,1)
  function pick(index) {
    const a=chosen,b=a===index?0:index
    api.tween(385,t=>{
      pose(a,b,t*t*(3-2*t))
      if(t===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:b-1},bubbles:true,composed:true}))
    })
  }
  grips.forEach((g,i)=>{
    api.on(g,'click',()=>pick(i+1))
    api.on(g,'keydown',e=>{
      const next={ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5,Home:0,End:4,' ':i,Enter:i}
      if(e.key==='Escape'){pick(0);return}
      if(!Object.hasOwn(next,e.key))return
      e.preventDefault();grips[next[e.key]].focus();pick(next[e.key]+1)
    })
  })
  function seek(t) {
    const at=Math.min(4,Math.floor(t*5)),x=Math.min(1,Math.max(0,(t*5-at-.19)*2.2))
    pose(at,at+1,x*x*(3-2*x))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
