export const meta={
  id:'witness-oak',title:'Witness oak',kind:'component',ratio:1.55,
  tags:['forestry','growth rings','history','chronology'],
  use:'Read a measured growth series directly on an irregular cross section. Widths are illustrative radial increments in millimetres.',
  interaction:'Trace the grain from pith to bark, or move between years with the arrow keys.',
  defaults:{paper:'#0b2f26',ink:'#d3e1bc',accent:'#ffcf56',font:'Newsreader, Georgia, serif',duration:6800,
    firstYear:1972,caption:'Annual growth',unit:'mm',
    widths:[2,2.4,2.6,2.9,3.8,3.5,2.6,3.9,3.4,2.3,1.8,2.2,2.6,1.4,1.1,1.5,2.3,2.8,3.6,3.3,3.7,2.7,1.5,1.1,2.5,1.9,1.7,2,2.3,2.5,2,3.1,3.9,4.4,3.2,1.6,2,1.4,1,1.8,2.5,2.2,2.7,2.4,2,1.7,1.3,2.1,1.9,1.5,1.2,1.4,1.8,1.7]}
}
export function mount(root,p,api){
  const values=(p.widths?.length?p.widths:meta.defaults.widths).map(x=>Math.max(.05,Number(x)||.05))
  const n=values.length,year=i=>Math.round(Number(p.firstYear)||0)+i
  let sum=0
  const bands=[0,...values.map(x=>sum+=x)].map(x=>x/sum*500)
  const box=api.el('div',{class:'cut',tabindex:0,role:'slider','aria-label':p.caption,'aria-valuemin':year(0),'aria-valuemax':year(n-1)},root)
  const svg=api.svg('svg',{'aria-hidden':true},box),wood=api.svg('g',{},svg)
  const add=(d,attrs={},g=wood)=>api.svg('path',{d,fill:'none',stroke:p.ink,...attrs},g)
  api.css(`
   .cut,.cut svg{position:absolute;inset:0;width:100%;height:100%}
   .cut{cursor:crosshair;touch-action:pan-y;user-select:none;outline-offset:-4px}
   .scribe{position:absolute;right:5.5%;top:43%;width:30%;text-align:right;font-size:min(11.9cqw,20cqh);font-variant-numeric:lining-nums tabular-nums;line-height:1;letter-spacing:-.06em}
   .caption{font:500 min(1.47cqw,2.55cqh)/1.3 "IBM Plex Mono",monospace;letter-spacing:.07em;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-bottom:2.6cqh}
   .gain{color:var(--accent);font-size:.39em;letter-spacing:-.035em;margin-top:.02em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
   @container (aspect-ratio < 1){.scribe{width:63%;top:71%;font-size:min(20cqw,15cqh)}.caption{font-size:min(3cqw,2cqh);margin-bottom:1.6cqh}}
  `)
  const info=api.el('div',{class:'scribe','aria-hidden':true},box)
  api.el('div',{class:'caption'},info,p.caption)
  const stamp=api.el('div',{},info),growth=api.el('div',{class:'gain'},info)
  const {sin,cos,PI}=Math,tau=2*PI
  // The same polar function drives the printed grain and the pointer hit test.
  function radius(s,a){
    return s*(1+.048*sin(3*a+s*.002)+.037*sin(5*a-.7)+.017*cos(11*a+s*.004)+.008*sin(29*a)+.004*cos(63*a+s*.006)+.06*cos(a-.4))+
      1.15*sin(a*79+s*.032)*Math.min(s/60,1)
  }
  function xy(s,a){let r=radius(s,a);return [r*cos(a),r*sin(a)]}
  const pt=(s,a)=>xy(s,a).map(x=>x.toFixed(2)).join(',')
  function contour(s,res=390){
    let d='M'
    for(let i=0;i<res;i++)d+=pt(s,tau*i/res)+' '
    return d+'Z'
  }
  const rings=bands.map(b=>contour(b))
  add(rings[n],{fill:p.ink,opacity:.08})
  for(let i=1;i<=n;i++){
    const width=bands[i]-bands[i-1]
    add(rings[i],{'stroke-width':Math.min(3,width*.31),opacity:i%4===0?.85:.66})
    if(width>5)add(contour(bands[i]-width*.29),{'stroke-width':.85,opacity:.5})
    if(width>11)add(contour(bands[i]-width*.51),{'stroke-width':.54,opacity:.4})
  }
  // Medullary rays break into short, very fine marks.
  let seed=147,rand=()=>((seed=seed*16807%2147483647)/2147483647),rays='',vessels=''
  for(let i=0;i<920;i++){
    let a=rand()*tau,r=25+rand()*463
    rays+='M'+pt(r,a)+'L'+pt(Math.min(500,r+12+rand()**3*109),a+.006*rand())
    for(let j=0;j<3;j++){
      const b=bands[1+Math.floor(Math.sqrt(rand())*n)],q=a+j*.03
      vessels+='M'+pt(b-2,q)+'L'+pt(b-2,q+.004)
    }
  }
  add(rays,{'stroke-width':.79,opacity:.38})
  add(vessels,{'stroke-width':1.32,'stroke-linecap':'round',opacity:.67})
  for(const a of [1.32,2.68,4.12,5.73]){
    let start=145+rand()*210,d='M'+pt(start,a)
    for(let r=start;r<500;r+=8)d+='L'+pt(r,a+.006*sin(r*.13)+.03*sin(r*.026)+rand()*.01)
    d+='L'+pt(505,a+.043)+'L'+pt(start+50,a+.01)+'Z'
    add(d,{fill:p.paper,stroke:p.paper,'stroke-width':1.5})
  }
  const active=add('',{stroke:p.accent,fill:p.accent,'fill-rule':'evenodd','stroke-width':1.5})
  const lead=add('',{stroke:p.accent,'stroke-width':1.25},svg)
  const pin=api.svg('circle',{fill:p.accent,stroke:p.paper,'stroke-width':1.1},svg)
  let W,H,X,Y,k,tall,position=(n-1)*.52,index=-1,drag=null
  function show(v){
    position=Math.max(0,Math.min(n-1,v))
    const i=Math.round(position),a=Math.floor(position),b=Math.min(n-1,a+1),f=position-a
    const inner=bands[a]*(1-f)+bands[b]*f,outer=bands[a+1]*(1-f)+bands[b+1]*f
    active.setAttribute('d',f?contour(inner)+contour(outer):rings[i]+rings[i+1])
    const [u,vv]=xy((inner+outer)/2,tall?1.66:-.33),x=X+u*k,y=Y+vv*k
    lead.setAttribute('d',tall?'M'+x+' '+y+' L'+W*.37+' '+H*.67+'H'+W*.945:'M'+x+' '+y+' L'+W*.76+' '+H*.36+'H'+W*.945)
    pin.setAttribute('cx',x);pin.setAttribute('cy',y);pin.setAttribute('r',Math.max(3,Math.min(W,H)*.011))
    if(i===index)return
    const last=index; index=i
    stamp.textContent=year(i);growth.textContent=values[i].toFixed(1)+' '+p.unit
    box.setAttribute('aria-valuenow',year(i));box.setAttribute('aria-valuetext',year(i)+', '+growth.textContent)
    if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    W=w;H=h;tall=w<h;X=tall?w*.5:w*.186;Y=tall?h*.21:h*.534
    k=(tall?Math.min(w*.79,h*.435):Math.min(w*.458,h*.95))/500
    wood.setAttribute('transform','translate('+X+' '+Y+')scale('+k+')')
    show(position)
  })
  function slide(i){
    const from=position
    api.tween(Math.min(890,175+Math.abs(from-i)*19),q=>show(from+(i-from)*(1-(1-q)**3)))
  }
  function trace(e,instant){
    const r=box.getBoundingClientRect(),x=e.clientX-r.left-X,y=e.clientY-r.top-Y
    const a=Math.atan2(y,x),s=Math.hypot(x,y)/(k||1)
    let target=bands.findIndex(b=>radius(b,a)>=s)
    target=target<0?n-1:Math.max(0,target-1)
    if(instant){api.stop();show(target)}else slide(target)
  }
  api.on(box,'pointerdown',e=>{if(e.button||!e.isPrimary)return;drag=e.pointerId;box.setPointerCapture(drag);trace(e,false)})
  api.on(box,'pointermove',e=>{if(drag===e.pointerId)trace(e,true)})
  api.on(box,'lostpointercapture',()=>drag=null)
  api.on(box,'keydown',e=>{
    const v={ArrowRight:index+1,ArrowUp:index+1,ArrowLeft:index-1,ArrowDown:index-1,Home:0,End:n-1}[e.key]
    if(v!=null){e.preventDefault();api.stop();show(v)}
  })
  const seek=t=>show((n-1)*t)
  return {seek,play(){api.tween(p.duration,seek)}}
}
