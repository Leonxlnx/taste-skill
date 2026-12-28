export const meta = {
  "id": "rainline-rubber",
  "title": "Rainline rubber",
  "kind": "component",
  "tags": [
    "tyre",
    "tread",
    "materials",
    "bicycle"
  ],
  "use": "Compare tread shape, shoulder blocks and casing width across three cycling surfaces.",
  "interaction": "Choose a surface with the arrows or swipe across the tyre.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#d1dad3",
    "ink": "#152421",
    "accent": "#e4ff65",
    "font": "Space Grotesk, sans-serif",
    "surfaces": [
      "Road",
      "All-road",
      "Gravel"
    ],
    "widths": [
      28,
      36,
      45
    ],
    "mark": "ROVE",
    "surface": 1,
    "duration": 2800
  }
}

export function mount(root,p,api){
  api.css(`
    .rubber{position:absolute;inset:0;touch-action:pan-y;user-select:none;cursor:grab}
    .rubber:active{cursor:grabbing}
    .rubber>svg{width:100%;height:100%;display:block}
    .terrain{position:absolute;left:5.5%;top:43%;transform:translateY(-50%);width:34%;pointer-events:none}
    .terrain b{font-size:min(19cqw,35cqh);font-weight:565;letter-spacing:-.105em;line-height:.96;display:block;font-variant-numeric:tabular-nums;margin-left:-.06em;white-space:nowrap}
    .terrain small{font-size:min(4cqw,7.3cqh);letter-spacing:-.06em;margin-left:.23em;font-weight:450}
    .choice{margin-top:4cqh;display:flex;align-items:center;gap:1.4cqw;pointer-events:auto;font-weight:560;font-size:min(3cqw,5.1cqh);letter-spacing:-.055em;line-height:1.1}
    .choice span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:60%}
    button{color:inherit;border:0;background:transparent;padding:0;cursor:pointer;flex:none;display:grid;place-items:center;min-height:25px}
    button svg{width:1.13em;height:1.13em}
    button:hover{transform:scale(1.15)}
    @container (aspect-ratio < 1.15){
      .terrain{top:20%;width:61%;left:7%}
      .terrain b{font-size:27cqw}
      .terrain small{font-size:6cqw}
      .choice{font-size:5.3cqw;margin-top:1.6cqh;gap:2.4cqw}
    }
  `)
  const {svg:s}=api
  const touch=api.el('div',{class:'rubber'},root)
  const art=s('svg',{'aria-hidden':true,preserveAspectRatio:'xMidYMid slice'},touch)
  const defs=s('defs',{},art)
  const gradient=(id,colors)=>{
    const g=s('linearGradient',{id:'rr-'+id,x1:0,y1:0,x2:1,y2:0},defs)
    colors.forEach(([offset,color,opacity])=>s('stop',{offset,'stop-color':color,'stop-opacity':opacity??1},g))
    return `url(#rr-${id})`
  }
  const rubber=gradient('casing',[[0,'#1b1d21'],[.025,'#3b3d40'],[.11,'#18191b'],[.164,'#292a2b'],[.22,'#16171a'],[.42,'#545555'],[.7,'#37393b'],[.89,'#18191c'],[1,'#0e1114']])
  const light=gradient('haze',[[0,'#04080a',.6],[.21,'#111215',.03],[.36,'#d7e3ed',.24],[.58,'#b2c3d0',.07],[.88,'#101114',.38],[1,'#000',.8]])
  const side=gradient('sidewall',[[0,'#0f1215'],[.35,'#454649'],[.8,'#2b2c2e'],[1,'#171819']])
  const terrain=api.el('div',{class:'terrain'},root)
  const number=api.el('b',{},terrain)
  const widthLabel=api.el('span',{},number)
  api.el('small',{},number,'mm')
  const controls=api.el('div',{class:'choice',role:'group','aria-label':'Tyre surface'},terrain)
  const arrow=(direction)=>{
    const b=api.el('button',{type:'button','aria-label':direction<0?'Previous surface':'Next surface'},controls)
    const v=s('svg',{viewBox:'0 0 32 32','aria-hidden':true},b)
    s('path',{d:'M3 16h26M18 5l11 11-11 11',stroke:'currentColor','stroke-width':2,transform:direction===-1?'rotate(180 16 16)':null,fill:'none'},v)
    api.on(b,'click',()=>pick(direction))
  }
  arrow(-1)
  const surface=api.el('span',{'aria-live':'polite'},controls)
  arrow(1)
  const widths=Array.from({length:3},(_,i)=>Math.min(69,Math.max(18,Math.round(Number(p.widths?.[i])||meta.defaults.widths[i]))))
  const profiles=[]
  function makeProfile(i){
    const group=s('g',{},art)
    const casing=s('g',{},group)
    const block=(x,y,w,h,fill,props={})=>s('rect',{x,y,width:w,height:h,fill,...props},casing)
    block(-305,-1800,610,3600,rubber,{rx:79})
    block(-294,-1800,95,3600,side)
    for(const x of [-290,-283,-279,-207,-201,-197,272,283]){
      block(x,-1800,2.4,3600,'#0c0e0e')
      block(x+3,-1800,1.3,3600,'#75797d')
    }
    const label=String(p.mark||'').trim().slice(0,22)
    if(label){
      s('text',{transform:'translate(-230 12) rotate(-90)','text-anchor':'middle','font-size':55,'font-weight':760,fill:p.accent,textLength:Math.min(430,label.length*44),lengthAdjust:'spacingAndGlyphs'},casing,label)
      for(let j=0;j<4;j++)s('path',{d:`M-268 ${162+j*20}l42 -15v8l-42 15Z`,fill:p.accent},casing)
    }
    const ribs=s('g',{},casing)
    let blocks='',sipes=''
    const pitch=[54,73,109][i]
    for(let n=-Math.ceil(1260/pitch);n<=Math.ceil(1260/pitch);n++){
      const y=n*pitch
      if(i===0){
        sipes+=`M-190 ${y}Q-100 ${y-48} -31 ${y-58}M284 ${y-29}Q224 ${y-49} 125 ${y-70}`
        if(n%2===0)sipes+=`M-189 ${y+12}Q-159 ${y-7} -111 ${y-22}M280 ${y-13}L223 ${y-31}`
      }
      if(i===1){
        blocks+=`M-186 ${y}l51 -14 17 44 -62 35Z M-122 ${y-15}l109 -46 37 26 -41 34 -81 29Z M-93 ${y+34}l76 -28 40 22 -115 55Z M40 ${y-36}l38 -29 113 47 -26 39 -80 -25Z M81 ${y+2}l83 29 -6 46 -111 -52Z M202 ${y-16}l61 20 -9 58 -65 -37Z`
        sipes+=`M-161 ${y-1}l12 29M-87 ${y-8}l70 -31M86 ${y-37}l73 29M223 ${y-2}l-9 24`
      }
      if(i===2){
        const d=n%2?25:-4
        blocks+=`M-190 ${y}l47 -27 28 17 -8 75 -61 19Z M-100 ${y-25}l48 -14 21 15 -4 68 -53 21 -20 -10Z M${-15+d} ${y-50}l45 -15 64 20 1 43 -46 26 -62 -22Z M149 ${y-12}l45 -21 19 52 -21 51 -54 8Z M223 ${y-38}l47 29 1 80 -42 -26Z`
        sipes+=`M-92 ${y+8}l46 -19 M${d} ${y-24}l38 13 40 -17M153 ${y+25}l38 -15M-181 ${y+41}l43 -18`
      }
    }
    const path=(d,fill,stroke,w,props={})=>s('path',{d,fill,stroke,'stroke-width':w,'stroke-linejoin':'round','stroke-linecap':'round',...props},ribs)
    if(i>0){
      block(-191,-1800,464,3600,'#111214')
      casing.appendChild(ribs)
      path(blocks,'#08090c','#121315',9,{transform:'translate(2 7)'})
      path(blocks,'#191a1c','#57595a',3,{transform:'translate(-1 -2)'})
      path(blocks,'#333537','#2c2e30',2)
    }
    path(sipes,'none','#65686c',i?3:6,{transform:'translate(0 3)'})
    path(sipes,'none','#101315',i?4.5:7)
    block(-305,-1786,610,3572,light)
    profiles.push({group,casing,ribs,pitch})
  }
  for(let i=0;i<3;i++)makeProfile(i)
  let current=0,narrow=false,drag=null
  function pose(a,b,t){
    const desired=t<.5?a:b
    const width=widths[desired]
    widthLabel.textContent=width
    if(desired!==current||!surface.textContent)surface.textContent=String(p.surfaces?.[desired]||meta.defaults.surfaces[desired])
    current=desired
    for(let i=0;i<profiles.length;i++){
      const {group,casing,ribs,pitch}=profiles[i]
      const visible=a===b?i===a:(i===a&&t<1)||(i===b&&t>0)
      group.setAttribute('display',visible?'inline':'none')
      group.setAttribute('opacity',a===b?1:i===a?1-t:i===b?t:0)
      const factor=.8+(widths[i]-18)/86
      const x=narrow?620:777,y=narrow?604:292,angle=narrow?42:25
      const shift=a===b?0:i===a?-105*t:105*(1-t)
      group.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) translate(${shift} 0) scale(${factor} 1)`)
      casing.setAttribute('transform',`translate(0 ${a===b?0:i===a?t*190:(t-1)*190})`)
      ribs.setAttribute('transform',`translate(0 ${pitch*(i===a?t:t-1)})`)
    }
  }
  const ease=t=>.5-.5*Math.cos(t*Math.PI)
  function pick(direction){
    const index=(3+current+direction)%3,from=current
    if(direction>0)api.tween(740,t=>pose(from,index,ease(t)))
    else api.tween(740,t=>pose(index,from,1-ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(controls,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pick(e.key==='ArrowRight'?1:-1)}
  })
  api.on(touch,'pointerdown',e=>{
    if(e.button!==0||drag)return
    drag={id:e.pointerId,x:e.clientX}
    touch.setPointerCapture(e.pointerId)
  })
  api.on(touch,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const delta=e.clientX-drag.x
    if(Math.abs(delta)>20)pick(delta>0?-1:1)
  })
  api.on(touch,'lostpointercapture',()=>{drag=null})
  function seek(t){
    const n=t*2,a=Math.min(1,Math.floor(n))
    pose(a,a+1,ease(Math.max(0,Math.min(1,(n-a-.12)/.76))))
  }
  current=Math.max(0,Math.min(2,Math.round(Number(p.surface)||0)))
  api.resize((w,h)=>{
    narrow=w/Math.max(1,h)<1.15
    if(narrow)art.setAttribute('viewBox','0 0 840 1060')
    else art.setAttribute('viewBox',`0 ${300-550/Math.max(1,w/h)} 1100 ${1100/Math.max(1,w/h)}`)
    pose(current,current,0)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
