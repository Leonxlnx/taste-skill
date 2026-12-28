export const meta={
  id:'catwalk-sequence',title:'Catwalk sequence',kind:'component',ratio:1.55,
  tags:['fashion','sorting','portfolio','sequence','photography'],
  use:'Arrange the opening sequence of a photographic portfolio. The selection event carries the complete new order.',
  interaction:'Pull a photograph into place, tap to bring it to the front, or tap the lead photograph to send it to the end. Use Left, Right, Home and End to reorder.',
  defaults:{paper:'#ffbddd',ink:'#241528',accent:'#3e27bb',font:'"Instrument Serif",Georgia,serif',
    stories:['Gaze','Pose','Turn'],images:['@fashion/4','@fashion/0','@fashion/1'],duration:3100}
}
export function mount(root,p,api){
  const words=meta.defaults.stories.map((s,i)=>p.stories?.[i]||s)
  api.css(`
    .sequence{position:absolute;inset:0;isolation:isolate;touch-action:pan-y;user-select:none;overflow:hidden}
    button{position:absolute;left:1.1%;width:32.3%;height:88%;top:6%;padding:0;margin:0;background:none;border:0;cursor:grab;transform-origin:center;touch-action:pan-y}
    button:active{cursor:grabbing}button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
    .frame,.frame img,.title{position:absolute;inset:0}
    .frame{overflow:hidden;background:var(--ink);height:72%;pointer-events:none}
    .frame img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 35%;pointer-events:none}
    .title{width:100%;height:30%;color:var(--ink);pointer-events:none;overflow:visible}
    .title text{fill:currentColor;letter-spacing:-.06em;paint-order:stroke;stroke-width:1.2px;stroke:currentColor}
    button:nth-child(2) .title,button:hover .title,button:focus-visible .title{color:var(--accent)}
    @container(aspect-ratio < 1){
      button{width:37%;left:-1.6%;height:76%;top:12%}.frame{height:65%}
      .title{height:24%}
    }
    @container(aspect-ratio < .72){
      button{height:71%;top:14.5%}.frame{height:64%}.title{height:20%}
    }
  `)
  const stage=api.el('div',{class:'sequence',role:'group','aria-label':'Photograph sequence'},root)
  let order=[0,1,2],positions=[0,1,2],drag=null,stopped=false,portrait=false
  const items=words.map((story,i)=>{
    const el=api.el('button',{type:'button'},stage)
    const frame=api.el('div',{class:'frame'},el)
    const img=api.el('img',{src:p.images?.[i%p.images.length],alt:'',draggable:false},frame)
    const label=api.svg('svg',{class:'title',viewBox:'0 0 300 156',preserveAspectRatio:'none','aria-hidden':true},el)
    api.svg('text',{x:146,y:120,'font-size':163,textLength:285,lengthAdjust:'spacingAndGlyphs','text-anchor':'middle'},label,story)
    api.on(el,'pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return
      api.stop();stopped=false
      drag={x:e.clientX,i,id:e.pointerId,from:positions[i],target:order.indexOf(i)}
      el.setPointerCapture(e.pointerId)
    })
    api.on(el,'pointermove',e=>{
      if(drag?.id!==e.pointerId||i!==drag.i)return
      const dx=e.clientX-drag.x
      if(Math.abs(dx)>5)stopped=true
      if(!stopped)return
      const x=Math.max(-.12,Math.min(2.12,drag.from+3.1*dx/Math.max(1,stage.clientWidth)))
      const home=order.indexOf(i)
      drag.target=Math.max(0,Math.min(2,Math.round(x)))
      const moving=items.map((_,j)=>{
        if(j===i)return x
        const base=order.indexOf(j)
        return base+(base<home?Math.max(0,Math.min(1,base+1-x)):-Math.max(0,Math.min(1,x-base+1)))
      })
      paint(moving,i,1)
    })
    api.on(el,'pointerup',e=>{
      if(drag?.id!==e.pointerId||i!==drag.i)return
      const index=drag.target
      drag=null
      if(stopped)place(i,index,1)
    })
    api.on(el,'lostpointercapture',()=>{if(drag?.i===i){drag=null;paint(slots(order))}})
    api.on(el,'click',e=>{if(!e.detail||!stopped)place(i,order.indexOf(i)?0:2);stopped=false})
    api.on(el,'keydown',e=>{
      const s=order.indexOf(i)
      const target=({ArrowLeft:s-1,ArrowRight:s+1,Home:0,End:2})[e.key]
      if(target==null)return
      e.preventDefault();place(i,target)
    })
    return {el,frame,img,label}
  })
  const slots=sequence=>items.map((_,i)=>sequence.indexOf(i))
  function paint(where,held=-1,height=0){
    positions=where
    items.forEach(({el,frame,img,label},i)=>{
      const x=where[i],lift=i===held?height:0
      const middle=Math.max(0,1-Math.abs(1-x))
      const angle=(portrait?-.6:1)*(-6+11*middle+x*.86)+lift*3
      const dy=(portrait?18*(x-1):2*(x-1))-lift*3
      el.style.transform=`translate(${(portrait?89:101.5)*x}%,${dy}%) rotate(${angle}deg) scale(${1+.052*lift})`
      el.style.zIndex=String(held===i&&height>.05?8:Math.round(1+middle*2))
      const flip=i===1
      frame.style.top=flip?(portrait?'24%':'29%'):'0'
      label.style.top=flip?'0':(portrait?'65%':'72%')
      img.style.transform=`scale(${1.01+lift*.08})`
      const k=order.indexOf(i)
      el.setAttribute('aria-label',words[i]+', position '+(k+1)+' of 3. '+(k?'Move to first':'Move to last'))
    })
  }
  function place(index,slot,fromLift=0){
    const from=[...positions]
    order=order.filter(v=>v!==index)
    order.splice(Math.max(0,Math.min(2,slot)),0,index)
    const to=slots(order)
    api.tween(p.duration*.21,t=>{
      const s=t*t*(3-2*t)
      paint(from.map((v,i)=>v+(to[i]-v)*s),index,fromLift?1-s:Math.sin(t*Math.PI))
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index,order:[...order]},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{portrait=h>w;paint(positions)})
  function seek(t){
    const x=t*2,k=Math.min(1,Math.floor(x)),s=Math.min(1,(x-k)*1.41),u=s*s*(3-2*s)
    const keys=[[0,1,2],[2,0,1],[0,2,1]]
    const a=slots(keys[k]),b=slots(keys[k+1])
    order=[...keys[u<.5?k:k+1]]
    paint(a.map((v,i)=>v+(b[i]-v)*u),k===0?2:0,Math.sin(s*Math.PI))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
