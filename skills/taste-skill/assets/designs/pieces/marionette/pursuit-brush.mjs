export const meta={
  id:'pursuit-brush',title:'Pursuit brush',kind:'component',ratio:1.88,
  tags:['sign painting','cycling','custom alphabet','personalisation'],
  use:'Letter a racing name or club number with a set of original brush capitals and numerals.',
  interaction:'Press the painted name or edit the rider field. Enter repaints the name, Escape restores the previous one, and the brush reverses the inks.',
  defaults:{paper:'#eef5fa',ink:'#1642ba',accent:'#e44067',font:'Archivo, Arial, sans-serif',text:'FALCON',label:'Rider',duration:1460}
}
const strokes={
  A:[73,'M-3 100 Q18 57 51 3 L61 103 M10 68L76 59'],
  B:[72,'M10 107L20 6 M3 16C65 -12 97 25 24 48C96 32 65 108 7 95'],
  C:[67,'M64 28C71 -12 19 -1 9 57C0 113 40 112 63 72'],
  D:[75,'M10 99L22 7 M4 11C99 -12 75 84 11 99'],
  E:[67,'M67 5L19 12L9 99L61 91 M6 56L56 48'],
  F:[65,'M11 108L23 10L69 3 M4 57L57 47'],
  G:[76,'M68 26C72 -17 15 9 9 59Q2 115 56 85L62 52L35 59 M61 55L58 100'],
  H:[79,'M11 102L25 3 M57 106L71 -2 M9 59L74 43'],
  I:[37,'M6 105L25 1'],
  J:[59,'M-5 72Q-3 101 17 97Q36 95 39 70L50 2 M15 12L61 5'],
  K:[76,'M9 104L24 0 M74 2L17 58L60 99'],
  L:[59,'M26 -1L8 100L61 88'],
  M:[96,'M3 103L26 5L41 69L83 1L75 103'],
  N:[81,'M5 101L22 2L55 96L74 -4'],
  O:[79,'M43 7C7 8 -8 102 30 98C73 93 86 -13 38 8'],
  P:[70,'M9 105L23 11 M6 13C81 -17 87 48 16 59'],
  Q:[80,'M43 7C7 8 -8 102 30 98C73 93 86 -13 38 8 M31 72L67 112'],
  R:[75,'M8 104L22 9 M4 14C84 -14 89 43 20 55L63 102'],
  S:[68,'M62 22C65 -14 4 14 18 39C26 53 60 49 53 76C45 105 -4 105 3 81'],
  T:[71,'M1 17L76 1 M41 12L21 105'],
  U:[80,'M25 2L9 74C5 116 49 101 56 66L72 0'],
  V:[75,'M12 5L19 103L73 1'],
  W:[100,'M8 5L10 105L47 20L55 97L98 -2'],
  X:[79,'M15 5L56 106 M77 0L-3 104'],
  Y:[74,'M11 4L29 57L74 -1 M29 57L15 104'],
  Z:[74,'M8 14L74 3L-2 99L65 89 M8 58L65 45'],
  '0':[75,'M40 7C6 8 -8 104 30 98C72 92 85 -11 37 8 M14 80L55 24'],
  '1':[41,'M0 26L34 4L15 100'],
  '2':[68,'M11 30C17 -6 73 -3 55 31C47 46 2 82 2 100L61 92'],
  '3':[66,'M3 16Q63 -12 54 18Q49 34 16 53C86 27 47 115 -3 94'],
  '4':[74,'M42 1L1 66L70 53 M57 20L42 106'],
  '5':[66,'M64 4L21 11L11 48C81 19 54 113 0 95'],
  '6':[68,'M61 3Q13 11 7 71C3 113 55 100 53 66Q49 41 13 61'],
  '7':[68,'M1 14L68 6Q33 49 14 103 M11 56L59 49'],
  '8':[66,'M27 50C-12 21 67 -19 58 22C53 45 4 49 5 80Q7 108 40 93Q73 72 27 50'],
  '9':[68,'M54 43C7 98 -2 17 34 8C79 -4 53 81 13 100'],
  '-':[55,'M4 57L50 45'],' ':[29,'']
}
const clean=name=>String(name).normalize('NFD').toUpperCase().replace(/[^A-Z0-9 -]/g,'').slice(0,10)
export function mount(root,p,api){
  api.css(`
  .decal{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;padding:1.4cqh 0 7cqh;align-content:center;user-select:none;gap:1cqh}
  .paint{width:100%;height:100%;cursor:text;overflow:visible}
  .rider{display:flex;align-items:center;justify-content:center;gap:.92em;font:600 min(2.4cqw,4.1cqh)/1 var(--font);letter-spacing:-.03em}
  .rider input{font:inherit;width:9em;border:none;border-bottom:1.7px solid;border-radius:0;padding:.24em 0;letter-spacing:.03em;background:none}
  .rider button{background:none;border:none;padding:.2em;cursor:pointer}
  .rider svg{display:block;width:1.75em;height:1.75em}
  @container(max-aspect-ratio:1/1){
    .decal{padding:9cqh 0;gap:2cqh}.rider{font-size:min(4.5cqw,3.8cqh)}
  }
  `)
  const shell=api.el('div',{class:'decal'},root)
  const svg=api.svg('svg',{class:'paint','aria-hidden':'true'},shell)
  const bar=api.el('div',{class:'rider'},shell)
  api.el('label',{for:'pursuit-name'},bar,p.label)
  const edit=api.el('input',{id:'pursuit-name',maxlength:10,autocomplete:'off',spellcheck:'false','aria-label':'Rider name or number'},bar)
  const brush=api.el('button',{type:'button','aria-label':'Swap paint colours'},bar)
  const icon=api.svg('svg',{viewBox:'0 0 36 36','aria-hidden':'true'},brush)
  const ink='var(--ink)',red='var(--accent)',paper='var(--paper)'
  api.svg('path',{d:'M7 21L21 8L28 15L15 28Z M22 7L28 1L35 8L29 14Z',fill:ink},icon)
  api.svg('path',{d:'M6 22L14 29L1 35Z',fill:red},icon)
  let name=clean(p.text||'').trim()||'FALCON',saved=name,groups=[],progress=0,mode=0,compact=false
  edit.value=name
  function redraw(){
    svg.replaceChildren();groups=[]
    const lines=compact&&name.length>4?[name.slice(0,Math.ceil(name.length/2)).trim(),name.slice(Math.ceil(name.length/2)).trim()]:[name]
    const widths=lines.map(s=>[...s].reduce((w,ch)=>w+strokes[ch][0]+11,0))
    const span=Math.max(...widths,100),height=lines.length===1?184:323
    const W=span+140,H=height+span*.16
    svg.setAttribute('viewBox',[-W/2,-H/2,W,H].join(' '))
    const field=api.svg('g',{transform:'rotate(-9) skewX(-9)'},svg)
    let ix=0
    lines.forEach((s,j)=>{
      let x=-widths[j]/2
      const y=-62+(j-(lines.length-1)*.5)*134
      const row=api.svg('g',{transform:'translate(0 '+y+')','stroke-linejoin':'bevel','stroke-linecap':'square',fill:'none'},field)
      const under=api.svg('g',{},row),letters=api.svg('g',{},row)
      for(const ch of s){
        const [step,d]=strokes[ch]
        const transform='translate('+x+' '+(Math.sin(ix*4.2)*3)+') rotate('+(2.6*Math.cos(ix*5))+')'
        if(d){
          const stroke=(parent,color,w,tx,ty)=>api.svg('path',{transform:'translate('+tx+' '+ty+') '+transform,d,stroke:color,'stroke-width':w},parent)
          const shade=stroke(under,red,25,6,9)
          stroke(letters,paper,30,0,0)
          stroke(letters,ink,23,0,0)
          const wet=stroke(letters,red,23,0,0)
          wet.setAttribute('pathLength','1');wet.setAttribute('stroke-dasharray','1.02 1.04')
          const hair=stroke(letters,paper,1.3,-7,-3)
          hair.setAttribute('opacity','.42')
          groups.push({wet,shade})
        }
        x+=step+11;ix++
      }
    })
    const bottom=lines.length===1?72:143,L=-span*.52,R=span*.53
    const stripe=api.svg('path',{d:'M'+L+' '+bottom+' Q-7 '+(bottom-11)+' '+R+' '+bottom+' Q0 '+(bottom+2)+' '+(L+7)+' '+(bottom+17)+'Z',fill:red},field)
    const streak=api.svg('path',{d:'M'+(L+32)+' '+(bottom+22)+'L'+(R*.52)+' '+(bottom+5)+'L'+(L+26)+' '+(bottom+25)+'Z',fill:ink},field)
    groups.push({shade:stripe,wet:null,streak})
    paint(progress)
  }
  function paint(t){
    progress=t
    for(const [i,g] of groups.entries()){
      const local=Math.max(0,Math.min(1,t*(groups.length+1)-i))
      const mix=local*local*(3-2*local)
      g.shade.setAttribute('fill',g.wet?'none':mix<.5?red:ink)
      if(g.wet){
        g.wet.setAttribute('stroke-dashoffset',1.025*(1-mix))
        g.wet.setAttribute('opacity',Math.min(1,8*mix))
        g.shade.setAttribute('stroke',mix<.5?red:ink)
      }else g.streak.setAttribute('fill',mix<.5?ink:red)
    }
  }
  function swap(){
    const a=progress
    mode=1-mode
    root.dispatchEvent(new CustomEvent('select',{detail:{index:mode,text:name},bubbles:true,composed:true}))
    brush.setAttribute('aria-pressed',mode===1)
    api.tween(p.duration,t=>paint(a+(mode-a)*t))
  }
  function commit(){
    name=clean(edit.value).trim()||saved
    edit.value=name;redraw()
    if(saved!==name){saved=name;swap()}
  }
  api.resize((w,h)=>{compact=w/h<1;redraw()})
  api.on(svg,'click',()=>{edit.focus();edit.select()})
  api.on(edit,'input',()=>{
    const s=clean(edit.value)
    if(edit.value!==s)edit.value=s
    name=s.trim()||saved;redraw()
  })
  api.on(edit,'keydown',e=>{
    if(e.key==='Escape'){edit.value=saved;edit.blur()}
    else if(e.key==='Enter'){e.preventDefault();edit.blur()}
  })
  api.on(edit,'blur',commit)
  api.on(brush,'click',swap)
  function seek(t){mode=Number(t>=.5);brush.setAttribute('aria-pressed',mode===1);paint(t)}
  seek(0)
  return{seek,play(){api.tween(p.duration,seek)}}
}
