export const meta={
  id:'freewheel-focus',title:'Freewheel focus',kind:'component',ratio:1.75,
  tags:['cycling','photography','mechanics','comparison'],
  use:'Turn a chainring to switch between two racing cyclists in a long exposure and a solo rider in Cambridge.',
  interaction:'Turn the crank by hand. Tap or use the arrows to exchange the two photographs.',
  defaults:{paper:'#bed4c7',ink:'#18231f',accent:'#e1fd6d',font:'Unbounded, sans-serif',text:'FUGUE',images:['@motion/0','@motion/7'],alts:['Two racing cyclists blur against a green roadside.','A cyclist leans over the handlebars beside a stone wall in Cambridge.'],duration:1720}
}
export function mount(root,p,api){
  api.css(`.drive{position:absolute;inset:0;touch-action:pan-y;cursor:grab;user-select:none;isolation:isolate}
    .drive:active{cursor:grabbing}.drive:focus-visible{outline:3px solid var(--accent);outline-offset:-6px}
    .drive img,.drive svg{width:100%;height:100%;position:absolute;inset:0;object-fit:cover;pointer-events:none}
    .drive .far{filter:grayscale(.89) contrast(1.13);mix-blend-mode:multiply;width:138%;left:-38%;object-position:55% 48%}
    @container (aspect-ratio < 1){.drive .far{width:100%;left:0;height:145%;top:0;object-position:53% 55%}}
    .drive svg{overflow:visible}`)
  const stage=api.el('div',{class:'drive',tabindex:0,role:'button','aria-label':'Turn the crank to exchange the photographs'},root)
  const imgs=p.images?.length?p.images:['']
  const describe=i=>p.alts?.[i%imgs.length]||''
  const back=[0,1].map(i=>api.el('img',{class:'far',alt:describe(i),src:imgs[i%imgs.length],draggable:false},stage))
  stage.setAttribute('aria-description',[...new Set(back.map((_,i)=>describe(i)))].filter(Boolean).join(' '))
  const s=api.svg, pic=s('svg',{'aria-hidden':true},stage),defs=s('defs',{},pic)
  const steel=s('linearGradient',{id:'freewheel-chrome',x1:'0%',x2:'80%',y2:'100%'},defs)
  for(const [offset,color] of [[0,'#fff'],[.25,'#d9deda'],[.5,'#7a8483'],[.6,'#eff6ef'],[.79,'#abb8b9'],[1,'#fbfff4']])
    s('stop',{offset,'stop-color':color},steel)
  const silver='url(#freewheel-chrome)'
  const mask=s('clipPath',{id:'freewheel-aperture'},defs)
  s('circle',{r:215},mask)
  const axle=s('g',{},pic),photo=s('g',{'clip-path':'url(#freewheel-aperture)'},axle)
  s('circle',{r:215,fill:p.paper},photo)
  const inside=[1,0].map(i=>s('image',{x:-227,y:-227,width:454,height:454,preserveAspectRatio:'xMidYMid slice',href:imgs[i%imgs.length]},photo))
  const rotor=s('g',{},axle)
  const rad=a=>a*Math.PI/180
  const xy=(r,a)=>[r*Math.cos(rad(a)),r*Math.sin(rad(a))]
  let edge=''
  for(let i=0;i<48;i++){
    for(const [r,a] of [[239,-3.75],[241,-2.5],[251,-1.23],[251,1.23],[241,2.5]]){
      const [x,y]=xy(r,i*7.5+a)
      edge+=(edge?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
    }
  }
  s('path',{d:edge+'Z M213 0A213 213 0 1 1 -213 0A213 213 0 1 1 213 0Z',fill:silver,'fill-rule':'evenodd',stroke:p.ink,'stroke-width':3},rotor)
  for(const [r,color,weight] of [[215,p.ink,6],[221,'white',2],[233,p.ink,1]])s('circle',{r,stroke:color,fill:'none','stroke-width':weight},rotor)
  for(let i=0;i<8;i++){
    const bolt=s('g',{transform:`rotate(${i*45}) translate(226 0)`},rotor)
    s('circle',{r:6,fill:p.ink},bolt)
    s('path',{d:'M-3 0H3',stroke:'#c4cfcc','stroke-width':2},bolt)
  }
  const link=s('g',{id:'freewheel-link'},defs)
  s('path',{d:'M0 -9C10 -9 18 -6 32 -9A9 9 0 0 1 32 9C19 7 11 8 0 9A9 9 0 0 1 0 -9',fill:silver,stroke:p.ink,'stroke-width':2},link)
  s('circle',{r:5,fill:p.ink,stroke:'#e2e5e0','stroke-width':1},link)
  s('circle',{r:2,fill:'#89989a'},link)
  const r=245, pitch=Math.PI*r/24
  const chain=s('g',{},axle),links=Array.from({length:136},()=>s('use',{href:'#freewheel-link'},chain))
  function position(d){
    if(d<0)return [d,-r,0]
    if(d>r*Math.PI)return [r*Math.PI-d,r,180]
    return [r*Math.sin(d/r),-r*Math.cos(d/r),d/r*180/Math.PI+3.75]
  }
  const crank=s('g',{},axle)
  s('path',{d:'M0 -33L275 -22A24 24 0 0 1 275 22L0 33A33 33 0 0 1 0 -33',fill:p.accent,stroke:p.ink,'stroke-width':4},crank)
  if(p.text===meta.defaults.text||p.text==='CADENZ'){
    s('text',{x:51,y:11,'font-weight':900,'font-size':30,textLength:176,lengthAdjust:'spacingAndGlyphs',fill:p.ink,transform:'skewX(-11)'},crank,String(p.text))
  }else{
    // Fit the natural letter widths in the original printing area, following its local angle.
    const label=String(p.text??'')
    const chars=Array.from(label)
    const gaps=Array.from(label.matchAll(/\s+/gu),m=>m.index)
    const mid=label.length/2
    const gap=gaps.length?gaps.reduce((a,b)=>Math.abs(a-mid)<=Math.abs(b-mid)?a:b):0
    const cut=chars.length>13&&gap?gap:chars.length>19?chars.slice(0,Math.ceil(chars.length/2)).join('').length:0
    const rows=(cut?[label.slice(0,cut),label.slice(cut)]:[label]).map(line=>
      s('text',{x:139,y:0,'font-size':100,'text-anchor':'middle','font-weight':900,fill:p.ink,transform:'skewX(-11)'},crank,line))
    const width=Math.max(1,...rows.map(row=>row.getComputedTextLength?.()||Array.from(row.textContent).length*76))
    const size=Math.min(31/rows.length,17600/width)
    rows.forEach((row,i)=>{
      row.setAttribute('font-size',size)
      row.setAttribute('y',0+(i-(rows.length-1)/2+.33)*size)
    })
  }
  for(const [cx,r] of [[0,25],[275,18]]){
    s('circle',{cx,r,fill:silver,stroke:p.ink,'stroke-width':4},crank)
    s('path',{d:'M-10 0L-5 -9H5L10 0L5 9H-5Z',fill:p.ink,transform:`translate(${cx} 0)`},crank)
  }
  let angle=0,grab=null,index=0
  function render(a){
    angle=a
    const blend=.5-.5*Math.cos(rad(a))
    back[0].style.opacity=(1-blend)*.9
    back[1].style.opacity=blend*.9
    inside[1].setAttribute('opacity',blend)
    inside[0].setAttribute('transform',`translate(${-10*Math.sin(rad(a))} 0)`)
    rotor.setAttribute('transform',`rotate(${a})`)
    crank.setAttribute('transform',`rotate(${a+38})`)
    const offset=((a/7.5)%1+1)%1
    links.forEach((link,i)=>{
      const [x,y,turn]=position((i-56+offset)*pitch)
      link.setAttribute('transform',`translate(${x} ${y}) rotate(${turn})`)
    })
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const height=ratio<1?Math.max(645,535/Math.max(.15,ratio)):615
    const width=Math.max(1,height*ratio)
    pic.setAttribute('viewBox',`0 0 ${width} ${height}`)
    axle.setAttribute('transform',`translate(${ratio<1?width/2:Math.min(width*.675,width-275)} ${height*(ratio<1?.39:.49)})`)
    chain.setAttribute('transform',`rotate(${ratio<1?-90:-5})`)
  })
  const ease=t=>t*t*(3-2*t)
  function settle(end){
    const from=angle
    api.tween(p.duration*.6,t=>{
      render(from+(end-from)*ease(t))
      if(t===1){
        const next=Math.abs(Math.round(end/180))%2%imgs.length
        if(next!==index){
          index=next
          root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
        }
      }
    })
  }
  function pointer(e){
    const m=axle.getScreenCTM()
    return Math.atan2(e.clientY-m.f,e.clientX-m.e)*180/Math.PI
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    grab={a:pointer(e),start:angle,id:e.pointerId}
  })
  api.on(stage,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const a=pointer(e)
    render(angle+((a-grab.a+540)%360-180));grab.a=a
  })
  api.on(stage,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    settle((Math.round(angle/180)+(Math.abs(grab.start-angle)<6?1:0))*180)
    grab=null
  })
  api.on(stage,'lostpointercapture',()=>grab=null)
  api.on(stage,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))return
    e.preventDefault();settle((Math.round(angle/180)+(e.key==='ArrowLeft'?-1:1))*180)
  })
  const seek=t=>render(180*ease(t))
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
