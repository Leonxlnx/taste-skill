export const meta={
  id:'erbario-da-cucina',title:'Erbario da cucina',kind:'component',ratio:1.55,
  tags:['botany','herbs','engraving','pairing'],
  use:'Select an engraved kitchen herb to uncover its food pairing.',
  interaction:'Pick a sprig, move between herbs with the arrow keys, or press Enter to bring the focused specimen forward.',
  defaults:{paper:'#e1eadc',ink:'#173b35',accent:'#aa4128',font:'Instrument Serif, Georgia, serif',names:['Rosemary','Sage','Thyme'],pairings:['Rosemary & sea salt','Sage & brown butter','Thyme & lemon'],duration:2750}
}
export function mount(root,p,api){
  api.css(`
    .garden{position:absolute;inset:0;user-select:none;isolation:isolate}
    svg{width:100%;height:100%;display:block;overflow:visible}
    .sprig{cursor:pointer;touch-action:manipulation;outline:none}
    .stem{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
    .sprig:focus-visible .underline{opacity:1}
    .underline{opacity:0}
    .word{font:56px var(--font);letter-spacing:-.03em;fill:var(--ink);text-anchor:middle}
    .pair{font-size:45px;fill:var(--accent)}
    .foliage{color:var(--ink)}
  `)
  const garden=api.el('div',{class:'garden',role:'group','aria-label':'Culinary herb pairings'},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 1200 780'},garden),defs=s('defs',{},svg)
  const line=(parent,d,w,extra={})=>s('path',{d,class:'stem','stroke-width':w,...extra},parent)
  const round=n=>Math.round(n*10)/10
  // Local leaf coordinates run from the petiole at 0 to the tip at -100.
  // Unequal scallops on the two margins keep the engraved plates slightly asymmetric.
  function plate(id,wide,shape,teeth,hatches){
    const group=s('g',{id},defs),edges=[[],[]]
    function margin(t,sign){
      const offset=3.9*Math.sin(t*Math.PI)*Math.cos(3*t-.6)
      const width=wide*shape(t)*(1+.045*Math.sin(13*t+sign))
      return round(offset+sign*width)
    }
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1,pts=edges[i]
      for(let j=0;j<=teeth*2;j++){
        const t=j/(teeth*2)
        pts.push([margin(t,sign)+sign*(j%2?wide*.046:0),round(-100*t)])
      }
    }
    const outline='M'+edges[0].concat(edges[1].slice().reverse()).join('L')+'Z'
    s('path',{d:outline,fill:'var(--paper)',stroke:'currentColor','stroke-width':1.32,'stroke-linejoin':'round'},group)
    s('path',{d:'M0 0 Q7 -53 0 -99 Q2 -38 0 0Z',fill:'currentColor'},group)
    const ribs=[],shadows=[]
    for(let j=0;j<hatches;j++){
      const t=(j+.3)/hatches*.88
      const x=round(2.4*Math.sin(Math.PI*t)),y=round(-t*100)
      for(const sign of [-1,1]){
        const end=t+.095*(1-t*.37),tip=margin(end,sign)*.96
        const reach=round((x+tip)*.5)
        const branch='M'+x+' '+y+' Q'+reach+' '+round(y-1.6)+' '+tip+' '+round(-100*end)
        if(j%4===0)ribs.push(branch)
        else if(sign<0||j%2)shadows.push(branch)
      }
    }
    line(group,ribs.join(''),.88)
    line(group,shadows.join(''),.47,{opacity:.79})
    line(group,'M'+edges[0].slice(2,-1).map(([x,y])=>[round(x*.88),y]).join('L'),.52)
  }
  plate('sage',20,t=>Math.pow(Math.max(0,Math.sin(t*Math.PI)),.58)*(.76+.49*t),27,52)
  plate('thyme',28,t=>Math.pow(Math.max(0,Math.sin(t*Math.PI)),.72)*(.65+.83*t),11,15)
  plate('needle',4.5,t=>Math.pow(Math.max(0,Math.sin(t*Math.PI)),.45),9,7)
  const floret=s('g',{id:'floret'},defs)
  for(let i=0;i<5;i++){
    s('path',{d:'M0 1 Q-10 -5 -5 -12 Q0 -17 5 -11 Q9 -4 0 1',fill:'var(--paper)',stroke:'currentColor','stroke-width':1.45,transform:'rotate('+(72*i)+')'},floret)
    line(floret,'M0 1L0 -9',.9,{transform:'rotate('+(72*i)+')'})
  }
  s('circle',{r:3.9,fill:'var(--accent)'},floret)
  const put=(parent,id,x,y,a,scale,squash=1)=>s('use',{href:'#'+id,transform:'translate('+round(x)+' '+round(y)+') rotate('+round(a)+') scale('+round(scale*squash*10)/10+' '+round(scale*10)/10+')'},parent)
  function twig(parent,x,y,a,length){
    const node=s('g',{transform:'translate('+x+' '+y+') rotate('+a+')'},parent)
    const d='M0 0 Q17 '+(-length*.47)+' 0 '+(-length)
    line(node,d,5.3);line(node,d,1.65,{stroke:'var(--paper)'})
    return node
  }
  function rosemary(parent){
    for(const [x,y,a,len] of [[-25,480,-25,248],[-24,473,29,307],[-42,545,7,471]]){
      const stalk=twig(parent,x,y,a,len)
      const n=Math.floor(len/17)
      for(let j=0;j<n;j++){
        const t=(j+1)/n,cy=-len*t,cx=34*(t-t*t)
        const reach=(.46+.33*Math.sin(Math.PI*t))*(.84+.13*Math.cos(j))
        for(const sign of [-1,1]){
          put(stalk,'needle',cx,cy,sign*(24+11*Math.cos(4*j+sign))+5,reach+.09*sign,1.42)
          if(j%3===0)put(stalk,'needle',cx,cy,sign*(51+6*Math.cos(j)),reach*.66,1.2)
        }
        if(j%4===3&&t>.49)put(stalk,'floret',cx+9*Math.sin(j),cy,12*j,.76)
      }
    }
  }
  function sage(parent){
    const main=twig(parent,-29,547,7,338)
    for(const sign of [-1,1]){
      for(let i=0;i<3;i++){
        const y=-78-80*i+(sign<0?22:-7),a=sign*(63-10*i)
        line(main,'M6 '+y+' q'+sign*22+' -8 '+sign*36+' -31',3.3)
        put(main,'sage',6+sign*36,y-31,a,1.54-.1*i+.11*sign,i===1?1.19:1)
      }
    }
    put(main,'sage',2,-316,-21,1.87,1.15)
    put(main,'sage',1,-274,22,1.24,.82)
  }
  function thyme(parent){
    const main=twig(parent,-43,538,13,426)
    for(const [x,y,a,len] of [[5,-68,-42,261],[7,-91,24,268],[9,-205,-28,173],[8,-232,17,163],[0,-269,-7,154]]){
      const stem=twig(main,x,y,a,len)
      for(let j=0;j<10;j++){
        const t=(j+1)/10,cx=34*(t-t*t),cy=-t*len
        for(const sign of [-1,1])put(stem,'thyme',cx,cy,sign*(45+16*Math.sin(j+sign)),.29+.12*Math.sin(Math.PI*t)+.06*sign)
      }
      for(let j=0;j<9;j++){
        const r=Math.sqrt(j)*8.5
        put(stem,'floret',r*Math.sin(j*2.4),-len-19+r*Math.cos(j*2.4),j*27,.64+.14*Math.sin(j))
      }
    }
  }
  const sprigs=[rosemary,sage,thyme].map((illustrate,i)=>{
    const label=String(p.names?.[i]||meta.defaults.names[i]),pair=String(p.pairings?.[i]||meta.defaults.pairings[i])
    const item=s('g',{class:'sprig',role:'button',tabindex:'0','aria-label':pair},svg)
    s('rect',{x:-190,y:-24,width:380,height:715,fill:'transparent'},item)
    const foliage=s('g',{class:'foliage'},item)
    illustrate(foliage)
    const text=(copy,className,size)=>s('text',{class:className,y:632,x:0,textLength:Math.min(354,copy.length*size),lengthAdjust:'spacingAndGlyphs'},item,copy)
    const plain=text(label,'word',24),active=text(pair,'word pair',18)
    line(item,'M-137 658H137',2,{class:'stem underline'})
    return {item,foliage,plain,active}
  })
  let picked=1,strengths=[0,1,0],portrait=false
  function pose(weights){
    strengths=weights
    sprigs.forEach(({item,foliage,plain,active},i)=>{
      const strength=weights[i],scale=.78+.22*strength
      const x=portrait?[240,620,285][i]:[202,600,991][i]
      const y=portrait?[36,291,671][i]:59
      item.setAttribute('transform','translate('+x+' '+y+')')
      item.setAttribute('aria-pressed',i===picked)
      foliage.setAttribute('transform','translate(0 535) rotate('+((i-1)*7*(1-strength))+') scale('+scale+') translate(0 -535)')
      foliage.setAttribute('opacity',.72+.28*strength)
      plain.setAttribute('opacity',Math.max(0,1-2*strength))
      active.setAttribute('opacity',Math.max(0,2*strength-1))
      active.setAttribute('transform','translate(0 '+(15*(1-strength))+')')
    })
  }
  api.resize((w,h)=>{
    portrait=w/h<.94
    svg.setAttribute('viewBox',portrait?'0 0 860 1365':'0 0 1200 780')
    pose(strengths)
  })
  function activate(index){
    const from=strengths
    picked=index
    api.tween(p.duration*.25,t=>pose(from.map((v,i)=>v+((i===index?1:0)-v)*t*t*(3-2*t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  for(const [i,{item}] of sprigs.entries()){
    api.on(item,'click',()=>activate(i))
    api.on(item,'keydown',e=>{
      const goal={ArrowLeft:(i+2)%3,ArrowUp:(i+2)%3,ArrowDown:(i+1)%3,ArrowRight:(i+1)%3,' ':i,Enter:i,Home:0,End:2}[e.key]
      if(goal==null)return
      e.preventDefault();activate(goal);sprigs[goal].item.focus({preventScroll:true})
    })
  }
  function seek(t){
    const q=t<.5?t*2:t*2-1,e=q*q*(3-2*q)
    picked=t<.25?1:t<.75?0:2
    pose(t<.5?[e,1-e,0]:[1-e,0,e])
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
