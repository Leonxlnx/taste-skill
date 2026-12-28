export const meta={
  id:'supper-rim',title:'Supper rim',kind:'component',
  tags:['food','menu','arced type','courses'],
  use:'Arrange three courses around one serving dish. The selected name gives way to its ingredients.',
  interaction:'Focus a course or point to its name to see the dish. Tap or press Enter for ingredients. Tap the dish or press Escape to return.',
  ratio:1.55,
  defaults:{
    paper:'#59201c',ink:'#ffeed7',accent:'#f2e973',font:'Fraunces, Georgia, serif',
    names:['Burrata','Tortellini','Figs'],ingredients:['Tomato & basil','In brodo','Almond & honey'],
    images:['@kitchen/0','@kitchen/7','@kitchen/8'],label:'Supper',duration:1040
  }
}
export function mount(root,p,api){
  api.css(`
    .table,.course,.course svg{position:absolute;inset:0;width:100%;height:100%}
    .table button{padding:0;border:none;background:none;cursor:pointer;touch-action:manipulation}
    .course,.course svg{pointer-events:none}
    .course svg{overflow:visible}
    .course text{fill:currentColor;letter-spacing:-.043em;font-weight:450}
    .course path{fill:none;stroke:transparent;pointer-events:stroke}
    .course[data-chosen]{color:var(--accent)}
    .course:focus-visible{outline:0}
    .course:focus-visible text{text-decoration:underline}
    .dish{display:block;position:absolute;overflow:hidden;border-radius:50%;box-shadow:0 0 0 .45cqh var(--paper),0 0 0 .65cqh var(--accent)}
    .dish img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .course .recipe{font-weight:550;letter-spacing:-.022em}
    @media(hover:hover){.course:hover{color:var(--accent)}}
  `)
  const table=api.el('div',{class:'table',role:'group','aria-label':p.label},root)
  const dish=api.el('button',{class:'dish',type:'button'},table)
  const courses=[0,1,2].map(i=>{
    const title=String(p.names[i]||meta.defaults.names[i])
    const detail=String(p.ingredients[i]||meta.defaults.ingredients[i])
    const photo=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},dish)
    const b=api.el('button',{class:'course',type:'button'},table)
    const svg=api.svg('svg',{'aria-hidden':true},b)
    const id='supper-rim-course-'+i
    const path=api.svg('path',{id},svg)
    const text=api.svg('text',{'text-anchor':'middle'},svg)
    const recipe=api.svg('text',{'text-anchor':'middle',class:'recipe'},svg)
    ;[[text,title],[recipe,detail]].forEach(([node,value])=>{
      api.svg('textPath',{href:'#'+id,startOffset:'50%'},node,value)
    })
    api.on(b,'click',()=>commit(i))
    api.on(b,'pointerenter',e=>{if(e.pointerType==='mouse'&&open<0)move(i,-1)})
    api.on(b,'focus',()=>{if(open<0)move(i,-1)})
    return {title,detail,photo,b,path,text,recipe}
  })
  let open=-1,index=1
  let mask=[0,1,0,0,0,0]
  function layout(w,h){
    const rx=Math.min(w*.409,h*.566)
    const ry=Math.min(w*.645,h*.526)
    const cx=w/2,cy=h*.942
    const gap=(cy-ry-h*.114)/2.82
    Object.assign(dish.style,{left:cx-rx+'px',top:cy-ry+'px',width:rx*2+'px',height:ry*2+'px'})
    courses.forEach(({title,detail,path,text,recipe},i)=>{
      const r=ry+gap*(2.82-i),x=rx+gap*(2.82-i)
      // Use the upper half of the same family of ellipses for type and its hit area.
      path.setAttribute('d','M'+(cx-x)+' '+cy+' A '+x+' '+r+' 0 0 1 '+(cx+x)+' '+cy)
      path.setAttribute('stroke-width',Math.max(1,gap*.99))
      const size=Math.min(gap*.94,w*.79/(.55*title.length))
      text.setAttribute('font-size',size)
      recipe.setAttribute('font-size',Math.min(size*.92,w*.79/(.56*detail.length)))
    })
  }
  function show(weights){
    mask=weights
    courses.forEach(({photo,text,recipe},i)=>{
      const a=weights[i],b=weights[i+3]
      photo.style.zIndex=String(1+Math.round(100*a))
      photo.style.opacity=Math.min(1,a*2.2)
      photo.style.clipPath='circle('+(78*Math.sqrt(a))+'% at 50% 35%)'
      photo.style.transform='scale('+(1+.125*(1-a))+') rotate('+(1-a)*10+'deg)'
      text.style.opacity=Math.max(0,1-2*b)
      recipe.style.opacity=Math.max(0,2*b-1)
      text.setAttribute('dy',(-b*.45)+'em')
      recipe.setAttribute('dy',((1-b)*.45)+'em')
    })
  }
  function access(next,chosen){
    index=next;open=chosen
    const item=courses[index]
    dish.setAttribute('aria-label',open===index?item.title+'. Return to '+p.label:item.title+'. Show ingredients')
    courses.forEach(({b,title,detail},j)=>{
      b.toggleAttribute('data-chosen',j===index)
      b.setAttribute('aria-expanded',String(j===open))
      b.setAttribute('aria-label',title+(j===open?', '+detail+'. Return to menu':''))
    })
  }
  function move(i,selected){
    const from=mask,to=from.map((_,n)=>Number(n===i||selected>=0&&n===3+selected))
    access(i,selected)
    api.tween(.56*p.duration,t=>show(to.map((n,k)=>from[k]+(n-from[k])*t*t*(3-2*t))))
  }
  function commit(i){
    const chosen=i===open?-1:i
    move(i,chosen)
    if(chosen>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(dish,'click',()=>commit(index))
  api.on(table,'keydown',e=>{
    if(e.key==='Escape'){move(1,-1);return}
    const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key]
    if(!step)return
    e.preventDefault()
    const n=courses.findIndex(o=>o.b===e.target)
    const i=((n<0?index:n)+3+step)%3
    courses[i].b.focus({preventScroll:true})
  })
  function seek(t){
    const a=Math.min(1,t*1.6),b=Math.max(0,(t-.5)*2),x=a*a*(3-2*a)
    access(x>.5?0:1,b>.5?0:-1)
    show([x,1-x,0,b*b*(3-2*b),0,0])
  }
  api.resize(layout)
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
