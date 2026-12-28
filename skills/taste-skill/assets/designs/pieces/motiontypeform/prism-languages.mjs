export const meta={
  id:'prism-languages',title:'Prism languages',kind:'component',ratio:1.55,
  tags:['languages','exhibition','architecture','translation','navigation'],
  use:'Select an exhibition language around a faceted photograph. The corresponding translated title occupies its centre.',
  interaction:'Tap a language or move among the four corners with the arrows. Tap the central title to cycle languages.',
  defaults:{paper:'#d7ed69',ink:'#09262b',accent:'#fff9f3',font:'"Barlow Condensed",Impact,sans-serif',
    languages:['English','Français','Italiano','Español'],codes:['en','fr','it','es'],
    titles:['Space','Espace','Spazio','Espacio'],images:['@city/3'],duration:3500}
}
export function mount(root,p,api){
  const words=meta.defaults.languages.map((v,i)=>p.languages?.[i]||v)
  const titles=meta.defaults.titles.map((v,i)=>p.titles?.[i]||v)
  const codes=meta.defaults.codes.map((v,i)=>p.codes?.[i]||v)
  api.css(`
    .prism,.piece,.negative,.shadow,.lettering{position:absolute;inset:0}
    .prism{isolation:isolate;user-select:none;touch-action:pan-y}
    .negative{width:max(100cqw,100cqh);height:max(100cqw,100cqh);inset:50% auto auto 50%;object-fit:cover;pointer-events:none;transform-origin:50% 50%}
    .piece{background:var(--ink);pointer-events:none}
    .shadow{pointer-events:none;background:var(--ink);opacity:.28;clip-path:polygon(50% 3%,97% 50%,50% 97%,3% 50%)}
    .lettering{width:100%;height:100%;display:block}
    .lang,.centre{outline:none;cursor:pointer}
    .lang text,.centre text{letter-spacing:-.032em;pointer-events:none}
    .lang text{font-weight:640}
    .centre text{font-weight:860;fill:var(--accent);paint-order:stroke;stroke-width:1.5px;stroke:var(--ink)}
    .lang:hover .panel,.lang:focus-visible .panel{stroke:var(--ink);stroke-width:4}
    .centre:focus-visible .sight,.centre:hover .sight{stroke:var(--accent);stroke-width:5;stroke-dasharray:12 9}
  `)
  const base=api.el('div',{class:'prism'},root)
  const triangles=['50% 3%,97% 50%','97% 50%,50% 97%','50% 97%,3% 50%','3% 50%,50% 3%']
  const pieces=triangles.map(edge=>{
    const facet=api.el('div',{class:'piece'},base)
    facet.style.clipPath='polygon(50% 50%,'+edge+')'
    return api.el('img',{src:p.images?.[0],alt:'',class:'negative',draggable:false},facet)
  })
  api.el('div',{class:'shadow'},base)
  const svg=api.svg('svg',{class:'lettering',viewBox:'0 0 1000 650',preserveAspectRatio:'none',role:'group','aria-label':'Choose a language'},base)
  const centre=api.svg('g',{class:'centre',tabindex:0,role:'button'},svg)
  api.svg('path',{class:'sight',d:'M500 20L970 325L500 630L30 325Z',fill:'transparent'},centre)
  const word=api.svg('text',{x:500,y:404,'text-anchor':'middle','font-size':233,textLength:556,lengthAdjust:'spacingAndGlyphs'},centre)
  const corners=[[191,125,-33,1],[809,125,33,1],[809,525,-33,-1],[191,525,33,-1]]
  let current=0
  const langs=words.map((name,i)=>{
    const [x,y,a,s]=corners[i]
    const g=api.svg('g',{class:'lang',transform:`translate(${x} ${y}) rotate(${a})`,role:'button',tabindex:0,lang:codes[i],'aria-label':name},svg)
    const panel=api.svg('path',{class:'panel',d:`M-157 -40H157V40H34L0 62L-34 40H-157Z`,transform:s<0?'scale(1 -1)':null},g)
    const type=api.svg('text',{x:0,y:21,'text-anchor':'middle','font-size':68,textLength:261,lengthAdjust:'spacingAndGlyphs'},g,name)
    api.on(g,'click',()=>change(i))
    api.on(g,'keydown',e=>{
      const j=({ArrowUp:[3,2,1,0],ArrowDown:[3,2,1,0],ArrowLeft:[1,0,3,2],ArrowRight:[1,0,3,2]})[e.key]?.[i]
      const to=(e.key===' '||e.key==='Enter')?i:j
      if(to==null)return
      e.preventDefault();change(to);langs[to].g.focus({preventScroll:true})
    })
    return {g,panel,type}
  })
  function render(a,b,t){
    const u=t*t*(3-2*t),index=u<.5?a:b
    const rotation=(a+((b-a+6)%4-2)*u)*90
    const expansion=Math.sin(Math.PI*u)
    pieces.forEach((frame,i)=>{
      const sign=i%2===0?1:-1
      frame.style.transform=`translate(-50%,-50%) scale(${1.04+.37*expansion}) rotate(${rotation*sign}deg)`
    })
    current=index
    word.textContent=String(titles[index]).toUpperCase()
    word.setAttribute('lang',codes[index])
    word.setAttribute('transform',`translate(500 325) scale(${1-expansion*.42} ${1-expansion*.77}) translate(-500 -325)`)
    centre.setAttribute('aria-label',titles[index]+'. Next language')
    langs.forEach(({g,panel,type},i)=>{
      const active=i===index
      g.setAttribute('aria-pressed',String(active))
      panel.setAttribute('fill',active?'var(--ink)':'transparent')
      type.setAttribute('fill',active?'var(--paper)':'var(--ink)')
    })
  }
  function change(index){
    const from=current
    api.tween(p.duration*.19,t=>render(from,index,from===index?1:t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index,language:codes[index]},bubbles:true,composed:true}))
  }
  api.on(centre,'click',()=>change((current+1)%4))
  api.on(centre,'keydown',e=>{
    if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key)){e.preventDefault();change((current+(e.key==='ArrowLeft'?3:1))%4)}
  })
  function seek(t){
    const s=t*3,a=Math.min(2,Math.floor(s))
    render(a,a+1,Math.min(1,(s-a)*1.44))
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
