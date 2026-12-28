export const meta={
  id:'tiger-diction',title:'Vowels for a tiger',kind:'component',
  tags:['phonics','read aloud','picture book'],
  use:'Prompt a reader to sing through the vowels with a wide-mouthed tiger.',
  interaction:'Tap a letter or sweep across the lettering. Tab and Enter choose a vowel, arrow keys move between them.',
  ratio:1.75,
  defaults:{paper:'#53417f',ink:'#1a1825',accent:'#ff8a34',font:'Fraunces, Georgia, serif',tongue:'#f16f76',text:'AEIOU',duration:3400}
}
export function mount(root,p,api){
  const k=p.ink,c=p.accent,h=p.tongue,w='#fff5d5',b='#98dbc3',y='#fae354'
  const chars=Array.from(String(p.text||'AEIOU').replace(/\s/g,'')).slice(0,8)
  if(!chars.length)chars.push('A')
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;user-select:none}g[role=button]{cursor:pointer}g[role=button]:focus-visible{outline:none}g[role=button]:focus-visible .underline{opacity:1}.underline{opacity:0}')
  const v=api.svg,svg=v('svg',{role:'group','aria-label':'Choose a sound for the tiger'},root)
  const g=(parent,transform)=>v('g',{transform},parent)
  const draw=(parent,d,fill,stroke,sw)=>v('path',{d,fill,stroke,'stroke-width':sw,'stroke-linecap':'round','stroke-linejoin':'round'},parent)
  const dot=(parent,cx,cy,r,fill)=>v('circle',{cx,cy,r,fill},parent)
  const tx=(el,d)=>el.setAttribute('transform',d)
  const defs=v('defs',{},svg)
  const hair=v('pattern',{id:'tiger-fur',width:23,height:16,patternUnits:'userSpaceOnUse',patternTransform:'rotate(29)'},defs)
  draw(hair,'M0 0L17 2L8 3ZM9 8L22 7L13 9ZM1 13L16 11L4 14Z',k)
  const stage=g(svg)
  const shoulder='M-940 161Q-363 129 104 169Q208 202 301 367L327 324L328 424L361 406L315 560L524 1130H-940Z'
  draw(stage,shoulder,c)
  draw(stage,shoulder,'url(#tiger-fur)').setAttribute('opacity','.28')
  draw(stage,'M-330 165L79 242L-112 204L84 273L-71 258L146 361L-32 332L139 415L86 402L196 510L-40 468L42 529L-107 489L12 641L-180 545L-250 211Z',k)
  draw(stage,'M201 233L330 271L301 368L327 324L328 424L361 406L315 560L363 700L151 609L209 529L168 526L220 468L163 461L212 414L154 406L211 354L163 347Z',w)
  const animal=g(stage)
  const ear=g(animal,'translate(141 137)')
  draw(ear,'M-32 73Q-134 -13 -88 -87Q-51 -143 52 -28Z',k)
  draw(ear,'M-52 33Q-107 -43 -67 -73Q-46 -95 22 -21L-9 -37L-14 -14L-51 -26L-38 -5Z',w)
  draw(ear,'M-55 -4Q-78 -33 -59 -49Q-46 -57 -31 -37Z',h)
  const throat=draw(animal,'',k)
  const lower=g(animal)
  draw(lower,'M-60 -33Q0 23 162 47Q211 47 206 86Q199 157 55 146L73 170L22 146L14 174L-58 121Z',c)
  draw(lower,'M13 44Q104 68 170 46Q227 43 198 101Q171 139 60 113L58 133L26 104Z',w)
  draw(lower,'M22 8Q97 59 193 40Q172 95 50 78Z',k)
  draw(lower,'M39 59Q109 38 116 25Q143 -2 167 20Q161 68 39 69Z',h)
  draw(lower,'M149 63L178 18L181 59Z',w)
  draw(lower,'M98 100Q151 112 186 88Q153 124 98 100Z',k)
  const head='M30 265L81 234L38 211L86 190L52 167Q179 36 311 79Q369 98 373 155Q395 166 432 158L456 209Q429 228 393 246Q319 241 242 279L212 318L153 287L93 308L117 269Z'
  draw(animal,head,c)
  draw(animal,head,'url(#tiger-fur)').setAttribute('opacity','.29')
  draw(animal,'M103 129L208 188L161 102L216 78L249 152L242 73L275 72L284 124L307 76Q340 88 357 110L314 109L338 119L290 131L236 109L293 155L242 143L255 182L202 164L252 204L142 161L198 227L78 163Z',k)
  draw(animal,'M43 213L197 237L120 196L226 210L253 242L158 249L218 270L138 263L72 253L111 239Z',k)
  draw(animal,'M106 290L232 277L198 297L228 341L180 309L196 335Z',k)
  const eye=g(animal,'translate(315 160)')
  draw(eye,'M-62 -14Q-31 -53 25 -25L42 3L-2 23L-41 22L-18 7Z',w)
  draw(eye,'M-60 -16Q1 -46 37 -5Q15 35 -19 2L-35 -7Z',k)
  dot(eye,6,-5,18,y);dot(eye,12,-6,11,k);dot(eye,9,-11,3.8,w)
  draw(eye,'M-54 -22L-79 -39Q-29 -40 13 -24Z',k)
  const muzzle=g(animal)
  draw(muzzle,'M-6 7Q28 -36 84 -12Q126 11 109 45Q96 69 56 65Q30 105 -4 88Q-30 70 -19 45L-66 66L-49 43L-87 48L-25 16Z',w)
  draw(muzzle,'M39 -17Q62 -32 107 -28Q133 -24 118 -4L86 19L62 11Z',k)
  draw(muzzle,'M66 -19L109 -20Q89 -7 66 -19Z',h)
  draw(muzzle,'M86 10Q75 53 53 61Q94 71 112 38Q95 57 70 52Z',k)
  draw(muzzle,'M-34 91L1 117L4 85ZM33 77L72 111L74 62Z',w,k,3)
  for(const [x,z] of [[4,28],[20,19],[38,31],[10,47],[30,53]])dot(muzzle,x,z,4,k)
  draw(muzzle,'M6 38Q-72 7 -122 31M9 49Q-70 31 -133 78M7 56Q-58 53 -103 111','none',k,3.8)
  const roar=g(stage)
  draw(roar,'M-3 -38L16 -94L31 -85L4 -35ZM13 4L49 -15L55 7L16 13ZM9 48L35 73L21 82L0 51Z',h)
  const letters=g(stage),count=chars.length,slot=410/count
  const pieces=chars.map((char,i)=>{
    const node=v('g',{role:'button',tabindex:0,'aria-label':'Sing '+char},letters)
    v('rect',{x:-slot/2,y:-85,width:slot,height:170,fill:'transparent'},node)
    const shape=g(node)
    const attrs={'font-family':'var(--font)','font-weight':900,'font-size':126,'text-anchor':'middle',textLength:Math.min(96,slot*.83),lengthAdjust:'spacingAndGlyphs'}
    v('text',{...attrs,x:4,y:45,fill:k},shape,char)
    const body=v('text',{...attrs,x:0,y:39,fill:w},shape,char)
    draw(node,'M-'+slot*.33+' 74h'+slot*.66,'none',w,4).setAttribute('class','underline')
    const rays=draw(shape,'M-17 -69L-32 -94L-23 -99ZM-2 -71L-7 -110L6 -108ZM15 -69L20 -98L30 -90Z',y)
    return {node,shape,body,rays}
  })
  let chosen=-1,amount=0,tall=false,emphasis=0
  const mouth=i=>({A:.91,E:.45,I:.18,O:.77,U:.56}[chars[i].toUpperCase()]??(.32+.57*Math.sin(i+1)**2))
  function pose(i,value,stress=0){
    amount=value;emphasis=stress
    const lift=value*11+stress*4
    tx(animal,'translate(0 '+(-lift)+') rotate('+(-lift*.35)+' 218 250)')
    tx(ear,'translate(141 137) rotate('+(stress*18-12*value)+')')
    tx(lower,'translate(227 233) rotate('+(-11+33*value+8*stress)+')')
    throat.setAttribute('d','M123 209L410 192Q288 '+(263+value*80)+' '+(420-50*value)+' '+(266+125*value)+'L230 345Z')
    tx(eye,'translate(315 160) scale(1 '+(1-stress*.57)+')')
    tx(muzzle,'translate(348 '+(188-6*value)+') rotate('+(-7*stress)+')')
    tx(roar,'translate(456 '+(284+13*value)+') rotate('+(-6*value)+') scale('+(.68+.25*stress)+')')
    pieces.forEach(({node,shape,body,rays},j)=>{
      const active=i===j
      const x=502+(j+.5)*slot,z=256+60*Math.sin(j*1.3+.6)-16*j/Math.max(1,count-1)
      tx(node,'translate('+x+' '+z+')')
      tx(shape,'rotate('+((tall?42:0)+10*Math.sin(j*2.7+.3)+stress*(active?-12:5))+') scale('+(active?1.08+stress*.17:.73+.09*Math.sin(j+value))+')')
      if(chosen!==i){
        node.setAttribute('aria-pressed',active?'true':'false')
        body.setAttribute('fill',active?y:j%2?w:b)
        rays.style.opacity=active?'1':'0'
      }
    })
    chosen=i
  }
  function sing(i,focus=false){
    if(focus)pieces[i].node.focus({preventScroll:true})
    const start=amount,prev=chosen
    api.tween(p.duration/count,t=>{
      const e=1-(1-t)**3,energy=Math.sin(Math.PI*t)
      pose(i,start+(mouth(i)-start)*e,energy)
    })
    if(prev!==i)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  pieces.forEach(({node},i)=>{
    api.on(node,'pointerenter',e=>{if(e.buttons===1&&i!==chosen)sing(i)})
    api.on(node,'click',()=>sing(i))
    api.on(node,'keydown',e=>{
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
      if(step||e.key===' '||e.key==='Enter'){e.preventDefault();sing((i+(step||0)+count)%count,!!step)}
    })
  })
  api.resize((width,height)=>{
    tall=width<height
    svg.setAttribute('viewBox',tall?'8 -241 764 1043':'0 0 958 546')
    tx(stage,tall?'rotate(-53 469 265)':'rotate(0)')
    if(chosen>=0)pose(chosen,amount,emphasis)
  })
  function seek(t){
    const q=t*count,i=Math.min(count-1,Math.floor(q)),u=q-i
    const prev=mouth(i?i-1:0)
    pose(i,prev+(mouth(i)-prev)*(1-(1-u)**3),Math.sin(u*Math.PI))
  }
  pose(0,mouth(0))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
