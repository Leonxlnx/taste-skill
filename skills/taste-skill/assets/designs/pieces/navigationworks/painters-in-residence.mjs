export const meta={
  id:'painters-in-residence',title:'Painters in residence',kind:'component',
  tags:['art','search','salon','archive'],
  use:'Filter a hanging of paintings by maker, work or year directly in the catalogue title.',
  interaction:'Type in the large title to filter the works. Touch a painting or press Enter to study it. The arrows move between matches. Escape steps back.',
  ratio:1.55,
  defaults:{
    paper:'#fffdf8',ink:'#182c26',accent:'#932747',font:'Newsreader, Georgia, serif',
    title:'Find a painter',empty:'No works found',label:'Search by artist, title or year',
    artists:['Van Gogh','Monet','Bazille','Morisot','Monet','Vallotton'],
    works:['Adeline Ravoux','Water Lilies','Portrait of Renoir','Reading','Spring Flowers','Corn Fields'],
    years:['1890','1915–26','1867','1873','1864','1900'],
    images:['@art/0','@art/2','@art/7','@art/3','@art/8','@art/1'],duration:1750
  }
}
export function mount(root,p,api){
  api.css(`
    .salon{position:absolute;inset:0;isolation:isolate}
    .painting{padding:0;border:0;background:transparent;overflow:hidden;position:absolute;cursor:pointer;touch-action:manipulation}
    .painting img{width:100%;height:100%;object-fit:cover;pointer-events:none}
    .painting:focus-visible{outline:2px solid var(--accent)}
    .find,.caption{position:absolute;border:0;padding:0;text-align:center;left:2%;width:96%;letter-spacing:-.055em;line-height:1.28;color:var(--ink);background:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;z-index:5}
    .find{caret-color:var(--accent);border-radius:0}
    .find:focus-visible{outline:none;color:var(--accent);box-shadow:inset 0 -1px currentColor}
    .find:focus::placeholder{opacity:.42}
    .find::placeholder{opacity:1;color:inherit}
    .caption{color:var(--accent);font:500 min(2.2cqw,3.8cqh)/1.4 'DM Sans',Arial,sans-serif;letter-spacing:0;pointer-events:none}
    @container(aspect-ratio < 1){.caption{font-size:3.85cqw}}
    @media(hover:hover){.find:hover{color:var(--accent)}.painting:hover img{filter:saturate(1.13) brightness(1.06)}}
  `)
  const stage=api.el('div',{class:'salon',role:'search','aria-label':p.label},root)
  const input=api.el('input',{class:'find',placeholder:p.title,type:'text',autocomplete:'off',spellcheck:false,'aria-label':p.label,enterkeyhint:'search'},stage)
  const caption=api.el('div',{class:'caption',role:'status'},stage)
  const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
  const pieces=Array.from({length:6},(_,i)=>{
    const painter=String(p.artists[i]||meta.defaults.artists[i])
    const work=String(p.works[i]||meta.defaults.works[i])
    const year=p.years[i]||''
    const label=[painter,work,year].filter(Boolean).join(', ')
    const b=api.el('button',{class:'painting',type:'button','aria-label':label},stage)
    const photo=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},b)
    api.on(b,'click',()=>choose(i))
    return {painter,work,year,b,photo,key:fold(label)}
  })
  let query='',selection=-1,width=1,height=1,visible=[],geometry=[]
  const match=q=>pieces.flatMap((obj,i)=>obj.key.includes(fold(q))?[i]:[])
  // The pictures hang from opposite edges, leaving the search field in the gap.
  const hang=[
    [.158,.162,.241,.324],[.51,.138,.392,.276],[.841,.175,.203,.35],
    [.189,.852,.328,.296],[.508,.827,.218,.346],[.83,.861,.294,.278]
  ]
  function arrange(ids,chosen){
    return pieces.map((_,i)=>{
      const k=ids.indexOf(i),n=ids.length
      if(k<0||chosen>=0&&chosen!==i){
        return [hang[i][0],i<3?-.185:1.185,.14,.12,0]
      }
      if(chosen===i)return [.5,.347,.9,.615,1]
      if(n===6)return [...hang[i],1]
      const count=Math.ceil(n/2)
      const upper=k<count
      const cols=upper?count:n-count
      const col=upper?k:k-count
      const w=Math.min(.59,.89/cols)
      const h=.31+.025*(col%2)
      return [.5+(col-(cols-1)/2)*(w+.029),upper?h/2:1-h/2,w,h,1]
    })
  }
  function draw(data){
    geometry=data
    pieces.forEach(({b,photo},i)=>{
      const [x,y,w,h,opacity]=data[i]
      Object.assign(b.style,{
        left:(x-w/2)*100+'%',top:(y-h/2)*100+'%',width:w*100+'%',height:h*100+'%',
        opacity,zIndex:selection===i?4:1
      })
      photo.style.objectFit=w>.61?'contain':'cover'
    })
    const detail=Math.max(0,...data.map(g=>(g[3]-.35)/.265))
    const text=input.value||p.title
    input.style.top=(.354+.31*detail)*100+'%'
    input.style.height=(.299-.076*detail)*100+'%'
    input.style.fontSize=Math.max(Math.min(16,height*.08,width*.052),Math.min(height*(.224-.054*detail),width*.91/(.48*Math.max(1,text.length))))+'px'
    caption.style.top=selection>=0?'88%':'64%'
    caption.style.opacity=selection>=0?Math.max(0,detail*2-1):1
  }
  function state(q,chosen){
    query=q;selection=chosen;visible=match(q)
    const item=pieces[selection]
    const value=item?item.painter:q
    if(input.value!==value)input.value=value
    const copy=item?[item.work,item.year].filter(Boolean).join(', '):visible.length?'':p.empty
    if(caption.textContent!==copy)caption.textContent=copy
    pieces.forEach(({b},i)=>{
      b.inert=chosen>=0?i!==chosen:!visible.includes(i)
      b.setAttribute('aria-expanded',String(i===chosen))
    })
    return arrange(visible,chosen)
  }
  const between=(a,b,t)=>a.map((row,i)=>row.map((v,j)=>v+(b[i][j]-v)*t))
  function update(q,chosen){
    const from=geometry,to=state(q,chosen)
    api.tween((chosen>=0?.42:.27)*p.duration,t=>draw(between(from,to,t*t*(3-2*t))))
  }
  function choose(index){
    if(selection===index){update(query,-1);return}
    update(query,index)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(input,'input',()=>update(input.value,-1))
  api.on(input,'focus',()=>{if(selection>=0)input.select()})
  api.on(stage,'keydown',e=>{
    if(e.isComposing)return
    if(e.key==='Escape'){
      e.preventDefault()
      const i=selection
      update(i>=0?query:'',-1)
      if(i<0)input.focus({preventScroll:true})
      return
    }
    if(!visible.length)return
    if(e.target===input){
      if(e.key==='Enter'){e.preventDefault();choose(visible[0]);pieces[visible[0]].b.focus({preventScroll:true})}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault()
        pieces[selection>=0?selection:visible[e.key==='ArrowUp'?visible.length-1:0]].b.focus({preventScroll:true})
      }
      return
    }
    const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
    if(!step)return
    e.preventDefault()
    const n=visible.findIndex(i=>pieces[i].b===e.target)
    const next=visible[(n+step+visible.length)%visible.length]
    if(selection>=0&&next!==selection)choose(next)
    pieces[next].b.focus({preventScroll:true})
  })
  function seek(t){
    const painter=pieces[1].painter
    const all=arrange(match(''),-1),filtered=arrange(match(painter),-1)
    if(t<.52){
      const x=t/.52
      state(t>0?painter.slice(0,Math.ceil(painter.length*Math.min(1,t*3))):'',-1)
      draw(between(all,filtered,x*x*(3-2*x)))
    }else{
      const x=(t-.52)/.48
      state(painter,1)
      draw(between(filtered,arrange(match(painter),1),x*x*(3-2*x)))
    }
  }
  draw(state('',-1))
  api.resize((w,h)=>{width=w;height=h;draw(geometry)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
