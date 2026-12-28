export const meta={
  id:'offshoot-pond-and-petals',title:'Offshoot · A pond and a bouquet',kind:'layout',brand:'Offshoot',role:'story',
  parts:['wild-pea-seam'],ratio:1.6,
  tags:['botanical','Monet','painting','printmaking','magnifier'],
  use:'Bring two paintings by Claude Monet to the relief table to study the space between leaves.',
  interaction:'Move the flower over either painting by touch, click or arrow key. Choose the companion picture to compare the two compositions.',
  defaults:{
    paper:'#d6fe8a',ink:'#102c20',accent:'#55e038',font:'Unbounded, Arial, sans-serif',
    images:['@art/2','@art/8'],artist:'Claude Monet',zoom:2.55,
    works:[
      ['Water Lilies (Agapanthus)','c. 1915–26','Monet leaves the middle of the pond almost empty. At the relief table, try spacing your leaves this far apart. Let the paper stand in for water.','See the bouquet'],
      ['Spring Flowers','1864','More than fifty years earlier, Monet crowded the flowers together. Look for the little patch of blue tucked between the pink and white blooms.','Back to the pond']
    ],
    duration:1820
  }
}

export function mount(root,p,api){
  const {el,svg}=api
  api.css(`
    .room{position:relative;width:100%;height:100%;--ledge:24%;background:var(--paper)}
    .wall{position:absolute;inset:0 0 var(--ledge);background:var(--ink)}
    .art{position:relative;display:block;width:100%;height:100%;cursor:crosshair;touch-action:pan-y;user-select:none;overflow:hidden}
    .art:focus-visible{outline:3px solid var(--paper);outline-offset:-7px}
    .art img{position:absolute;display:block;max-width:none;pointer-events:none;user-select:none}
    .glass{position:absolute;pointer-events:none;transform:translate(-50%,-50%);filter:drop-shadow(.6cqmin 1.1cqmin .63cqmin #12211b63)}
    .glass>*{position:absolute;inset:0;width:100%;height:100%}
    .stem{overflow:visible}
    .outer{background:var(--ink);clip-path:var(--bloom)}
    .middle{background:var(--paper);clip-path:var(--bloom);transform:scale(.977)}
    .detail{clip-path:var(--bloom);left:3.1%;top:3.1%;width:93.8%;height:93.8%;overflow:hidden}
    .caption{position:absolute;bottom:0;left:0;width:100%;height:var(--ledge);color:var(--ink);font-family:'DM Sans',Arial,sans-serif}
    .name{display:block;width:68%;height:min(9cqw,14.4cqh);position:absolute;left:2.9%;bottom:calc(100% - 1.55cqh);
      font-family:var(--font);font-weight:730;letter-spacing:-.06em;overflow:visible;pointer-events:none}
    .words{position:absolute;inset:3.55cqh 4% 2.4cqh;display:grid;grid-template-columns:24% 1fr 20%;
      gap:3.6cqw;align-items:center;overflow:auto;scrollbar-width:thin}
    .record,.description{overflow-wrap:anywhere}
    .work{display:block;font-weight:690;font-size:clamp(18px,min(2.4cqw,4.55cqh),56px);line-height:1.02;letter-spacing:-.057em;text-wrap:balance}
    .date{display:block;font-size:clamp(14px,min(1.48cqw,2.7cqh),32px);font-weight:530;letter-spacing:-.027em;margin-top:.32em}
    .description{margin:0;font-size:clamp(15px,min(1.67cqw,3.05cqh),44px);line-height:1.24;letter-spacing:-.025em;font-weight:480;text-wrap:pretty}
    .jump{cursor:pointer;appearance:none;background:none;border:0;display:grid;grid-template-columns:1fr auto;align-items:center;padding:0;
      line-height:1.03;gap:.45em;font-size:clamp(18px,min(2.02cqw,3.66cqh),46px);font-weight:690;text-align:end;letter-spacing:-.05em;min-height:44px}
    .jump span{overflow-wrap:anywhere;text-wrap:balance}
    .jump svg{width:1.84em;height:auto;transition:transform 240ms ease-out}
    .jump:hover svg{transform:translateX(.14em)}
    .jump:hover span{text-decoration:underline;text-underline-offset:.14em;text-decoration-thickness:.07em}
    .jump:focus-visible{outline-offset:-2px}
    @container(max-aspect-ratio: 11/10){
      .room{--ledge:32%}
      .name{width:91%;height:min(13cqw,10cqh);bottom:calc(100% - 1.15cqh);left:3.3%}
      .words{inset:2.5cqh 5.4% 1.8cqh;grid-template-columns:1fr 2fr;gap:1.5cqh 4.5cqw}
      .description{font-size:clamp(15px,min(2.7cqw,2.85cqh),30px);grid-row:span 2}
      .work,.jump{font-size:clamp(17px,min(3.1cqw,3.45cqh),36px)}
      .jump{text-align:left;justify-self:start}
      .date{font-size:clamp(14px,min(2.6cqw,2.8cqh),28px)}
    }
    @container(max-aspect-ratio: 4/5){
      .room{--ledge:38.5%}
      .name{width:94%;height:min(13.45cqw,9cqh);left:3%}
      .words{display:flex;flex-direction:column;justify-content:space-evenly;justify-content:safe space-evenly;gap:1cqh;align-items:stretch}
      .record{display:flex;flex-wrap:wrap;align-items:baseline;gap:.28em .8em;justify-content:space-between}
      .work{font-size:clamp(18px,min(5.85cqw,3.95cqh),34px)}
      .date{margin:0;font-size:clamp(14px,min(4.2cqw,2.85cqh),26px)}
      .description{font-size:clamp(15px,min(4.65cqw,2.94cqh),27px)}
      .jump{display:flex;align-items:center;font-size:clamp(17px,min(5.3cqw,3.55cqh),32px);justify-content:flex-end}
    }
    @container(min-aspect-ratio: 11/10) and (max-height:490px){
      .room{--ledge:29%}.words{inset:3cqh 4% 2cqh;gap:2.4cqw}.work,.jump{font-size:16px}.date,.description{font-size:13px}
    }
  `)
  const data=meta.defaults.works.map((defaults,j)=>defaults.map((d,i)=>String(p.works?.[j]?.[i]??d)))
  const room=el('div',{class:'room'},root)
  const wall=el('div',{class:'wall'},room)
  const petal=Array.from({length:288},(_,i)=>{
    const a=2*Math.PI*i/288
    const radius=49.95*(.73+.27*(.5+.5*Math.cos(a*6+.86))**.45)
    return (50+radius*Math.cos(a)).toFixed(2)+'% '+(50+radius*Math.sin(a)).toFixed(2)+'%'
  })
  room.style.setProperty('--bloom','polygon('+petal.join(',')+')')
  const zoom=Math.max(1.2,Math.min(4,Number(p.zoom)||2.55))
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  const images=Array.isArray(p.images)?p.images:[]
  const starts=[[.584,.286],[.764,.541]]
  const W=()=>wall.clientWidth||1,H=()=>wall.clientHeight||1
  function picture(i){
    const src=images[i%images.length]||null
    const page=el('div',{class:'art',tabindex:0,role:'group','aria-label':p.artist+', '+data[i][0]+', '+data[i][1]+'. Move the magnifying flower with the arrow keys. Home resets the view.'})
    const img=el('img',{src,alt:'',draggable:false},page)
    const glass=el('div',{class:'glass','aria-hidden':true},page)
    const stem=svg('svg',{class:'stem',viewBox:'0 0 100 100'},glass)
    const support=svg('g',{transform:i?'translate(100 0) scale(-1 1)':null},stem)
    const line='M72 73C116 88 90 125 142 122'
    for(const [color,width] of [[p.ink,5.2],[p.paper,3.55]])svg('path',{d:line,fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round'},support)
    svg('path',{d:'M100 104Q100 76 129 80Q131 104 100 104ZM117 118Q91 115 87 134Q111 141 117 118Z',fill:p.accent,stroke:p.ink,'stroke-width':1},support)
    svg('path',{d:'M100 104L124 84M111 95L112 87M116 91L123 91M117 118L91 132M101 127L101 121M106 124L111 126',fill:'none',stroke:p.ink,'stroke-width':.85},support)
    el('div',{class:'outer'},glass)
    el('div',{class:'middle'},glass)
    const detail=el('div',{class:'detail'},glass)
    const loupe=el('img',{src,draggable:false,alt:''},detail)
    let [u,v]=starts[i],width=1,height=1,d=1,x0=0,y0=0
    function position(x,y){
      const mx=d*.469/(width*zoom),my=d*.469/(height*zoom)
      u=clamp(x,mx,1-mx);v=clamp(y,my,1-my)
      const cx=u*width,cy=v*height
      glass.style.left=cx+'px';glass.style.top=cy+'px'
      loupe.style.left=(d*.469+(x0-cx)*zoom)+'px'
      loupe.style.top=(d*.469+(y0-cy)*zoom)+'px'
    }
    function size(){
      width=W();height=H()
      const a=img.naturalWidth&&img.naturalHeight?img.naturalWidth/img.naturalHeight:i?.76125:2.15
      const w=Math.max(width,height*a),h=w/a
      x0=(width-w)*.5
      y0=(height-h)*(i?.645:0)
      d=Math.min(width*.556,height*.548)
      Object.assign(glass.style,{width:d+'px',height:d+'px'})
      Object.assign(img.style,{left:x0+'px',top:y0+'px',width:w+'px',height:h+'px'})
      Object.assign(loupe.style,{width:w*zoom+'px',height:h*zoom+'px'})
      position(u,v)
    }
    api.on(img,'load',size)
    function locate(e){
      const box=wall.getBoundingClientRect()
      position((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
    }
    api.on(page,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      page.setPointerCapture(e.pointerId)
      locate(e)
    })
    api.on(page,'pointermove',e=>{if(page.hasPointerCapture(e.pointerId))locate(e)})
    api.on(page,'keydown',e=>{
      if(e.key==='Home'||e.key==='Escape'){e.preventDefault();position(...starts[i]);return}
      const step=e.shiftKey?.14:.042
      const vector={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key]
      if(vector){e.preventDefault();position(u+vector[0],v+vector[1])}
    })
    return {page,size,position}
  }
  const pages=[picture(0),picture(1)]
  const seam=api.transition('wild-pea-seam',wall,pages[0].page,pages[1].page,{
    paper:p.paper,ink:p.ink,accent:'#f7abc4',leaf:p.accent
  })
  api.resize(()=>pages.forEach(page=>page.size()))
  const foot=el('div',{class:'caption'},room)
  const letters=svg('svg',{class:'name',viewBox:'0 0 920 124',preserveAspectRatio:'none',role:'img','aria-label':p.artist},foot)
  svg('text',{x:18,y:117,'font-size':131,'paint-order':'stroke fill',fill:p.ink,stroke:p.paper,'stroke-width':29,
    'stroke-linejoin':'round',textLength:884,lengthAdjust:'spacingAndGlyphs'},letters,p.artist)
  const words=el('div',{class:'words'},foot)
  const record=el('div',{class:'record','aria-live':'polite'},words)
  const work=el('strong',{class:'work'},record),when=el('span',{class:'date'},record)
  const story=el('p',{class:'description'},words)
  const jump=el('button',{class:'jump',type:'button'},words)
  const text=el('span',{},jump)
  const arrow=svg('svg',{viewBox:'0 0 64 40',fill:'none','aria-hidden':'true'},jump)
  svg('path',{d:'M1 20H59M40 2L59 20 40 38',stroke:'currentColor','stroke-width':5.4},arrow)
  let current=-1,t=0
  function render(value){
    t=clamp(value,0,1)
    seam.seek(t)
    const index=Number(t>.665)
    if(current!==index){
      current=index
      const [title,date,note,cta]=data[index]
      work.textContent=title;when.textContent=date;story.textContent=note;text.textContent=cta
      arrow.style.rotate=index?'180deg':'0deg'
      jump.style.direction=index?'rtl':'ltr'
      text.dir='ltr'
    }
    const a=clamp(1-Math.abs(t-.665)/.125,0,1)
    words.style.opacity=String(1-.84*a)
    letters.style.transform='translateY('+(.073*Math.sin(Math.PI*t)*100)+'%)'
  }
  function change(index,notify){
    const start=t
    api.tween(p.duration*Math.abs(index-start),f=>{
      render(f===1?index:start+f*(index-start))
      if(f===1&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    })
  }
  api.on(jump,'click',()=>change(1-current,true))
  render(0)
  return {seek:render,play:()=>change(1-current,false)}
}
