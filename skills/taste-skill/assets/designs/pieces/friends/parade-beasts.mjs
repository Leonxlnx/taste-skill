export const meta={
  id:'parade-beasts',title:'Parade beasts',kind:'component',ratio:1.38,
  tags:['costume','parade','collage','co-design'],
  use:'Let three people invent a parade costume together, one person per moving part.',
  interaction:'Swipe a piece sideways or tap it to trade costumes. Use Up and Down to pick a piece and Left or Right to swap it.',
  defaults:{
    paper:'#ffc1bb',ink:'#21172b',accent:'#e53328',font:'Fraunces, Georgia, serif',
    blue:'#244cbe',gold:'#ffd634',white:'#ffffed',
    heads:['A heron','A hare','A tiger'],coats:['in stripes','in bloom','in checks'],feet:['on skates','in boots','on stilts'],
    duration:2340
  }
}
export function mount(root,p,api){
  const {ink,accent,blue,gold,white}=p
  api.css(`
    .parade{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;user-select:none;overflow:visible}
    .piece{cursor:grab;outline:none}
    .piece:active{cursor:grabbing}
    .piece:focus-visible .underline,.piece:hover .underline{opacity:1}
    .piece text{letter-spacing:-.061em}
  `)
  const svg=api.svg('svg',{class:'parade',viewBox:'0 0 1000 742','stroke-linejoin':'round'},root)
  const path=(g,d,fill,stroke='none',width=1)=>api.svg('path',{d,fill,stroke,'stroke-width':width},g)
  const circle=(g,x,y,r,fill)=>api.svg('circle',{cx:x,cy:y,r,fill},g)
  const group=(g,transform='translate(0 0)')=>api.svg('g',{transform},g)
  function eye(g,x,y,r){
    circle(g,x,y,r+3,ink)
    circle(g,x,y,r,white)
    circle(g,x+r*.23,y,r*.63,ink)
    circle(g,x+r*.4,y-r*.21,r*.14,white)
  }
  function star(g,x,y,r,fill){
    const motif=group(g,`translate(${x} ${y}) scale(${r/25})`)
    path(motif,'M0 -25 Q4 -4 23 -18 Q9 -3 25 0 Q5 1 19 18 Q2 6 0 25 Q-2 5 -19 20 Q-7 2 -25 0 Q-6 -4 -21 -19 Q-3 -5 0 -25',fill)
  }
  function rosette(g,x,y,r,c){
    const motif=group(g,`translate(${x} ${y}) scale(${r/40})`)
    for(let i=0;i<8;i++){
      const leaf=group(motif,'rotate('+(i*45)+')')
      path(leaf,'M0 0 Q-24 -29 0 -43 Q24 -30 0 0',c)
    }
    circle(motif,0,0,13,ink)
    circle(motif,0,0,8,gold)
  }
  const heads=[
    g=>{
      path(g,'M-45 281 C-28 196 -194 167 -217 73 Q-135 110 -70 95 L-157 18 Q-45 13 -4 73 Q87 45 131 109 Q135 180 47 183 L62 281Z',blue)
      path(g,'M-110 111 Q-133 104 -184 91 Q-75 137 -41 199 Q-21 234 -10 280 L55 280 Q26 209 36 151 Q76 181 121 142 Q70 64 -21 101 Q-69 83 -111 47 Q-86 94 -46 114Z',white)
      path(g,'M95 117 L296 161 L95 167 L61 139Z',gold)
      path(g,'M85 148 L296 161 L96 167Z',ink)
      path(g,'M-93 109 Q-31 125 15 114 Q51 78 90 114 Q64 108 33 148 Q0 164 -93 109',ink)
      eye(g,34,123,20)
      path(g,'M-19 179 Q14 182 24 198 Q3 196 -19 179 M3 209 Q22 207 30 226 Q13 225 3 209 M13 236 Q33 235 44 252 Q22 254 13 236',accent)
      star(g,-84,83,15,gold)
    },
    g=>{
      path(g,'M-62 277 Q-104 235 -56 182 Q-214 134 -207 36 Q-72 38 3 151 Q-44 66 8 7 Q80 78 63 139 Q173 137 196 208 Q173 263 70 245 L56 277Z',white)
      path(g,'M-51 167 Q-183 111 -184 59 Q-78 78 -51 167 M24 43 Q56 106 45 138 Q11 95 24 43',accent)
      path(g,'M-58 183 Q-23 126 80 136 L137 176 L78 208Z',gold)
      eye(g,76,166,19)
      path(g,'M159 197 L202 199 Q206 212 184 218Z M109 213 L234 188 L116 218 L246 231 L112 223 L221 260Z',ink)
      circle(g,8,214,21,accent)
      rosette(g,-42,158,28,blue)
    },
    g=>{
      circle(g,-109,99,62,ink);circle(g,-109,99,44,accent)
      circle(g,108,93,64,ink);circle(g,108,93,41,accent)
      path(g,'M-149 170 Q-157 56 -3 54 Q149 45 160 145 L189 190 L156 191 L173 221 L123 219 Q108 247 53 276 H-68 Q-127 267 -139 206 L-182 219 L-158 184 L-185 164Z',gold)
      path(g,'M-95 72 L-45 143 L-60 61 M-15 58 L3 129 L20 55 M51 60 L56 137 L88 67 M-151 144 L-88 168 L-162 166 M-148 192 L-64 201 L-142 219 M159 140 L114 167 L161 164 M155 194 L89 206 L138 218',ink)
      eye(g,-52,158,21);eye(g,71,151,21)
      circle(g,-10,214,41,white);circle(g,48,212,41,white)
      path(g,'M-12 177 Q17 165 51 176 L20 207Z',ink)
      for(const d of [-1,1]){
        const side=group(g,`translate(20 193) scale(${d} 1)`)
        path(side,'M26 11 L181 -5 L32 17 L173 37 L35 23 L153 65 L26 29Z',ink)
      }
    }
  ]
  function arms(g,c){
    path(g,'M-44 292 Q-164 305 -222 401 L-262 366 L-280 390 L-219 467 Q-104 435 -61 392Z M66 290 Q170 318 194 409 L264 331 L291 349 L215 470 Q137 459 74 387Z',c)
    path(g,'M-269 401 L-311 377 L-286 373 L-305 346 L-273 351 L-268 330 L-246 376Z M261 352 L257 306 L271 320 L300 289 L297 323 L318 320 L285 361Z',ink)
    star(g,-205,427,20,white);star(g,184,413,17,white)
  }
  function collar(g,c){
    path(g,'M-159 305 Q-147 248 -74 254 Q-33 273 71 252 Q160 256 141 311 Q117 337 84 310 Q50 348 18 316 Q-16 350 -55 319 Q-91 343 -112 312 Q-143 333 -159 305Z',c)
    for(let i=0;i<8;i++)circle(g,-122+i*34,292+9*Math.sin(i*.47),4,white)
  }
  const coats=[
    g=>{
      arms(g,blue)
      path(g,'M-98 277 Q-190 338 -141 409 Q-193 441 -198 493 Q-82 534 165 499 Q152 431 119 407 Q155 327 69 271Z',accent)
      for(let j=0;j<7;j++){
        const x=-103+j*28,b=(j-3)*11
        path(g,`M${x} 283 Q${x+b*1.52} 364 ${x+b*.51} 409 Q${x+b*1.94} 466 ${x+b*1.7} 497 L${x+b*1.7+20} 498 Q${x+b*1.8+22} 463 ${x+b*.51+18} 410 Q${x+b*1.41+23} 358 ${x+17} 289Z`,white)
      }
      path(g,'M-143 400 Q9 413 120 395 L131 419 Q6 437 -154 424Z',ink)
      star(g,12,414,32,gold)
      collar(g,blue)
    },
    g=>{
      arms(g,accent)
      path(g,'M-149 300 Q-62 234 110 292 Q185 404 146 490 Q42 539 -165 493 Q-217 420 -149 300Z',blue)
      for(const [x,y,r] of [[-126,377,41],[-47,341,37],[39,372,45],[104,336,32],[86,456,54],[-21,447,52],[-119,464,38]])rosette(g,x,y,r,y%2?white:accent)
      collar(g,gold)
    },
    g=>{
      arms(g,gold)
      path(g,'M-147 279 L133 279 L166 508 L-180 505Z',white)
      for(let r=0;r<5;r++)for(let q=0;q<7;q++){
        if((r+q)%2)continue
        const x=-147+q*40+(q-3.5)*r*1.7
        path(g,`M${x} ${280+r*45} h${40+r*1.7} l${(q-2.5)*1.7} 45 h-${41.7+r*1.7}Z`,ink)
      }
      for(let j=0;j<3;j++)star(g,-7,334+j*62,22,accent)
      collar(g,accent)
    }
  ]
  const feet=[
    g=>{
      for(const side of [-1,1]){
        const leg=group(g,`translate(${side*65} 485) rotate(${-side*12})`)
        path(leg,'M-38 0 H33 L18 121 L-22 115Z',ink)
        for(let i=0;i<5;i++)path(leg,`M-24 ${23+i*16} h42 v7 h-42Z`,white)
        path(leg,'M-39 97 L28 97 Q42 143 99 133 Q136 138 127 169 L-42 170Z',gold)
        path(leg,'M-44 170 H129 V184 H-44Z M34 113 L14 127 L44 119 L29 136 L56 125 L47 145 L65 132Z',ink)
        for(const x of [-18,96]){circle(leg,x,197,23,blue);circle(leg,x,197,10,white);circle(leg,x,197,5,ink)}
      }
    },
    g=>{
      for(const side of [-1,1]){
        const leg=group(g,`translate(${side*79} 477) scale(${side} 1) rotate(-8)`)
        path(leg,'M-36 0 H35 L29 120 L-29 120Z',ink)
        path(leg,'M-52 60 L61 54 L48 142 Q139 103 151 194 H32 L-4 178 V199 H-52Z',blue)
        path(leg,'M-55 53 L66 44 L65 70 L-53 78Z',gold)
        star(leg,4,117,31,white)
      }
    },
    g=>{
      for(const side of [-1,1]){
        const leg=group(g,`translate(${side*77} 480) rotate(${-side*13})`)
        path(leg,'M-29 0 H34 L25 82 H-19Z',gold)
        path(leg,'M-16 20 H6 V241 H-16Z M-44 99 H94 V114 H-44Z',ink)
        path(leg,'M-42 52 H32 L45 79 Q96 64 92 100 H-42Z',accent)
        for(let j=0;j<5;j++)path(leg,`M-16 ${131+j*19} l22 -13 v9 l-22 13Z`,white)
      }
    }
  ]
  const names=[p.heads,p.coats,p.feet]
  const parts=[heads,coats,feet]
  const values=[0,0,0]
  let compact=false,drag=null
  const rows=parts.map((draw,i)=>{
    const row=api.svg('g',{class:'piece',role:'button',tabindex:i===0?0:-1},svg)
    const area=api.svg('rect',{fill:'transparent'},row)
    const base=group(row)
    const layers=draw.map(fn=>{const layer=group(base);fn(layer);return layer})
    const sign=group(row)
    const label=api.svg('text',{fill:ink,'font-size':80,'font-weight':550},sign)
    const line=path(sign,'M0 15 Q130 21 310 15','none',ink,2.7)
    line.setAttribute('class','underline');line.setAttribute('opacity',0)
    return {row,area,base,layers,sign,label,line}
  })
  rows[2].row.after(rows[0].row,rows[1].row)
  function pose(i,a){
    values[i]=a
    const index=(Math.round(a)%3+3)%3,shift=a-Math.round(a)
    const {row,base,layers,sign,label,line}=rows[i]
    layers.forEach((g,j)=>{g.style.display=j===index?'':'none'})
    const name=names[i][index]||[meta.defaults.heads,meta.defaults.coats,meta.defaults.feet][i][index]
    label.textContent=name
    label.setAttribute('font-size',Math.min(89,(compact?842:631)/Math.max(1,String(name).length)))
    label.setAttribute('text-anchor',compact?'middle':'start')
    line.setAttribute('transform',compact?'translate(-155 0)':'translate(0 0)')
    row.setAttribute('aria-label',name)
    const y=[142,390,589][i],squash=1-.39*Math.sin(shift*Math.PI)**2
    base.setAttribute('transform',`translate(${(compact?380:666)+shift*86} ${y}) rotate(${shift*11}) scale(${squash} 1) translate(0 ${-y})`)
    sign.setAttribute('transform',`translate(${(compact?380:40)+shift*36} ${compact?794+i*79:y+31}) rotate(${compact?0:[-4,2,-3][i]})`)
  }
  function change(i,to){
    const from=values[i]
    const fixed=values.map(Math.round)
    fixed.forEach((a,j)=>{if(j!==i)pose(j,a)})
    api.tween(.24*p.duration,t=>pose(i,from+(to-from)*t*t*(3-2*t)))
    fixed[i]=to
    const selection=fixed.map(v=>(v%3+3)%3)
    const index=selection.reduce((a,v)=>a*3+v,0)
    root.dispatchEvent(new CustomEvent('select',{detail:{index,selection},bubbles:true,composed:true}))
  }
  rows.forEach(({row},i)=>{
    api.on(row,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      api.stop()
      drag={id:e.pointerId,x:e.clientX,from:values[i]}
      row.setPointerCapture(e.pointerId)
    })
    api.on(row,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      pose(i,drag.from+Math.min(.48,Math.max(-.48,(e.clientX-drag.x)/Math.max(1,root.clientWidth*.44))))
    })
    api.on(row,'pointerup',e=>{
      if(e.pointerId!==drag?.id)return
      change(i,Math.round(drag.from)+(e.clientX-drag.x< -6?-1:1))
      drag=null
    })
    api.on(row,'lostpointercapture',()=>{if(drag){pose(i,drag.from);drag=null}})
    api.on(row,'click',e=>{if(!e.detail)change(i,Math.round(values[i])+1)})
    api.on(row,'keydown',e=>{
      if(['ArrowDown','ArrowUp'].includes(e.key)){
        e.preventDefault()
        const j=(i+(e.key==='ArrowDown'?1:2))%3
        rows.forEach(({row},q)=>row.setAttribute('tabindex',q===j?0:-1))
        rows[j].row.focus({preventScroll:true})
      }else if([' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault()
        change(i,Math.round(values[i])+(e.key==='ArrowLeft'?-1:1))
      }
    })
  })
  function seek(t){rows.forEach((_,i)=>{const u=Math.max(0,Math.min(1,3*t-i));pose(i,u*u*(3-2*u))})}
  function play(){api.tween(p.duration,seek)}
  api.resize((w,h)=>{
    compact=w/h<1.04
    svg.setAttribute('viewBox',compact?'0 0 760 990':'0 0 1000 742')
    rows.forEach(({area},i)=>{
      area.setAttribute('width',compact?760:1000)
      area.setAttribute('y',[0,270,500][i])
      area.setAttribute('height',[270,230,242][i])
      pose(i,values[i])
    })
  })
  return {seek,play}
}
