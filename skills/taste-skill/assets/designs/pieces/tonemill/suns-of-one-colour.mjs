export const meta={
  id:'suns-of-one-colour',title:'Suns of one colour',kind:'component',ratio:1.55,
  tags:['simultaneous contrast','optical illusion','seascape','palette'],
  use:'Compare the same spot colour against two grounds. Join the two suns to prove they share a single fill.',
  interaction:'Pull either sun towards the other or tap to join and part them. Arrow keys move the pair. Enter changes the view.',
  defaults:{paper:'#ffe6ad',ink:'#261657',accent:'#ff4938',ripples:19,duration:2600}
}
export function mount(root,p,api){
  api.css(`
    .tide{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-5px}
    .tide:focus-visible{outline:3px solid var(--accent)}
    .tide svg{display:block;width:100%;height:100%;pointer-events:none}
  `)
  const stage=api.el('div',{class:'tide',role:'slider',tabindex:0,'aria-label':'Overlap of the two suns, both '+p.accent,'aria-valuemin':0,'aria-valuemax':100},root)
  const svg=api.svg('svg',{'aria-hidden':true},stage)
  const ground=api.svg('path',{fill:'var(--ink)'},svg)
  const sun=api.svg('path',{fill:'var(--accent)'},svg)
  const flecks=api.svg('path',{fill:'var(--accent)'},svg)
  const count=Math.max(7,Math.min(42,Math.round(Number(p.ripples)||19)))
  let w=1,h=1,y=1,r=1,travel=1,join=0,grab
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=t=>.5-.5*Math.cos(t*Math.PI)
  function draw(value){
    join=clamp(value)
    const gap=travel*(1-join),mid=w/2
    const radius=r*(1+.11*join)
    const cy=y-radius*(.58+.21*join)
    // The pair of circular segments and their reflections are each a single nonzero path.
    const half=Math.sqrt(Math.max(0,radius**2-(cy-y)**2))
    let body='',light=''
    for(const dir of [-1,1]){
      const x=mid+dir*gap
      body+='M'+(x-half)+' '+y+'A'+radius+' '+radius+' 0 1 1 '+(x+half)+' '+y+'Z'
      for(let i=0;i<count;i++){
        const a=i/count,b=(i+1)/count
        const l=y+(h-y)*(a*.45+a*a*.55),k=y+(h-y)*(b*.45+b*b*.55)
        const height=(k-l)*(.89-.755*a)
        const wave=.29*Math.sin(i*3.4+join*6)+.14*Math.sin(i*1.41-join*8)
        const dx=radius*(.07+a*.5)*wave
        const breadth=half*(1-.38*a+.12*Math.sin(i*4.05+join*7))*(1+.7*a)
        const left=x+dx-breadth,right=x+dx+breadth
        light+='M'+left+' '+(k-height)+'H'+right+'v'+height+'H'+left+'Z'
        if(i>2&&i%3!==0){
          const glint=radius*(.085+.15*Math.sin(i*2.7)**2)
          const flank=i%2 ? right+glint*.53 : left-glint*1.6
          light+='M'+flank+' '+(k-height)+'h'+glint+'v'+height+'h-'+glint+'Z'
        }
      }
    }
    sun.setAttribute('d',body)
    flecks.setAttribute('d',light)
    stage.setAttribute('aria-valuenow',Math.round(join*100))
    stage.setAttribute('aria-valuetext',join===1?'Joined':join===0?'Apart':Math.round(join*100)+' percent joined')
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    y=h*(.55+.05*Math.min(1,w/h))
    r=Math.min(w*.181,h*.253)
    travel=w*.25
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    ground.setAttribute('d','M'+w/2+' 0H'+w+'V'+y+'H0V'+h+'H'+w/2+'Z')
    draw(join)
  })
  function commit(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(join*100),join,color:p.accent},bubbles:true,composed:true}))
  }
  function toggle(){
    const a=join,b=a<.5?1:0
    api.tween(Math.min(900,p.duration*.36),t=>{draw(a+(b-a)*ease(t));if(t===1)commit()})
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button||grab)return
    api.stop()
    const box=stage.getBoundingClientRect()
    grab={id:e.pointerId,x:e.clientX,sign:e.clientX<box.left+box.width/2?1:-1,start:join,scale:box.width/4,moved:false}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const d=e.clientX-grab.x
    if(Math.abs(d)>3)grab.moved=true
    if(grab.moved)draw(grab.start+d*grab.sign/grab.scale)
  })
  function end(e){
    if(grab?.id!==e.pointerId)return
    const {moved,start}=grab
    grab=null
    if(e.type!=='pointerup')draw(start)
    else if(moved)commit()
    else toggle()
  }
  for(const name of ['pointerup','lostpointercapture','pointercancel'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();toggle();return}
    const step=e.shiftKey?.01:.05
    const value={ArrowLeft:join-step,ArrowRight:join+step,ArrowDown:join-step,ArrowUp:join+step,Home:0,End:1}[e.key]
    if(value==null)return
    e.preventDefault();api.stop();draw(value);commit()
  })
  function seek(t){draw(ease(Math.min(1,t/.84)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
