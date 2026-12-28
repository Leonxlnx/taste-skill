export const meta={
  id:'before-the-bells',title:'Before the bells',kind:'text',
  use:'Set a dawn poem in concentric arcs over a rising sun.',
  interaction:'Pull from left to right to raise the sun, use the arrows to adjust its height or Enter to replay.',
  tags:['arch','sunrise','verse'],ratio:1.55,
  defaults:{text:'BEFORE THE BUSES\nBEFORE THE BAKERS\nBEFORE THE BELLS\nTHE ROOKS',paper:'#f9ced0',ink:'#48151a',accent:'#e63617',font:'"Barlow Condensed", Impact, sans-serif',duration:3400}
}
export function mount(root,p,api){
  api.css('.sky{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;overflow:hidden;outline-offset:-5px}.disc{position:absolute;top:0;left:50%;border-radius:50%;background:var(--accent);transform:translateX(-50%)}.sunline{position:absolute;top:0;left:0;white-space:pre;font-size:100px;line-height:1;font-weight:800;transform-origin:50% 50%}')
  const txt=String(p.text||' ').trim()
  const sky=api.el('div',{class:'sky',role:'slider',tabindex:0,'aria-label':txt,'aria-valuemin':0,'aria-valuemax':100,'aria-description':meta.interaction},root)
  const disc=api.el('div',{class:'disc','aria-hidden':true},sky)
  const segment=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
  const lines=txt.split(/\r?\n/).flatMap(s=>s.trim().match(/.{1,24}(?:\s+|$)|\S+/gu)||['']).map(s=>{
    const chars=segment?[...segment.segment(s.trim())].map(a=>a.segment):Array.from(s.trim())
    const glyphs=chars.map(c=>({node:api.el('span',{class:'sunline','aria-hidden':true},sky,c)}))
    return {glyphs}
  })
  let w,h,em,t=.76,drag=null
  function measure(){
    if(!w||!h)return
    let widest=1
    for(const row of lines){
      row.width=.01
      for(const letter of row.glyphs){
        letter.width=letter.node.offsetWidth
        letter.centre=row.width+letter.width/200
        row.width+=letter.width/100+.005
      }
      widest=Math.max(widest,row.width)
    }
    em=Math.min(.79*w/widest,.613*h/lines.length)
    seek(t)
  }
  function seek(v){
    t=v
    sky.setAttribute('aria-valuenow',Math.round(100*v))
    if(!em)return
    const u=v*v*(3-2*v)
    const cap=(.05+.24*u)*h
    const radius=Math.min(.404*w,.595*h)
    const rise=Math.min(cap,radius*.98)
    disc.style.width=disc.style.height=radius*2+'px'
    disc.style.top=(h-rise)+'px'
    const step=em*.97
    const top=(h-rise-lines.length*step)/2
    for(const [i,row] of lines.entries()){
      const y0=top+step*(i+.48)
      const curveRadius=Math.max(radius+h-rise-y0,w*.51)
      const inner=curveRadius/(.19+.81*u)
      const tracking=Math.min(em*.42,Math.max(0,(.786*w-row.width*em)/Math.max(row.glyphs.length-1,1)))
      for(const [j,g] of row.glyphs.entries()){
        const distance=(g.centre-row.width*.5)*em+tracking*(j-(row.glyphs.length-1)/2)
        const angle=distance/inner
        const x=w/2+inner*Math.sin(angle)
        const y=y0+inner*(1-Math.cos(angle))
        g.node.style.transform='translate('+(x-g.width/2)+'px,'+(y-50)+'px) rotate('+angle+'rad) scale('+em/100+')'
      }
    }
  }
  function play(){api.tween(p.duration,seek)}
  function dragTo(e){
    const box=sky.getBoundingClientRect()
    seek(Math.max(0,Math.min(1,(e.clientX-box.left)/box.width)))
  }
  api.on(sky,'pointerdown',e=>{if(!e.isPrimary||e.button)return;api.stop();sky.setPointerCapture(e.pointerId);drag=e.pointerId;dragTo(e)})
  api.on(sky,'pointermove',e=>{if(e.pointerId===drag)dragTo(e)})
  api.on(sky,'lostpointercapture',()=>{drag=null})
  api.on(sky,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();play();return}
    const q={ArrowUp:t+.05,ArrowRight:t+.05,ArrowDown:t-.05,ArrowLeft:t-.05,Home:0,End:1}[e.key]
    if(typeof q==='number'){api.stop();e.preventDefault();seek(Math.min(1,Math.max(0,q)))}
  })
  api.resize((W,H)=>{w=W;h=H;measure()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  return {seek,play}
}
