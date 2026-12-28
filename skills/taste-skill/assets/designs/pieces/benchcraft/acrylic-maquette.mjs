export const meta = {
  "id": "acrylic-maquette",
  "title": "Acrylic maquette",
  "kind": "component",
  "tags": [
    "architectural model",
    "extrusion",
    "studio",
    "drawing"
  ],
  "use": "Compare three architectural massing studies on a drawing table.",
  "interaction": "Move over the model to lift nearby columns. Tap or use the arrow keys to change the plan.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#e8f4eb",
    "ink": "#172168",
    "accent": "#738cf1",
    "images": [
      "@assembly/4"
    ],
    "duration": 3300
  }
}

export function mount(root,p,api){
  api.css(`
    .model{position:absolute;display:block;inset:0;width:100%;height:100%;padding:0;border:0;cursor:pointer;background:var(--ink);touch-action:pan-y;user-select:none}
    .model:focus-visible{outline:2px solid var(--paper);outline-offset:-4px}
    .model svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .model path,.model rect{stroke-linejoin:round}
  `)
  const stage=api.el('button',{class:'model',type:'button'},root)
  const diagram=api.svg('svg',{'aria-hidden':true},stage)
  api.svg('image',{href:p.images?.[0],x:0,y:0,width:565,height:377,preserveAspectRatio:'xMidYMid slice'},diagram)
  // The first grid line extends to the nib at (456, 98) on the kraft paper.
  const construction=api.svg('g',{},diagram)
  const grid=api.svg('g',{transform:'matrix(.84 .416 -.84 .416 304 154)'},construction)
  const base={x:-8.65,y:-8.65,width:190.8,height:190.8}
  api.svg('rect',{...base,fill:'var(--ink)',opacity:.15,transform:'translate(4 4)'},grid)
  api.svg('rect',{...base,fill:'var(--paper)',opacity:.54,stroke:'var(--ink)','stroke-width':.85},grid)
  const ruled=api.svg('g',{stroke:'var(--ink)',opacity:.68,'stroke-width':.58,fill:'none'},grid)
  for(let n=0;n<7;n++){
    const t=-8.65+n*31.8
    api.svg('path',{d:`M-15 ${t}H190 M${t} 190 V${n===1?-158:-15}`},ruled)
  }
  const shade=api.svg('g',{opacity:.21,fill:'var(--ink)'},grid)
  const jig=api.svg('g',{},grid)
  const volumes=[]
  const matrix=[
    ['202020','050604','057630','046352','001312','212101'],
    ['600301','500502','400403','300304','200205','100106'],
    ['445544','400004','300003','300003','200002','122221']
  ]
  const names=['Terraces','Arcades','Courtyard']
  for(let row=0;row<6;row++)for(let col=0;col<6;col++){
    const x=col*31.8,y=row*31.8
    const node=api.svg('g',{transform:`translate(${x} ${y})`},jig)
    const shadow=api.svg('path',{},shade)
    const side=api.svg('path',{fill:'var(--ink)'},node)
    const face=api.svg('path',{fill:'var(--accent)'},node)
    const windows=api.svg('path',{fill:'none',stroke:'var(--ink)','stroke-width':.85,opacity:.91},node)
    const crown=api.svg('rect',{width:14.5,height:14.5,fill:'var(--paper)',stroke:'var(--paper)','stroke-width':.17},node)
    volumes.push({row,col,x,y,node,shadow,side,face,windows,crown})
  }
  let current=0,levels=[],hover,playing=false
  function plan(i){return volumes.map(({row,col})=>Number(matrix[i][row][col])*20)}
  function show(index){
    current=index
    stage.setAttribute('aria-label',`${names[index]} model. Show the next plan.`)
  }
  const heights=new Array(volumes.length)
  function draw(values){
    levels=values
    volumes.forEach(({node,x,y,side,face,crown,shadow,windows},i)=>{
      const dx=hover?hover.x-x-7:1000,dy=hover?hover.y-y-7:1000
      const extra=hover?Math.max(0,1-Math.hypot(dx,dy)/57)**2*82:0
      const h=Math.max(0,values[i]+extra)
      if(heights[i]===h)return
      heights[i]=h
      const u=-.72*h,v=-.72*h,size=14.5
      const hidden=h<.35
      node.setAttribute('visibility',hidden?'hidden':'visible')
      shadow.setAttribute('visibility',hidden?'hidden':'visible')
      if(hidden){
        shadow.setAttribute('d','')
        side.setAttribute('d','')
        face.setAttribute('d','')
        windows.setAttribute('d','')
        crown.setAttribute('x',0)
        crown.setAttribute('y',0)
        return
      }
      shadow.setAttribute('d',`M${x} ${y}h14.5v14.5l${-.075*h} ${.24*h}h-14.5v-14.5Z`)
      side.setAttribute('d',`M0 ${size}h${size}l${u} ${v}h-${size}Z`)
      face.setAttribute('d',`M${size} 0v${size}l${u} ${v}v-${size}Z`)
      crown.setAttribute('x',u)
      crown.setAttribute('y',v)
      let lines=''
      const count=Math.floor(h/10)
      for(let f=1;f<=count;f++){
        const d=f*10-4
        lines+=`M${size-d*.72} ${2-d*.72}v10.5`
      }
      windows.setAttribute('d',lines)
    })
  }
  function interpolate(a,b,t){
    const from=Array.isArray(a)?a:plan(a),to=plan(b)
    playing=t>0&&t<1
    draw(to.map((height,i)=>{
      const lag=(volumes[i].row+volumes[i].col)*.032
      const u=Math.max(0,Math.min(1,(t-lag)/.68))
      return from[i]+(height-from[i])*(u*u*(3-2*u))
    }))
  }
  function select(index){
    hover=null
    const before=levels
    show(index)
    api.tween(990,t=>interpolate(before,index,t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(stage,'click',()=>select((current+1)%3))
  api.on(stage,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      select((current+(e.key==='ArrowRight'?1:2))%3)
    }
  })
  api.on(stage,'pointermove',e=>{
    if(api.reduced||playing||e.pointerType==='touch')return
    const ctm=jig.getScreenCTM()
    if(!ctm)return
    hover=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse())
    draw(levels)
  })
  api.on(stage,'pointerleave',()=>{
    if(!hover)return
    hover=null
    draw(levels)
  })
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const width=Math.min(556,377*ratio),height=width/Math.max(.1,ratio)
    const left=Math.min(565-width,304-width*.5),top=(377-height)*.61
    const scale=Math.min(1,width/332,height/261)
    construction.setAttribute('transform',`translate(304 210) scale(${scale}) translate(-304 -210)`)
    diagram.setAttribute('viewBox',`${left} ${top} ${Math.max(1,width)} ${Math.max(1,height)}`)
  })
  function seek(t){
    hover=null
    const i=t<.51?0:1,local=Math.min(1,(t-(i?.51:0))/.43)
    show(i+(local>=.5?1:0))
    interpolate(i,i+1,local)
  }
  show(0)
  draw(plan(0))
  return {seek,play(){api.tween(p.duration,seek)}}
}
