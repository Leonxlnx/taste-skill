export const meta = {
  id:'atlas-molt', title:'Atlas moth', kind:'transition',
  tags:['entomology','wings','illustration'],
  use:'Place a silk moth between textile chapters or nocturnal field studies.',
  interaction:'A dark pair of wings opens around an Atlas moth. The insect beats its wings and lifts away.',
  ratio:1.55,
  defaults:{paper:'#fff4ca',ink:'#251833',accent:'#e75e45',silk:'#f5ad53',duration:2030}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  api.css('.night,.atlas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.night{background:var(--ink);z-index:1}.atlas{z-index:3}')
  const night=api.el('div',{class:'night','aria-hidden':'true'},root)
  to.style.zIndex='2'
  const art=svg('svg',{class:'atlas','aria-hidden':'true',viewBox:'-111 -72 222 144','stroke-linejoin':'round'},root)
  const insect=svg('g',{},art)
  const paint=(g,d,fill,stroke,width)=>svg('path',{d,fill,stroke,'stroke-width':width},g)
  const {paper,ink,accent,silk}=p
  function illustrate(side) {
    const half=svg('g',{transform:`scale(${side} 1)`},insect)
    const hind=svg('g',{},half)
    paint(hind,'M1 0 Q33 -13 67 5 C81 19 70 46 53 51 Q48 60 41 56 Q32 61 26 54 Q18 57 13 48 Q5 45 4 35Z',silk,paper,.85)
    paint(hind,'M3 5 L63 2 Q77 31 50 42 Q42 49 37 44 Q29 49 25 43 Q15 43 12 35Z',ink)
    paint(hind,'M4 3 L61 5 Q62 27 44 31 Q18 40 4 3Z',accent,paper,1.45)
    paint(hind,'M19 11 Q25 7 43 11 Q43 21 29 26 Q21 23 19 11Z',paper,ink,2.1)
    paint(hind,'M9 35 L18 33 M17 47 L25 40 M27 53 L32 44 M40 56 L40 45 M52 50 L49 42 M62 42 L56 37 M70 32 L61 30','none',ink,.68)
    for(let i=0;i<6;i++) {
      const x=17+i*8,y=47-(x-35)**2*.022
      paint(hind,`M${x} ${y} q3 -4 5 0 q-2 2 -5 0`,paper)
    }
    const fore=svg('g',{},half)
    paint(fore,'M0 -12 C17 -32 51 -55 83 -54 Q104 -56 99 -35 Q91 -45 83 -33 C76 -18 76 1 57 7 Q35 14 2 4Z',silk,paper,1.1)
    paint(fore,'M2 -12 Q46 -53 87 -51 Q96 -51 97 -43 Q83 -50 77 -32 Q74 -11 54 1 Q29 6 2 0Z',ink)
    paint(fore,'M5 -11 Q38 -44 76 -48 C62 -43 73 -21 54 -11 Q35 2 5 -5Z',accent)
    paint(fore,'M9 0 C75 16 67 -29 74 -37 Q73 -9 63 0 Q44 12 9 0Z',paper)
    paint(fore,'M6 -11 Q32 -33 57 -35 Q44 -30 42 -21 Q40 -10 6 -11Z',ink)
    paint(fore,'M23 -14 Q34 -26 52 -31 Q48 -21 39 -16 Q34 -13 23 -14Z',paper)
    paint(fore,'M9 -14 Q40 -42 76 -48 M5 -9 Q40 3 60 -17 M16 -6 Q41 -6 49 -20','none',paper,.68)
    paint(fore,'M76 -46 Q90 -54 97 -41 Q88 -48 76 -37Z',accent)
    paint(fore,'M80 -43 Q84 -48 89 -45 Q85 -41 80 -43Z',paper,ink,.88)
    for(let i=0;i<6;i++) {
      const x=58+i*3.1,y=-2-i*i*.94
      paint(fore,`M${x} ${y}l1.5 -4 2.6 .1 -2 4Z`,silk)
    }
    paint(half,'M1 -16 Q5 -33 19 -38 Q7 -29 1 -16Z',paper)
    paint(half,'M5 -26 C9 -38 17 -38 22 -41 Q21 -32 5 -26Z',silk)
    for(let i=0;i<6;i++) paint(half,`M${8+i*2} ${-26-i*1.42}l-1 -5`,'none',ink,.48)
    return {fore,hind}
  }
  const wings=[illustrate(-1),illustrate(1)]
  paint(insect,'M0 -20 Q6 -20 5 -13 Q10 -4 5 6 Q7 25 0 32 Q-7 25 -5 6 Q-10 -4 -5 -13 Q-6 -20 0 -20Z',ink,paper,.91)
  paint(insect,'M-4 -11 Q0 -15 4 -11 L0 2Z M-4 4 L0 6 L4 4 L0 10Z',silk)
  for(let i=0;i<4;i++) paint(insect,`M${-4+i*.5} ${12+i*4}q${4-i*.5} 3 ${8-i} 0`,'none',paper,.8)
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let w=1,h=1,last=0
  function mask(u) {
    if(u<=0)return 'inset(50%)'
    if(u>=1)return 'none'
    const P=(x,y)=>`${w*(.5+u*x)} ${h*(.5+u*y)}`
    const side=s=>`C${P(.27*s,-.6)} ${P(.92*s,-1.47)} ${P(1.6*s,-1.2)}
      Q${P(1*s,-.76)} ${P(.87*s,-.09)} L${P(.73*s,.03)}
      C${P(1.21*s,.67)} ${P(.5*s,1.69)} ${P(0,.61)}`
    return `path("M${P(0,-.55)}${side(1)}
      C${P(-.5,1.69)} ${P(-1.21,.67)} ${P(-.73,.03)}
      L${P(-.87,-.09)} Q${P(-1,-.76)} ${P(-1.6,-1.2)}
      C${P(-.92,-1.47)} ${P(-.27,-.6)} ${P(0,-.55)}Z")`.replace(/\s+/g,' ')
  }
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>.42
    to.inert=t<.58
    from.style.display=t>=.5?'none':''
    to.style.display=t<=.5?'none':''
    night.style.display=t===0||t===1?'none':''
    art.style.display=t===0||t===1?'none':''
    night.style.clipPath=mask(ease(t/.48))
    to.style.clipPath=mask(ease((t-.52)/.48))
    const entry=ease((t-.095)/.32),exit=ease((t-.57)/.36)
    const beat=Math.sin(t*23-.65)**2
    const spread=.08+.92*entry-beat*(.56*exit+.15)
    insect.setAttribute('transform',`translate(${55*exit} ${38*(1-entry)-159*exit+2*Math.cos(t*14)}) rotate(${18*(1-entry)+22*exit}) scale(${entry*(1-.38*exit)})`)
    for(const {fore,hind} of wings) {
      fore.setAttribute('transform',`scale(${spread} 1) rotate(${10*(1-entry)-9*exit})`)
      hind.setAttribute('transform',`scale(${spread*.79+.21} 1) rotate(${4*beat})`)
    }
    art.style.opacity=String(1-ease((t-.8)/.15))
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
