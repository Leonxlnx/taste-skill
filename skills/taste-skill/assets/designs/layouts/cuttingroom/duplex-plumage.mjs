export const meta={
  id:'duplex-plumage',title:'Duplex · Plumage',kind:'layout',brand:'Duplex',role:'feature',parts:['tone-pair'],ratio:1.55,
  tags:['duotone','proof','photography','spot color','printmaking'],
  use:'Proof an ornithology series in two inks. Keep the ink pair when moving between transparencies and uncover the source color at any point.',
  interaction:'Pick a slide and choose shadow and highlight colors. Drag across the print to compare. Arrow keys move the split. Space switches between the original and the proof.',
  defaults:{brandName:'Duplex',paper:'#edeee5',ink:'#073832',accent:'#d9fb6b',font:'DM Sans, Arial, sans-serif',brand:'Duplex',
    images:['@wild/6','@wild/2','@wild/0'],subjects:['Green-winged macaw','Keel-billed toucan','Mandarin duck'],
    shadows:['#0b1169','#87342a','#301524','#0f1215'],
    highlights:['#e9edf8','#ffac93','#eec2ff','#ffdb71'],duration:5100}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const displayName=brandName===meta.brand?p.brand:brandName
  api.css(`
    .table{position:absolute;inset:0;background:linear-gradient(131deg,#ffffff22,transparent 46%,#10120612),var(--paper);
      font-family:var(--font);--w:min(77cqw,132cqh);--h:min(80cqh,62cqw);--cx:calc(50cqw - var(--w)*.515)}
    .press{position:absolute;left:calc(50% + var(--w)*.094);top:50%;width:var(--w);height:var(--h);
      transform:translate(-50%,-50%) rotate(-2.2deg);isolation:isolate}
    .page,.leaf{position:absolute;inset:0;background:#fffef8}
    .press{box-shadow:0 .22cqmin .44cqmin #15130644,.45cqmin 1.8cqmin 3.2cqmin #18120435}
    .leaf{transform:translate(.25%,.6%) rotate(1.05deg);background:#f9f8eb;
      box-shadow:0 .21cqmin .34cqmin #0e0d022e}
    .leaf+.leaf{background:#e2e2d9;transform:translate(-.3%,.45%) rotate(-.72deg)}
    .page{container:proof / size;box-shadow:0 .2cqmin .45cqmin #0c0a022e}
    .widget{position:absolute;inset:0}
    .surface{position:absolute;inset:2.4cqmin;pointer-events:none}
    .surface:after{content:'';position:absolute;inset:-2.4cqmin 0;pointer-events:none;
      background:linear-gradient(90deg,transparent 49%,#fff2 53%,#0001 55%,#0003 55.96%,#0002 56.15%,#fff2 56.4%,transparent 60%)}
    .compare{position:absolute;left:0;top:0;width:56%;height:100%;cursor:ew-resize;pointer-events:auto;
      touch-action:pan-y;user-select:none;overflow:hidden}
    .compare:focus-visible{outline:2px solid #fff;outline-offset:-4px}
    .compare img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 40%;pointer-events:none;
      clip-path:inset(0 calc(100% - var(--split)) 0 0)}
    .handle{position:absolute;inset-block:0;left:var(--split);background:#fffef8;width:clamp(1.4px,.24cqmin,3px);
      box-shadow:0 0 .4cqmin #0006;transform:translateX(-50%)}
    .handle svg{position:absolute;top:52%;left:50%;transform:translate(-50%,-50%);
      width:min(8cqw,10cqh);height:auto;filter:drop-shadow(0 1px 2px #000b)}
    .contact{position:absolute;left:var(--cx);top:50%;transform:translate(-50%,-50%) rotate(5deg);height:calc(var(--h)*.92);
      display:flex;flex-direction:column;justify-content:center;align-items:center;width:calc(var(--w)*.164);
      background:#272524;box-shadow:.19cqmin .27cqmin .26cqmin #36251365,.4cqmin .92cqmin 1.6cqmin #401e001b}
    .contact:before,.contact:after{content:'';position:absolute;inset:0 auto 0 3%;width:6%;
      background:repeating-linear-gradient(180deg,transparent 0 1.1%,var(--paper) 1.1% 2.85%,transparent 2.85% 4.35%)}
    .contact:after{left:auto;right:3%}
    .brand{display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;max-width:79%;
      font-size:calc(var(--w)*.044);font-weight:780;letter-spacing:-.088em;line-height:1;height:14%;
      color:#fffcf2}
    .brand span{overflow:hidden;text-overflow:ellipsis;padding-right:.09em}
    .slides{display:flex;flex-direction:column;align-items:stretch;width:76%;height:80%;gap:2.3%}
    .slide{padding:0;position:relative;min-height:0;border:0;background:none;flex:1;cursor:pointer}
    .slide img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;
      filter:saturate(.58) brightness(.77)}
    .slide:hover img,.slide:only-child img,.slide[aria-pressed=true] img{filter:none}
    .slide[aria-pressed=true]:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 max(2px,.46cqmin) var(--accent)}
    .slide:focus-visible{outline-color:white}
    @container proof (aspect-ratio < 11/10){
      .compare{width:100%;height:64%}
      .surface:after{inset:0 -2.4cqmin;
        background:linear-gradient(180deg,transparent 56%,#fff1 60%,#0003 63.95%,#0002 64.1%,#fff2 64.4%,transparent 69%)}
      .handle svg{width:12cqw}
    }
    @container (max-aspect-ratio:1/1){
      .table{--w:min(90cqw,83cqh);--h:72cqh}
      .press{left:50%;top:40%;transform:translate(-50%,-50%) rotate(-1.6deg)}
      .contact{left:50%;top:88.5%;transform:translate(-50%,-50%) rotate(2deg);flex-direction:row;
        width:var(--w);height:min(14.5cqh,27cqw);gap:4%}
      .contact:before,.contact:after{inset:4% 0 auto;height:7%;width:100%;
        background:repeating-linear-gradient(90deg,transparent 0 1%,var(--paper) 1% 3.35%,transparent 3.35% 5%)}
      .contact:after{top:auto;bottom:4%}
      .brand{height:auto;max-width:29%;font-size:min(7.7cqw,6.1cqh)}
      .slides{flex-direction:row;width:60%;height:70%;gap:3.3%}
      .slide{min-width:0}
    }
  `)
  const {el,svg,on}=api
  const scene=el('section',{class:'table','aria-label':displayName+' duotone proofs'},root)
  const sleeve=el('div',{class:'contact'},scene)
  const logo=el('div',{class:'brand'},sleeve)
  const lettering=el('span',{},logo,displayName)
  if(displayName!==meta.brand){
    // Leave room for the film perforations in either orientation.
    logo.style.width='100%'
    logo.style.letterSpacing='-.05em'
    Object.assign(lettering.style,{overflow:'visible',textAlign:'center',lineHeight:'1.08',
      whiteSpace:'normal',textWrap:'balance',overflowWrap:displayName.length>13?'anywhere':'normal'})
    function fitName(w,h){
      const height=sleeve.clientHeight*(w>h?.13:.65)
      let low=0,high=logo.clientWidth*.34
      for(let i=0;i<9;i++){
        const size=(low+high)/2
        lettering.style.fontSize=size+'px'
        if(lettering.scrollWidth<=logo.clientWidth&&lettering.offsetHeight<=height)low=size
        else high=size
      }
      lettering.style.fontSize=low+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName(root.clientWidth,root.clientHeight)})
  }
  const strip=el('div',{class:'slides',role:'group','aria-label':'Choose a transparency'},sleeve)
  const stock=el('div',{class:'press'},scene)
  el('div',{class:'leaf'},stock);el('div',{class:'leaf'},stock)
  const book=el('div',{class:'page'},stock)
  const host=el('div',{class:'widget'},book)
  const layer=el('div',{class:'surface'},book)
  const slider=el('div',{class:'compare',role:'slider',tabindex:0,'aria-label':'Show original color',
    'aria-valuemin':0,'aria-valuemax':100},layer)
  const raw=el('img',{alt:'',draggable:false},slider)
  const rule=el('div',{class:'handle'},slider)
  const icon=svg('svg',{viewBox:'0 0 54 28','aria-hidden':true},rule)
  svg('path',{d:'M13 6L5 14 13 22M41 6L49 14 41 22',fill:'none',stroke:'#fffef8','stroke-width':2.2},icon)
  const photos=(p.images||[]).filter(Boolean).slice(0,3)
  const colorList=values=>values.filter(x=>/^#[a-f0-9]{6}$/i.test(x)).map(x=>x.toUpperCase())
  const boxes=[colorList([p.ink,...(Array.isArray(p.shadows)?p.shadows:[])]),colorList([p.accent,...(Array.isArray(p.highlights)?p.highlights:[])])]
  let pair=boxes.map((v,i)=>v[0]||[meta.defaults.ink,meta.defaults.accent][i]),pools
  const initialSplit=34
  let chosen=0,editor,amount=initialSplit,grab
  const options=photos.map((src,i)=>{
    const description=p.subjects?.[i]||'Transparency '+(i+1)
    if(photos.length===1){
      const still=el('div',{class:'slide'},strip)
      still.style.cursor='default'
      el('img',{src,alt:description,draggable:false},still)
      return still
    }
    const b=el('button',{class:'slide',type:'button','aria-label':description},strip)
    el('img',{src,alt:'',draggable:false},b)
    on(b,'click',()=>pick(i,true))
    on(b,'keydown',e=>{
      const dir={ArrowRight:1,ArrowDown:1,ArrowUp:-1,ArrowLeft:-1}[e.key]
      if(!dir)return
      e.preventDefault()
      const next=(i+photos.length+dir)%photos.length
      options[next].focus({preventScroll:true});pick(next,true)
    })
    return b
  })
  function pick(i,notify){
    api.stop()
    if(editor&&chosen===i)return
    chosen=i
    if(photos[i])raw.src=photos[i]
    if(options.length>1)options.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    pools=boxes.map((v,r)=>Array.from(new Set([pair[r],...v])).slice(0,7))
    const props={images:photos.slice(i,i+1),font:p.font,paper:'#fffef8',ink:pair[0],accent:pair[1],
      shadows:pools[0].slice(1),highlights:pools[1].slice(1)}
    if(editor)editor.update(props)
    else editor=api.part('tone-pair',host,props)
    if(notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:i,colors:pair.slice()},bubbles:true,composed:true}))
  }
  on(host,'select',e=>{
    if(e.detail?.colors?.length===2){
      pair=colorList(e.detail.colors)
      if(amount>80)reveal(initialSplit)
    }
  })
  for(const name of ['pointerdown','keydown'])on(host,name,api.stop,true)
  function reveal(v){
    amount=Math.max(0,Math.min(100,v))
    slider.style.setProperty('--split',amount+'%')
    slider.setAttribute('aria-valuenow',Math.round(amount))
    slider.setAttribute('aria-valuetext',Math.round(amount)+'% original color')
  }
  function drag(e){
    if(grab?.id!==e.pointerId)return
    const {cx,cy,angle,width}=grab
    reveal(50+100*((e.clientX-cx)*Math.cos(angle)+(e.clientY-cy)*Math.sin(angle))/width)
  }
  on(slider,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    slider.setPointerCapture(e.pointerId)
    const r=slider.getBoundingClientRect()
    const angle=(root.clientWidth>root.clientHeight?-2.2:-1.6)*Math.PI/180
    grab={id:e.pointerId,cx:r.left+r.width/2,cy:r.top+r.height/2,angle,width:slider.offsetWidth||1,amount}
    drag(e)
  })
  on(slider,'pointermove',drag)
  on(slider,'pointercancel',e=>{if(grab?.id===e.pointerId){reveal(grab.amount);grab=null}})
  on(slider,'lostpointercapture',e=>{if(grab?.id===e.pointerId)grab=null})
  on(slider,'keydown',e=>{
    const v={Home:0,End:100,ArrowRight:amount+5,ArrowLeft:amount-5,ArrowDown:amount-5,ArrowUp:amount+5,
      ' ':amount<50?100:0,Escape:initialSplit}[e.key]
    if(v==null)return
    api.stop();e.preventDefault();reveal(v)
  })
  pick(0,false);reveal(amount)
  function seek(t){
    const paths=[[0,0],[2,0],[2,3],[3,4]],pos=Math.min(2,Math.floor(t*3))
    const ids=paths[pos+(t*3-pos>=.11+1/3?1:0)]
    pair=pools.map((v,i)=>v[ids[i]%v.length])
    editor.seek(t)
    const u=Math.min(1,t/.53)
    reveal(initialSplit*(1-u*u*(3-2*u))+55*Math.sin(u*Math.PI)**2)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
