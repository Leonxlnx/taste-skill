export const meta = {
  id:'sidetrack-lockup',title:'Sidetrack lockup',kind:'text',
  tags:['wordmark','responsive','variable type'],
  use:'Join the two lines of an identity into a compact wordmark for a masthead.',
  interaction:'Tap the name or press Enter to change its shape. Left stacks the words and right joins them.',
  ratio:1.75,
  defaults:{text:'Side Track',paper:'#c1fa40',ink:'#18211c',accent:'#3340ed',font:'Archivo, Arial, sans-serif',duration:1240}
}

export function mount(root,p,api) {
  api.css(`
    button{position:absolute;inset:0;width:100%;height:100%;padding:0;border:none;background:none;cursor:pointer;touch-action:manipulation}
    button:focus-visible{outline-offset:-5px}
    svg{width:100%;height:100%;display:block}
    text{font-family:var(--font);fill:var(--ink);letter-spacing:-.05em}
  `)
  const copy = String(p.text||meta.defaults.text).trim() || meta.defaults.text
  const words = copy.split(/\s+/)
  let a,b
  if(words.length>1){
    const cuts = words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')])
    ;[a,b] = cuts.reduce((best,pair)=>Math.abs(pair[0].length-pair[1].length)<Math.abs(best[0].length-best[1].length)?pair:best)
  } else {
    const atoms = typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter().segment(copy)].map(g=>g.segment) : [...copy]
    const cut = Math.ceil(atoms.length/2)
    a = atoms.slice(0,cut).join('')
    b = atoms.slice(cut).join('')
  }
  const button = api.el('button',{type:'button','aria-label':copy+' — compact wordmark'},root)
  const svg = api.svg('svg',{'aria-hidden':true},button)
  const line = str=>api.svg('text',{lengthAdjust:'spacingAndGlyphs'},svg,str)
  const top = line(a), bottom = line(b)
  const star = api.svg('g',{fill:'var(--accent)'},svg)
  for(let n=0;n<6;n++)api.svg('rect',{x:-10,y:-51,width:20,height:102,transform:'rotate('+(n*30)+')'},star)
  const mix = (x,y,t)=>x+(y-x)*t
  const curve = x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  const len = str=>[...str].reduce((w,c)=>w+(/[ijltfr I]/.test(c)?.52:/[WwMm]/.test(c)?1.36:1),0)
  const u = len(a),v = len(b)
  const share = b?Math.min(.78,Math.max(.22,u/(u+v))):1
  const stacked = b?Math.min(288,1590/Math.max(3,u,v)):350
  const compact = Math.min(196,1540/Math.max(5,u+v))
  let h=570, state=0, target=0

  function seek(t) {
    state=t
    const fold=curve(t/.71), join=curve((t-.35)/.65)
    const ht=Math.min(h*.465,stacked), cap=Math.min(h*.86,compact)
    const size=mix(ht,cap,fold)
    const gap=Math.min(172,cap*.95)
    const aw=(900-gap)*share, bw=900-gap-aw
    const fullW=b?715:640
    const w1=mix(Math.min(fullW,Math.max(320,ht*u*.75)),aw,fold)
    const w2=mix(Math.min(886,Math.max(350,ht*v*.72)),bw,fold)
    const mid=h*.5
    const typeY=mid+size*.335
    const dist=b?mix(ht*.455,0,join):0
    function set(node,x,w,y,phase) {
      node.setAttribute('x',x)
      node.setAttribute('y',y)
      node.setAttribute('textLength',w)
      node.setAttribute('font-size',size)
      node.style.fontVariationSettings='"wdth" '+mix(124,76,phase)+', "wght" '+mix(875,715,phase)
    }
    set(top,46,w1,typeY-dist,fold)
    if(b)set(bottom,946-w2,w2,typeY+dist,curve((t-.055)/.66))
    const pivot=curve((t-.12)/.77)
    const x=mix(858,b?50+aw+gap*.5:950-gap*.5,pivot)
    const y=mid-(b?1-join:0)*ht*.46 - Math.sin(Math.PI*pivot)*ht*.11
    const d=mix(Math.min(ht*.6,165),gap*.714,fold)
    star.setAttribute('transform','translate('+x+' '+y+') rotate('+(15+180*pivot)+') scale('+d/100+')')
    button.setAttribute('aria-pressed',String(t>=.5))
  }
  function go(to) {
    target=to
    const from=state
    api.tween(p.duration*Math.abs(to-from),t=>seek(mix(from,to,t)))
  }
  api.resize((w,height)=>{
    h=Math.max(334,Math.min(731,1000*height/(w||1)))
    svg.setAttribute('viewBox','0 0 1000 '+h)
    seek(state)
  })
  api.on(button,'click',()=>go(1-target))
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      go(e.key==='ArrowRight'?1:0)
    }
  })
  return {seek(t){target=Math.round(t);seek(t)},play(){target=1;api.tween(p.duration,seek)}}
}
