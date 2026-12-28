export const meta={
  id:'notes-from-the-swell',title:'Notes from the swell',kind:'component',
  tags:['coast','journal','footnotes','chapters'],
  use:'Link each line of a short passage to a photograph and its field note.',
  interaction:'Follow a line with the pointer or arrow keys. Tap or press Enter to bring the note into the margin. Activate again or press Escape to return.',
  ratio:1.65,
  defaults:{
    paper:'#cee3ec',ink:'#152b41',accent:'#aa3026',font:'Instrument Serif, Georgia, serif',
    lines:['Beyond the rock','a wave turns','inside out.'],marks:['*','†','‡'],
    notes:['A single stack, almost black against the sky.','The wind lifts a fine spray from the crest.','Foam draws the shape of the retreating tide.'],
    images:['@coast/1','@coast/8','@coast/2'],label:'Coastal field notes',duration:1275
  }
}
export function mount(root,p,api){
  api.css(`
    .passage,.foot{position:absolute;inset:0}
    .passage{isolation:isolate}
    .passage button{border:0;padding:0;cursor:pointer;background:transparent;touch-action:manipulation}
    .sea{position:absolute;overflow:hidden;isolation:isolate}
    .sea img,.sea:after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .sea:after{content:'';z-index:10;background:linear-gradient(90deg,#08182793,#0818271e 67%,transparent)}
    .row{position:absolute;text-align:left;letter-spacing:-.036em;overflow:visible}
    .row span{position:absolute;inset:0;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
    .row .onsea{color:#fffdf6}
    .row sup{display:inline-block;font-size:.42em;line-height:1;vertical-align:top;margin:.24em 0 0 .11em;font-family:Georgia,serif}
    .row span:first-child sup,.row[aria-expanded=true] span:first-child,.row:focus-visible span:first-child{color:var(--accent)}
    .foot{font:500 min(2.65cqw,4.7cqh)/1.32 'DM Sans',Arial,sans-serif;letter-spacing:-.027em;pointer-events:none;overflow:hidden;text-wrap:pretty}
    .foot b{font:normal 1.22em/1 Georgia,serif;color:var(--accent);margin-right:.32em}
    @media(hover:hover){.row:hover span:first-child{color:var(--accent)}}
    @container(aspect-ratio < 1){.foot{font-size:min(4.6cqw,3.8cqh)}}
  `)
  const passage=api.el('div',{class:'passage',role:'group','aria-label':p.label},root)
  const photo=api.el('button',{class:'sea',type:'button'},passage)
  const text=[0,1,2].map(i=>{
    const line=String(p.lines[i]||meta.defaults.lines[i])
    const mark=String(p.marks[i]||meta.defaults.marks[i])
    const img=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},photo)
    const b=api.el('button',{class:'row',type:'button'},passage)
    const pairs=['shore','onsea'].map(name=>{
      const copy=api.el('span',{class:name,'aria-hidden':true},b,line)
      api.el('sup',{},copy,mark)
      return copy
    })
    const note=api.el('div',{class:'foot'},passage)
    api.el('b',{},note,mark)
    api.el('span',{},note,p.notes[i])
    api.on(b,'pointerenter',e=>{if(e.pointerType==='mouse'&&current<0)turn(i,false)})
    api.on(b,'focus',()=>{if(current<0)turn(i,false)})
    api.on(b,'click',()=>choose(i))
    return {line,img,b,note,pairs}
  })
  let width=1,height=1,current=-1,view=0,state=[1,0,0,0]
  const longest=Math.max(...text.map(o=>o.line.length+1))
  const mix=(a,b,t)=>a+(b-a)*t
  function place(data){
    state=data
    const f=data[3],standing=height>width
    const edge=standing?0:mix(.49,.416,f)*width
    const limit=standing?mix(.476,.432,f)*height:height
    Object.assign(photo.style,{left:edge+'px',width:width-edge+'px',top:0,height:limit+'px'})
    const measure=mix(.88,standing?.91:.36,f)*width
    const size=Math.max(Math.min(14,width*.04,height*.061),Math.min(height*mix(standing?.148:.245,standing?.086:.124,f),measure/(.415*longest)))
    const y=standing?limit+height*.016:mix((height-size*3.13)/2,height*.096,f)
    const x=width*mix(.064,.036,f)
    text.forEach(({line,img,b,pairs,note},i)=>{
      const strength=data[i]
      img.style.zIndex=String(1+Math.round(strength*8))
      img.style.opacity=Math.min(1,strength*2)
      img.style.transform='translateY('+((1-strength)*(i===1?-5:5))+'%) scale('+(1.14-.13*f+.14*(1-strength))+')'
      const indent=i===1?.036*width*(1-f):0
      const left=x+indent, rowW=Math.min(width-left,measure)
      Object.assign(b.style,{
        top:y+size*.963*i+'px',left:left+'px',width:rowW+'px',
        height:size*1.16+'px',fontSize:size+'px',opacity:1-.49*f*(1-strength)
      })
      const split=standing?width:Math.max(0,edge-left)
      pairs[0].style.clipPath='inset(0 '+Math.max(0,rowW-split)+'px 0 0)'
      pairs[1].style.clipPath='inset(0 0 0 '+split+'px)'
      const noteY=standing?height*.76:Math.max(height*.57,y+size*3.47)
      Object.assign(note.style,{
        top:noteY+height*.046*(1-f)+'px',left:x+'px',width:standing?'88%':'34.3%',
        bottom:'3%',right:'auto',opacity:Math.max(0,3*f-2)*strength
      })
    })
  }
  function mark(i,inside){
    view=i
    current=inside?i:-1
    photo.setAttribute('aria-label',inside?'Return to the passage':'Open note for '+text[i].line)
    text.forEach(({b,note,line},j)=>{
      b.setAttribute('aria-expanded',String(j===current))
      b.setAttribute('aria-label',line+(j===current?' '+note.textContent:''))
      note.setAttribute('aria-hidden','true')
    })
  }
  function turn(i,inside){
    const from=state,to=text.map((_,n)=>Number(n===i)).concat(Number(inside))
    mark(i,inside)
    api.tween((inside||from[3]>.1?.65:.33)*p.duration,t=>{
      const k=t*t*(3-2*t)
      place(to.map((z,j)=>mix(from[j],z,k)))
    })
  }
  function choose(index){
    const inside=current!==index
    turn(index,inside)
    if(inside)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(photo,'click',()=>choose(view))
  api.on(passage,'keydown',e=>{
    if(e.key==='Escape'){turn(view,false);return}
    const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key]
    if(!step)return
    e.preventDefault()
    const n=(view+step+3)%3
    if(current!==-1)choose(n)
    text[n].b.focus({preventScroll:true})
  })
  function seek(t){
    const u=Math.min(1,2*t),v=Math.max(0,(t-.32)/.68)
    mark(u<.5?0:1,v>0)
    place([1-u,u,0,v*v*(3-2*v)])
  }
  api.resize((w,h)=>{width=w;height=h;place(state)})
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
