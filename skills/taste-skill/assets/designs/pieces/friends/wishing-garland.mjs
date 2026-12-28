export const meta={
  id:'wishing-garland',title:'Wishing garland',kind:'component',ratio:1.55,
  tags:['paper chain','wishes','celebration','guestbook'],
  use:'String together signed wishes for a wedding, birthday or farewell.',
  interaction:'Pull a paper link down or tap its name to read a wish. Arrow keys move along the paper chain.',
  defaults:{
    paper:'#303eb3',ink:'#fffae9',accent:'#ffd46a',font:'Newsreader, Georgia, serif',
    strips:['#ff876d','#c0c6fa','#95d6b3','#ffc7df'],lettering:'#202041',
    authors:['Bex','Sam','Dani','Lee','Nia'],
    wishes:['A seat at every crowded table.','A garden, even on the fifth floor.','Long lunches and short winters.','Someone to dance with in the kitchen.','A home full of borrowed books.'],
    duration:1400
  }
}
export function mount(root,p,api){
  const authors=p.authors.length?p.authors:meta.defaults.authors
  const n=authors.length,first=Math.floor(n/2)
  const palette=p.strips.length?p.strips:meta.defaults.strips
  api.css(`
    .chain{position:absolute;inset:0;width:100%;height:100%;overflow:visible;user-select:none;touch-action:pan-x}
    .link{cursor:grab;outline:none}
    .link:focus-visible .edge{stroke:var(--ink);stroke-width:6}
    .link:hover .face{filter:brightness(1.09)}
    .response{position:absolute;top:54%;left:10%;width:80%;bottom:6%;display:grid;align-content:center;
      text-align:center;pointer-events:none}
    .wish{line-height:.98;letter-spacing:-.043em;text-wrap:balance;overflow-wrap:anywhere}
    .author{font:500 2.45cqmin/1.1 'DM Sans',sans-serif;letter-spacing:.15em;text-transform:uppercase;
      color:var(--accent);margin-top:3cqmin;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    @container(max-aspect-ratio:1/1){.response{width:88%;left:6%;top:46%}.author{font-size:3.4cqmin}}
  `)
  const stage=api.svg('svg',{class:'chain',viewBox:'0 0 1000 650'},root)
  const shade=api.svg('linearGradient',{id:'wishing-garland-fold'},api.svg('defs',{},stage))
  for(const [offset,opacity] of [[0,.22],[.06,.08],[.17,0],[.75,0],[.93,.11],[1,.23]]){
    api.svg('stop',{offset,'stop-color':p.lettering,'stop-opacity':opacity},shade)
  }
  const under=api.svg('g',{},stage),over=api.svg('g',{},stage)
  const message=api.el('div',{class:'response','aria-live':'polite'},root)
  const wish=api.el('div',{class:'wish'},message),author=api.el('div',{class:'author'},message)
  const colors=authors.map((_,i)=>i===first?p.accent:palette[(i>first?i-1:i)%palette.length])
  const links=Array.from({length:n+2},(_,q)=>{
    const i=q-1,valid=i>=0&&i<n
    const name=valid?authors[i]:'',color=valid?colors[i]:p.accent
    const back=api.svg('g',{fill:color,'pointer-events':'none'},under)
    const face=api.svg('g',valid?{class:'link',role:'button','aria-label':[name,p.wishes[i]].filter(Boolean).join(', '),tabindex:0,fill:color}:{'pointer-events':'none',fill:color},over)
    const dx=117,dy=(i%2===0?1:-1)*57
    function strip(g,s,light){
      const f=dy*s
      const path=`M-${dx} -34 C-${dx} ${f*1.333-34} ${dx} ${f*1.333-34} ${dx} -34 V34 C${dx} ${f*1.333+34} -${dx} ${f*1.333+34} -${dx} 34 Z`
      api.svg('path',{class:'face',d:path},g)
      if(!light)api.svg('path',{d:path,fill:'#130e4585'},g)
      api.svg('path',{d:path,fill:'url(#wishing-garland-fold)'},g)


      api.svg('path',{class:'edge',d:`M-${dx} -34 C-${dx} ${f*1.333-34} ${dx} ${f*1.333-34} ${dx} -34`,stroke:light?'#fff9':'#18143f44','stroke-width':2,fill:'none'},g)
    }
    strip(back,-1,false)
    strip(face,1,true)
    if(valid){
      api.svg('text',{fill:p.lettering,x:0,y:dy+10,'text-anchor':'middle','font-size':Math.min(37,232/Math.max(1,String(name).length)),'font-weight':500},face,name)
      api.svg('ellipse',{rx:107,ry:84,fill:'transparent'},face)
    }
    return {i,back,face}
  })
  let viewH=650,k=1,selected=first,pull=1,visible=-1,drag=null
  function pose(a,force){
    selected=a;pull=force
    const j=Math.min(n-1,Math.max(0,Math.round(a)))
    if(visible!==j){
      visible=j
      const words=p.wishes[j]||''
      wish.textContent=words
      author.textContent=authors[j]
      wish.style.fontSize=`min(${Math.min(10,58/Math.sqrt(Math.max(1,words.length)))}cqmin,${Math.min(11.4,64/Math.sqrt(Math.max(1,words.length)))}cqw)`
      links.forEach(({i,face})=>{
        if(i>=0&&i<n){
          face.setAttribute('aria-pressed',j===i)
          face.setAttribute('tabindex',i===j?0:-1)
        }
      })
    }
    const sag=Math.min(182,viewH*.22)
    const yAt=i=>{
      const x=(i+.5)/n
      const weight=Math.exp(-.65*(i-a)**2)
      return viewH*.071+sag*4*x*(1-x)+weight*force*43*k
    }
    links.forEach(({i,face,back})=>{
      const x=(i+.5)*1000/n
      const y=yAt(i)
      const rotation=Math.atan2(yAt(i+.35)-yAt(i-.35),700/n)*180/Math.PI
      const s=k*(1+Math.exp(-((a-i)**2))*force*.046)
      const transform=`translate(${x} ${y}) rotate(${rotation}) scale(${s})`
      face.setAttribute('transform',transform);back.setAttribute('transform',transform)
    })
    message.style.transform=`translateY(${Math.sin((a-j)*Math.PI)*3}%)`
    message.style.opacity=1-.18*Math.sin(a*Math.PI)**2
  }
  function choose(i){
    const from=selected,initial=pull
    api.tween(.68*p.duration,t=>{
      const eased=t*t*(3-2*t)
      pose(from+(i-from)*eased,initial+(1-initial)*eased+.6*Math.sin(t*2*Math.PI)*(1-t))
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  links.slice(1,-1).forEach(({i,face})=>{
    api.on(face,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      api.stop()
      drag={id:e.pointerId,y:e.clientY,last:selected}
      face.setPointerCapture(e.pointerId)
    })
    api.on(face,'pointermove',e=>{
      if(e.pointerId===drag?.id&&Math.abs(e.clientY-drag.y)>4)pose(i,Math.min(2,Math.max(.35,1+(e.clientY-drag.y)/Math.max(1,root.clientHeight*.125))))
    })
    api.on(face,'pointerup',e=>{if(e.pointerId===drag?.id){drag=null;choose(i)}})
    api.on(face,'lostpointercapture',()=>{if(drag){pose(drag.last,1);drag=null}})
    api.on(face,'click',e=>{if(!e.detail)choose(i)})
    api.on(face,'keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(i)}
      else if(e.key.startsWith('Arrow')){
        e.preventDefault()
        const j=(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+n)%n
        links[j+1].face.focus({preventScroll:true});choose(j)
      }
    })
  })
  function seek(t){pose(first+(n-first-1)*(.5-.5*Math.cos(t*Math.PI)),1+.55*Math.sin(t*Math.PI*3))}
  function play(){api.tween(p.duration,seek)}
  api.resize((w,h)=>{
    viewH=1000*h/(w||1)||650
    k=Math.min(5.42/n,viewH/501)
    stage.setAttribute('viewBox',`0 0 1000 ${viewH}`)
    pose(selected,pull)
  })
  return {seek,play}
}
