export const meta={
  id:'ferry-dialogue',title:'Ferry dialogue',kind:'text',ratio:1.55,
  tags:['interview','counterpoint','duotone'],use:'Set alternating speakers on either side of a moving cut in the page.',
  interaction:'Click or press Space to hand the louder voice to the other speaker.',
  defaults:{text:'Did you call?\nI whistled.\nDid it carry?\nAcross the bay.',paper:'#2238ab',ink:'#f0f3ff',accent:'#c9f075',font:'"Archivo",Arial,sans-serif',duration:2350}
}
export function mount(root,p,api){
  api.css('.talk{position:absolute;inset:0;width:100%;height:100%;padding:0;cursor:pointer;background:none;text-align:left;border:none;overflow:hidden;outline-offset:-6px;user-select:none}.talk svg{position:absolute;inset:0;width:100%;height:100%}.talk span{white-space:pre;position:absolute;left:0;top:0;line-height:1;font-size:100px;font-weight:800;letter-spacing:-.071em;transform-origin:0 0}.talk .reply{color:var(--paper)}')
  const txt=String(p.text||' ').trim()
  const b=api.el('button',{class:'talk',type:'button','aria-label':txt,'aria-description':meta.interaction},root)
  const split=api.svg('svg',{'aria-hidden':true},b)
  const sweep=api.svg('path',{fill:'var(--accent)'},split)
  const phrases=txt.includes('\n')?txt.split(/\r?\n/):txt.match(/[^!?.]*[!?.]+|[^!?.]+$/gu)||[txt]
  const voices=phrases.flatMap((s,who)=>(s.trim().match(/.{1,24}(?:\s+|$)|\S+/gu)||['']).map(line=>({
    reply:!!(who%2),el:api.el('span',{class:who%2?'reply':'call','aria-hidden':true},b,line.trim())
  })))
  let W,H,t=.18,step
  function measure(){
    if(!W||!H)return
    for(const a of voices)a.width=Math.max(.15,a.el.offsetWidth/100)
    step=H*.93/voices.length
    seek(t)
  }
  function seek(v){
    t=v
    b.setAttribute('aria-pressed',v>.5)
    if(!step)return
    let edge=''
    for(const [i,row] of voices.entries()){
      const q=Math.min(1,Math.max(0,(v-i/Math.max(1,voices.length-1)*.36)/.64))
      const mix=q*q*(3-2*q)
      const stress=row.reply?mix:1-mix
      const w=W*(.46+.33*stress)
      const em=Math.min(w/row.width,step*(.62+.26*stress))
      const x=row.reply?W*.947-row.width*em:W*.053
      const y=H*.035+step*(i+.5)
      const offset=row.reply?-.012*step:.012*step
      row.el.style.transform='translate('+x+'px,'+(y-em*.51+offset)+'px) scale('+em/100+')'
      const cut=W*(.604+.302*stress)
      const z=row.reply?W-cut:cut
      const tilt=(row.reply?-1:1)*.032*W
      const first=i===0?-1:y-.406*step
      const last=i===voices.length-1?H+1:y+.406*step
      edge+='L'+(z-tilt)+' '+first+'L'+(z+tilt)+' '+last
    }
    sweep.setAttribute('d','M'+(W+1)+' -1'+edge+'L'+(W+1)+' '+(H+1)+'Z')
  }
  api.on(b,'click',()=>{
    const a=t,end=t>.5?0:1
    api.tween(.63*p.duration,x=>seek(a+(end-a)*x))
  })
  api.resize((w,h)=>{W=w;H=h;measure()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
