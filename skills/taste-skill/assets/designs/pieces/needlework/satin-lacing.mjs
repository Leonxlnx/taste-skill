export const meta = {
  id:'satin-lacing', title:'Satin lacing', kind:'component',
  tags:['fashion','reveal','corset','ribbon'],
  use:'Lace a photograph into a pair of silk stays and pull them apart to reveal the whole frame.',
  interaction:'Pull either side outward or the ribbons down. Tap to toggle, or use the arrow keys.',
  ratio:1.42,
  defaults:{paper:'#30201c',ink:'#f7e3c9',accent:'#ecc57f',images:['@fashion/2'],alt:'Cap and glasses silhouetted against the setting sun',duration:2100}
}
export function mount(root,p,api) {
  api.css(`
    .stays,.stays img,.stays svg{position:absolute;inset:0;width:100%;height:100%;display:block}
    .stays{background:#300609;user-select:none;touch-action:pan-y;cursor:grab}
    .stays:active{cursor:grabbing}
    .stays:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}
    .stays img{object-fit:cover;object-position:48% 49%;pointer-events:none}
    .stays svg{pointer-events:none}
  `)
  const surface=api.el('div',{class:'stays',role:'slider',tabindex:0,'aria-label':'Open lacing, '+p.alt,'aria-valuemin':0,'aria-valuemax':100},root)
  const photo=api.el('img',{src:p.images?.[0],alt:p.alt,draggable:false},surface)
  const S=api.svg,svg=S('svg',{'aria-hidden':true},surface),defs=S('defs',{},svg)
  const set=(el,d)=>el.setAttribute('d',d)
  function gradient(id,colors,diagonal=false) {
    const grad=S('linearGradient',{id,x1:'0%',x2:'100%',y1:'0%',y2:diagonal?'100%':'0%'},defs)
    for(const [offset,c,o=1] of colors)S('stop',{offset,'stop-color':c,'stop-opacity':o},grad)
  }
  gradient('glints',[[0,'#2c1919'],[.11,'var(--accent)'],[.29,'#fffbea'],[.38,'var(--accent)'],[.56,'#5e3b2b'],[.7,'var(--accent)'],[.85,'#fffbd9'],[1,'#482416']],true)
  gradient('seal',[[0,'#000',.25],[.5,'#fff',.15],[.66,'#100000',.38],[.8,'#fff',.07],[1,'#000',.64]])
  gradient('slant',[[0,'#fff',.08],[.3,'#000',.08],[.59,'#000',.54],[.74,'#fff',.07],[1,'#000',.2]],true)
  gradient('ribbon',[[0,'#fff',.38],[.22,'#140007',.21],[.42,'#fff',.26],[.72,'#430307',.22],[.9,'#fff',.34],[1,'#400009',.29]])
  const weave=S('pattern',{id:'weave',patternUnits:'userSpaceOnUse',width:4,height:4,patternTransform:'rotate(34)'},defs)
  S('path',{d:'M0 0H4 M0 2H4',stroke:'#fff','stroke-opacity':.065,'stroke-width':.62},weave)
  S('path',{d:'M0 1H4 M0 3H4',stroke:'#000','stroke-opacity':.26,'stroke-width':.77},weave)
  const eyelet=S('g',{id:'eyelet'},defs)
  for(const [r,fill,y=0] of [[1.14,'#140607',.17],[1,'url(#glints)'],[.8,'#543322'],[.73,'url(#glints)'],[.55,'#1b080e']])S('circle',{r,cy:y,fill},eyelet)
  const ferrule=S('g',{id:'ferrule'},defs)
  S('rect',{x:-.55,y:0,width:1.1,height:3.2,rx:.24,fill:'url(#glints)'},ferrule)
  S('path',{d:'M-.5 .3H.5 M-.5 .52H.5 M-.5 2.92H.5',stroke:'#2d0e08','stroke-width':.09},ferrule)
  const panel=Array.from({length:2},()=>{
    const g=S('g',{},svg)
    const layers=['#090000','var(--paper)','url(#seal)','url(#slant)','url(#weave)'].map((fill,i)=>S('path',{fill,opacity:i===0?.45:1},g))
    const channels=[0,1,2].map(()=>['#100106','#fff','var(--ink)'].map((stroke,i)=>S('path',{stroke,opacity:[.58,.22,.59][i],fill:'none'},g)))
    const rings=Array.from({length:5},()=>S('use',{href:'#eyelet'},g))
    return {g,layers,channels,rings}
  })
  function ribbon() {
    const g=S('g',{},svg)
    const bands=['#160109','#6e4140','var(--ink)','url(#ribbon)','#fff'].map((stroke,i)=>S('path',{stroke,fill:'none',opacity:[.5,1,1,1,.6][i],'stroke-linecap':'round'},g))
    return (d,u)=>{
      g.style.display=d?'':'none'
      if(!d)return
      bands.forEach((b,i)=>{
        set(b,d);b.setAttribute('stroke-width',u*[1.23,1.08,1,.93,.1][i])
        b.setAttribute('transform','translate(0 '+(u*[.29,.07,0,0,-.31][i])+')')
      })
    }
  }
  const laces=Array.from({length:4},()=>[ribbon(),ribbon()]),ends=[ribbon(),ribbon()]
  const tips=[0,1].map(()=>S('use',{href:'#ferrule'},svg))
  let w=1,h=1,v=0,grab=null
  const clamp=x=>Math.min(1,Math.max(0,x))
  function draw(value) {
    v=clamp(value)
    const u=Math.min(w*.014,h*.019),margin=Math.min(w*.035,h*.049)
    const gap=y=>Math.min(w*.46,w*(.042+.333*(1-y)**1.56+.025*(1-y)+v*(.34-.275*(1-y)**2)))
    const edge=y=>w*.5-gap(y)
    const ys=Array.from({length:5},(_,i)=>.663+.071*i)
    const rim=(y,side)=>(side? w-edge(y)+margin:edge(y)-margin)
    const point=(i,s)=>[rim(ys[i],s),ys[i]*h]
    photo.style.transform='scale('+(1+.11*(1-v))+')'
    panel.forEach(({g,layers,channels,rings},side)=>{
      if(side)g.setAttribute('transform','translate('+w+' 0) scale(-1 1)')
      function cut(offset) {
        let d=''
        for(let i=0;i<=42;i++) {
          const y=i/42
          d+=(i?'L':'M')+(edge(y)-offset)+' '+y*h
        }
        return d
      }
      layers.forEach((l,i)=>set(l,cut(i?0:-u*.68)+'H-1V0Z'))
      channels.forEach((group,j)=>group.forEach((n,i)=>{
        const offset=[.43,4.2,8][j]*u
        set(n,cut(offset+[0,.24,.63][i]*u))
        n.setAttribute('stroke-width',u*[.43,.2,.11][i])
        if(i===2)n.setAttribute('stroke-dasharray',.55*u+' '+.42*u)
      }))
      rings.forEach((ring,i)=>ring.setAttribute('transform','translate('+point(i,0)+') scale('+1.3*u+')'))
    })
    for(let i=0;i<4;i++) {
      const shown=clamp(1+i-v*4.38)
      for(let side=0;side<2;side++) {
        const [x,y]=point(i+1,side),[X,Y]=point(i,1-side)
        const a=x+(X-x)*shown,b=y+(Y-y)*shown
        laces[i][side](shown?'M'+x+' '+y+'Q'+[(a+x)/2,(b+y)/2+u*(.65+Math.sin(shown*Math.PI)*4)]+' '+[a,b]:'',u)
      }
    }
    const pull=Math.min(4,4.38*v),start=Math.floor(pull),k=pull-start
    for(let j=0;j<2;j++) {
      const side=(start+j)%2,[x,y]=point(start,side),[X,Y]=point(Math.min(4,start+1),1-side)
      const arc=Math.sin(k*Math.PI),s=(side?-1:1)*Math.cos(k*Math.PI)
      const ox=x+(X-x)*k,oy=y+(Y-y)*k
      const ax=ox-s*u*(4.4+.9*Math.sin(v*10+j))
      const ay=oy+u*(9.6+j*1.35-4.9*v-4*v*v)+arc*(j?2.7:1.3)*u
      const d='M'+[ox,oy]+' C'+[ox-s*4*u,oy-3*u]+' '+[ax+s*1.7*u,ay-u*5]+' '+[ax,ay]
      ends[j](d,1.05*u)
      tips[j].setAttribute('transform','translate('+[ax,ay]+') rotate('+(s*18)+') scale('+u+')')
    }
    surface.setAttribute('aria-valuenow',Math.round(100*v))
  }
  api.resize((W,H)=>{w=W||1;h=H||1;draw(v)})
  function go(to) {
    const from=v
    to=clamp(to)
    api.tween(210+Math.abs(to-from)*p.duration*.59,t=>draw(from+(to-from)*(1-Math.cos(t*Math.PI))*.5))
  }
  api.on(surface,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop()
    grab={x:e.clientX,y:e.clientY,v,dir:e.clientX<surface.getBoundingClientRect().left+w/2?-1:1}
    surface.setPointerCapture(e.pointerId)
  })
  api.on(surface,'pointermove',e=>{
    if(!grab||!surface.hasPointerCapture(e.pointerId))return
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    if(Math.hypot(dx,dy)>4)grab.moved=true
    if(grab.moved)draw(grab.v+(Math.abs(dy)>Math.abs(dx)?dy/(.31*h):dx*grab.dir/(.36*w)))
  })
  api.on(surface,'pointerup',()=>{if(grab&&!grab.moved)go(v>.5?0:1);grab=null})
  api.on(surface,'lostpointercapture',()=>grab=null)
  api.on(surface,'keydown',e=>{
    const values={Home:0,End:1,ArrowRight:v+.1,ArrowDown:v+.1,ArrowLeft:v-.1,ArrowUp:v-.1,' ':v>.5?0:1,Enter:v>.5?0:1}
    if(Object.hasOwn(values,e.key)){e.preventDefault();go(values[e.key])}
  })
  const seek=t=>draw((1-Math.cos(Math.PI*t))*.5)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
