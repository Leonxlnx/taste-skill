export const meta = {
  id:'doppel-sun', title:'Doppel sun frames', kind:'layout', role:'chooser', brand:'Doppel',
  parts:['parallax-print'], ratio:1.6, tags:['eyewear','fashion','lenticular','comparison'],
  use:'Compare the fit and silhouette of two round sunglasses on a lenticular campaign print.',
  interaction:'Pull the portrait sideways. Choose either pair below for its full exposure or press the middle mark to realign the two. The arrow keys adjust the angle.',
  defaults:{brandName:'Doppel',paper:'#0f0f0e',ink:'#f6f7f2',accent:'#eaff54',font:'Archivo, Arial, sans-serif',
    images:['@fashion/4','@fashion/9'],focalHeights:[.323,.315],focalWidths:[.485,.48],zoom:[1,1.72],lenses:92,duration:3900,
    frames:[['Orbit','Mirror','54–21','€240'],['Drift','Smoke','52–19','€225']]}
}

export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .exposure,.relief,.sun{position:absolute;inset:0}
    .sun{isolation:isolate;user-select:none;touch-action:pan-y;cursor:ew-resize}
    .sun:focus-visible{outline:3px solid var(--accent);outline-offset:-5px}
    .exposure{pointer-events:none}
    .relief{pointer-events:none;background:linear-gradient(to top,var(--paper),color-mix(in srgb,var(--paper) 89%,transparent) 9%,transparent 42%)}
    .signature{pointer-events:none;position:absolute;bottom:13%;height:min(19.5cqw,24cqh);width:95%;left:2.5%;display:block;fill:var(--accent)}
    .choices{position:absolute;left:2.65%;right:2.65%;bottom:1.6%;height:10%;display:flex;align-items:center;justify-content:space-between}
    .choices button{cursor:pointer;background:none;border:0;padding:0;min-height:44px}
    .frame{min-width:0;width:36%;display:flex;align-items:center;gap:1.25cqw;text-align:left;letter-spacing:-.04em}
    .frame:last-child{text-align:right;flex-direction:row-reverse}
    .frame svg{width:min(9.8cqw,15cqh);flex:none;display:block;fill:currentColor;transition:transform .35s ease}
    .frame:is(:hover,:focus-visible) svg{transform:translateY(-.46cqh)}
    .frame[aria-pressed=true],.frame:hover,.dual:hover{color:var(--accent)}
    .frame span{min-width:0;display:grid;gap:.45cqh}
    .frame b,.frame small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .frame b{font-size:clamp(16px,min(2.2cqw,3.8cqh),64px);font-weight:620;line-height:1;letter-spacing:-.045em}
    .frame small{font-size:clamp(12px,min(1.17cqw,1.9cqh),25px);line-height:1.2;font-weight:470;letter-spacing:.015em}
    .dual{width:24%;display:flex;justify-content:center;align-items:center;gap:1cqw;font-size:clamp(12px,min(1.28cqw,2.1cqh),25px);font-weight:550;letter-spacing:-.02em;line-height:1.2}
    .dual svg{width:clamp(46px,6.6cqw,124px);height:auto;overflow:visible}
    .dual[aria-pressed=true] svg{color:var(--accent)}
    @container (max-aspect-ratio:1/1){
      .signature{bottom:22%;height:22cqw;width:93%;left:3.5%}
      .relief{background:linear-gradient(to top,var(--paper) 0%,color-mix(in srgb,var(--paper) 95%,transparent) 17%,transparent 44%)}
      .choices{bottom:3.6%;left:4%;right:4%;height:15%}
      .frame,.frame:last-child{text-align:center;width:34%;flex-direction:column;gap:1.5cqh}
      .frame svg{width:min(23cqw,11cqh)}
      .frame span{width:100%;gap:.6cqh}
      .frame b{font-size:clamp(16px,min(5.5cqw,3.4cqh),38px)}
      .frame small{font-size:clamp(11px,min(3.35cqw,2cqh),19px)}
      .dual{flex-direction:column;gap:1.3cqh;text-align:center;max-width:23cqw}
      .dual svg{width:min(14cqw,9cqh)}
      .dual span{max-width:8ch}
    }
    @container (max-width:730px){.fit{display:none}}
    @container (max-height:430px) and (min-aspect-ratio:1/1){.choices{height:14%;bottom:2%}.signature{bottom:19%}.fit{display:none}}
  `)
  const e=api.el,s=api.svg
  const frames=meta.defaults.frames.map((fallback,i)=>fallback.map((val,k)=>String(p.frames?.[i]?.[k]||val)))
  const gesture=e('div',{class:'sun',role:'slider',tabindex:'0','aria-label':'Compare sunglasses by tilting the print',
    'aria-valuemin':'0','aria-valuemax':'100','aria-orientation':'horizontal'},root)
  const slot=e('div',{class:'exposure',inert:'','aria-hidden':'true'},gesture)
  const photo=api.part('parallax-print',slot,{images:[p.images?.[1]||p.images?.[0],p.images?.[0]].filter(Boolean),
    zoom:[p.zoom?.[1]??1,p.zoom?.[0]??1],focalWidths:[p.focalWidths?.[1]??.5,p.focalWidths?.[0]??.5],
    focalHeights:[p.focalHeights?.[1]??.315,p.focalHeights?.[0]??.323],lenses:p.lenses,paper:p.paper,ink:p.paper,accent:p.ink})
  e('div',{class:'relief'},root)
  // Wide lettering echoes the loop of each lens.
  const signature=s('svg',{class:'signature',viewBox:'0 0 655 116',preserveAspectRatio:'none',role:'img','aria-label':brandName},root)
  const bowl='M0 2H58C92 2 108 15 108 41S91 81 60 81H39V114H0ZM39 30V54H56C66 54 70 50 70 42S66 30 56 30Z'
  const glyphs=[
    [0,'M0 2H57C93 2 112 22 112 58S93 114 57 114H0ZM40 33V83H51C65 83 71 74 71 58S65 33 51 33Z'],
    [114,'M61 0C99 0 122 22 122 58S99 116 61 116 0 94 0 58 23 0 61 0ZM61 31C47 31 41 41 41 58S47 85 61 85 81 75 81 58 75 31 61 31Z'],
    [239,bowl],[351,bowl],[463,'M0 2H98V30H39V44H94V70H39V86H99V114H0Z'],
    [566,'M0 2H40V82H89V114H0Z']
  ]
  if(brandName===meta.brand){
    for(const [x,d] of glyphs)s('path',{d,transform:'translate('+x+' 0)','fill-rule':'evenodd'},signature)
  }else{
    signature.setAttribute('preserveAspectRatio','xMidYMax meet')
    const type={'font-family':'var(--font)','font-weight':900,'font-size':100,'letter-spacing':-5}
    const lines=s('text',type,signature,brandName.toUpperCase())
    function fitMark(){
      const {x,y,width,height}=lines.getBBox()
      if(width>0&&height>0)signature.setAttribute('viewBox',[x-5,y,width+10,height].join(' '))
    }
    api.resize(fitMark)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitMark()})
  }
  const choices=e('div',{class:'choices',role:'group','aria-label':'Frame comparison'},root)
  function frame(index) {
    const [name,colour,fit,price]=frames[index]
    const btn=e('button',{class:'frame',type:'button','aria-label':'Show '+name+', '+colour+', lens and bridge '+fit+' millimetres, '+price},choices)
    const drawing=s('svg',{viewBox:'0 0 180 76','aria-hidden':'true'},btn)
    const rims=s('g',{stroke:'currentColor',fill:'none','stroke-width':index?5.3:4.7,'stroke-linecap':'round','stroke-linejoin':'round'},drawing)
    s('path',{d:index?'M76 30Q90 19 104 30M74 14Q90 9 106 14':'M78 32Q90 20 102 32M79 40L84 47M101 40L96 47'},rims)
    for(const dir of [1,-1]){
      const group=s('g',{transform:dir>0?'':'translate(180 0) scale(-1 1)'},rims)
      if(index){
        s('path',{d:'M11 28C11 10 26 6 44 6C63 6 78 13 78 29C78 47 66 69 47 69C24 69 11 52 11 28Z'},group)
        s('path',{d:'M3 19H12M3 23H11'},group)
      }else{
        s('circle',{cx:45,cy:38,r:34},group)
        s('path',{d:'M3 33H10M3 39H10M19 30Q25 12 44 12'},group)
        s('path',{d:'M29 52L46 21M39 54L50 34','stroke-width':3.5},group)
      }
    }
    const label=e('span',{},btn)
    e('b',{},label,name)
    const details=e('small',{},label,colour+'  ·  '+price)
    e('i',{class:'fit',style:'font-style:normal'},details,'  /  '+fit+' mm')
    api.on(btn,'click',()=>go(index))
    return btn
  }
  const left=frame(0)
  const both=e('button',{type:'button',class:'dual','aria-label':'Show both sunglasses at once'},choices)
  const gauge=s('svg',{viewBox:'0 0 90 26','aria-hidden':'true',fill:'none',stroke:'currentColor','stroke-width':1.9},both)
  s('path',{d:'M11 3L1 13L11 23M1 13H89M79 3L89 13L79 23'},gauge)
  const knot=s('path',{d:'M-4 0H4L1 26H-7Z',stroke:'none',fill:'currentColor'},gauge)
  const action=e('span',{},both,'Drag to tilt')
  api.on(both,'click',()=>{
    if(Math.abs(current-.5)>.02)go(.5)
    else if(api.reduced)go(0)
    else api.tween(p.duration,seek)
  })
  const right=frame(1)
  let current=.5,press
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>x*x*(3-2*x)
  function draw(q) {
    current=clamp(q)
    // Invert the part's sinusoidal playback so a drag corresponds to a linear lens angle.
    const phase=(Math.asin((.5-current)*1.48)+Math.asin(.066))/(Math.PI*2)
    photo.seek((phase+1)%1)
    const index=current<.37?0:current>.63?1:2
    gesture.setAttribute('aria-valuenow',Math.round(current*100))
    gesture.setAttribute('aria-valuetext',index===2?'Both frames':frames[index][0])
    knot.setAttribute('transform','translate('+(19+current*52)+' 0)')
    ;[left,right,both].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
    const aligned=Math.abs(current-.5)<=.02
    action.textContent=aligned?'Tilt print':'See both'
    both.setAttribute('aria-label',aligned?'Tilt the print to compare frames':'Show both sunglasses at once')
  }
  function select(index){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:index===.5?2:index},composed:true,bubbles:true}))
  }
  function go(target){
    const from=current
    api.tween(Math.min(+p.duration*.22,720),t=>draw(from+(target-from)*smooth(t)))
    select(target)
  }
  api.on(gesture,'pointerdown',ev=>{
    if(!ev.isPrimary||ev.button!==0)return
    api.stop()
    press={id:ev.pointerId,start:ev.clientX,from:current,w:gesture.getBoundingClientRect().width}
    gesture.setPointerCapture(ev.pointerId)
  })
  api.on(gesture,'pointermove',ev=>{
    if(press?.id===ev.pointerId)draw(press.from+1.52*(ev.clientX-press.start)/(press.w||1))
  })
  api.on(gesture,'pointerup',ev=>{
    if(press?.id!==ev.pointerId)return
    if(Math.abs(ev.clientX-press.start)<4)go(press.from<.5?1:0)
    else select(current<.37?0:current>.63?1:.5)
    press=null
  })
  api.on(gesture,'lostpointercapture',()=>{press=null})
  api.on(gesture,'keydown',ev=>{
    const v={Home:0,End:1,ArrowRight:1,ArrowLeft:0,' ':.5,Enter:.5}
    if(Object.hasOwn(v,ev.key)){ev.preventDefault();go(v[ev.key])}
  })
  function seek(t){draw(t<.32?.5-.5*smooth(t/.32):t<.77?smooth((t-.32)/.45):1-.5*smooth((t-.77)/.23))}
  draw(.5)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
