export const meta={
  id:'corps-in-motion',title:'Corps in motion',kind:'component',ratio:1.55,
  tags:['ballet','blocking','choreography','performance'],
  use:'Read a rehearsal score as a sequence of overhead floor patterns. Each named cue holds an ordered set of normalized stage positions.',
  interaction:'Choose a formation to move the ensemble, or touch the stage to advance a cue. Arrow keys move between cues.',
  defaults:{paper:'#a71d39',ink:'#ffddc6',accent:'#ffd056',font:'Instrument Serif, Georgia, serif',duration:7900,
    cues:[
      {name:'Line',marks:[[.1,.47],[.23,.47],[.37,.47],[.5,.47],[.64,.47],[.77,.47],[.9,.47]]},
      {name:'Chevron',marks:[[.1,.22],[.23,.4],[.37,.58],[.5,.76],[.64,.58],[.77,.4],[.9,.22]]},
      {name:'Circle',marks:[[.5,.13],[.79,.27],[.86,.58],[.66,.84],[.34,.84],[.14,.58],[.21,.27]]},
      {name:'Diagonal',marks:[[.13,.77],[.32,.73],[.39,.54],[.5,.4],[.67,.43],[.75,.26],[.9,.14]]}]}
}
export function mount(root,p,api){
  const cues=p.cues?.length?p.cues:meta.defaults.cues,n=cues.length
  const stage=api.el('div',{class:'house'},root)
  const score=api.el('div',{class:'score',role:'group','aria-label':'Choreography cues'},stage)
  const floor=api.svg('svg',{class:'floor','aria-hidden':true},stage)
  api.css(`
  .house,.floor{position:absolute;inset:0;width:100%;height:100%}
  .house{background:radial-gradient(ellipse at 68% 47%,#ff7b6c33 0%,transparent 63%);isolation:isolate}
  .score{position:absolute;z-index:1;left:5%;top:12%;height:76%;width:29%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
  button{position:relative;padding:.07em 0;line-height:1;border:0;background:none;cursor:pointer;font-size:min(6.6cqw,11cqh);letter-spacing:-.032em;opacity:.63;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  button[aria-pressed=true]{color:var(--accent);opacity:1}button:hover,button:focus-visible{opacity:1}
  .floor{cursor:pointer}
  @container(aspect-ratio < 1){.score{top:73%;width:90%;height:23%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;justify-items:center}button{font-size:min(10.2cqw,6.8cqh)}}
  `)
  const buttons=cues.map((cue,i)=>{
    const b=api.el('button',{type:'button'},score,cue.name)
    api.on(b,'click',()=>travel(i))
    api.on(b,'keydown',e=>{
      const to={ArrowLeft:(i+n-1)%n,ArrowUp:(i+n-1)%n,ArrowRight:(i+1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1}[e.key]
      if(to!=null){e.preventDefault();buttons[to].focus({preventScroll:true});travel(to)}
    })
    return b
  })
  const paths=api.svg('g',{},floor),company=api.svg('g',{},floor)
  const count=Math.max(1,...cues.map(c=>c.marks?.length||0))
  const {sin,cos,PI}=Math,tau=2*PI
  const cast=Array.from({length:count},(_,i)=>{
    const tint=i===Math.floor(count/2)?p.accent:p.ink
    const path=api.svg('path',{fill:'none',stroke:tint,'stroke-width':1.32,'stroke-dasharray':'4 4',opacity:.68},paths)
    const trace=api.svg('path',{fill:'none',stroke:tint,'stroke-width':2.2,pathLength:1,'stroke-dasharray':'1 1'},paths)
    const actor=api.svg('g',{},company),shadow=api.svg('ellipse',{cx:-9,cy:14,rx:23,ry:19,fill:'#390016',opacity:.34,transform:'rotate(-28 -9 14)'},actor)
    const costume=api.svg('g',{},actor)
    const pen=(d,fill,attrs={})=>api.svg('path',{d,fill,...attrs},costume)
    pen('M-3 -7Q-8 -14 -12 -36Q-14 -43 -16 -37L-14 -16L-6 10Z M1 5Q4 19 11 36Q16 41 16 34L8 6Z',p.ink)
    let skirt='',pleats=''
    for(let k=0;k<52;k++){
      const a=k*tau/52,r=22+2.25*(k%2)+3*cos(a-.45*i)
      skirt+=(k?'L':'M')+r*cos(a)+' '+r*.948*sin(a)
      if(k%2===0)pleats+='M0 0L'+r*cos(a)+' '+r*.948*sin(a)
    }
    pen(skirt+'Z',tint)
    pen(pleats,'none',{stroke:p.paper,opacity:.31,'stroke-width':.85})
    pen('M-5 7 C-11 -7 -8 -12 0 -12 C9 -11 8 -5 5 7Z','#491327')
    const arms=pen('','none',{stroke:tint,'stroke-width':4.8,'stroke-linecap':'round'})
    api.svg('circle',{cy:-8,r:6.4,fill:'#260e1d'},costume)
    api.svg('circle',{cy:-2,r:3.7,fill:'#260e1d'},costume)
    pen('M-5 -11Q-2 -15 3 -13','none',{stroke:tint,'stroke-width':1.4})
    return {path,trace,actor,costume,arms}
  })
  let X,Y,W,H,k,index=-1,position=Math.min(2,n-1)
  function point(c,i){
    const marks=cues[c]?.marks
    const xy=marks?.[i%marks.length]||[.5,.5]
    return [X+W*Math.max(.065,Math.min(.935,+xy[0]||0)),Y+H*Math.max(.07,Math.min(.93,+xy[1]||0))]
  }
  function block(v){
    position=v
    const b=Math.min(n-1,Math.max(1,Math.ceil(v))),a=Math.max(0,b-1),q=n===1?1:v-a,m=Math.round(v)
    cast.forEach(({actor,costume,path,trace,arms},i)=>{
      const [x,y]=point(a,i),[u,w]=point(b,i)
      let dx=u-x,dy=w-y,curve=(i%2?.36:-.36)
      const cx=x+.5*dx+dy*curve,cy=y+.5*dy-dx*curve
      const t=q*q*(3-2*q),z=1-t,px=x*z*z+2*cx*z*t+u*t*t,py=y*z*z+2*cy*z*t+w*t*t
      const d='M'+x+' '+y+'Q'+cx+' '+cy+' '+u+' '+w
      path.setAttribute('d',d);trace.setAttribute('d',d)
      trace.setAttribute('stroke-dashoffset',1-t);trace.setAttribute('opacity',.2+.65*sin(PI*t))
      actor.setAttribute('transform','translate('+px+' '+py+')scale('+k+')')
      const turn=i*47+Math.round(i/2)*15+180*(a+t)+(i%2?1:-1)*36*sin(PI*t)
      costume.setAttribute('transform','rotate('+turn+')')
      const lift=cos(.8*i+tau*t)*13
      arms.setAttribute('d','M-5 -9Q-19 -16 -33 '+(-7+lift)+'M5 -9Q22 -11 30 '+(8-lift))
    })
    if(m===index)return
    const last=index;index=m
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===m))
    if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:m},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    const tall=w<h
    X=w*(tall?.04:.335);Y=h*(tall?.028:.018);W=w*(tall?.92:.64);H=h*(tall?.69:.96)
    k=Math.min(W/502,H/405)*Math.min(1,8/count)
    block(position)
  })
  function travel(to){const from=position;api.tween(750+Math.abs(to-from)*355,t=>block(from+(to-from)*t))}
  api.on(floor,'click',()=>travel((index+1)%n))
  const seek=t=>block(t*(n-1))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
