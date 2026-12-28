export const meta={
  id:'satin-divide',title:'Satin divide',kind:'component',ratio:1.55,
  tags:['editorial','portrait','fashion','curtain'],
  use:'Cut between portrait studies through curved seams in a continuous photographic drape.',
  interaction:'Grab a seam near the top or hem to change the bend. Pull across, tap the neighboring look, or use the arrow keys.',
  defaults:{paper:'#391019',ink:'#160e0f',accent:'#f3edea',images:['@fashion/0','@fashion/4','@fashion/5','@fashion/1','@fashion/7','@fashion/9','@fashion/2','@fashion/6'],duration:1380}
}

export function mount(root,p,api){
  const files=p.images.filter(Boolean),n=files.length,mod=q=>(q%n+n)%n
  api.css(`
    .cloth{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom}
    .cloth:active{cursor:grabbing}.cloth:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
    .fabric,.fabric svg,.print{position:absolute;inset:0;width:100%;height:100%}
    .fabric{pointer-events:none;filter:drop-shadow(.6cqmin 0 1.65cqmin #16030680)}
    .fabric svg{pointer-events:none}
    .print{pointer-events:auto;overflow:hidden;background:var(--ink)}
    .print img{position:absolute;top:-3%;width:100%;height:106%;display:block;object-fit:cover;pointer-events:none}
    .print:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(112deg,transparent 11%,#fff1 23%,transparent 42%,#0001 63%,transparent 84%)}
  `)
  const stage=api.el('div',{class:'cloth',role:'slider',tabindex:'0','aria-label':'Editorial portraits',
    'aria-valuemin':1,'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const lengths=Array.from({length:5},(_,i)=>{
    const sheet=api.el('div',{class:'fabric'},stage)
    sheet.style.zIndex=String(5-i)
    const panel=api.el('div',{class:'print'},sheet)
    const photo=api.el('img',{alt:'',draggable:false},panel)
    const edge=api.svg('svg',{'aria-hidden':true,viewBox:'0 0 1000 1000',preserveAspectRatio:'none'},sheet)
    const glint=api.svg('path',{fill:'none',stroke:'var(--accent)','stroke-width':'1.4',opacity:.43},edge)
    const seam=api.svg('path',{fill:'none',stroke:'var(--ink)','stroke-width':'13',opacity:.13},edge)
    return {sheet,panel,photo,seam,glint}
  })
  let w=1,h=1,pos=0,load=0,height=.5,held=null,picked=0
  function cut(q,tension=0,yGrab=.5){
    pos=q;load=tension;height=yGrab
    if(!n)return
    const front=Math.floor(q),u=q-front
    const spacing=Math.max(.405,Math.min(.648,.744*h/w))
    const offset=-.04+.045*Math.sin(u*Math.PI*2)
    function edge(distance,y){
      const curve=.073*Math.sin(5.2*y+.24)+.038*(y-.5)
      const pull=tension*.11*Math.exp(-((y-yGrab)**2)/.088)
      return .5+distance*spacing+offset+curve+.032*Math.sin(4.5*y+distance*2.7)-pull
    }
    for(let i=0;i<lengths.length;i++){
      const index=mod(front+i-2),d=i-2-u
      const {sheet,panel,photo,seam,glint}=lengths[i]
      if(n===1&&i!==2){sheet.hidden=true;continue}
      panel.dataset.step=i-2
      if(photo.dataset.index!==String(index)){photo.dataset.index=index;photo.src=files[index]}
      const x=.5+d*spacing+offset
      const margin=spacing*.5+.26
      if(n>1&&(x+margin<=0||x-margin>=1)){sheet.hidden=true;continue}
      sheet.hidden=false
      const focused=Math.max(0,1-Math.abs(d))
      const size=n===1?1:Math.max(spacing+.38,.82)-.1*focused
      photo.style.width=size*100+'%'
      photo.style.left=n===1?'0%':(x-size*.5-.135*d)*100+'%'
      photo.style.objectPosition='50% 35%'
      photo.style.filter=`brightness(${.85+.15*focused})`
      if(n===1)continue
      const a=[],b=[],line=[]
      for(let j=0;j<=32;j++){
        const f=j/32,left=edge(d-.5,f),right=edge(d+.5,f)
        a.push(`${left*100-.18}% ${f*100}%`)
        b.unshift(`${right*100}% ${f*100}%`)
        line.push(`${j===0?'M':'L'}${right*1000} ${f*1000}`)
      }
      panel.style.clipPath=`polygon(${[...a,...b].join(',')})`
      glint.setAttribute('d',line.join(' '))
      seam.setAttribute('d',line.join(' '))
      seam.setAttribute('transform','translate(-7 0)')
    }
  }
  api.resize((a,b)=>{w=Math.max(1,a);h=Math.max(1,b);cut(pos,load,height)})
  function select(q){
    const index=mod(q)
    if(index===picked)return
    picked=index
    stage.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function sweep(to,ms){
    if(n<2)return
    const from=pos,pull=load,top=height
    api.tween(ms,t=>{
      const s=1-(1-t)**3*(1+3*t)
      cut(from+(to-from)*s,pull*(1-t)**2+Math.sign(to-from)*.86*Math.sin(2*Math.PI*t)*(1-t),
        top+(1-top)*t)
      if(t===1)select(to)
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||n<2)return
    api.stop()
    held={id:e.pointerId,x:e.clientX,top:stage.getBoundingClientRect().top,at:pos,
      panel:Number(e.target.dataset.step)||1,span:w*.48}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(held?.id!==e.pointerId||api.reduced)return
    const d=(held.x-e.clientX)/held.span
    cut(held.at+d,.87*Math.sin(d*Math.PI),(e.clientY-held.top)/h)
  })
  function end(e){
    if(held?.id!==e.pointerId)return
    const g=held;held=null
    const d=(g.x-e.clientX)/g.span
    const goal=e.type!=='pointerup'?Math.round(pos):Math.abs(d*g.span)<5?Math.floor(g.at)+g.panel:
      Math.round(g.at+d+.18*Math.sign(d))
    sweep(goal,p.duration*(Math.abs(d*g.span)<5?.8:.52))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const change={ArrowRight:1,ArrowUp:1,Enter:1,' ':1,ArrowLeft:-1,ArrowDown:-1,
      Home:-mod(Math.round(pos)),End:n-1-mod(Math.round(pos))}[e.key]
    if(typeof change!=='number'||n<2)return
    e.preventDefault();held=null;sweep(Math.round(pos)+change,p.duration*.7)
  })
  return {seek(t){held=null;if(n>1){cut(t*t*(3-2*t),Math.sin(t*2*Math.PI),t);if(t===0||t===1)select(t)}},
    play(){held=null;sweep(Math.round(pos)+1,p.duration)}}
}
