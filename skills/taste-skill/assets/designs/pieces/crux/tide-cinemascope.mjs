export const meta = {
  id:'tide-cinemascope',title:'Tide in CinemaScope',kind:'component',ratio:1.9,
  tags:['scroll','coast','panorama','contact sheet','film strip','photography','scrub'],
  use:'Bring the cut frames of a coastal shoot into register as a single panoramic print.',
  interaction:'Scrub across the film or use the arrow keys to advance the rolls. Tap to advance one phase. Enter replays.',
  defaults:{paper:'#cbc9bd',ink:'#131511',accent:'#fae457',
    images:['@coast/0','@coast/1','@coast/2','@coast/3','@coast/4','@coast/5','@coast/6','@coast/7','@coast/8','@coast/9'],duration:5100}
}

export function mount(root,p,api) {
  api.css(`
    .bank{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none;overflow:hidden}
    .bank:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .stock,.negative,.reel,.cut,.rail,.flash{position:absolute;top:0;left:0;pointer-events:none}
    .stock{background:var(--ink);height:100%}
    .negative{overflow:hidden;background:var(--ink)}
    .negative img{display:block;position:absolute;object-fit:cover;max-width:none;max-height:none;inset:0}
    .cut{background:var(--paper);height:100%;width:100%;-webkit-mask:repeating-linear-gradient(#000 0 42%,transparent 42% 100%);mask:repeating-linear-gradient(#000 0 42%,transparent 42% 100%)}
    .rail{overflow:hidden}
    .flash{background:var(--accent);height:1.1%;width:25%;left:5%}
  `)
  const bank=api.el('div',{class:'bank',tabindex:0,role:'slider','aria-label':'Coast film alignment','aria-valuemin':0,'aria-valuemax':100},root)
  const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
  const move=(node,x,y)=>node.style.transform='translate3d('+x+'px,'+y+'px,0)'
  const size=(node,w,h)=>{node.style.width=w+'px';node.style.height=h+'px'}
  let width=1,height=1,time=0,rolls=[],grab
  function load(n){
    bank.replaceChildren()
    rolls=Array.from({length:n},(_,i)=>{
      const stock=api.el('div',{class:'stock'},bank)
      const reel=api.el('div',{class:'reel'},stock)
      const frames=Array.from({length:9},(_,j)=>{
        const gate=api.el('div',{class:'negative'},reel)
        const source=j===4?0:1+(i*3+j*5+(j<4?0:2))%Math.max(1,p.images.length-1)
        const pic=api.el('img',{src:p.images[source%p.images.length],alt:'',draggable:false},gate)
        return {gate,pic}
      })
      const rails=[0,1].map(()=>{
        const rail=api.el('div',{class:'rail'},stock)
        return {rail,cut:api.el('div',{class:'cut'},rail)}
      })
      const flash=api.el('div',{class:'flash'},stock)
      return {stock,reel,frames,rails,flash}
    })
  }
  function seek(t){
    time=t
    bank.setAttribute('aria-valuenow',Math.round(100*t))
    const n=rolls.length
    const spread=ease(.03,.46,t),print=ease(.57,.98,t),close=ease(.7,.95,t)
    const w=width/n
    const pitch=(Math.max(height*.34,Math.min(height*.6,w*1.35))*(1-spread)+height*.76*spread)*(1-print)+height*print
    const edge=w*(.103-.045*spread)*(1-close)
    const gap=(1-close)*Math.min(.011*height,.034*w)
    const cellW=w-2*edge,cellH=pitch-gap
    const boardW=width*(1+.13*(1-print)),boardH=height*(1+.15*(1-print))
    rolls.forEach(({stock,reel,frames,rails,flash},i)=>{
      const sign=i%2?1:-1
      const pull=ease(.018*i,.46+.038*i,t)
      const shift=sign*(1.45+.49*Math.cos(i*1.79))*(1-pull)*pitch
      const start=(height-cellH)/2+shift
      move(stock,w*i+gap*.5,0)
      size(stock,w-gap+.25,height)
      move(reel,0,start)
      const zoom=1+.22*(1-pull)
      frames.forEach(({gate,pic},j)=>{
        const y=(j-4)*pitch
        gate.hidden=y+start>=height||y+start+cellH<=0
        if(gate.hidden)return
        move(gate,edge-gap*.5,y);size(gate,cellW+.52,cellH+.1)
        if(j===4){
          size(pic,boardW,boardH)
          move(pic,(width-boardW)*.5-i*w-edge,(cellH-boardH)*.5+shift*.07)
        }else{
          size(pic,cellW*zoom+1,cellH*zoom+1)
          move(pic,cellW*(1-zoom)*.5,cellH*(1-zoom)*.5)
        }
      })
      const hole=pitch/10
      rails.forEach(({rail,cut},side)=>{
        move(rail,(side?w-edge*.77:edge*.23)-gap*.5,0)
        size(rail,edge*.54,height)
        size(cut,edge*.54,height+hole*2)
        cut.style.maskSize='100% '+hole+'px'
        cut.style.maskImage='linear-gradient(to bottom,#000 0 45%,transparent 45%)'
        move(cut,0,(start%hole)-hole*(start>0?1:0))
      })
      flash.style.opacity=1-print
      move(flash,edge,start-gap*.72)
    })
  }
  api.resize((w,h)=>{
    width=Math.max(1,w);height=Math.max(1,h)
    const count=w/h<.92?3:w/h>2.42?7:5
    if(rolls.length!==count)load(count)
    seek(time)
  })
  function jump(end){
    const from=time
    api.tween(Math.max(160,Math.abs(end-from)*p.duration),u=>seek(from+(end-from)*u))
  }
  function play(){api.tween(p.duration,seek)}
  api.on(bank,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();bank.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,x:e.clientX,t:time,moved:false}
  })
  api.on(bank,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)grab.moved=true
    if(grab.moved)seek(Math.min(1,Math.max(0,grab.t+dx/(width*.72))))
  })
  api.on(bank,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    if(!grab.moved)jump(time<.61?.63:time<.99?1:0)
    grab=null
  })
  api.on(bank,'lostpointercapture',()=>grab=null)
  api.on(bank,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();play();return}
    const q={ArrowLeft:-.05,ArrowDown:-.05,ArrowRight:.05,ArrowUp:.05,Home:-1,End:1}[e.key]
    if(q==null)return
    e.preventDefault();api.stop();seek(Math.min(1,Math.max(0,time+q)))
  })
  return {seek,play}
}
