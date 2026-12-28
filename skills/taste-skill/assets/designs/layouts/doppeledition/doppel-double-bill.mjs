export const meta={
  id:'doppel-double-bill',title:'Doppel double bill',brand:'Doppel',role:'opening',kind:'layout',
  tags:['eyewear','fashion','portrait','diptych'],parts:['mutual-orbit'],ratio:1.55,
  use:'Introduce a sun collection with a pair of fashion photographs set into a single oversize frame.',
  interaction:'Open either lens for the full portrait. Press the photograph or Escape to see the pair again. The arrows switch between portraits.',
  defaults:{brandName:'Doppel',paper:'#0f0f0e',ink:'#f6f7f2',accent:'#eaff54',font:'Archivo, Arial, sans-serif',
    images:['@fashion/1','@fashion/4'],foci:[[.313,.24,2.1],[.49,.34,1.26]],
    portraits:['Dark round glasses beneath a fedora','Window reflections in mirrored round lenses'],duration:5100}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const e=api.el,s=api.svg
  api.css(`
    .print{position:absolute;inset:0;background:var(--accent);color:var(--paper);user-select:none;--cap:min(23cqw,22.4cqh)}
    .headline{position:absolute;top:2.55%;height:var(--cap);width:95.9%;left:2.05%;fill:currentColor}
    .set{position:absolute;inset:calc(2.8cqh + var(--cap)) 0 0}
    .negative,.frame{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .frame{overflow:visible}
    .take{position:relative;overflow:hidden;background:var(--paper)}
    .take img{position:absolute;display:block;max-width:none;object-fit:cover;filter:grayscale(1) contrast(1.12)}
    .open{position:absolute;padding:0;cursor:zoom-in;background:none;border:0;border-radius:50%;outline:none;touch-action:manipulation}
    .open .cross{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);width:clamp(35px,6.8cqmin,94px);aspect-ratio:1;border-radius:50%;background:var(--accent);color:var(--paper);transition:transform .24s ease}
    .cross svg{width:53%;height:53%;display:block}
    .open:hover .cross,.open:focus-visible .cross{transform:translate(-50%,-50%) scale(1.15)}
    .open:focus-visible .cross{outline:3px solid var(--ink);box-shadow:0 0 0 7px var(--paper)}
    .open[aria-expanded=true]{border-radius:0;cursor:zoom-out}
    .open[aria-expanded=true] .cross{left:50%!important;top:calc(100% - max(36px,6cqmin))!important}
    .open[aria-expanded=true] .stem{display:none}
    .open[hidden]{display:none}
    @container(max-aspect-ratio:4/5){
      .print{--cap:26cqw}
      .headline{width:93.4%;left:3.3%;top:2.2%}
      .open .cross{width:clamp(36px,10.8cqw,62px)}
    }
  `)
  // The cut of the campaign masthead is identical to the stamp on the folded frames.
  function mast(parent,attrs){
    const name=s('svg',{viewBox:'0 0 655 116',preserveAspectRatio:'none',...attrs},parent)
    if(brandName!==meta.brand){
      name.setAttribute('preserveAspectRatio','xMidYMid meet')
      const type={'font-family':'var(--font)','font-weight':900,'font-size':100,'letter-spacing':-5}
      const lines=s('text',type,name,brandName.toUpperCase())
      function fitMark(){
        const {x,y,width,height}=lines.getBBox()
        if(width>0&&height>0)name.setAttribute('viewBox',[x-5,y,width+10,height].join(' '))
      }
      api.resize(fitMark)
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitMark()})
      return name
    }
    const p='M0 2H58C92 2 108 15 108 41S91 81 60 81H39V114H0ZM39 30V54H56C66 54 70 50 70 42S66 30 56 30Z'
    for(const [x,d] of [[0,'M0 2H57C93 2 112 22 112 58S93 114 57 114H0ZM40 33V83H51C65 83 71 74 71 58S65 33 51 33Z'],
      [114,'M61 0C99 0 122 22 122 58S99 116 61 116 0 94 0 58 23 0 61 0ZM61 31C47 31 41 41 41 58S47 85 61 85 81 75 81 58 75 31 61 31Z'],
      [239,p],[351,p],[463,'M0 2H98V30H39V44H94V70H39V86H99V114H0Z'],[566,'M0 2H40V82H89V114H0Z']]){
      s('path',{d,transform:'translate('+x+' 0)','fill-rule':'evenodd'},name)
    }
    return name
  }
  const page=e('div',{class:'print'},root)
  mast(page,{class:'headline',role:'img','aria-label':brandName})
  const set=e('div',{class:'set',role:'group','aria-label':'Two sun portraits'},page)
  const host=e('div',{class:'negative',inert:'','aria-hidden':'true'},set)
  const takes=[0,1].map(i=>{
    const slot=e('div',{class:'take'})
    const image=e('img',{src:p.images?.[i]||p.images?.[0],alt:'',draggable:false},slot)
    const focal=meta.defaults.foci[i].map((val,k)=>Number(p.foci?.[i]?.[k])||val)
    return {image,slot,focal}
  })
  const roll=api.transition('mutual-orbit',host,takes[0].slot,takes[1].slot,
    {paper:p.accent,ink:p.accent,accent:p.accent})
  const plate=s('svg',{class:'frame','aria-hidden':true,fill:'currentColor'},set)
  const base=s('g',{},plate)
  const hinge=s('g',{},base)
  s('path',{d:'M-18 -38Q0 -46 18 -38L9 -23Q0 -31 -9 -23Z'},hinge)
  s('path',{d:'M-28 -56Q0 -63 28 -56L18 -48Q0 -52 -18 -48Z'},hinge)
  s('path',{d:'M-18 -54Q0 -58 18 -54',fill:'none',stroke:'var(--ink)','stroke-width':.85,opacity:.6},hinge)
  const rims=[-1,1].map(sign=>{
    const side=s('g',{},base)
    s('circle',{r:100.6,fill:'none',stroke:'currentColor','stroke-width':9},side)
    s('path',{d:'M60 -81C79 -68 104 -64 113 -61Q117 -60 116 -54L114 -36Q104 -34 104 -15L102 5A104 104 0 0 0 60 -81Z'},side)
    s('path',{d:'M-97 -34A103 103 0 0 1 43 -93M54 -88Q68 -80 82 -72L111 -61M8 103A103 103 0 0 0 101 17',fill:'none',stroke:'var(--ink)',opacity:.51,'stroke-width':.74},side)
    s('path',{d:'M-91 -34A97 97 0 0 1 60 -76M91 33A97 97 0 0 1 -31 92',fill:'none',stroke:'var(--ink)',opacity:.24,'stroke-width':1.06},side)
    for(const cx of [96,106])s('ellipse',{cx,cy:-51,rx:3.4,ry:1.72,fill:'var(--ink)'},side)
    const button=e('button',{class:'open',type:'button'},set)
    const cross=e('span',{class:'cross','aria-hidden':true},button)
    const symbol=s('svg',{viewBox:'0 0 20 20',stroke:'currentColor','stroke-width':2.35},cross)
    s('path',{d:'M1 10H19'},symbol)
    s('path',{class:'stem',d:'M10 1V19'},symbol)
    const target=sign<0?0:1
    api.on(button,'click',()=>go(opened===target?.5:target))
    return {side,button,cross,sign}
  })
  let w=1,h=1,pos=.5,opened=.5
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>(x=clamp(x),x*x*(3-2*x))
  function draw(q){
    pos=q
    roll.seek(q)
    const brief=ease(1-2*Math.abs(q-.5))
    const opacity=ease(1-19*Math.abs(q-.5))
    base.setAttribute('opacity',opacity)
    takes.forEach(({image,focal:[x,y,scale]})=>{
      const opening=Math.min(w,h)
      const normal=Math.max(w,h/1.5)
      const width=normal+(opening*Math.max(1.05,Math.min(3,scale))-normal)*brief
      const height=width*1.5
      const fw=w+(opening-w)*brief,fh=h+(opening-h)*brief
      const off=(size,cut,piece,center)=>(size-cut)/2+Math.min(0,Math.max(cut-piece,cut/2-center*piece))
      image.style.width=width+'px';image.style.height=height+'px'
      image.style.left=off(w,fw,width,x)+'px';image.style.top=off(h,fh,height,y)+'px'
    })
    for(const {cross} of rims)cross.style.opacity=String(Math.max(opacity,ease(1-10*Math.min(q,1-q))))
  }
  function controls(value){
    opened=value
    const vertical=h>w
    // Physical trim sits on the two tangent circles at the midpoint of the orbit.
    const short=Math.min(w,h),radius=Math.min(.236*Math.max(w,h),.421*short)
    const angle=(vertical?Math.PI/2:0)-.095
    const shift=radius+.011*short
    const cx=Math.cos(angle)*shift,cy=Math.sin(angle)*shift
    base.setAttribute('transform','translate('+w/2+' '+h/2+') rotate('+angle*180/Math.PI+') scale('+radius/100+')')
    rims.forEach(({side,button,cross,sign},i)=>{
      side.setAttribute('transform','translate('+sign*shift*100/radius+' 0) scale('+sign+' 1)')
      const full=value===i
      button.hidden=!full&&value!==.5
      button.setAttribute('aria-expanded',full)
      button.setAttribute('aria-label',(full?'Close portrait. ':'Open portrait. ')+(p.portraits?.[i]||meta.defaults.portraits[i]))
      const st=button.style
      st.width=full?'100%':2*radius+'px';st.height=full?'100%':2*radius+'px'
      st.left=full?'0':(w/2+sign*cx-radius)+'px';st.top=full?'0':(h/2+sign*cy-radius)+'px'
      cross.style.left=(vertical?83:50+sign*25)+'%'
      cross.style.top=(vertical?50+sign*19:82)+'%'
    })
  }
  api.resize(()=>{
    w=host.clientWidth||1;h=host.clientHeight||1
    plate.setAttribute('viewBox','0 0 '+w+' '+h)
    controls(opened);draw(pos)
  })
  function go(to){
    const from=pos
    controls(to)
    api.tween(Math.min(1380,p.duration*(Math.abs(to-from)>.54?.245:.16)),t=>draw(from+(to-from)*ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:to===.5?2:to},composed:true,bubbles:true}))
  }
  api.on(set,'keydown',ev=>{
    const keys={ArrowLeft:0,ArrowUp:0,ArrowRight:1,ArrowDown:1,Escape:.5}
    if(!Object.hasOwn(keys,ev.key))return
    ev.preventDefault()
    const to=keys[ev.key]
    go(to)
    if(to!==.5)rims[to].button.focus({preventScroll:true})
  })
  function seek(t){
    const q=.5-.5*ease(t/.22)+ease((t-.3)/.378)-.5*ease((t-.78)/.22)
    const state=q<.38?0:q>.62?1:.5
    if(opened!==state)controls(state)
    draw(q)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
