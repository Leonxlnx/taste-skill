export const meta={
  id:'accent-grave',title:'Accent grave',kind:'text',ratio:1.75,
  tags:['diacritics','hand lettering','proof'],
  use:'Lift accents from a phrase and restore them with a broad nib. Plain words receive a stress mark.',
  interaction:'Click a mark or use the arrow keys to repeat individual accents. Enter writes the full sequence.',
  defaults:{text:'à côté',font:'"Instrument Serif","Times New Roman",serif',ink:'#18231e',paper:'#d7f4b4',accent:'#3344cb',duration:1780}
}

// Path coordinates are in nib space. A companion stroke indicates the direction of pressure.
const marks={
  '\u0301':['M-20 -2Q-8 -21 19 -46L32 -33Q0 -11 -17 0Z','M-7 -26L8 -41M6 -14L24 -26'],
  '\u0300':['M19 0Q-3 -8 -33 -30L-22 -47Q5 -25 22 -2Z','M-16 -46L-2 -34M-26 -21L-9 -12'],
  '\u0302':['M-37 -2L-5 -43L7 -44L36 -5L33 -1L0 -23L-34 0Z','M-22 -28L-9 -44M17 -26L26 -11'],
  '\u0303':['M-44 -9Q-36 -42 -3 -28Q27 -13 41 -36C39 -11 24 -3 5 -10Q-29 -27 -41 -6Z','M-32 -32L-21 -35M8 -5Q21 -1 31 -9'],
  '\u0308':['M-35 -19Q-20 -37 -13 -18Q-11 0 -29 -6ZM14 -14Q8 -32 30 -28Q39 -11 24 -7Z','M-29 -32L-19 -34M12 -8L16 -4'],
  '\u030a':['M-20 -21C-24 -44 20 -55 20 -25C25 3 -18 10 -20 -21ZM-12 -18Q-5 -1 8 -14C19 -36 -11 -45 -12 -18Z','M-25 -21Q-27 -30 -19 -38M13 -3L19 -8'],
  '\u0304':['M-38 -19L34 -24L40 -10L-35 -6Z','M-9 -2L31 -5M-31 -24L-7 -25'],
  '\u030c':['M-37 -39L-33 -42L-1 -19L34 -44L37 -41L6 -3L-5 -1Z','M-23 -29L-8 -18M16 -8L27 -22'],
  '\u0327':['M4 -7L-5 8C36 9 14 53 -21 38L-20 33Q4 37 2 23Q0 14 -14 15L-6 -5Z','M11 40L16 34M8 3Q13 4 17 10'],
  stress:['M-10 -52L1 -54L0 -15L-4 -1ZM10 -5L23 -41L35 -34L13 -3ZM-15 -6L-41 -30L-30 -39L-13 -9Z','M-39 -24L-25 -14M7 -42L5 -32M27 -16L36 -28']
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim().replace(/\s+/g,' ')||meta.defaults.text
  const segments=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment):Array.from(copy.normalize('NFC'))
  api.css('.grave{display:block;width:100%;height:100%;padding:0;background:none;border:none;cursor:pointer;outline-offset:-4px}.grave svg{display:block;width:100%;height:100%}.grave text{font-size:190px;white-space:pre}')
  const button=api.el('button',{class:'grave',type:'button','aria-label':copy+' — restore the accents'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button)
  const ctx=api.el('canvas').getContext('2d')
  const rows=segments.map((letter,index)=>{
    const [base,key,other]=Array.from(letter.normalize('NFD'))
    const accent=key && marks[key] && !other?key:null
    const ch=accent?(base==='i'?'ı':base):letter
    return {index,accent,ch,type:api.svg('text',{fill:'var(--ink)'},svg,ch)}
  })
  if(!rows.some(n=>n.accent))rows.find(n=>n.ch.trim()).accent='stress'
  const inked=rows.filter(n=>n.accent)
  for(const a of inked){
    const [d,grain]=marks[a.accent]
    a.g=api.svg('g',{fill:'var(--accent)'},svg)
    a.offset=api.svg('path',{d,'fill-rule':'evenodd',opacity:.23},a.g)
    api.svg('path',{d,'fill-rule':'evenodd'},a.g)
    a.grain=api.svg('path',{d:grain,stroke:'var(--accent)','stroke-width':1.68,'stroke-linecap':'round',fill:'none','stroke-dasharray':'1 1',pathLength:1},a.g)
  }
  let phase=1,target=null
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
  function layout(){
    ctx.font='190px '+p.font
    let x=0,top=-110,bottom=0
    for(const n of rows){
      const m=ctx.measureText(n.ch)
      n.type.setAttribute('x',x)
      n.type.setAttribute('y',0)
      n.x=x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2
      n.down=n.accent==='\u0327'
      n.y=n.down?m.actualBoundingBoxDescent:-m.actualBoundingBoxAscent-9
      top=Math.min(top,-m.actualBoundingBoxAscent-(n.accent&&!n.down?69:0))
      bottom=Math.max(bottom,m.actualBoundingBoxDescent+(n.down?49:0))
      x+=Math.max(3,m.width-3.1)
    }
    const pad=Math.max(32,Math.min(x*.095,62))
    svg.setAttribute('viewBox',[-pad,top-29,x+pad*2,bottom-top+60].join(' '))
    render(phase,target)
  }
  function render(t,only){
    phase=t;target=only
    for(const n of rows){
      let load=0
      for(const [j,m] of inked.entries()){
        if(only && m!==only)continue
        const local=only?t:clamp((t-.58*j/Math.max(1,inked.length-1))/(inked.length===1?1:.42))
        const strength=Math.sin(Math.PI*clamp((local-.37)/.63))*(m.down?-1:1)
        load+=strength*Math.max(0,1-Math.abs(m.index-n.index)*.7)
      }
      n.type.setAttribute('transform','translate(0 '+(3*load)+') scale(1 '+(1-.095*load)+')')
    }
    inked.forEach((n,j)=>{
      const u=only?(only===n?t:1):clamp((t-.58*j/Math.max(1,inked.length-1))/(inked.length===1?1:.42))
      const q=smooth(u/.57),touch=Math.sin(Math.PI*clamp((u-.39)/.61))
      const dir=n.down?-1:1,lean=n.accent==='\u0300'?-1:1
      const x=n.x+lean*(1-q)*26,y=n.y+dir*(-39*(1-q)+touch*13)
      n.g.setAttribute('transform','translate('+x+' '+y+') rotate('+(lean*95*(q-1)+touch*7)+') scale('+(q+.29*touch)+' '+(q-.12*touch)+')')
      n.g.setAttribute('opacity',Math.min(1,5*u))
      n.grain.setAttribute('stroke-dashoffset',1-smooth((u-.46)/.51))
      n.offset.setAttribute('transform','translate('+(lean*(2+10*touch))+' '+(3-7*touch)+')')
    })
  }
  function seek(t){render(t,null)}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail){play();return}
    const m=svg.getScreenCTM()
    if(!m){play();return}
    const x=(e.clientX-m.e)/m.a
    const closest=inked.reduce((n,a)=>Math.abs(a.x-x)<Math.abs(n.x-x)?a:n)
    if(Math.abs(x-closest.x)>62){play();return}
    api.tween(p.duration*.51,t=>render(t,closest))
  })
  let cursor=-1
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    if(cursor<0 && e.key==='ArrowLeft')cursor=0
    cursor=(cursor+(e.key==='ArrowRight'?1:-1)+inked.length)%inked.length
    const mark=inked[cursor]
    api.tween(p.duration*.51,t=>render(t,mark))
  })
  layout()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)layout()})
  return {seek,play}
}
