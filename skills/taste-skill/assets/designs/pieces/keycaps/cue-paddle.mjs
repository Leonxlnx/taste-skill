export const meta={
  id:'cue-paddle',title:'Cue paddle',kind:'component',ratio:1.55,
  tags:['talkback','needle','volume','press and hold'],
  use:'Illustrate a push-to-talk action with a sprung broadcast paddle and a simulated VU needle.',
  interaction:'Hold the paddle with a pointer, Space or Enter. Release to mute and watch the needle settle.',
  defaults:{paper:'#94a49c',ink:'#222825',accent:'#c63426',font:'Archivo, sans-serif',label:'TALK',duration:2330}
}

export function mount(root,p,api){
  api.css(`
  .cue{position:absolute;left:50%;top:50%;width:622px;height:423px;user-select:none;touch-action:manipulation}
  .housing{position:absolute;inset:47px 67px 49px;border-radius:49px 49px 86px 86px;background:var(--ink);box-shadow:inset 2px 3px 4px #fff5,inset -2px -4px 4px #0007,0 6px 0 color-mix(in srgb,var(--ink),#000 38%),0 11px 6px #0005,6px 27px 29px #18201d4a}
  .window{position:absolute;left:27px;top:24px;width:434px;height:173px;overflow:hidden;border-radius:25px 25px 96px 96px;background:#fff6da;box-shadow:0 2px 1px #fff4,0 -1px 3px #000d}
  .window:before,.window:after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none}
  .window:before{background:var(--accent);opacity:var(--lit);mix-blend-mode:multiply}
  .window:after{background:linear-gradient(112deg,transparent 11%,#fff5 11.4% 19%,transparent 19.3% 60%,#fff4 60.3% 80%,transparent 80.4%);box-shadow:inset 0 0 0 4px #070908,inset 0 10px 13px #32230865,inset 0 -4px 5px #0006}
  .window svg{position:absolute;width:100%;height:100%;inset:0}
  .rock{position:absolute;left:104px;bottom:24px;width:280px;height:94px;border:0;border-radius:21px;padding:0;background:#0f100f;box-shadow:inset 0 3px 7px #000,0 2px 2px #fff3;cursor:pointer;perspective:400px}
  .rock:focus-visible{outline:2px solid #fff9db;outline-offset:4px}
  .talk{position:absolute;inset:4px 7px 10px;display:grid;place-items:center;transform-origin:50% 0;background:linear-gradient(#fbf7ef,#e1dfd7 70%,#f1efe6);color:var(--ink);border-radius:15px;box-shadow:inset 0 3px 1px white,inset 0 -2px 2px #89887d,0 6px 0 #999889,0 10px 10px #000b}
  .talk:before,.talk:after{position:absolute;content:'';top:23px;width:30px;height:34px;background:repeating-linear-gradient(90deg,transparent 0 5px,#65624e60 5px 6px,#fffc 6px 8px);border-radius:7px}
  .talk:before{left:23px}.talk:after{right:23px}
  .talk b{font:800 27px var(--font);max-width:146px;letter-spacing:1.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  `)
  const wrap=api.el('div',{class:'cue'},root)
  const box=api.el('div',{class:'housing'},wrap)
  const glass=api.el('div',{class:'window','aria-hidden':'true'},box)
  const s=api.svg,dial=s('svg',{viewBox:'0 0 434 173'},glass)
  const polar=(a,r)=>[217+r*Math.sin(a*Math.PI/180),278-r*Math.cos(a*Math.PI/180)]
  const mark=v=>-44+87*(10**(v/22)-10**(-20/22))/(10**(3/22)-10**(-20/22))
  const arc=(a,b,r,width,c)=>s('path',{d:'M'+polar(mark(a),r).join(' ')+'A'+r+' '+r+' 0 0 1 '+polar(mark(b),r).join(' '),fill:'none',stroke:c,'stroke-width':width},dial)
  arc(-20,0,213,3,'var(--ink)')
  arc(0,3,211,12,'var(--accent)')
  for(const v of [-20,-15,-12,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1,2,3]){
    const a=mark(v),[x1,y1]=polar(a,212),[x2,y2]=polar(a,196),[x,y]=polar(a,232)
    const color=v>=0?'var(--accent)':'var(--ink)'
    s('line',{x1,y1,x2,y2,stroke:color,'stroke-width':v===0?3:2},dial)
    if([-20,-10,-7,-5,-3,-2,-1,0,1,2,3].includes(v))
      s('text',{x,y:y+5,'font-weight':700,'text-anchor':'middle','font-size':16,fill:color,transform:'rotate('+a+' '+x+' '+y+')'},dial,v>0?'+'+v:String(v).replace('-','−'))
  }
  s('text',{x:217,y:139,'font-size':28,'font-weight':800,'text-anchor':'middle',fill:'var(--ink)'},dial,'VU')
  const blade=s('path',{d:'M216 30H218L221 272H213Z',fill:'var(--ink)'},dial)
  const paddle=api.el('button',{class:'rock',type:'button','aria-label':p.label+' · hold to talk'},box)
  const key=api.el('span',{class:'talk','aria-hidden':'true'},paddle)
  api.el('b',{},key,p.label)
  let down=0,level=0,hold=false,source=null,stopFrame
  const sample=u=>.66+.115*Math.sin(16*u)+.14*Math.sin(23*u)+.065*Math.cos(8*u)
  function pose(a,b){
    down=a;level=b
    key.style.transform='rotateX('+(-11*a)+'deg) translateY('+(6*a)+'px)'
    glass.style.setProperty('--lit',String(.115*a))
    blade.setAttribute('transform','rotate('+(-48+b*91)+' 217 278)')
    paddle.setAttribute('aria-pressed',String(a>.5))
  }
  function report(index){
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function press(id){
    if(hold)return
    hold=true
    source=id
    api.stop()
    if(api.reduced)pose(1,.76)
    else{
      let tm=0
      const start=down,vol=level
      stopFrame=api.frame((_,dt)=>{
        tm+=dt/1000
        pose(Math.min(1,start+tm*12),sample(tm)+(vol-sample(tm))*Math.exp(-tm*12))
      })
    }
    report(1)
  }
  function release(id){
    if(!hold||source!==id)return
    hold=false;source=null
    stopFrame?.()
    const a=down,b=level
    api.tween(485,t=>pose(a*(1-Math.min(1,t*4)),b*(1-t)**3+.035*Math.sin(t*5*Math.PI)*(1-t)))
    report(0)
  }
  api.on(paddle,'pointerdown',e=>{
    if(e.button!==0||hold)return
    paddle.setPointerCapture(e.pointerId)
    press(e.pointerId)
  })
  api.on(paddle,'lostpointercapture',e=>release(e.pointerId))
  api.on(paddle,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press(e.key)}
  })
  api.on(paddle,'keyup',e=>release(e.key))
  api.on(paddle,'blur',()=>release(source))
  api.on(paddle,'click',e=>{if(e.detail===0&&!hold){press('assist');release('assist')}})
  function seek(t){
    if(hold){stopFrame?.();hold=false;source=null}
    const u=Math.max(0,Math.min(1,(t-.73)/.27))
    const envelope=(1-Math.exp(-27*t))*(1-u)**2
    pose(Math.min(1,18*t)*(1-Math.min(1,4*u)),sample(2.2*t)*envelope)
  }
  api.resize((w,h)=>wrap.style.transform='translate(-50%,-50%) scale('+Math.min(w/622,h/423)+')')
  pose(0,0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
