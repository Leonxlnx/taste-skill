export const meta = {
  id:'through-rooms', title:'Through rooms', kind:'component',
  tags:['interiors','menu','perspective','architecture'],
  use:'Step through three rooms of a house or three levels of a collection.',
  interaction:'Touch a room to enter it. Tap again or press Escape to return. Arrow keys move between rooms and Enter opens one.',
  ratio:1.55,
  defaults:{
    paper:'#201c18', ink:'#fffdf3', accent:'#ffdf9f', font:'Instrument Serif, Georgia, serif',
    images:['@rooms/1','@rooms/6','@rooms/7'],
    names:['Gallery','Salon','Alcove'], notes:['Cast concrete','Wood and paper','Linen and leather'],
    label:'House tour', duration:1150
  }
}

export function mount(root,p,api) {
  api.css(`
    .house{position:absolute;inset:0;isolation:isolate}
    .room{position:absolute;display:block;cursor:pointer;background:var(--paper);border:0;padding:0;overflow:hidden;text-align:center;touch-action:manipulation}
    .room:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .room img,.room:before{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .room:before{content:'';z-index:1;background:linear-gradient(180deg,#100d0b38,transparent 35%,#0f0b0850 75%,#140d08a8),#100c0915}
    .room span{position:absolute;pointer-events:none;z-index:2;display:block;white-space:nowrap;line-height:1.2;overflow:hidden;text-overflow:ellipsis}
    .name{letter-spacing:-.043em;text-shadow:0 1px 14px #150e0b90;transform:translate(-50%,-50%)}
    .note{left:6%;width:88%;font:500 min(2.1cqw,3.8cqh)/1.4 'Manrope',sans-serif;color:var(--accent);letter-spacing:.015em}
    @media(hover:hover){.room:hover .name{color:var(--accent)}}
    .room:focus-visible .name{color:var(--accent)}
    @container (aspect-ratio < 1){.note{font-size:4cqw}}
  `)
  const house=api.el('div',{class:'house',role:'group','aria-label':p.label},root)
  const list=Array.from({length:3},(_,i)=>{
    const name=String(p.names[i]||meta.defaults.names[i])
    const panel=api.el('button',{class:'room',type:'button','aria-label':name},house)
    const photo=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},panel)
    const title=api.el('span',{class:'name'},panel,name)
    const note=api.el('span',{class:'note'},panel,p.notes[i])
    api.on(panel,'click',()=>choose(i))
    return {panel,photo,title,note,name}
  })
  let width=1,height=1,selected=-1,subject=1,progress=0
  const mix=(a,b,t)=>a+(b-a)*t
  function render(i,t){
    subject=i
    progress=t
    const tall=width<height
    // Each opening is positioned in house coordinates. No recursive image scaling.
    const positions=tall ? [[0,0,1,1,.5,.122,.86],[.09,.24,.82,.695,.5,.164,.88],[.205,.464,.59,.403,.5,.5,.95]]
                         : [[0,0,1,1,.146,.5,.264],[.292,.09,.66,.82,.766,.5,.43],[.339,.193,.294,.614,.5,.5,.94]]
    const travel=t*t*(3-2*t)
    list.forEach(({panel,photo,title,note,name},j)=>{
      const [x,y,w,h,tx,ty,tw]=positions[j]
      const opening=j===i ? travel : 0
      const retreat=j>i ? Math.min(1,t*2.6) : 0
      const rw=mix(w,1,opening),rh=mix(h,1,opening)
      const left=x*(1-opening),top=y*(1-opening)
      Object.assign(panel.style,{
        left:left*100+'%',top:top*100+'%',width:rw*100+'%',height:rh*100+'%',
        opacity:1-retreat,transform:'scale('+(1-.1*retreat)+')',
        boxShadow:j ? '0 1cqh 4cqh #09050185' : 'none'
      })
      const targetW=mix(tw,.91,opening)
      const px=Math.min(width*rw*targetW/(.47*Math.max(name.length,2)),height*rh*.39,width*(tall?.142:.105))
      const goal=Math.min(width*.87/(.47*Math.max(name.length,2)),height*.26)
      Object.assign(title.style,{
        left:mix(tx,.5,opening)*100+'%',top:mix(ty,.725,opening)*100+'%',width:100*targetW+'%',
        fontSize:Math.max(Math.min(12,width*.037,height*.065),mix(px,goal,opening))+'px'
      })
      photo.style.transform='scale('+(1.09-.09*opening+.055*retreat)+')'
      note.style.top=(89-2*opening)+'%'
      note.style.opacity=Math.max(0,opening*4-3)
    })
  }
  function access(next){
    selected=next
    list.forEach(({panel,name,note},i)=>{
      panel.inert=next!==-1 && i!==next
      panel.setAttribute('aria-expanded',String(next===i))
      panel.setAttribute('aria-label',name+(next===i ? '. '+note.textContent+'. Return to '+p.label : ''))
    })
  }
  function choose(i){
    const from=progress,was=subject,open=selected!==i
    access(open ? i : -1)
    if(open && from && was!==i) {
      api.tween(p.duration,t=>t<.42 ? render(was,from*(1-t/.42)) : render(i,(t-.42)/.58))
    } else {
      api.tween(p.duration*.83,t=>render(i,mix(from,open?1:0,t)))
    }
    if(open)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(house,'keydown',e=>{
    if(e.key==='Escape' && selected>=0){e.preventDefault();choose(selected);return}
    const dir={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]
    if(!dir)return
    e.preventDefault()
    const i=(list.findIndex(x=>x.panel===e.target)+dir+3)%3
    if(selected>=0)choose(i)
    list[i].panel.focus({preventScroll:true})
  })
  function seek(t){access(t ? 1 : -1);render(1,t)}
  access(-1)
  api.resize((w,h)=>{width=w;height=h;render(subject,progress)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
