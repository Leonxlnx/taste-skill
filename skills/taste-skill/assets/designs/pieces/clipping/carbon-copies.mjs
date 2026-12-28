export const meta={
  id:'carbon-copies',title:'Carbon copies',kind:'component',ratio:1.26,
  tags:['rotation','radial repeat','type','pivot'],
  use:'Construct a radial monogram by distributing copies of a letter around an offset origin.',
  interaction:'Turn the outlined letter or its round handle. Arrow keys move one degree, Shift moves fifteen, and Home and End find the limits.',
  defaults:{text:'R',copies:8,sweep:248,paper:'#d8eb62',ink:'#112b25',accent:'#3949db',font:'Anton, Impact, sans-serif',duration:3200}
}
export function mount(root,p,api){
  api.css('svg{width:100%;height:100%;display:block;user-select:none;outline:none} .spin{touch-action:none;cursor:grab} .spin:active{cursor:grabbing} svg:focus-visible .orb{stroke-width:6} .spin:active .turn{opacity:0}')
  const count=Math.max(4,Math.min(14,Math.round(Number(p.copies)||8)))
  const letter=Array.from(String(p.text||'R').trim()).slice(0,3).join('')||'R'
  const min=84,max=360-360/count
  const clamp=x=>Math.round(Math.max(min,Math.min(max,x)))
  const base=clamp(Number(p.sweep)||248)
  const s=api.svg('svg',{viewBox:'0 0 568 450',tabindex:0,role:'slider','aria-label':'Rotation of the last copy','aria-valuemin':min,'aria-valuemax':Math.round(max)},root)
  const field=api.svg('g',{transform:'translate(271 225)',class:'spin'},s)
  const paper='var(--paper)',ink='var(--ink)',accent='var(--accent)'
  const path=(g,d,stroke,w)=>api.svg('path',{d,stroke,'stroke-width':w,fill:'none'},g)
  api.svg('circle',{r:215,fill:'transparent'},field)
  const rad=Math.PI/180,first=-121
  const coord=(r,a)=>[r*Math.sin(a*rad),-r*Math.cos(a*rad)]
  const ring=(r,k)=>'M'+coord(r,first)+'A'+r+' '+r+' 0 '+(k>180?1:0)+' 1 '+coord(r,first+k)
  path(field,ring(190,max),ink,1).setAttribute('opacity',.34)
  for(let i=0;i<360;i+=5){
    const l=i%30===0?10:4
    path(field,'M'+coord(190,i)+'L'+coord(190+l,i),ink,l>4?1.5:1).setAttribute('opacity',l>4 ? .67:.27)
  }
  const arc=path(field,'',accent,2.4)
  const copies=[]
  const width=Math.min(105,825/count),height=112
  for(let i=0;i<count;i++){
    const g=api.svg('g',{},field)
    api.svg('text',{x:0,y:-61,'font-size':125,'text-anchor':'middle',textLength:width,lengthAdjust:'spacingAndGlyphs',fill:i===count-1?accent:ink},g,letter)
    copies.push(g)
  }
  const last=copies[count-1]
  path(field,'M0 0L'+coord(190,first),accent,1.3)
  const axis=path(field,'',accent,1.6)
  api.svg('rect',{x:-width/2-4,y:-169,width:width+8,height,fill:'none',stroke:accent,'stroke-width':1.6},last)
  for(const x of [-width/2-4,width/2+4])for(const y of [-169,-57])api.svg('rect',{x:x-3.5,y:y-3.5,width:7,height:7,stroke:accent,'stroke-width':1.6,fill:'#fff'},last)
  path(last,'M0 -169V-190',accent,1.5)
  api.svg('circle',{cy:-190,r:7.5,class:'orb',fill:'#fff',stroke:accent,'stroke-width':2.8},last)
  const turn=api.svg('g',{class:'turn'},field)
  const arrow='M-14 3C-14 -14 10 -16 13 0M5 -4L13 2 17 -8'
  for(const [color,w] of [['#fff',6.5],['#16191b',3]])path(turn,arrow,color,w).setAttribute('stroke-linejoin','round')
  api.svg('circle',{r:12,fill:paper,stroke:accent,'stroke-width':2},field)
  path(field,'M-18 0H18M0 -18V18',accent,1.45)
  api.svg('circle',{r:3,fill:accent},field)
  const display=api.svg('g',{transform:'translate(0 35)'},field)
  api.svg('rect',{x:-29,y:-13,width:58,height:26,rx:4,fill:accent},display)
  const value=api.svg('text',{y:6,fill:'#fff','font-family':'IBM Plex Mono, monospace','font-weight':600,'font-size':17,'text-anchor':'middle'},display)
  let sweep=null,emitting=false
  function rotate(x){
    const next=clamp(x)
    if(sweep===next)return
    const announce=sweep!==null&&!emitting
    sweep=next
    copies.forEach((g,i)=>g.setAttribute('transform','rotate('+(first+sweep*i/(count-1))+')'))
    const end=first+sweep
    arc.setAttribute('d',ring(190,sweep));axis.setAttribute('d','M0 0L'+coord(57,end))
    const [x0,y0]=coord(190,end)
    turn.setAttribute('transform','translate('+(x0+(x0>0?22:-22))+' '+(y0+10)+') rotate('+(end+10)+')')
    value.textContent=sweep+'°'
    s.setAttribute('aria-valuenow',sweep);s.setAttribute('aria-valuetext',sweep+' degrees over '+count+' copies')
    if(announce){
      emitting=true
      try{root.dispatchEvent(new CustomEvent('input',{bubbles:true,composed:true,detail:{sweep}}))}
      finally{emitting=false}
    }
  }
  let drag=null,prev=0,raw=0
  function angle(e){
    const pt=s.createSVGPoint()
    pt.x=e.clientX;pt.y=e.clientY
    const a=pt.matrixTransform(field.getScreenCTM().inverse())
    return Math.atan2(a.x,-a.y)/rad
  }
  api.on(field,'pointerdown',e=>{
    if(drag!==null||e.button!==0)return
    api.stop();drag=e.pointerId;field.setPointerCapture(drag);prev=angle(e)
    raw=(prev-first+360)%360
    if(raw>max&&raw-max>360-raw)raw=min
    rotate(raw);raw=sweep
  })
  api.on(field,'pointermove',e=>{
    if(e.pointerId!==drag)return
    const a=angle(e)
    raw=Math.max(min,Math.min(max,raw+((a-prev+540)%360-180)));prev=a;rotate(raw)
  })
  api.on(field,'lostpointercapture',()=>{drag=null})
  api.on(s,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    if(!d&&!['Home','End'].includes(e.key))return
    api.stop();e.preventDefault()
    rotate(d?sweep+d*(e.shiftKey?15:1):e.key==='Home'?min:max)
  })
  function seek(t){
    const points=[base,110,max,base],j=Math.min(2,Math.floor(t*3))
    rotate(points[j]+(points[j+1]-points[j])*(.5-.5*Math.cos(Math.PI*(t*3-j))))
  }
  rotate(base)
  return {seek,play(){api.tween(p.duration,seek)}}
}
