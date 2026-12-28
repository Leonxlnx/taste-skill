export const meta={
  id:'pivot-stencil',title:'Pivot stencil',kind:'text',
  tags:['stencil','mechanical','modernist'],
  use:'Set a short architectural title in an alphabet of pivoting bars and open bowls.',
  interaction:'Press a letter to swing its joints first. Enter resets the reading order.',
  ratio:1.55,
  defaults:{text:'BAU\nRAUM',paper:'#f34b2b',ink:'#211d1c',accent:'#fff3df',font:'Archivo, sans-serif',swing:46,duration:1900}
}

// Columns are 100 units wide. The first point on each fragment is its hinge.
const parts={
 A:['M45 4L9 107','M55 4L91 107','M38 81H62'],
 B:['M12 0V110','M28 11H61A19 19 0 0 1 61 49H28','M28 62H65A18.5 18.5 0 0 1 65 99H28'],
 C:['M47 11C-1 11 -1 99 47 99','M53 11Q76 12 86 37','M53 99Q78 98 86 74'],
 D:['M12 0V110','M28 11H46C103 11 103 99 46 99H28'],
 E:['M12 0V110','M28 11H90','M28 55H76','M28 99H90'],
 F:['M12 0V110','M28 11H90','M28 55H76'],
 G:['M47 11C-1 11 -1 99 47 99','M53 11Q74 12 85 34','M53 99Q88 99 88 60H50'],
 H:['M12 0V110','M88 110V0','M28 55H72'],
 I:['M50 0V110'],
 J:['M88 0V61','M88 67C88 110 12 110 12 65'],
 K:['M12 0V110','M33 53L85 6','M48 53L89 104'],
 L:['M12 0V110','M28 99H90'],
 M:['M12 0V110','M88 110V0','M29 5L50 57L71 5'],
 N:['M12 0V110','M88 110V0','M28 7L72 103'],
 O:['M47 11C-1 11 -1 99 47 99','M53 99C101 99 101 11 53 11'],
 P:['M12 0V110','M28 11H61C96 11 96 60 61 60H28'],
 Q:['M47 11C-1 11 -1 99 47 99','M53 11C94 11 98 76 74 85','M57 76L92 111'],
 R:['M12 0V110','M28 11H61C96 11 96 55 61 55H28','M57 67L90 104'],
 S:['M53 11Q81 11 84 34','M47 11C2 11 6 46 42 53L58 57C96 65 94 99 53 99','M47 99Q18 99 15 76'],
 T:['M0 11H100','M50 26V110'],
 U:['M12 0V61','M88 0V61','M12 67C12 110 88 110 88 67'],
 V:['M9 3L45 107','M91 3L55 107'],
 W:['M9 1L23 108','M91 1L77 108','M34 104L50 49L66 104'],
 X:['M11 6L89 104','M55 40L88 6','M44 69L11 104'],
 Y:['M9 6L46 58','M91 6L54 58','M50 65V110'],
 Z:['M6 11H94','M76 25L24 85','M6 99H94'],
 0:['M47 11C-1 11 -1 99 47 99','M53 99C101 99 101 11 53 11','M60 31L40 79'],
 1:['M54 0V110','M38 13L12 34'],
 2:['M12 34C17 -3 87 5 87 32Q87 44 66 58L12 91','M11 102H92'],
 3:['M14 32Q17 11 46 11','M52 11C96 11 96 52 52 52H38','M38 64H52C96 64 96 99 52 99','M46 99Q17 99 14 78'],
 4:['M67 0V110','M52 7L15 69H51','M82 69H99'],
 5:['M8 11H88','M19 26V55C86 27 116 99 53 99','M47 99Q18 99 15 76'],
 6:['M47 11C-1 11 -1 99 47 99','M53 11Q74 11 82 30','M30 55C102 23 105 99 53 99'],
 7:['M4 11H94','M75 26L26 105'],
 8:['M47 11C2 11 2 50 47 50','M53 11C98 11 98 50 53 50','M47 61C2 61 2 99 47 99','M53 61C98 61 98 99 53 99'],
 9:['M53 11C101 11 101 99 53 99','M47 99Q26 99 18 80','M70 55C-2 87 -5 11 47 11']
}
export function mount(root,p,api){
  const copy=String(p.text||'').trim()||meta.defaults.text
  const lines=copy.toUpperCase().normalize('NFC').split(/\r?\n/)
  api.css('button,svg{display:block;width:100%;height:100%}button{background:none;cursor:pointer;border:none;padding:0}button:focus-visible{outline-offset:-3px}')
  const button=api.el('button',{type:'button','aria-label':'Swing the stencil of '+copy},root)
  const svg=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'xMidYMid meet'},button)
  const glyphs=[],angle=Math.max(12,Math.min(72,+p.swing||46))
  let target=0,time=1,selected=null
  function typeset(w,h){
    const limit=Math.max(4,Math.round(4.75*Math.sqrt(w/Math.max(1,h))))
    const rows=[]
    for(const l of lines){
      let row=[]
      for(const token of l.split(/\s+/)){
        const word=Array.from(token)
        if(row.length&&row.length+word.length+1>limit){rows.push(row);row=[]}
        if(row.length)row.push(' ')
        while(word.length>limit+2){
          row.push(...word.splice(0,limit));rows.push(row);row=[]
        }
        row.push(...word)
      }
      if(row.length)rows.push(row)
    }
    const heights=rows.map(row=>row.some(ch=>ch.normalize('NFD').length>1)?169:137)
    const span=c=>c===' '?58:c==='I'?49:119
    const widths=rows.map(r=>r.reduce((n,c)=>n+span(c),0))
    const W=Math.max(...widths)+35,H=heights.reduce((n,a)=>n+a,0)+22
    svg.setAttribute('viewBox','0 0 '+W+' '+H)
    glyphs.length=0;svg.replaceChildren()
    let y=10
    rows.forEach((row,i)=>{
      let x=(W-widths[i])/2
      y+=heights[i]-123
      row.forEach(ch=>{
        const [letter,mark]=Array.from(ch.normalize('NFD')),pos=x+span(ch)/2
        x+=span(ch)
        if(ch===' ')return
        const g=api.svg('g',{transform:'translate('+(pos-50)+' '+y+')'},svg)
        const paths=[],shape=parts[letter]
        const index=glyphs.length
        const add=(d,accent,weight=22)=>{
          const [,px,py]=d.match(/^M(-?[\d.]+) (-?[\d.]+)/)
          const node=api.svg('path',{d,fill:'none',stroke:accent?p.accent:p.ink,'stroke-width':weight,'stroke-linejoin':'bevel'},g)
          paths.push({node,px,py})
        }
        if(shape){
          shape.forEach((d,j)=>add(d,shape.length>1&&j===(index*3+1)%shape.length&&(index%3!==1),shape.length===1?27:21))
          if(mark==='\u0308'){add('M30 -21H48',true,18);add('M58 -21H76',true,18)}
          else if(mark)add('M38 -12L62 -32',true,14)
        }else{
          const node=api.svg('text',{x:50,y:110,'font-size':147,'font-weight':900,'text-anchor':'middle',textLength:92,lengthAdjust:'spacingAndGlyphs',fill:p.ink},g,ch)
          paths.push({node,px:50,py:110})
        }
        glyphs.push({paths,x:pos,y:y+55})
      })
      y+=123
    })
    seek(time)
  }
  function seek(t){
    time=t
    glyphs.forEach(({paths},i)=>{
      const lag=.34*((i-target+glyphs.length)%glyphs.length)/Math.max(1,glyphs.length-1)
      paths.forEach(({node,px,py},j)=>{
        const local=Math.min(1,Math.max(0,(t-lag-.043*j)/.5))
        const arc=Math.sin(Math.PI*local)*Math.sin(Math.PI*local*1.23)
        const deg=(j%2?-1:1)*(i%2?1:-1)*angle*arc
        node.setAttribute('transform','rotate('+deg+' '+px+' '+py+')')
      })
    })
  }
  function play(){target=selected??0;selected=null;api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(e.detail&&svg.getScreenCTM()){
      const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY
      const u=q.matrixTransform(svg.getScreenCTM().inverse())
      let best=Infinity
      glyphs.forEach(({x,y},i)=>{const d=Math.hypot(u.x-x,u.y-y);if(d<best){best=d;selected=i}})
    }
    play()
  })
  api.resize(typeset)
  return {seek,play}
}
