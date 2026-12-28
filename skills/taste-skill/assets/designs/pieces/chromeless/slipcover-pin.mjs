export const meta={
  id:'slipcover-pin',title:'Slipcover pin',kind:'component',
  tags:['corner pin','projective mapping','mockup','cover design'],
  use:'Fit flat cover art to a book in perspective. A pin snaps to the corresponding edge of the binding when it comes close.',
  interaction:'Pull a corner or move it with the arrows. Home fits that pin. Tap the cover or press Enter for the next design. Escape fits the full cover.',
  ratio:1.26,
  defaults:{paper:'#c4cbd0',ink:'#152c44',accent:'#faf4da',guide:'#00cfff',font:'Instrument Serif, Georgia, serif',images:['@prints/5','@prints/1','@prints/10'],titles:['Corvus','Passage','Herbaria'],duration:2100}
}
export function mount(root,p,api){
  api.css('.ground,.block,.binding,.marks,.page,.leaf{position:absolute;inset:0}.ground{background:linear-gradient(143deg,#f9f9ff58,transparent 58%,#24263821)}.block{inset:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100cqw,126.15cqh);aspect-ratio:820/650;user-select:none;container-type:inline-size}.binding,.marks{width:100%;height:100%;pointer-events:none}.leaf,.page{transform-origin:0 0;width:400px;height:500px;overflow:hidden}.page{cursor:pointer;background:var(--ink);border:0;padding:0;outline-offset:-6px;color:var(--accent)}.page img{width:100%;height:100%;object-fit:cover;display:block}.page:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#ffffff51,#ffffff04 1.1%,#080b1735 2%,#fff2 2.8%,transparent 4%,#f1f3fa0e 72%,#0002 100%);box-shadow:inset 0 0 0 1px #ffffff38,inset 0 -2px 1px #04122447}.leaf{background:linear-gradient(120deg,#ffffff24,#05051424),var(--ink);box-shadow:inset 0 0 1px 2px #fff3}.marks .pin{cursor:grab;outline:none;touch-action:none;pointer-events:all}.pin:focus-visible rect,.pin:hover rect{fill:var(--guide);stroke:var(--accent)}.pin:active{cursor:grabbing}')
  root.style.setProperty('--guide',p.guide)
  api.el('div',{class:'ground'},root)
  const block=api.el('div',{class:'block'},root)
  const svg=(tag,a,g,txt)=>api.svg(tag,a,g,txt)
  const book=svg('svg',{class:'binding',viewBox:'0 0 820 650','aria-hidden':true},block)
  const defs=svg('defs',{},book)
  const grad=(id,stops,x2='100%',y2='0%')=>{
    const g=svg('linearGradient',{id,x2,y2},defs)
    for(const [offset,c,v] of stops)svg('stop',{offset,'stop-color':c,'stop-opacity':v},g)
  }
  grad('sc-fold',[[0,'#000',.7],[.06,'#000',.2],[.12,'#fff',.06],[.55,'#000',.16],[.88,'#000',.28],[.98,'#fff',.18],[1,'#000',.2]])
  grad('sc-top',[[0,'#eff2f5',.84],[.8,'#90969c',.75],[1,'#524b44',.7]],'16%','100%')
  const pn=(d,fill,g=book,o=1)=>svg('path',{d,fill,opacity:o},g)
  const shadow=svg('filter',{id:'sc-shadow',x:'-50%',y:'-150%',width:'220%',height:'400%'},defs)
  svg('feGaussianBlur',{stdDeviation:14},shadow)
  pn('M165 552L270 618L779 553L694 505Z','#10202b',book,.52).setAttribute('filter','url(#sc-shadow)')
  pn('M164 548L267 609L717 545L590 500Z','#1d242f',book,.58)
  pn('M169 82L583 37L684 74L270 125Z',p.ink)
  pn('M178 83L581 40L671 74L270 120Z',p.accent)
  pn('M178 83L581 40L671 74L270 120Z','url(#sc-top)')
  for(let i=1;i<30;i++){
    const a=i/30
    pn('M'+(181+a*86)+' '+(83+a*36)+'l395 '+(-43-a*2)+'v.65Z',i%3?p.ink:p.accent,book,.4)
  }
  const side='M169 82Q174 82 179 85L270 125L269 608L165 549Z'
  pn(side,p.ink)
  pn(side,'url(#sc-fold)')
  const spine=svg('g',{transform:'matrix(-.008 1 -.99 -.48 223 122)',fill:p.accent},book)
  const title=svg('text',{x:14,y:16,'font-size':56,'letter-spacing':'-1.6'},spine)
  const seal=svg('g',{transform:'translate(215 529) skewY(29)'},book)
  for(let i=0;i<5;i++)pn('M0 12Q-15 -4 0 -22Q15 -4 0 12Z',p.accent,seal).setAttribute('transform','rotate('+(i*72)+') scale(.73)')
  const fit=[[270,125],[684,74],[683,545],[269,608]]
  const loose=[[246,141],[636,63],[674,521],[294,585]]
  // Project unit-square texture coordinates onto a convex quadrilateral.
  function project(el,[[x,y],[a,b],[c,d],[e,f]]){
    const u=a-c,v=e-c,w=b-d,z=f-d,r=x-a+c-e,s=y-b+d-f
    const det=u*z-v*w,l=(r*z-v*s)/det,m=(u*s-r*w)/det
    const mat=[(a-x+l*a)/400,(b-y+l*b)/400,0,l/400,(e-x+m*e)/500,(f-y+m*f)/500,0,m/500,0,0,1,0,x,y,0,1]
    const scale=block.clientWidth/820
    for(const i of [0,1,4,5,12,13])mat[i]*=scale
    el.style.transform='matrix3d('+mat.join(',')+')'
  }
  const leaf=api.el('div',{class:'leaf'},block)
  const art=api.el('button',{class:'page',type:'button','aria-label':'Next cover'},block)
  const picture=api.el('img',{alt:'',draggable:false},art)
  const ui=svg('svg',{class:'marks',viewBox:'0 0 820 650'},block)
  const border=svg('polygon',{fill:'none',stroke:p.guide,'stroke-width':1.4},ui)
  let marks,drag,index=0
  const pins=fit.map(([x,y],i)=>{
    const g=svg('g',{tabindex:0,class:'pin',role:'button','aria-label':['Upper left','Upper right','Lower right','Lower left'][i]+' cover corner. Arrows to position, Home to fit.'},ui)
    svg('circle',{r:30,fill:'transparent'},g)
    svg('rect',{x:-7,y:-7,width:14,height:14,fill:p.accent,stroke:p.guide,'stroke-width':2},g)
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();g.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,pt:marks[i]}
    })
    api.on(g,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      const k=820/ui.getBoundingClientRect().width
      const a=drag.pt[0]+(e.clientX-drag.x)*k,b=drag.pt[1]+(e.clientY-drag.y)*k
      set(i,Math.hypot(a-x,b-y)<13?fit[i]:[a,b])
    })
    api.on(g,'lostpointercapture',()=>drag=null)
    api.on(g,'keydown',e=>{
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key]
      if(e.key==='Home'||e.key===' '){e.preventDefault();api.stop();set(i,fit[i])}
      if(e.key==='Enter'){e.preventDefault();next()}
      if(!dir)return
      e.preventDefault();api.stop()
      set(i,marks[i].map((n,j)=>n+dir[j]*(e.shiftKey?1:6)))
    })
    return g
  })
  function set(i,pt){
    const v=pt.map((a,j)=>Math.max(28,fit[i][j]-98,Math.min(fit[i][j]+98,(j?624:790),a)))
    draw(marks.map((a,k)=>i===k?v:a))
  }
  function draw(points){
    marks=points
    project(art,marks)
    border.setAttribute('points',marks.map(a=>a.join(',')).join(' '))
    marks.forEach((v,i)=>pins[i].setAttribute('transform','translate('+v.join(' ')+')'))
  }
  function select(){
    const t=String(p.titles?.[index]||'').slice(0,35)
    title.textContent=t
    title.setAttribute('font-size',Math.min(56,480/Math.max(1,t.length)))
    picture.src=p.images[index]||''
    art.setAttribute('aria-label',(t?t+'. ':'')+(p.images.length>1?'Next cover':'Fit cover'))
  }
  function next(){
    index=(index+1)%Math.max(1,p.images.length)
    select()
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    if(p.images.length===1){const save=marks;api.tween(390,t=>blend(save,fit,1-(1-t)**3))}
    else api.tween(740,seek)
  }
  function blend(from,to,t){draw(from.map((v,i)=>v.map((a,j)=>a+(to[i][j]-a)*t)))}
  function seek(t){
    draw(loose.map((v,i)=>{
      const u=Math.min(1,Math.max(0,(t-i*.155)/.535))
      return v.map((a,j)=>a+(fit[i][j]-a)*(1-(1-u)**3*Math.cos(3.2*u)))
    }))
  }
  api.on(art,'click',next)
  api.on(block,'keydown',e=>{if(e.key==='Escape'){api.stop();draw(fit)}})
  select()
  api.resize(()=>{project(leaf,fit);draw(marks||loose)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
