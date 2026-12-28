export const meta={
  id:'vox-ensemble',title:'Vox ensemble',kind:'component',ratio:1.55,
  tags:['choral','booking','pictogram','ensemble'],
  use:'Choose the size of a vocal ensemble for a rehearsal or performance.',
  interaction:'Add or remove a voice with plus and minus, or press left or right while the selector is focused.',
  defaults:{paper:'#39172f',ink:'#ffeed3',accent:'#ff6842',font:'DM Sans, Arial, sans-serif',names:['Solo','Duo','Trio','Quartet','Quintet','Sextet'],duration:1560}
}
export function mount(root,p,api) {
  api.css(`
    .choir{position:absolute;inset:0;display:grid;grid-template-rows:74% 26%;align-items:center}
    .choir svg{display:block;width:100%;height:100%;overflow:hidden}
    .count{display:grid;grid-template-columns:20% 60% 20%;align-items:center;width:100%;height:100%;line-height:1;padding:0 2.4% 1.4cqh}
    .count button{display:flex;align-items:center;justify-content:center;position:relative;cursor:pointer;background:none;border:0;height:100%;padding:0}
    .count button:focus-visible{outline-offset:-4px}
    .count button::before,.count button:last-child::after{content:'';position:absolute;background:currentColor;width:min(9cqw,14cqh);height:min(1.65cqw,2.52cqh)}
    .count button:last-child::after{transform:rotate(90deg)}
    .count button:is(:hover,:focus-visible){color:var(--accent)}
    .count button[aria-disabled=true]{opacity:.24;cursor:default}
    .count output{text-align:center;display:block;font-size:min(14cqw,19.5cqh);letter-spacing:-.08em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;line-height:1.16;padding-right:.05em}
    @container (aspect-ratio<1/1){
      .choir{grid-template-rows:77% 23%}
      .count output{font-size:min(16cqw,16cqh)}
    }
  `)
  const choir=api.el('div',{class:'choir',role:'group','aria-label':'Vocal ensemble size'},root)
  const cutouts=api.svg('svg',{'aria-hidden':'true'},choir)
  const voices=Array.from({length:6},(_,i)=>{
    const g=api.svg('g',{},cutouts)
    const face=api.svg('path',{fill:i%2?'var(--ink)':'var(--accent)'},g)
    api.svg('circle',{fill:'var(--paper)',cx:231,cy:125,r:20},g)
    return {g,face}
  })
  const desk=api.el('div',{class:'count'},choir)
  const minus=api.el('button',{type:'button','aria-label':'Remove a voice'},desk)
  const output=api.el('output',{'aria-live':'polite'},desk)
  const plus=api.el('button',{type:'button','aria-label':'Add a voice'},desk)
  let count=4,display=-1,goal=4,width=1000,height=500,phrase=0
  function sing(v,beat) {
    count=v;phrase=beat
    const room=width/height
    const spacing=Math.max(106,Math.min(295,(439*room-290)/Math.max(1,v-1)))
    const offset=Math.min(88,Math.max(16,54/room))
    const breadth=351+(v-1)*spacing,depth=429+(v-1)*offset
    const k=Math.min(width*.92/breadth,height*.92/depth)
    const left=(width-breadth*k)*.5,top=(height-depth*k)*.5
    cutouts.setAttribute('viewBox',`0 0 ${width} ${height}`)
    voices.forEach(({g,face},i)=>{
      const show=Math.max(0,Math.min(1,v-i))
      g.style.display=show>0?'':'none'
      if(!show)return
      const onset=1-show
      // The leading silhouette grows out of the one behind it at the same angle as the chorus.
      const x=left+k*spacing*(v-1-Math.min(i,v-1))
      const y=top+k*(offset*i+onset*389)
      const breath=.5+.5*Math.sin(i*1.35+beat*2*Math.PI)
      const gap=17+44*breath
      g.setAttribute('transform',`translate(${x} ${y}) scale(${k*show})`)
      face.setAttribute('d',`M60 429V310C24 277 0 233 0 174C0 76 72 0 171 0Q282 0 306 105L351 188H297V${259-gap}L157 259L297 ${259+gap}V321Q297 350 264 350H225V429Z`)
    })
    const n=Math.round(v)
    if(display!==n){
      display=n
      output.textContent=p.names?.[n-1]||meta.defaults.names[n-1]
      output.setAttribute('aria-label',n+' '+(n===1?'voice':'voices'))
      minus.setAttribute('aria-disabled',String(n===1))
      plus.setAttribute('aria-disabled',String(n===6))
    }
  }
  function change(n){
    n=Math.max(1,Math.min(6,n))
    if(n===goal)return
    goal=n
    const from=count,pulse=phrase
    api.tween(p.duration*.38,t=>{
      const u=t*t*(3-2*t)
      sing(from+(n-from)*u,pulse+t)
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:n-1},bubbles:true,composed:true}))
  }
  api.on(minus,'click',()=>change(goal-1))
  api.on(plus,'click',()=>change(goal+1))
  api.on(desk,'keydown',e=>{
    const n={ArrowLeft:goal-1,ArrowRight:goal+1,Home:1,End:6,'+':goal+1,'-':goal-1}[e.key]
    if(n==null)return
    e.preventDefault();change(n)
  })
  api.resize((w,h)=>{width=w||1;height=h*.74||1;sing(count,phrase)})
  function seek(t) {
    const s=t<.55?t/.55:(t-.55)/.45
    const n=(t<.55?4:6)+(t<.55?2:-4)*s*s*(3-2*s)
    goal=Math.round(n)
    sing(n,2*t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
