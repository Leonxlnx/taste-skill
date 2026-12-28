export const meta={
  id:'sawtooth-rations',title:'Sawtooth rations',kind:'component',ratio:1.75,
  tags:['brand guidelines','colour proportion','typography','print'],
  use:'Set a three-colour allocation by moving two cutting lines. The numbers are percentages of the field before the type is printed.',
  interaction:'Pull a serrated edge to give one colour space from its neighbour. Tap to cut at a point or Tab between the two edges and adjust with arrows.',
  defaults:{paper:'#e1fd38',ink:'#151315',accent:'#ff4165',font:'Anton, Impact, sans-serif',shares:[49,29,22],teeth:7,duration:2600}
}
export function mount(root,p,api){
  api.css(`
    .print{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none}
    .print svg{display:block;width:100%;height:100%;pointer-events:none}
    .print text{font-family:var(--font);letter-spacing:-.028em;font-variant-numeric:tabular-nums}
    .blade{position:absolute;outline:none}
    .blade:focus-visible::after{content:'';position:absolute;inset:0;background:#fff2;outline:2px dashed white;outline-offset:-4px;box-shadow:inset 0 0 0 5px #0006}
    @container(max-aspect-ratio:1){.print{cursor:ns-resize;touch-action:auto}.blade{touch-action:pan-x}}
  `)
  const stage=api.el('div',{class:'print'},root)
  const art=api.svg('svg',{'aria-hidden':true},stage)
  const mid=api.svg('path',{fill:'var(--ink)'},art)
  const right=api.svg('path',{fill:'var(--accent)'},art)
  const colour=[p.paper,p.ink,p.accent]
  const pixel=api.el('canvas',{width:1,height:1}).getContext('2d',{willReadFrequently:true})
  const brightness=colour.map(c=>{
    pixel.fillStyle=c;pixel.fillRect(0,0,1,1)
    return pixel.getImageData(0,0,1,1).data.slice(0,3).reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*(v/255)**2.2,0)
  })
  const type=colour.map((c,i)=>{
    const dark=brightness.indexOf(Math.min(...brightness)),light=brightness.indexOf(Math.max(...brightness))
    const ink=brightness[i]>.19?(brightness[dark]<.1?colour[dark]:'#141414'):(brightness[light]>.6?colour[light]:'#fff')
    const group=api.svg('g',{fill:ink},art)
    const value=api.svg('text',{x:0,y:0,'font-size':100,textLength:99,lengthAdjust:'spacingAndGlyphs'},group)
    api.svg('text',{x:103,y:-54,'font-size':29},group,'%')
    return {group,value}
  })
  const edges=[0,1].map(i=>api.el('div',{class:'blade',role:'slider',tabindex:0,'aria-label':'Cut between '+colour[i]+' and '+colour[i+1]},stage))
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  const weight=[0,1,2].map(i=>Math.max(1,Number(p.shares?.[i])||meta.defaults.shares[i]))
  const total=weight.reduce((x,y)=>x+y)
  const a=clamp(Math.round(weight[0]*100/total),11,78)
  const initial=[a,clamp(100-Math.round(weight[2]*100/total),a+11,89)]
  const count=clamp(Math.round(Number(p.teeth)||7),3,18)
  let split=initial,w=1,h=1,long=1,across=1,tall=false,hold
  function render(next){
    split=next
    const [a,b]=next,limits=[0,a,b,100]
    const shares=[a,b-a,100-b]
    const amp=[Math.min(shares[0],shares[1])*.145,Math.min(shares[1],shares[2])*.145]
    // Starting at the midpoint of each tooth makes both signed areas cancel exactly.
    const point=(x,y)=>(tall?[y,x]:[x,y]).join(' ')
    const slice=(q,index)=>{
      let path='M'+point(q*long/100,0)
      for(let j=0;j<count;j++){
        for(const [dy,sign] of [[.25,1],[.75,-1]]){
          const x=(q+sign*amp[index])*long/100
          path+='L'+point(x,(j+dy)*across/count)
        }
      }
      return path+'L'+point(q*long/100,across)+'L'+point(long,across)+'L'+point(long,0)+'Z'
    }
    mid.setAttribute('d',slice(a,0));right.setAttribute('d',slice(b,1))
    type.forEach(({group,value},i)=>{
      const centre=(limits[i]+limits[i+1])*long/200,room=shares[i]*long/100
      const x=tall?w/2:centre,y=tall?centre:h/2
      const fw=tall?Math.min(w*.8,room*1.52):room*.71
      const fh=tall?room*.61:Math.min(h*.74,fw*1.83)
      value.textContent=shares[i]
      group.setAttribute('transform','translate('+(x-fw*.5)+' '+(y+fh*.49)+') scale('+fw/127+' '+fh/87+')')
    })
    edges.forEach((node,i)=>{
      const half=Math.max(amp[i],3.5)
      const offset=(split[i]-half)+'%',breadth=half*2+'%'
      Object.assign(node.style,{left:tall?'0':offset,top:tall?offset:'0',width:tall?'100%':breadth,height:tall?breadth:'100%'})
      node.setAttribute('aria-orientation',tall?'vertical':'horizontal')
      node.setAttribute('aria-valuemin',limits[i]+11)
      node.setAttribute('aria-valuemax',limits[i+2]-11)
      node.setAttribute('aria-valuenow',split[i])
      node.setAttribute('aria-valuetext',shares.join(', ')+' percent')
    })
  }
  api.resize((width,height)=>{
    w=Math.max(width,1);h=Math.max(height,1);tall=h>=w
    long=Math.max(w,h);across=Math.min(w,h)
    art.setAttribute('viewBox','0 0 '+w+' '+h)
    render(split)
  })
  function commit(i){
    const [a,b]=split,shares=[a,b-a,100-b]
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,shares,colors:colour.slice()},bubbles:true,composed:true}))
  }
  function cut(i,n){
    const [a,b]=split
    render(i?[a,clamp(Math.round(n),a+11,89)]:[clamp(Math.round(n),11,b-11),b])
  }
  function location(e){
    const box=stage.getBoundingClientRect()
    return 100*(tall?(e.clientY-box.top)/box.height:(e.clientX-box.left)/box.width)
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button||hold)return
    api.stop()
    const x=location(e)
    const i=Math.abs(split[1]-x)<Math.abs(split[0]-x)?1:0
    hold={id:e.pointerId,i,x,original:split,moved:false}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const dx=location(e)-hold.x
    if(Math.abs(dx)>.7)hold.moved=true
    if(hold.moved)cut(hold.i,hold.original[hold.i]+dx)
  })
  for(const name of ['pointercancel','lostpointercapture','pointerup'])api.on(stage,name,e=>{
    if(hold?.id!==e.pointerId)return
    const {i,moved,original,x}=hold
    hold=null
    if(name!=='pointerup'){render(original);return}
    if(!moved)api.tween(310,t=>{cut(i,original[i]+(x-original[i])*(1-(1-t)**3));if(t===1)commit(i)})
    else commit(i)
  })
  edges.forEach((node,i)=>api.on(node,'keydown',e=>{
    const v=split[i],k=e.shiftKey?5:1
    const value={Home:0,End:100,ArrowRight:v+k,ArrowLeft:v-k,ArrowDown:v+(tall?k:-k),ArrowUp:v+(tall?-k:k)}[e.key]
    if(value==null&&e.key!=='Escape')return
    e.preventDefault();api.stop()
    if(e.key==='Escape')render(initial)
    else cut(i,value)
    commit(i)
  }))
  function seek(t){
    const k=.5-.5*Math.cos(t*Math.PI),s=Math.sin(t*Math.PI)**2
    const a=initial[0]*(1-k)+22*k,b=initial[1]*(1-k)+52*k
    render([Math.round(a*(1-s)+28*s),Math.round(b*(1-s)+83*s)])
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
