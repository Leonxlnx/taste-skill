export const meta = {
  id:'curl-of-foam', title:'Curl of foam', kind:'transition',
  tags:['surf','woodblock','ocean'],
  use:'Carry a breaking wave between full-bleed coastal scenes.',
  interaction:'A hooked crest throws foam forward. The backwash reveals the next scene.',
  ratio:1.75,
  defaults:{paper:'#fffbe7',ink:'#092c50',accent:'#239da3',blue:'#1065a0',duration:1650}
}

export function mount(root,p,api) {
  const {from,to,svg} = api
  from.style.zIndex='0'
  api.css('.breaker{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}')
  to.style.zIndex='2'
  const sea=svg('svg',{class:'breaker','aria-hidden':'true'},root)
  const wave=svg('g',{},sea)
  const paint=(d,fill,group=wave)=>svg('path',{d,fill},group)
  // The axis is the nose of the breaker. The foot outruns the falling lip.
  const ocean='M-310 -20 H-61 C-55 15 -23 2 -6 15 Q4 22 1 36 Q-5 25 -17 29 C-40 41 -31 74 9 78 Q23 79 32 91 L42 125 H-310Z'
  paint(ocean,p.ink)
  paint('M-187 -24 H-63 C-51 27 -10 -4 -2 27 C-27 6 -51 31 -43 65 C-40 80 -25 95 5 105 L-164 120Z',p.blue)
  paint('M-79 -12 C-74 26 -20 -6 -4 23 C-31 6 -65 30 -60 59 Q-53 93 8 108 C-29 111 -70 95 -78 62 Q-80 42 -101 4Z',p.accent)
  paint('M-32 44 C-38 71 -15 75 4 78 Q23 78 35 103 Q17 82 -8 87 Q-42 84 -32 44Z',p.blue)
  // White fingers, overhangs and the small secondary spill at the foot.
  const lip=svg('g',{},wave)
  paint('M-71 -9 L-58 -9 Q-57 9 -34 9 Q-31 4 -26 9 C-19 4 -13 7 -13 10 Q-6 7 -1 13 Q-10 10 -5 14 Q6 11 8 21 Q4 17 1 19 C11 21 9 33 8 34 Q6 25 3 26 Q8 34 1 39 Q3 33 -3 32 Q-3 40 -8 41 C-5 33 -10 28 -14 33 Q-19 41 -22 38 Q-15 33 -18 31 Q-24 32 -28 40 Q-29 33 -24 29 Q-37 33 -40 47 Q-42 32 -27 24 Q-45 24 -54 41 Q-50 24 -29 20 C-61 25 -67 10 -71 -9Z',p.paper,lip)
  paint('M-46 17 Q-13 9 -4 25 Q-19 14 -46 17Z M-34 25 Q-20 17 -14 24 Q-19 20 -34 25Z',p.accent,lip)
  paint('M-25 69 Q-16 78 -5 75 Q-9 68 -17 68 Q-7 64 1 74 Q0 71 -5 68 Q5 68 7 76 Q9 72 6 69 Q14 70 14 78 Q17 77 17 73 Q21 76 21 80 Q30 78 34 92 Q24 81 15 85 L22 90 Q15 86 5 84 Q-12 84 -25 69Z',p.paper)
  for(let i=0;i<11;i++) {
    const x=-36-i*4.8
    paint(`M${x} ${27+i*1.6} C${x-12} 57 ${x-9} ${79+i} ${x+39} ${99+i} C${x-11} ${81+i} ${x-13} 56 ${x} ${27+i*1.6}Z`,i%3===0?p.paper:i<5?p.blue:p.ink)
  }
  for(let i=0;i<5;i++) {
    const y=87+i*4
    paint(`M-27 ${y-7} Q-17 ${y+1} 2 ${y} Q16 ${y} 26 ${y+8} C9 ${y-2} -11 ${y+9} -27 ${y-7}Z`,i%2?p.blue:p.accent)
  }
  const lashes=[
    [10,14,28,21,24],[13,22,22,18,40],[9,38,21,26,68],[-2,42,19,23,48],
    [-14,42,8,28,80],[4,9,20,7,30],[25,76,15,12,30],[31,81,18,9,47]
  ].map(([x,y,a,b,r],i)=>({x,y,a,b,r,node:paint(i%3?'M-4 0 Q1 -2 3 0 Q2 2 -4 0Z':'M-6 0 Q0 -3 4 1 Q1 0 -6 0Z',p.paper)}))
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>=.5
    to.inert=t<.5
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    sea.style.display=t===0||t===1?'none':''
    to.style.clipPath='none'
    if(!t||t===1) return
    const scale=Math.min(h,w*.94)/100
    const u=t*t*(3-2*t)
    const x=(w+147*scale)*u-44*scale
    const swell=Math.sin(Math.PI*t)
    wave.setAttribute('transform',`translate(${x} 0) scale(${scale} ${h/100})`)
    lip.setAttribute('transform',`translate(-18 21) rotate(${(t-.5)*17}) translate(18 -21)`)
    for(const {node,x,y,a,b,r} of lashes) {
      node.setAttribute('transform',`translate(${x+a*(t-.28)} ${y+b*(t-.45)**2*3}) rotate(${r+95*(t-.5)}) scale(${swell})`)
    }
    const X=n=>x+scale*n
    const y=n=>h*n/100
    const wake=`M-3 -3 H${X(-95)} C${X(-74)} ${y(23)} ${X(-103)} ${y(37)} ${X(-78)} ${y(74)} Q${X(-65)} ${y(94)} ${X(-22)} ${h+3} H-3Z`
    to.style.clipPath=`path("${wake}")`
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
