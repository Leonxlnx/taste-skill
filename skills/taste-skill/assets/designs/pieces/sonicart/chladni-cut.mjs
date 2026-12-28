export const meta = {
  id:'chladni-cut',title:'Chladni cut',kind:'component',
  tags:['acoustics','standing waves','screen print'],
  use:'Compare the nodal patterns of five vibration modes on a square plate.',
  interaction:'Choose a pair of mode numbers or scrub sideways through the print. Arrow keys move between patterns.',
  ratio:1.42,
  defaults:{
    paper:'#162925',ink:'#f6f099',accent:'#ff684a',font:'Anton, Impact, sans-serif',
    modes:[[1,2],[2,5],[3,7],[4,6],[5,9]],duration:5200
  }
}

export function mount(root,p,api) {
  api.css(`
    .edition{position:absolute;inset:0;display:grid;grid-template-columns:27% 1fr}
    .edition button{background:none;border:0;padding:0;cursor:pointer;min-height:0;min-width:0}
    .edition button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
    .modes{display:flex;flex-direction:column;justify-content:center;align-items:stretch;min-height:0;gap:1cqh;padding:4cqh 0}
    .modes button{flex:1;display:flex;justify-content:center;align-items:center;font-size:min(9.8cqw,14cqh);line-height:1;font-family:var(--font);color:var(--ink);letter-spacing:-.02em}
    .modes button[aria-pressed=true],.modes button:hover{color:var(--accent)}
    .modes svg{width:.42em;height:.42em;margin:0 .14em;overflow:visible}
    .modes button[aria-pressed=false] .extra{display:none}
    .plate{display:block;position:relative;overflow:hidden;touch-action:pan-y;cursor:ew-resize}
    .plate canvas{width:100%;height:100%;position:absolute;inset:0;object-fit:cover;pointer-events:none}
    .plate:focus-visible{outline:3px solid var(--accent);outline-offset:-4px}
    @container (max-aspect-ratio: 11/10) {
      .edition{grid-template-columns:100%;grid-template-rows:1fr min(23cqh,29cqw)}
      .modes{flex-direction:row;gap:0;grid-row:2;padding:0 2cqw}
      .modes button{font-size:min(8.15cqw,12cqh)}
      .modes svg{margin:0 .11em}
    }
    @container (max-aspect-ratio: 3/4) {
      .edition{grid-template-rows:1fr min(22cqh,40cqw)}
      .modes button{display:grid;grid-template-rows:1fr auto 1fr;justify-items:center;align-content:center;font-size:12cqw;max-height:100%}
      .modes button span:first-child{align-self:end}
      .modes button span:last-child{align-self:start}
      .modes svg{margin:.14em 0}
    }
  `)
  const pairs=(Array.isArray(p.modes)?p.modes:[]).filter(pair=>Array.isArray(pair)&&pair.length>=2
    &&pair.slice(0,2).every(v=>Number.isInteger(v)&&v>0&&v<=12)&&pair[0]!==pair[1]).slice(0,5)
  const modes=pairs.length>=2 ? pairs : meta.defaults.modes
  const last=modes.length-1,initial=Math.min(2,last)
  const edition=api.el('div',{class:'edition'},root)
  const list=api.el('div',{class:'modes',role:'group','aria-label':'Plate modes'},edition)
  const field=api.el('div',{class:'plate',role:'slider',tabindex:0,'aria-label':'Vibration mode',
    'aria-valuemin':1,'aria-valuemax':modes.length},edition)
  const print=api.el('canvas',{'aria-hidden':'true'},field)
  const ctx=print.getContext('2d',{alpha:false})
  const buttons=modes.map(([a,b],i)=>{
    const btn=api.el('button',{type:'button','aria-label':'Mode '+a+' by '+b},list)
    api.el('span',{},btn,a)
    const mark=api.svg('svg',{viewBox:'-10 -10 20 20',stroke:'currentColor','stroke-width':3.3,'aria-hidden':'true'},btn)
    api.svg('path',{d:'M-7 -7 7 7 M-7 7 7 -7'},mark)
    api.svg('path',{class:'extra',d:'M0 -10V10 M-10 0H10'},mark)
    api.el('span',{},btn,b)
    api.on(btn,'click',()=>choose(i))
    api.on(btn,'keydown',e=>keys(e,i,true))
    return btn
  })
  // Quantize signed displacement once. Alternating narrow cuts around
  // the broad nodal line emulate the gouges of a reduction print.
  const n=2048
  print.width=n+1;print.height=1
  for (let k=0;k<=n;k++){
    const z=4*k/n-2,v=Math.abs(z),cut=(v-.18)*8
    const stripe=cut-Math.floor(cut)<.23
    ctx.fillStyle=v<.106 || (v>.18&&v<.87&&stripe) ? p.ink
      : v>.92 && (v>1.3||!stripe) ? (z>0?p.accent:p.ink)
      : v>.38&&v<.5&&z<0 ? p.accent : p.paper
    ctx.fillRect(k,0,1,1)
  }
  const palette=new Uint32Array(ctx.getImageData(0,0,n+1,1).data.buffer)
  let size=0,pixel,rgba,table,position=initial,selection=-1,down=null
  function allocate(side){
    size=side
    print.width=print.height=size
    pixel=ctx.createImageData(size,size)
    rgba=new Uint32Array(pixel.data.buffer)
    table=modes.map(pair=>pair.slice(0,2).map(h=>Float32Array.from({length:size},(_,i)=>
      Math.cos(Math.PI*h*(i+.5)/size))))
  }
  function render(value,full=false){
    position=Math.max(0,Math.min(last,value))
    const index=Math.round(position)
    if(index!==selection){
      selection=index
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
      field.setAttribute('aria-valuenow',index+1)
      field.setAttribute('aria-valuetext',modes[index].slice(0,2).join(' by '))
    }
    const side=full ? Math.min(1180,Math.max(520,Math.ceil(Math.max(field.clientWidth,field.clientHeight)*1.5))) : 576
    if(side!==size) allocate(side)
    const j=Math.floor(position),w=position-j
    const [a,b]=table[j], [c,d]=table[Math.min(last,j+1)]
    // Both basis functions are antisymmetric about the diagonal.
    for(let y=0;y<size;y++){
      const by=b[y]*(1-w),ay=a[y]*(1-w),dy=d[y]*w,cy=c[y]*w
      let row=size*y
      for(let x=0;x<=y;x++){
        const k=Math.round((a[x]*by-b[x]*ay+c[x]*dy-d[x]*cy)*512)+1024
        rgba[row+x]=palette[k]
        rgba[x*size+y]=palette[n-k]
      }
    }
    ctx.putImageData(pixel,0,0)
  }
  const smooth=t=>t*t*(3-2*t)
  function choose(i){
    const dest=Math.max(0,Math.min(last,i)),from=position
    root.dispatchEvent(new CustomEvent('select',{detail:{index:dest},bubbles:true,composed:true}))
    api.tween(560,t=>render(from+(dest-from)*smooth(t),t===1))
  }
  function keys(e,i,moveFocus){
    const k={ArrowRight:i+1,ArrowDown:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:last}[e.key]
    if(typeof k!=='number')return
    e.preventDefault()
    const j=Math.max(0,Math.min(last,k))
    if(moveFocus)buttons[j].focus({preventScroll:true})
    choose(j)
  }
  api.on(field,'keydown',e=>keys(e,selection,false))
  api.on(field,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    down={x:e.clientX,i:position,id:e.pointerId}
    field.setPointerCapture(e.pointerId)
  })
  api.on(field,'pointermove',e=>{
    if(down?.id!==e.pointerId)return
    const dx=e.clientX-down.x
    if(Math.abs(dx)>3||down.moved){
      down.moved=true
      render(down.i+dx*last/Math.max(1,field.clientWidth))
    }
  })
  api.on(field,'pointerup',e=>{
    if(down?.id!==e.pointerId)return
    choose(down.moved?selection:(selection+1)%modes.length)
    down=null
  })
  api.on(field,'lostpointercapture',()=>{if(down)render(selection,true);down=null})
  api.resize(()=>render(position,true))
  function seek(t){
    const x=t*last,j=Math.min(last-1,Math.floor(x))
    render(j+smooth(x-j),t===0||t===1)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
