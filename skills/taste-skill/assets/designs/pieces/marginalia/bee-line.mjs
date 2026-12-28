export const meta={
  id:'bee-line',title:'Bee line',kind:'text',ratio:1.75,
  tags:['natural history','illustration','flight'],
  use:'Let a pen-and-ink bee wake each letter of a name before settling on the last one.',
  interaction:'Tap the bee or press Enter to fly the line again. The arrow keys follow the flight.',
  defaults:{text:'Nectar',font:'"Fraunces",Georgia,serif',ink:'#28202a',paper:'#facb49',accent:'#fff7db',duration:2810}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim().replace(/\s+/g,' ')||meta.defaults.text
  api.css('.flight{width:100%;height:100%;display:block;background:none;padding:0;border:0;cursor:pointer;outline-offset:-4px}.flight svg{display:block;width:100%;height:100%}.flight text{font-weight:655;font-size:120px}')
  const button=api.el('button',{type:'button',class:'flight','aria-label':copy+' — fly the bee'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button)
  const trail=api.svg('path',{fill:'none',stroke:'var(--ink)','stroke-linecap':'round','stroke-width':2.1,'stroke-dasharray':'4.7 7.3',opacity:.83},svg)
  const runs=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment):Array.from(copy)
  const letters=runs.map(ch=>({ch,node:api.svg('text',{fill:'var(--ink)','xml:space':'preserve'},svg,ch)}))
  const fly=api.svg('g',{stroke:'var(--ink)','stroke-width':1.65,'stroke-linejoin':'round','stroke-linecap':'round',fill:'none'},svg)
  const line=(d,group=fly,opts={})=>api.svg('path',{d,...opts},group)
  const ink='var(--ink)',cream='var(--accent)',gold='var(--paper)'
  // A pair of veined wings, with a much shorter folded hind wing.
  function wing(){
    const group=api.svg('g',{},fly)
    line('M3 -6C-7 -26 -41 -45 -45 -29C-48 -16 -12 -10 3 -6Z',group,{fill:cream})
    line('M-3 -8Q-20 -9 -34 -19L-29 -27 -16 -23 -12 -16 -20 -10M-29 -27L-34 -35M-34 -19L-40 -22 -44 -30M-12 -16L1 -7M-16 -23L-14 -26',group,{'stroke-width':.85})
    line('M-1 -5C-21 -10 -40 -19 -39 -12C-38 -5 -16 -3 -1 -5Z',group,{fill:cream,'stroke-width':1.2})
    line('M-36 -13L-31 -8L-26 -12L-17 -6',group,{'stroke-width':.8})
    return group
  }
  const far=wing()
  const legs=api.svg('g',{},fly)
  line('M-6 6Q-10 14 -14 14L-19 20 -24 20M-1 6L-1 14 2 20 7 20M5 5Q10 10 11 15L17 19 21 18M-6 6L-16 9 -21 16 -24 16M5 6L2 15 0 20 -4 20',legs)
  line('M-10 12Q-10 17 -16 17L-18 15Q-14 9 -10 12Z',legs,{fill:gold})
  line('M-9 -6Q-22 -13 -34 4L-38 7 -33 7C-26 16 -12 14 -4 6Z',fly,{fill:ink})
  line('M-25 -4Q-31 2 -25 11L-21 12Q-26 2 -19 -6ZM-15 -6Q-21 5 -14 11L-10 9Q-14 3 -9 -5Z',fly,{fill:gold,stroke:'none'})
  line('M-8 -7L-8 -11 -5 -10 -3 -13 -1 -11 2 -13 4 -10 8 -11 9 -7 12 -5 10 0 12 3 8 7 6 10 4 9 2 12 -2 9 -6 11 -7 7 -10 6 -9 2 -12 -2Z',fly,{fill:ink})
  line('M7 -7Q19 -12 20 0L18 4 17 7 13 5Q7 6 7 -7Z',fly,{fill:gold})
  line('M12 -5C18 -8 19 -1 16 2Q10 4 12 -5Z',fly,{fill:ink})
  line('M14 -8Q15 -15 20 -17M17 -7Q24 -14 29 -12M19 3L24 7')
  line('M-6 -4L-5 -7M-4 -1L-2 -6M-1 0L1 -4M3 -3L5 -6M-4 5L-5 3M5 5L4 2M0 5L0 3M14 -3L15 -4',fly,{stroke:cream,'stroke-width':1})
  const near=wing()
  let phase=1,lastX=0,lastY=0,flightLength=1,waypoints=[]
  const ctx=api.el('canvas').getContext('2d')
  const clamp=x=>Math.min(1,Math.max(0,x))
  function layout(){
    ctx.font='655 120px '+p.font
    const cap=ctx.measureText(copy)
    const base=((cap.actualBoundingBoxAscent||84)-(cap.actualBoundingBoxDescent||3))/2
    let x=0
    for(const l of letters){
      const m=ctx.measureText(l.ch)
      l.x=x;l.w=m.width;l.roof=base-m.actualBoundingBoxAscent
      x+=Math.max(2,m.width-4.3)
      l.node.setAttribute('y',base)
    }
    const w=Math.max(52,x+4.3),lo=-w/2,hi=w/2
    for(const l of letters){l.x+=lo;l.node.setAttribute('x',l.x)}
    const final=letters.at(-1)
    lastX=final.x+final.w*.51;lastY=final.roof-20
    const loop=Math.min(1,w/290),b=lo+w*.37,rise=Math.min(-94,lastY-24)
    const y=base+(cap.actualBoundingBoxDescent||4)+18
    // A downward pass between the letters, a loop under the baseline and a final climb.
    const d=['M',lo-38,4,'C',lo-54,-67,lo+18,-115,lo+w*.2,-72,
      'S',b+40*loop,y+49,b-6*loop,y+26,
      'C',b-46*loop,y+5,b+8*loop,y-37,b+31*loop,y-11,
      'C',b+60*loop,y+26,hi+45,y+22,hi+30,-8,
      'C',hi+21,rise-10,lastX-62*loop,rise-23,lastX-52*loop,rise+4,
      'Q',lastX-45*loop,rise+20,lastX,lastY].join(' ')
    trail.setAttribute('d',d)
    flightLength=trail.getTotalLength()
    waypoints=Array.from({length:161},(_,i)=>trail.getPointAtLength(flightLength*i/160))
    const top=Math.min(-155,rise-70),bottom=y+58
    svg.setAttribute('viewBox',[lo-75,top,w+150,bottom-top].join(' '))
    seek(phase)
  }
  function seek(t){
    phase=t
    const u=clamp(t/.934),f=u*u*(3-2*u),v=f*160,i=Math.min(159,Math.floor(v)),a=waypoints[i],b=waypoints[i+1]
    const x=a.x+(v-i)*(b.x-a.x),y=a.y+(v-i)*(b.y-a.y)
    const alight=clamp((t-.895)/.105)
    // The final dash absorbs the undrawn part of the track.
    const shown=flightLength*f
    const dashes=Math.floor(shown/12),parts='4.7 7.3 '.repeat(dashes)
    trail.setAttribute('stroke-dasharray',parts+Math.min(4.7,shown%12)+' '+(flightLength+2))
    const bank=Math.atan2(b.y-a.y,Math.abs(b.x-a.x)+.05)*27*(1-alight)
    fly.setAttribute('transform','translate('+x+' '+(y+Math.sin(alight*Math.PI)*2)+') rotate('+bank+')')
    const flap=(1-alight)*Math.sin(t*129)
    near.setAttribute('transform','rotate('+(6+flap*27)+')')
    far.setAttribute('transform','rotate('+(40+flap*17)+') scale(.86 .98)')
    legs.setAttribute('transform','scale(1 '+(.55+alight*.45)+')')
    for(const l of letters){
      const distance=(x-l.x-l.w*.5)/Math.max(l.w,42)
      const bounce=Math.exp(-1.75*distance*distance)*Math.sin(Math.PI*u)*(y<0?1:-1)
      const land=l===letters.at(-1)?Math.sin(alight*Math.PI)*2:0
      l.node.setAttribute('transform','translate(0 '+(11*bounce+land)+') rotate('+(bounce*7)+' '+(l.x+l.w/2)+' 0)')
    }
  }
  function play(){api.tween(p.duration,seek)}
  layout()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)layout()})
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault();seek(clamp(phase+(e.key==='ArrowRight'?.04:-.04)))
  })
  return {seek,play}
}
