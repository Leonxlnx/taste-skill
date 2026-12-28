export const meta={
  id:'hinged-letters',title:'Hinged letters',kind:'text',
  tags:['cut paper','fold','relief'],
  use:'Open a cut-paper word into a row of sharp paper ridges.',
  interaction:'Press near a letter to unfold it first. Enter sends the fold across the word.',
  ratio:1.75,defaults:{text:'PLEAT',paper:'#f75463',ink:'#5a1234',accent:'#ffd9b2',font:'Barlow Condensed, Impact, sans-serif',duration:1820}
}

export function mount(root,p,api){
  api.css('.cuts{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;cursor:pointer;touch-action:pan-y;user-select:none;background:var(--paper)}'+
    '.cuts:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}'+
    '.line{position:relative;display:flex;align-items:baseline;line-height:1.12;font-family:var(--font);font-weight:900;white-space:pre;letter-spacing:-.006em;transform:rotate(-4deg)}'+
    '.glyph{position:relative;color:var(--ink)}'+
    '.leaf{position:absolute;inset:0;display:block;margin-inline:-.19em;padding-inline:.19em;color:transparent;background-clip:text;-webkit-background-clip:text;pointer-events:none;transform-origin:50% 50%}'+
    '.north{clip-path:inset(0 0 49.8% 0)}.south{clip-path:inset(50% 0 0 0)}'+
    '.ridge{position:absolute;inset:0;pointer-events:none}')
  const stock=api.el('div',{class:'cuts',role:'button',tabindex:0,'aria-label':p.text+'. Lift the folded paper.'},root)
  const line=api.el('div',{class:'line','aria-hidden':true},stock)
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const pieces=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter().segment(word)].map(item=>item.segment):Array.from(word)
  // Group runs in very long titles so the fold never needs hundreds of compositing layers.
  const chunks=Math.max(1,Math.ceil(pieces.length/36))
  const leaves=[]
  for(let k=0;k<pieces.length;k+=chunks){
    const text=pieces.slice(k,k+chunks).join('')
    const slip=api.el('span',{class:'glyph'},line,text)
    const ridge=api.el('span',{class:'ridge'},slip)
    const top=api.el('span',{class:'leaf north'},ridge,text)
    const bottom=api.el('span',{class:'leaf south'},ridge,text)
    leaves.push({ridge,top,bottom})
  }
  let w=0,h=0,size=0,progress=0,origin=0
  function fit(){
    if(!w||!h)return
    line.style.fontSize='160px'
    const ratio=Math.max(.15,line.offsetWidth/160)
    size=Math.min(.79*w/(ratio+.065),h/(1.28+.07*ratio))
    line.style.fontSize=size+'px'
    render(progress,origin)
  }
  function render(t,from){
    progress=t;origin=from
    for(const [i,{ridge,top,bottom}] of leaves.entries()){
      const distance=Math.abs(i-from)/Math.max(1,leaves.length-1)
      const phase=Math.max(0,Math.min(1,(t-.354*distance)/.646))
      const q=phase<.44?phase/.44:(1-phase)/.56
      const lift=q*q*(3-2*q)
      const rest=.25+.055*Math.sin(i*1.67+.12)
      const fold=rest+.69*lift
      const squash=Math.cos(fold*1.12)
      const slant=Math.sin(fold)*.32
      const shear=(slant*size*.56).toFixed(3)
      top.style.transform='matrix(1,0,'+slant+','+squash+','+shear+',0)'
      bottom.style.transform='matrix(1,0,'+(-slant)+','+squash+','+shear+',0)'
      top.style.backgroundImage='linear-gradient(to bottom,color-mix(in srgb,var(--accent) '+(42+36*fold)+'%,var(--paper)),var(--accent) 50%)'
      bottom.style.backgroundImage='linear-gradient(to bottom,var(--paper) 50%,color-mix(in srgb,var(--ink) '+(29+29*fold)+'%,var(--paper)) 100%)'
      ridge.style.filter='drop-shadow('+(-.049*fold*size)+'px '+(.067*fold*size)+'px '+(.046*fold*size)+'px color-mix(in srgb,var(--ink) 57%,transparent))'
    }
  }
  function seek(t){render(t,0)}
  function play(){api.tween(p.duration,seek)}
  api.resize((a,b)=>{w=a;h=b;fit()})
  document.fonts.load('900 160px '+p.font,word).then(()=>{if(!api.signal.aborted)fit()}).catch(()=>{})
  api.on(stock,'click',e=>{
    const b=line.getBoundingClientRect()
    const hit=leaves.findIndex(({ridge})=>ridge.parentElement===e.target)
    const start=hit!==-1?hit:Math.min(leaves.length-1,Math.max(0,Math.floor(leaves.length*(e.clientX-b.left)/Math.max(1,b.width))))
    api.tween(p.duration,t=>render(t,start))
  })
  api.on(stock,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();play()}})
  return {seek,play}
}
