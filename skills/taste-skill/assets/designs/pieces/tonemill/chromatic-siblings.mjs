export const meta={
  id:'chromatic-siblings',title:'Chromatic siblings',kind:'component',ratio:1.72,
  tags:['sRGB','OKLab','interpolation','colour mixing'],
  use:'Compare two ways of mixing the same pair of opaque sRGB colours. The OKLab result is clipped to the sRGB cube for display.',
  interaction:'Pull either strand or tap along it to inspect both mixtures. Arrow keys move one percentage point and Shift moves ten. Select the hex values to copy them.',
  defaults:{paper:'#151516',ink:'#f6f7ef',accent:'#3d24ff',other:'#faff00',font:'Space Grotesk, Arial, sans-serif',amount:47,duration:3500}
}
export function mount(root,p,api){
  api.css(`
    .strands{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-5px}
    .strands svg{display:block;width:100%;height:100%;pointer-events:none}
    .sample{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;justify-content:center;align-items:center;pointer-events:none}
    .sample b{font-weight:550;letter-spacing:-.045em;line-height:1.12}
    .sample span{cursor:text;pointer-events:auto;font:400 .57em/1.6 'IBM Plex Mono',monospace;letter-spacing:-.034em;user-select:all}
    .amount{position:absolute;top:50%;transform:translate(-50%,-50%);pointer-events:none;color:var(--ink);font-weight:550;letter-spacing:-.05em;line-height:1.14;font-variant-numeric:tabular-nums}
    .drag{position:absolute;transform:translate(-50%,-50%);border-radius:50%}
    @container(max-aspect-ratio:.96){.strands{cursor:ns-resize;touch-action:auto}.drag{touch-action:pan-x}}
  `)
  const field=api.el('div',{class:'strands',role:'slider',tabindex:0,'aria-label':'Proportion of '+p.other+' mixed into '+p.accent,'aria-valuemin':0,'aria-valuemax':100},root)
  const svg=api.svg('svg',{'aria-hidden':true},field)
  const input=api.el('canvas',{width:1,height:1}).getContext('2d',{willReadFrequently:true})
  const read=c=>{input.fillStyle=c;input.fillRect(0,0,1,1);return Array.from(input.getImageData(0,0,1,1).data).slice(0,3).map(v=>v/255)}
  const a=read(p.accent),b=read(p.other)
  const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4
  const encode=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055
  const clamp=x=>Math.min(1,Math.max(0,x))
  function lab(rgb){
    const [r,g,b]=rgb.map(linear)
    const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b)
    const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b)
    const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b)
    return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]
  }
  function srgb([L,A,B]){
    const l=(L+.3963377774*A+.2158037573*B)**3
    const m=(L-.1055613458*A-.0638541728*B)**3
    const s=(L-.0894841775*A-1.291485548*B)**3
    return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(x=>clamp(encode(x)))
  }
  const labA=lab(a),labB=lab(b)
  const mix=(l,r,t)=>l.map((x,k)=>x+(r[k]-x)*t)
  const hex=v=>'#'+v.map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('').toUpperCase()
  const rgb=(k,t)=>k?srgb(mix(labA,labB,t)):mix(a,b,t)
  const swells=['sRGB','OKLab'].map((name,k)=>{
    const pieces=Array.from({length:39},(_,i)=>api.svg('ellipse',{fill:hex(rgb(k,i/38)),stroke:'var(--paper)'},svg))
    const pool=api.svg('circle',{stroke:'var(--paper)'},svg)
    const drag=api.el('div',{class:'drag','aria-hidden':true},field)
    const label=api.el('div',{class:'sample'},root)
    api.el('b',{},label,name)
    const code=api.el('span',{},label)
    return {pieces,pool,drag,label,code}
  })
  const note=api.el('div',{class:'amount'},root)
  let length=1,cross=1,r=1,portrait=false,t=clamp(Number(p.amount)/100||0),hold
  function pose(value){
    t=Math.round(clamp(value)*100)/100
    const margin=r*1.14
    const focus=margin+t*(length-2*margin)
    const point=(x,y)=>portrait?[y,x]:[x,y]
    for(const [k,{pieces,pool,drag,label,code}] of swells.entries()){
      const side=k?1:-1
      const centre=cross/2+side*(r+.048*cross)
      const [x,y]=point(focus,centre)
      Object.assign(drag.style,{left:x+'px',top:y+'px',width:2*r+'px',height:2*r+'px'})
      const v=rgb(k,t)
      const lum=v.map(linear).reduce((a,c,i)=>a+c*[.2126,.7152,.0722][i],0)
      pieces.forEach((piece,i)=>{
        const u=i/(pieces.length-1)
        const d=(u-t)*3
        const rise=Math.exp(-d*d)
        const height=r*(.43+.64*rise+.118*Math.cos(u*2*Math.PI+2*t))
        const width=length*(.0102+.009*rise)
        const position=(.014+.972*u)*length
        const offset=side*r*(.4*Math.sin(u*2*Math.PI-t*4)*(1-rise))
        const [cx,cy]=point(position,centre+offset)
        const [rx,ry]=point(width,height)
        piece.setAttribute('cx',cx);piece.setAttribute('cy',cy)
        piece.setAttribute('rx',rx);piece.setAttribute('ry',ry)
        piece.setAttribute('stroke-width',Math.max(.52,r*.009))
        piece.setAttribute('transform','rotate('+(side*21*(u-t))+' '+cx+' '+cy+')')
      })
      pool.setAttribute('cx',x);pool.setAttribute('cy',y);pool.setAttribute('r',r)
      pool.setAttribute('fill',hex(v));pool.setAttribute('stroke-width',r*.031)
      Object.assign(label.style,{left:x+'px',top:y+'px',fontSize:r*.45+'px',color:lum>.18?'#131313':'#ffffff'})
      code.textContent=hex(v)
    }
    const [x,y]=point(focus,cross/2)
    Object.assign(note.style,{left:x+'px',top:y+'px',fontSize:(portrait?.031:.055)*cross+'px'})
    note.textContent=Math.round(t*100)+'%'
    field.setAttribute('aria-valuenow',Math.round(t*100))
    field.setAttribute('aria-valuetext',note.textContent+', sRGB '+swells[0].code.textContent+', OKLab '+swells[1].code.textContent)
  }
  api.resize((w,h)=>{
    portrait=w<.96*h
    length=Math.max(1,portrait?h:w);cross=Math.max(1,portrait?w:h)
    r=cross*.193
    svg.setAttribute('viewBox','0 0 '+Math.max(1,w)+' '+Math.max(1,h))
    field.setAttribute('aria-orientation',portrait?'vertical':'horizontal')
    pose(t)
  })
  function commit(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(t*100),srgb:swells[0].code.textContent,oklab:swells[1].code.textContent},bubbles:true,composed:true}))
  }
  function fraction(e){
    const box=field.getBoundingClientRect()
    const q=portrait?(e.clientY-box.top)/box.height:(e.clientX-box.left)/box.width
    return (q*length-r*1.14)/(length-r*2.28)
  }
  api.on(field,'pointerdown',e=>{
    if(hold||e.button)return
    api.stop()
    const at=fraction(e)
    hold={id:e.pointerId,from:t,at,offset:Math.abs(at-t)*(length-2.28*r)<r?t-at:0,moved:false}
    field.setPointerCapture(e.pointerId)
  })
  api.on(field,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const v=fraction(e)
    if(Math.abs(v-hold.at)>.009)hold.moved=true
    if(hold.moved)pose(v+hold.offset)
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(field,name,e=>{
    if(hold?.id!==e.pointerId)return
    const {from,at,moved}=hold
    hold=null
    if(name!=='pointerup')pose(from)
    else if(moved)commit()
    else api.tween(400,f=>{pose(from+(clamp(at)-from)*(1-(1-f)**3));if(f===1)commit()})
  })
  api.on(field,'keydown',e=>{
    const d=e.shiftKey?.1:.01
    const v={Home:0,End:1,ArrowRight:t+d,ArrowLeft:t-d,ArrowUp:t+(portrait?-d:d),ArrowDown:t+(portrait?d:-d)}[e.key]
    if(v==null)return
    e.preventDefault();api.stop();pose(v);commit()
  })
  const start=t
  function seek(f){pose(f<.42?start+(.08-start)*(.5-.5*Math.cos(Math.PI*f/.42)):.08+.61*(.5-.5*Math.cos(Math.PI*(f-.42)/.58)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
