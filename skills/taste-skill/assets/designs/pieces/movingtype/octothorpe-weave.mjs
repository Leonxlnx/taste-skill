export const meta = {
  id:'octothorpe-weave',title:'Octothorpe weave',kind:'transition',
  tags:['octothorpe','printmaking','interlace','identity'],
  use:'Bring a catalogue or studio index into view through an interlocking number sign.',
  interaction:'Four pieces of one continuous picture thread over and under, then fan out to fill the page.',
  ratio:1.55,defaults:{paper:'#fff4d2',ink:'#141922',accent:'#fa5132',duration:1640}
}

export function mount(root,p,api) {
  const {from,to}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  function surface(level) {
    const node=api.svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
    Object.assign(node.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:String(level)})
    return node
  }
  const under=surface(1),over=surface(3)
  const black=api.svg('path',{fill:'var(--ink)'},under)
  const trim=api.svg('path',{fill:'var(--paper)'},under)
  const knots=api.svg('path',{fill:'var(--accent)'},over)
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let time=0,w=1,h=1
  function seek(t) {
    time=t
    from.inert=t>.55
    to.inert=t<=.55
    to.style.visibility=t===0?'hidden':'visible'
    from.style.visibility=t===1?'hidden':'visible'
    under.style.display=over.style.display=t>0&&t<1?'block':'none'
    const s=Math.min(w*.89,h*.98)
    const kick=ease(t/.45)-ease((t-.54)/.46)
    const shear=kick*.234
    const pitch=kick*.062
    const center=.179*s
    const wide=Math.max(w,h)
    // Keep every contour clockwise. Nonzero filling joins the four ribbons into one live view.
    const point=(x,y)=>(w*.5+x-y*shear)+' '+(h*.5+y-x*pitch)
    const rect=(x,y,a,b)=>'M'+point(x-a,y-b)+'L'+point(x+a,y-b)+'L'+point(x+a,y+b)+'L'+point(x-a,y+b)+'Z'
    const bars=[]
    for(let i=0;i<4;i++) {
      const across=i%2===1, dir=i<2?-1:1
      const start=ease((t-i*.044)/.323)
      const spread=ease((t-.50-(3-i)*.033)/.40)
      const long=s*(.50-.032*(i%2))+wide*.86*spread
      const short=s*.073+wide*.77*spread
      const along=(1-start)*dir*(wide*.71+long)
      const side=dir*center*(1-spread)
      bars.push(across?[along,side,long,short]:[side,along,short,long])
    }
    const contours=pad=>bars.map(([x,y,a,b])=>rect(x,y,a+pad,b+pad)).join('')
    black.setAttribute('d',contours(s*.041*kick))
    trim.setAttribute('d',contours(s*.017*kick))
    to.style.clipPath=t===1?'none':'path("'+contours(0)+'")'
    from.style.transform=t===0?'none':'scale('+(1+.125*ease(t))+')'
    // Alternating overpasses appear only once the relevant strokes are locked.
    const lock=ease((t-.37)/.11)-ease((t-.51)/.124)
    let accents=''
    for(const i of [-1,1]) for(const j of [-1,1]) {
      const r=s*.073
      for(const k of [-1,1]) {
        accents+=i===j?rect(center*i+k*r,center*j,.008*s*lock,r*lock):rect(center*i,center*j+k*r,r*lock,.008*s*lock)
      }
    }
    knots.setAttribute('d',accents)
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
