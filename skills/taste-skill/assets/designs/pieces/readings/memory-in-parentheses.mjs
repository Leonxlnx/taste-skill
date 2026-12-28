export const meta={
  id:'memory-in-parentheses',title:'Memory in parentheses',kind:'text',ratio:1.42,
  tags:['punctuation','aside','expand'],
  use:'Open an aside inside a short statement. Place parentheses around the words to unfold.',
  interaction:'Tap or press Space to close the parentheses. Activate again to bring the aside back.',
  defaults:{text:'I remember\n(the gulls, the salt,\nthe blue of his coat)\nvery little.',paper:'#eae9ff',ink:'#28224d',accent:'#6943d0',font:'"Instrument Serif",Georgia,serif',duration:2600}
}
export function mount(root,p,api){
  api.css('.aside{position:absolute;inset:0;width:100%;height:100%;outline-offset:-6px;padding:0;border:0;background:none;text-align:center;cursor:pointer;overflow:hidden}.aside span{position:absolute;line-height:1;font-size:100px;letter-spacing:-.036em;top:0;left:0;white-space:pre;transform-origin:50% 50%}.aside .inner{font-family:"Manrope",Arial,sans-serif;font-weight:600;letter-spacing:-.052em}.aside svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const txt=String(p.text||' ').trim()
  let parts=txt.match(/^([\s\S]*?)\(([\s\S]+)\)([\s\S]*)$/)
  if(!parts){
    const words=txt.split(/\s+/),cut=Math.floor(words.length/3)
    parts=['',words.slice(0,cut).join(' '),words.slice(cut,words.length-cut).join(' '),words.slice(words.length-cut).join(' ')]
  }
  const holder=api.el('button',{class:'aside',type:'button','aria-label':txt,'aria-description':meta.interaction},root)
  const svg=api.svg('svg',{'aria-hidden':true},holder)
  const curves=[-1,1].map(()=>api.svg('path',{fill:'var(--accent)'},svg))
  const rows=(s,inner=false)=>s.trim()?s.trim().split(/\r?\n/).flatMap(x=>(x.match(/.{1,24}(?:\s+|$)|\S+/gu)||[''])).map(line=>({el:api.el('span',{class:inner?'inner':'outer','aria-hidden':true},holder,line.trim())})):[]
  const top=rows(parts[1]),mid=rows(parts[2],true),bottom=rows(parts[3])
  const outer=[...top,...bottom]
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let W,H,large,small,width,t=1
  function layout(){
    if(!W||!H)return
    for(const a of [...outer,...mid])a.width=a.el.offsetWidth
    const weight=outer.length+(outer.length ? .61 : 1.14)*mid.length+.41
    large=Math.min(W*.83/Math.max(1,...outer.map(a=>a.width/100)),H*.84/weight)
    width=Math.max(1,...mid.map(a=>a.width/100))
    small=Math.min(W*.655/width,(outer.length ? .53 : 1)*large)
    seek(t)
  }
  function position(a,size,y){
    a.el.style.transform='translate('+((W-a.width)/2)+'px,'+(y-50)+'px) scale('+size/100+')'
  }
  function seek(v){
    t=v
    holder.setAttribute('aria-expanded',v>.5)
    if(!large)return
    const open=outer.length?ease(v):.69+.31*ease(v)
    const reveal=outer.length?ease((v-.26)/.74):open
    const lead=small*1.14
    const gap=large*.14+open*(lead*mid.length+large*.25)
    const y0=(H-outer.length*large-gap)/2
    const y=y0+top.length*large+gap/2
    top.forEach((a,i)=>position(a,large,y0+large*(i+.48)))
    bottom.forEach((a,i)=>position(a,large,y+gap/2+large*(i+.48)))
    mid.forEach((a,i)=>{
      position(a,small*reveal,y+lead*reveal*(i-(mid.length-1)/2))
      a.el.style.opacity=reveal
    })
    const half=gap*.462
    const spread=(small*width*.5+W*.061)*open+Math.min(large*.055,W*.025)
    const weight=Math.min(W*.065,gap*.172)
    curves.forEach((path,i)=>{
      const sign=i?1:-1
      const x=W/2+sign*spread
      const point=(r,z)=>(x+sign*weight*r)+' '+(y+half*z)
      path.setAttribute('d','M'+point(-.4,-1)+' C'+point(1.34,-.67)+' '+point(1.34,.67)+' '+point(-.4,1)+' L'+point(-.48,.97)+' C'+point(.3,.54)+' '+point(.3,-.54)+' '+point(-.48,-.97)+' Z')
    })
  }
  api.on(holder,'click',()=>{
    const a=t,b=t>.5?0:1
    api.tween(.46*p.duration,x=>seek(a+(b-a)*x))
  })
  api.resize((w,h)=>{W=w;H=h;layout()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)layout()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
