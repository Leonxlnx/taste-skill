export const meta={
  id:'vowel-press',title:'Vowel press',kind:'component',
  tags:['voice','articulation','illustration'],
  use:'Animate the changing shape of a singer’s mouth through a sequence of vowels.',
  interaction:'Press a vowel or move along the row with the arrow keys. Swipe the lips to blend adjacent shapes.',
  ratio:1.47,
  defaults:{paper:'#f8cabe',ink:'#260c23',accent:'#c41447',font:'Instrument Serif, Georgia, serif',
    vowels:['a','e','i','o','u'],duration:4000}
}
export function mount(root,p,api){
  api.css(`
    .mouth{position:absolute;width:100%;height:78%;left:0;top:0;overflow:visible;
      cursor:ew-resize;touch-action:pan-y;user-select:none;transform:rotate(-6deg)}
    .choir{position:absolute;inset:auto 10% 3% 10%;display:flex;align-items:stretch;justify-content:space-between;height:21%}
    .choir button{position:relative;display:grid;place-items:center;min-width:0;flex:1;background:none;
      padding:0;border:0;cursor:pointer;font:400 min(16cqw,26cqh)/.65 var(--font);letter-spacing:-.05em}
    .choir span{display:block;max-width:92%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 .06em .2em;
      line-height:.8;transform:translateY(-.05em)}
    .choir button[aria-pressed=true],.choir button:hover{color:var(--accent)}
    .choir button[aria-pressed=true] span{transform:translateY(-.123em)}
    .choir button[aria-pressed=true]::after{content:'';position:absolute;inset:auto 39% 0;height:.032em;background:currentColor}
    .choir button:focus-visible{outline-offset:0}
    .upper{fill:color-mix(in srgb,var(--accent),var(--ink) 13%)}
    .lower{fill:var(--accent)}
    .tongue{fill:color-mix(in srgb,var(--paper),var(--accent) 80%)}
    .incisors{fill:color-mix(in srgb,white 77%,var(--paper))}
    .gloss{fill:color-mix(in srgb,var(--paper),white 16%)}
    @container(max-aspect-ratio:1/1){
      .mouth{width:125%;left:-12.5%;height:72%;transform:rotate(-14deg)}
      .choir{inset:auto 4% 5% 4%;height:20%}
      .choir button{font-size:23cqw}
    }
    @container(max-aspect-ratio: 2/3){
      .mouth{width:149%;left:-24.5%;height:67%;top:3%;transform:rotate(-22deg)}
      .choir{bottom:9%;height:14%}
      .choir button{font-size:25cqw}
    }
    @container(min-aspect-ratio: 2/1){
      .mouth{width:76%;left:12%;height:80%}
      .choir{left:18%;right:18%}
    }
  `)
  const drawing=api.svg('svg',{class:'mouth',viewBox:'-530 -291 1060 591',preserveAspectRatio:'none','aria-hidden':'true'},root)
  const defs=api.svg('defs',{},drawing)
  const shape=api.svg('clipPath',{id:'vowel-press-cavity'},defs)
  const hole=api.svg('path',{},shape)
  const path=(parent,attrs={})=>api.svg('path',attrs,parent)
  const main=api.svg('g',{},drawing)
  const upper=path(main,{class:'upper'}),lower=path(main,{class:'lower'})
  const cut=path(main,{fill:p.ink,'fill-opacity':.53})
  const glints=path(main,{class:'gloss'})
  const cavity=api.svg('g',{'clip-path':'url(#vowel-press-cavity)'},main)
  api.svg('rect',{x:-500,y:-300,width:1000,height:600,fill:p.ink},cavity)
  const tongue=path(cavity,{class:'tongue'})
  const tongueCut=path(cavity,{fill:p.ink,'fill-opacity':.64})
  const teeth=api.svg('g',{class:'incisors'},cavity)
  const tooth=Array.from({length:10},()=>path(teeth,{stroke:p.ink,'stroke-width':2,'stroke-linejoin':'round'}))
  const row=api.el('div',{class:'choir',role:'group','aria-label':'Sung vowel'},root)
  const labels=meta.defaults.vowels.map((x,i)=>String(p.vowels?.[i]||x))
  const buttons=labels.map((v,i)=>{
    const b=api.el('button',{type:'button','aria-label':'Sing '+v},row)
    const letter=api.el('span',{},b,v)
    if(v.length>1)letter.style.fontSize=Math.max(.24,1.25/v.length)+'em'
    api.on(b,'click',()=>choose(i))
    api.on(b,'keydown',e=>{
      const next={ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5,Home:0,End:4}[e.key]
      if(typeof next!=='number')return
      e.preventDefault()
      buttons[next].focus({preventScroll:true})
      choose(next)
    })
    return b
  })
  // Half-width, outer lip heights, aperture width, open heights, tooth
  // reveal and the lift at the commissures are keyed independently.
  const poses=[
    [407,215,258,335,106,166,63,0],
    [428,152,188,359,65,87,56,-19],
    [465,108,136,380,42,37,44,-49],
    [302,244,268,187,115,157,24,7],
    [235,187,202,103,54,66,2,9]
  ]
  const xy=(x,y)=>x.toFixed(1)+' '+y.toFixed(1)
  let current=0,selection=-1,drag=null
  function pose(n){
    current=Math.max(0,Math.min(4,n))
    const i=Math.min(3,Math.floor(current)),t=current-i
    const [w,h,b,s,u,v,reveal,lift]=poses[i].map((x,k)=>x+(poses[i+1][k]-x)*t)
    const up='M'+xy(-w,lift)+'C'+xy(-w*.76,lift-h*.19)+' '+xy(-.45*w,-h*1.25)+' '+xy(-.13*w,-.94*h)+
      'Q'+xy(-.02*w,-.81*h)+' '+xy(.11*w,-.94*h)+'C'+xy(.48*w,-1.28*h)+' '+xy(w*.86,lift-h*.14)+' '+xy(w,lift)
    const bottom='M'+xy(-w,lift)+'C'+xy(-w*.65,lift+.28*b)+' '+xy(-.64*w,.98*b)+' '+xy(-.058*w,b)+
      'C'+xy(.62*w,b*1.04)+' '+xy(.68*w,lift+.33*b)+' '+xy(w,lift)
    const inside='M'+xy(-s,lift*.8)+'C'+xy(-s*.71,lift*.54-u*.74)+' '+xy(-.37*s,-u*1.16)+' '+xy(0,-u*.89)+
      'C'+xy(.37*s,-u*1.12)+' '+xy(.73*s,lift*.54-u*.8)+' '+xy(s,lift*.8)+
      'C'+xy(.68*s,lift*.33+1.24*v)+' '+xy(-.65*s,lift*.33+1.39*v)+' '+xy(-s,lift*.8)+'Z'
    upper.setAttribute('d',up+'Q'+xy(0,34)+' '+xy(-w,lift)+'Z')
    lower.setAttribute('d',bottom+'Q'+xy(0,-28)+' '+xy(-w,lift)+'Z')
    hole.setAttribute('d',inside)
    let veins='M'+xy(-w,lift)+'Q'+xy(0,lift+12)+' '+xy(w,lift)+'L'+xy(w*.67,lift+9)+'Q'+xy(0,29)+' '+xy(-.75*w,lift+5)+'Z'
    for(let k=-34;k<=34;k++){
      const q=k/35,z=1-q*q,run=1.5+Math.cos(k*7.9)*.81
      const x=w*q,side=q<0?-1:1
      const y=lift+(b-lift)*z**1.95*(.70+.08*Math.sin(k*47))
      const innerX=x*.84,innerY=lift+v*z*.56
      veins+='M'+xy(x,y)+'Q'+xy(x-side*9,y*.71)+' '+xy(innerX,innerY)+
        'Q'+xy(x-side*9+run*4,y*.72)+' '+xy(x,y)+'Z'
      const top=lift-(h+lift)*z**1.79*(.74+.11*Math.cos(23*k))
      veins+='M'+xy(x,top)+'L'+xy(innerX,lift-u*z*.42)+'L'+xy(innerX+run*3.4,lift-u*z*.57)+'Z'
    }
    cut.setAttribute('d',veins)
    let shine=''
    for(const [x,y,a,l] of [[-.48,.74,.15,9],[-.31,.84,.13,15],[-.16,.9,.03,7],[.06,.9,.23,12],[.41,.76,.048,8],[-.28,-.85,.13,6]]){
      const X=x*w,Y=y*(y>0?b:h),L=a*w
      shine+='M'+xy(X,Y)+'q'+xy(L*.48,l)+' '+xy(L,x>0?-l:l*.25)+'q'+xy(-L*.52,-l*1.85)+' '+xy(-L,x>0?l:-l*.25)+'Z'
    }
    glints.setAttribute('d',shine)
    tongue.setAttribute('d','M'+xy(-s,v)+'Q'+xy(-s*.36,-v*.14)+' '+xy(.03*s,v*.46)+
      'Q'+xy(.47*s,-v*.19)+' '+xy(s,v)+'V330H-500Z')
    tongueCut.setAttribute('d','M'+xy(-s*.16,v*.38)+'Q'+xy(.026*s,v*.37)+' '+xy(.19*s,v*.31)+'Q'+xy(.03*s,v*.47)+' '+xy(.04*s,v*.77)+'Z')
    const bounds=[-413,-348,-283,-205,-113,1,112,204,283,348,413]
    tooth.forEach((part,j)=>{
      const x=bounds[j],x1=bounds[j+1]
      const y=-u*.89+reveal-((x+x1)/2/390)**2*45+[2,-3,1,3,7,5,-2,0,1,2][j]
      part.setAttribute('d','M'+xy(x,-235)+'V'+(y-17)+'Q'+xy(x,y)+' '+xy(x+12,y)+
        'Q'+xy((x+x1)/2,y+3)+' '+xy(x1-13,y-1)+'Q'+xy(x1,y-2)+' '+xy(x1,y-16)+'V-235Z')
    })
    const index=Math.round(current)
    if(selection!==index){
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
      selection=index
    }
  }
  const ease=t=>t*t*t*(10+t*(6*t-15))
  function choose(i){
    const from=current
    api.tween(390+Math.abs(i-from)*85,t=>pose(from+(i-from)*ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(drawing,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,n:current}
    drawing.setPointerCapture(e.pointerId)
  })
  api.on(drawing,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3||drag.moved){
      drag.moved=true
      pose(drag.n+dx*6/Math.max(1,root.clientWidth))
    }
  })
  api.on(drawing,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    choose(drag.moved?selection:(selection+1)%5)
    drag=null
  })
  api.on(drawing,'lostpointercapture',()=>{if(drag)pose(selection);drag=null})
  pose(0)
  function seek(t){
    const x=t*4,i=Math.min(3,Math.floor(x))
    pose(i+ease(x-i))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
