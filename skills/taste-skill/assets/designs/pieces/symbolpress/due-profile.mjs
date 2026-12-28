export const meta = {
  id:'due-profile',title:'Due in profile',kind:'component',
  tags:['ceramics','figure and ground','vessel','catalogue'],
  use:'Compare studio ceramics at a constant scale. Each pot shares its contour with two faces.',
  interaction:'Choose a vessel by name or press an arrow key. Tap the vase to see the next piece.',
  ratio:1.55,
  defaults:{paper:'#f9dfa6',ink:'#8f2516',accent:'#f18c65',font:'"Fraunces",Georgia,serif',
    text:'due',pieces:['Caraffa','Coppa','Orcio'],measurements:['26 cm','17 cm','23 cm'],duration:1320}
}

export function mount(root,p,api){
  api.css(`
    .kiln{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:min(2cqh,2cqw);padding:4cqh 4cqw 6cqh}
    .pot,.forms button{padding:0;background:none;border:0;cursor:pointer;min-width:0}
    .pot{min-height:0;position:relative}
    .pot:focus-visible{outline-offset:-3px}
    svg{width:100%;height:100%;display:block;overflow:visible}
    .forms{display:flex;justify-content:center;align-items:baseline;gap:min(5.1cqw,7cqh)}
    .forms button{font:500 min(2.5cqw,3.8cqh)/1.3 "DM Sans",sans-serif;letter-spacing:-.04em;padding:.35em 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .forms button[aria-pressed=true]{box-shadow:inset 0 -.1em}
    @container (aspect-ratio < 1){.forms button{font-size:min(4cqw,4cqh)}.kiln{padding:5cqh 2cqw 8cqh}}
  `)
  const kiln=api.el('div',{class:'kiln'},root)
  const advance=api.el('button',{class:'pot',type:'button'},kiln)
  const svg=api.svg('svg',{viewBox:'0 0 840 508','aria-hidden':'true'},advance)
  const clay=api.svg('g',{transform:'translate(420 0)',fill:'var(--ink)'},svg)
  const halves=[-1,1].map(()=>api.svg('path',{},clay))
  const lip=api.svg('ellipse',{fill:'var(--accent)'},clay)
  const stamp=api.svg('text',{'text-anchor':'middle',fill:'var(--paper)','font-weight':'600','letter-spacing':'-.065em'},clay,p.text)
  const size=api.svg('text',{'text-anchor':'middle',fill:'var(--paper)','font-family':'"DM Sans",sans-serif','font-weight':'500'},clay)
  const eyes=[-1,1].map(side=>{
    const g=api.svg('g',{},clay)
    api.svg('path',{d:'M-69 3C-32 -66 43 -49 87 4C29 -20 -10 -23 -69 3Z'},g)
    const lid=api.svg('g',{},g)
    api.svg('path',{d:'M-66 16 Q8 -37 76 17 Q-4 72 -66 16Z',fill:'var(--accent)'},lid)
    api.svg('path',{d:'M-14 -3Q9 -12 34 -5C57 47 -22 51 -14 -3Z'},lid)
    return {side,g,lid}
  })
  // Each pair gives radius and height at one station on the turning profile.
  const forms=[
    [133,35, 115,69, 102,131, 62,184, 88,209, 77,229, 86,239, 77,247, 79,275, 158,341, 164,406, 108,456, 112,478],
    [187,125, 161,151, 152,188, 118,222, 141,239, 126,254, 133,261, 125,268, 116,283, 125,310, 71,373, 92,416, 128,478],
    [98,72, 81,106, 92,144, 58,196, 81,215, 72,235, 82,242, 73,251, 89,275, 189,321, 202,410, 112,456, 110,478]
  ]
  const labels=forms.map((_,i)=>String(p.pieces?.[i]||meta.defaults.pieces[i]))
  const menu=api.el('div',{class:'forms',role:'group','aria-label':'Vessel shape'},kiln)
  const buttons=labels.map((v,i)=>{
    const b=api.el('button',{type:'button'},menu,v)
    api.on(b,'click',()=>choose(i,true))
    return b
  })
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let current=0,live=forms[0].slice()
  function draw(from,to,index,t){
    const q=from.map((v,i)=>{
      const position=1-i/(from.length-1)
      return v+(to[i]-v)*ease((t-.18*position)/.82)
    })
    live=q
    const [rim,top,neck,under,brow,bridge,nose,tip,phil,notch,upper,peak,part,line,lower,heel,chin,base,shoulder,chest,body,waist,ankle,sole,foot,end]=q
    const point=(x,y)=>x+' '+y
    // Descend each side as a single curve, mirroring every control point.
    function profile(s){
      const xy=(x,y)=>point(s*x,y)
      return `M${-1*s} ${top-11} Q${xy(rim,top-11)} ${xy(rim,top)} Q${xy(rim+3,under-5)} ${xy(neck,under)}
        C${xy(neck-10,under+8)} ${xy(brow-10,bridge-14)} ${xy(brow,bridge)}
        L${xy(nose,tip-9)} Q${xy(nose-8,tip)} ${xy(nose+5,tip+3)}
        Q${xy(phil+3,tip+5)} ${xy(phil,notch)}
        C${xy(phil,notch+6)} ${xy(upper,peak-7)} ${xy(upper,peak)}
        Q${xy(upper,peak+4)} ${xy(part,line)} Q${xy(lower-4,heel-3)} ${xy(lower,heel+3)}
        C${xy(lower+4,heel+10)} ${xy(chin-7,base-17)} ${xy(chin,base)}
        C${xy(chin+11,base+18)} ${xy(shoulder,chest-16)} ${xy(shoulder,chest)}
        Q${xy(2*body-shoulder,waist)} ${xy(ankle,sole)}
        Q${xy(ankle-6,sole+4)} ${xy(foot,end-7)} Q${xy(foot,end)} ${-1*s} ${end}Z`
    }
    halves.forEach((v,i)=>v.setAttribute('d',profile(i?1:-1)))
    lip.setAttribute('cy',top+3)
    lip.setAttribute('rx',rim-9)
    lip.setAttribute('ry',8)
    const pulse=Math.sin(Math.PI*t)
    const markY=base+(end-base)*.56
    const markSize=Math.min((end-base)*.535,(body*1.49)/Math.max(1.65,String(p.text).length*.615))
    stamp.setAttribute('font-size',markSize)
    stamp.setAttribute('x',-markSize*.032)
    stamp.setAttribute('y',markY)
    size.textContent=String(p.measurements?.[index]||'')
    size.setAttribute('font-size',Math.min(18,115/Math.max(1,size.textContent.length*.64)))
    size.setAttribute('y',markY+34)
    for(const {side,g,lid} of eyes){
      const close=Math.sin(Math.PI*ease((t-(side+1)*.075-.12)/.51))
      g.setAttribute('transform',`translate(${side*(brow+120+7*pulse)} ${bridge-23}) scale(${-side} 1)`)
      lid.setAttribute('transform',`translate(0 16) scale(1 ${1-.955*close}) translate(${pulse*8} -16)`)
    }
  }
  function mark(i){
    current=i
    advance.setAttribute('aria-label',p.text+' — '+labels[i]+' '+(p.measurements?.[i]||'')+'. Next vessel')
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  }
  function choose(i,notify){
    const start=live,old=current
    mark(i)
    api.tween(p.duration,t=>draw(start,forms[i],t<.42?old:i,t))
    if(notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function seek(t){mark(t<.42?0:1);draw(forms[0],forms[1],current,t)}
  api.on(advance,'click',()=>choose((current+1)%3,true))
  api.on(kiln,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      const i=(current+(e.key==='ArrowLeft'?2:1))%3
      if(e.target!==advance)buttons[i].focus({preventScroll:true})
      choose(i,true)
    }
  })
  api.resize((w,h)=>svg.setAttribute('viewBox',w<h?'78 -38 684 580':'0 0 840 508'))
  seek(0)
  return {seek,play:()=>choose((current+1)%3,false)}
}
