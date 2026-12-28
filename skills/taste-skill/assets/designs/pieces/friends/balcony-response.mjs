export const meta={
  id:'balcony-response',title:'Balcony response',kind:'component',ratio:1.55,
  tags:['live','crowd','chants','typography'],
  use:'Project both halves of a chant and cue the audience with the larger voice.',
  interaction:'Tap the answering horn or press Space to hand over the beat. Tap the caller to move to a new line. Arrows step through either way.',
  defaults:{
    paper:'#fff3ae',ink:'#251b2f',accent:'#fa4434',font:'Anton, Impact, sans-serif',
    calls:['Who’s here?','Whose street?','One more?'],
    responses:['All of us!','Our street!','Once more!'],duration:780
  }
}
export function mount(root,p,api){
  const calls=p.calls.length?p.calls:meta.defaults.calls
  const responses=p.responses.length?p.responses:meta.defaults.responses
  const n=calls.length
  api.css(`
    .chants{display:block;width:100%;height:100%;overflow:visible}
    .voice{cursor:pointer;outline:none}
    .voice:focus-visible .mouth{stroke-dasharray:10 6;stroke-width:9}
    .voice:hover .mouth{stroke-width:8}
  `)
  const stage=api.svg('svg',{class:'chants',viewBox:'0 0 1000 640',preserveAspectRatio:'none'},root)
  const split=api.svg('path',{fill:p.ink},stage)
  const rows=[0,1].map(side=>{
    const fg=side?p.paper:p.ink,bg=side?p.ink:p.paper
    const g=api.svg('g',{class:'voice',role:'button',tabindex:0},stage)
    const target=api.svg('rect',{width:1000,fill:'transparent'},g)
    const body=api.svg('g',{'stroke-linejoin':'round','stroke-linecap':'round',stroke:fg,'stroke-width':5,fill:p.accent},g)
    const path=(d,attrs={})=>api.svg('path',{d,...attrs},body)
    path('M76 -5 L129 3 L105 36 L124 107 Q126 116 111 118 L84 118 Q65 108 63 48 Z')
    path('M83 31L89 95M85 65L113 64M85 76L115 75M85 87L118 86',{stroke:fg,'stroke-width':3})
    path('M56 -31 H106 V30 H56 C22 25 19 -29 56 -31Z',{fill:fg})
    path('M45 -16 H92 M39 -5 H88 M39 6 H88 M45 17 H92',{stroke:bg,'stroke-width':3})
    path('M76 -43 H115 V42 H76 Q57 0 76 -43Z')
    path('M99 -45 C153 -48 198 -74 233 -97 V97 Q164 52 99 45Z')
    path('M106 3 Q183 5 232 16 L231 70 Q169 41 106 34Z',{fill:fg,stroke:'none'})
    path('M114 -34 Q174 -40 212 -66 M114 -21 Q177 -25 208 -42',{stroke:bg,'stroke-width':4,fill:'none'})
    api.svg('ellipse',{class:'mouth',cx:233,cy:0,rx:23,ry:102,fill:bg},body)
    api.svg('ellipse',{cx:235,cy:0,rx:14,ry:85,fill:fg},body)
    api.svg('ellipse',{cx:238,cy:0,rx:9,ry:21,fill:p.accent,stroke:'none'},body)
    const rays=[-1,0,1].map(a=>path(`M269 ${a*38} l32 ${a*19}`,{stroke:p.accent,'stroke-width':9}))
    const text=api.svg('g',{'aria-hidden':true,fill:fg},g)
    api.on(g,'click',()=>cue(side))
    api.on(g,'keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();e.key==='Enter'?cue(side):advance(1);return}
      if(e.key.startsWith('Arrow')){e.preventDefault();advance(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)}
    })
    return {g,target,body,text,rays,glyphs:[]}
  })
  let section=0,h=640,index=-1
  const wrap=i=>(i%n+n)%n
  function letter(row,phrase){
    row.text.replaceChildren()
    const words=String(phrase).toUpperCase().trim().split(/\s+/)
    const cut=Math.ceil(words.length/2)
    const lines=h>850&&words.length>1?[words.slice(0,cut),words.slice(cut)]:[words]
    row.g.setAttribute('aria-label',phrase)
    row.glyphs=lines.flatMap((line,j)=>{
      const chars=Array.from(line.join(' '))
      const widths=chars.map(c=>c===' '?27:/[I!.:‘’']/.test(c)?21:/[WM]/.test(c)?75:50)
      const total=widths.reduce((a,b)=>a+b,0)||1
      let x=0
      return chars.map((c,i)=>{
        const w=widths[i]*650/total
        const center=x+w*.5
        const glyph=api.svg('text',{x:0,y:40,'font-size':100,'text-anchor':'middle',textLength:w*.915,lengthAdjust:'spacingAndGlyphs'},row.text,c)
        x+=w
        return {glyph,center,band:lines.length===1?0:j===0?-1:1}
      })
    })
  }
  function draw(v) {
    section=v
    const progress=(v%2+2)%2
    const chapter=wrap(Math.floor((v+.5)/2))
    if(chapter!==index){
      index=chapter
      letter(rows[0],calls[index])
      letter(rows[1],responses[index%responses.length])
    }
    const ratio=.5-.073*Math.cos(progress*Math.PI)
    const cut=h*(1-ratio)
    split.setAttribute('d',`M-10 ${cut+8} L1010 ${cut-8} V${h+10} H-10Z`)
    rows.forEach(({body,target,glyphs,rays,g},side)=>{
      const top=side?cut:0,room=side?h-cut:cut,y=top+room/2
      const amplitude=side?ratio:1-ratio
      const pulse=Math.sin(progress*Math.PI)
      const focus=(amplitude-.427)/.146
      const size=Math.min(.99,room/285)
      g.setAttribute('aria-pressed',focus>.5)
      target.setAttribute('y',top);target.setAttribute('height',room)
      body.setAttribute('transform',`translate(${(side?1000:0)+(side?-1:1)*(12+15*pulse)} ${y}) scale(${(side?-1:1)*size} ${size*(h>850?1.32:1)}) rotate(${pulse*7-4})`)
      rays.forEach((r,i)=>{
        r.setAttribute('transform',`translate(${8*focus+8*pulse} ${(i-1)*9*focus})`)
        r.setAttribute('opacity',.38+.62*focus)
      })
      glyphs.forEach(({glyph,center,band})=>{
        const fraction=side?1-center/650:center/650
        const rise=.57+.43*fraction
        const height=room*(.74+.12*focus)*rise*(band ? .47 : 1)
        const x=side?23+center:327+center
        glyph.setAttribute('transform',`translate(${x} ${y+band*room*.22+Math.sin(fraction*Math.PI*2+v*Math.PI)*pulse*15}) scale(1 ${height/86})`)
      })
    })
  }
  function animate(to){
    const from=section
    api.tween(p.duration*.78,t=>draw(from+(to-from)*(.5-.5*Math.cos(t*Math.PI))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:(to%(2*n)+2*n)%(2*n)},bubbles:true,composed:true}))
  }
  function cue(side){
    const here=Math.round(section)
    animate(here+(((here%2+2)%2)===side?2:1))
  }
  function advance(step){animate(Math.round(section)+step)}
  function seek(t){draw(t*t*(3-2*t))}
  function play(){api.tween(p.duration,seek)}
  api.resize((w,height)=>{index=-1;h=Math.max(492,Math.min(990,height*1000/(w||1)));stage.setAttribute('viewBox',`0 0 1000 ${h}`);draw(section)})
  return {seek,play}
}
