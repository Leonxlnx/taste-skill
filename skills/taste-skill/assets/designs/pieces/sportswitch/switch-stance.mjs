export const meta = {
  id:'switch-stance',title:'Switch stance',kind:'transition',ratio:1.55,
  tags:['skate','kickflip','deck','silkscreen','street'],
  use:'Cut from take-off to landing in a skate edit with a glimpse of a printed deck.',
  interaction:'The frame pulls in at the waist, flips over its long edge and opens out on landing.',
  defaults:{paper:'#edff44',ink:'#171121',accent:'#ba9cff',duration:1410}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex=to.style.zIndex='0'
  const art=svg('svg',{'aria-hidden':true},root)
  art.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none'
  const ply=svg('path',{stroke:p.ink,'stroke-linejoin':'round',fill:'none'},art)
  const deck=svg('g',{},art)
  // The underside is a two-screen print in local deck coordinates.
  const print=svg('g',{},deck)
  svg('path',{fill:p.ink,d:'M-75 31L-33 -32H-12L-33 0L6 -31H28L-14 31H-35L-16 3L-55 32Z M4 31L47 -32H58L16 31Z M24 31L67 -32L75 -30L36 31Z'},print)
  svg('path',{fill:p.paper,d:'M-82 10L32 -24L-1 -3L83 -12L-35 22L2 2Z'},print)
  for(const end of [-1,1]){
    const truck=svg('g',{transform:'translate('+end*58+' 0)'},deck)
    for(const x of [-4.7,4.7]) for(const y of [-7,7]){
      svg('circle',{cx:x,cy:y,r:1.6,fill:p.paper,stroke:p.ink,'stroke-width':.85},truck)
    }
  }
  let w=1,h=1,time=0
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    time=t
    const air=ease(Math.min(t,1-t)/.306)
    const phase=ease((t-.263)/.474)*Math.PI*2
    const face=Math.cos(phase)
    const back=face<0
    const flip=Math.max(.001,Math.abs(face))
    const lean=air*((w<h?-.92:-.19)-.18*Math.sin(t*2*Math.PI))
    const long=.45*Math.min(w/(Math.abs(Math.cos(lean))+.32*Math.abs(Math.sin(lean))),
      h/(Math.abs(Math.sin(lean))+.32*Math.abs(Math.cos(lean))))
    const span=long/100
    const a=span*Math.cos(lean),b=span*Math.sin(lean)
    const cx=w*(.5+.048*Math.sin(Math.PI*2*t)*air)
    const cy=h*(.5+air*(.081-.158*Math.sin(phase/2)))
    const xy=(x,y,u,v)=>{
      const X=cx+a*x-b*y*flip,Y=cy+b*x+a*y*flip
      return (X*air+w*u*(1-air))+' '+(Y*air+h*v*(1-air))
    }
    // Corner controls collapse to the rectangular frame as the deck lands.
    const d='M'+xy(-69,-33,0,0)
      +'C'+xy(-28,-33,.25,0)+' '+xy(28,-33,.75,0)+' '+xy(69,-33,1,0)
      +'C'+xy(91,-33,1,0)+' '+xy(100,-19,1,0)+' '+xy(100,0,1,.5)
      +'C'+xy(100,19,1,1)+' '+xy(91,33,1,1)+' '+xy(69,33,1,1)
      +'C'+xy(28,30,.75,1)+' '+xy(-28,30,.25,1)+' '+xy(-69,33,0,1)
      +'C'+xy(-91,33,0,1)+' '+xy(-100,19,0,1)+' '+xy(-100,0,0,.5)
      +'C'+xy(-100,-19,0,0)+' '+xy(-91,-33,0,0)+' '+xy(-69,-33,0,0)+'Z'
    const mask=air>0?'path("'+d+'")':'none'
    from.style.clipPath=to.style.clipPath=mask
    from.style.visibility=t<.5&&!back?'visible':'hidden'
    to.style.visibility=t>=.5&&!back?'visible':'hidden'
    from.inert=t>=.5||back
    to.inert=t<.5||back
    art.style.visibility=air>0?'visible':'hidden'
    ply.setAttribute('d',d)
    ply.setAttribute('stroke-width',air*span*(2.6+3.1*Math.abs(Math.sin(phase))))
    ply.setAttribute('fill',back?p.accent:'none')
    deck.setAttribute('transform','matrix('+[a,b,-b*flip,a*flip,cx,cy].join(' ')+')')
    deck.setAttribute('opacity',ease((air-.83)/.17))
    print.setAttribute('opacity',back?1:0)
  }
  api.resize((x,y)=>{w=x||1;h=y||1;seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
