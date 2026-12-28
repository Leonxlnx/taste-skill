export const meta={
  id:'headwater-sum',title:'Headwater sum',kind:'component',ratio:1.55,
  tags:['watershed','flow','addition','hydrology'],
  use:'Combine sample headwater flows in a branching river. Channel widths encode summed rates with no losses.',
  interaction:'Press a numbered headwater to stop or restore its flow. Tab and Space work too. Escape restores the whole basin.',
  defaults:{paper:'#e6edfe',ink:'#1944cc',accent:'#0e2545',font:'Archivo, sans-serif',flows:[4,7,3,5,8,2,6],unit:'L/s',duration:2450}
}

export function mount(root,p,api){
  api.css('.basin,.basin svg{position:absolute;inset:0;width:100%;height:100%}.basin{user-select:none;isolation:isolate}.spring{position:absolute;transform:translate(-50%,-50%);border:none;cursor:pointer;background:var(--paper);color:var(--accent);line-height:1;font-weight:600;letter-spacing:-.05em;min-width:1.48em;height:1.48em;padding:0 .2em;border-radius:50%;font-variant-numeric:tabular-nums;touch-action:manipulation}.spring[aria-pressed=false]{text-decoration:line-through;color:color-mix(in srgb,var(--accent),var(--paper) 50%)}.spring:focus-visible,.spring:hover{outline:2px solid var(--ink);outline-offset:2px}.rate{position:absolute;right:6%;top:6.5%;display:flex;align-items:baseline;color:var(--accent);line-height:1;letter-spacing:-.085em;font-weight:500;pointer-events:none}.rate small{font-size:.31em;letter-spacing:-.045em;margin-left:.23em;overflow-wrap:anywhere;max-width:5.2em}')
  const source=Array.isArray(p.flows)&&p.flows.length?p.flows:meta.defaults.flows
  const flow=source.slice(0,12).map(v=>Math.max(0,Math.min(1e6,Number(v)||0)))
  const n=flow.length
  const capacity=Math.max(.001,flow.reduce((a,b)=>a+b,0))
  const precision=Math.min(3,Math.max(...flow.map(v=>(String(v).split('.')[1]||'').length)))
  const unit=String(p.unit??'')
  const view=api.el('div',{class:'basin',role:'group','aria-label':'Illustrative river basin'},root)
  const svg=api.svg('svg',{'aria-hidden':true,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',stroke:'var(--ink)'},view)
  const output=api.el('div',{class:'rate',role:'status'},view)
  const number=api.el('span',{},output)
  api.el('small',{},output,unit)
  let W=0,H=0,S=0,channels=[]
  const clamp=k=>Math.max(0,Math.min(1,k))
  const round=v=>Math.round(v*1000)/1000
  let current=flow.map(()=>1),target=current.slice(),reported=-1
  const springs=flow.map((v,i)=>{
    const el=api.el('button',{type:'button',class:'spring','aria-label':'Headwater '+(i+1)+', '+v+' '+unit,'aria-pressed':true},view,String(v))
    api.on(el,'click',()=>{
      const next=target.slice()
      next[i]=next[i]?0:1
      allocate(next)
    })
    return el
  })
  function render(gates){
    current=gates
    const values=gates.map((f,i)=>flow[i]*f)
    const sum=round(values.reduce((a,b)=>a+b,0))
    channels.forEach(({line,under,first,last})=>{
      let value=0,full=0
      for(let i=first;i<last;i++){full+=flow[i];value+=values[i]}
      line.setAttribute('stroke-width',S*.082*value/capacity)
      under.setAttribute('stroke-width',Math.max(1,S*.082*full/capacity))
    })
    const value=sum.toFixed(precision)
    number.textContent=value
    output.style.fontSize=Math.min(S*.18,W*.31/(.58*capacity.toFixed(precision).length+.23*unit.length+.1))+'px'
    if(reported!==sum){
      reported=sum
      root.dispatchEvent(new CustomEvent('basin-change',{bubbles:true,composed:true,detail:{flow:sum,unit}}))
    }
  }
  function mark(states){
    target=states.map(v=>v>=.5?1:0)
    springs.forEach((s,i)=>s.setAttribute('aria-pressed',target[i]===1))
  }
  function allocate(next){
    const from=current.slice()
    mark(next)
    api.tween(485,t=>{
      const k=.5-.5*Math.cos(Math.PI*t)
      render(next.map((v,i)=>from[i]+(v-from[i])*k))
    })
  }
  api.on(view,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();allocate(flow.map(()=>1))}})
  // A binary drainage network in local coordinates. Every branch
  // stores the contiguous range of headwaters feeding that junction.
  function terrain(){
    svg.replaceChildren()
    const bed=api.svg('g',{opacity:.115},svg)
    const streams=api.svg('g',{},svg)
    const tributaries=api.svg('g',{opacity:.59,'stroke-width':Math.max(.7,S*.002)},svg)
    const r=(seed,k)=>Math.sin(seed*17.5683+k*71.011)
    const point=(x,y)=>Math.round(10*x)/10+','+Math.round(10*y)/10
    channels=[]
    function connect(a,b,id,estuary=false){
      const vx=b.x-a.x,vy=b.y-a.y
      const samples=estuary?58:32
      const bend=Math.min(H/(n+1)*.39,Math.hypot(vx,vy)*.135)
      let d='',twigs=''
      for(let i=0;i<=samples;i++){
        const f=i/samples,taper=Math.sin(f*Math.PI)
        const x=a.x+vx*f+bend*.34*r(id+f*.42,3)*taper
        const y=a.y+vy*(.35*f+.65*f*f*(3-2*f))
          +bend*taper*(r(id+f*.69,1)+.46*r(id+f*1.52,2)+.18*r(id+f*3.23,4))
        d+=(i?'L':'M')+point(x,y)
        if(i>2&&i<samples-2&&i%6===1){
          const side=r(id,i)>0?1:-1
          const length=(1.34+.42*r(i,id))*bend
          const u=x-length*.8,v=y+length*side
          twigs+='M'+point(x,y)+'q'+point(-.43*length,.11*length*side)+' '+point(-.48*length,.52*length*side)
            +'T'+point(u,v)+'l'+point(-length*.6,length*.17*side)
            +'M'+point(u,v)+'l'+point(-length*.22,length*.39*side)
        }
      }
      const under=api.svg('path',{d},bed)
      const line=api.svg('path',{d},streams)
      api.svg('path',{d:twigs},tributaries)
      channels.push({line,under,first:a.first,last:a.last})
    }
    function branch(first,last){
      if(last-first===1){
        const i=first,x=W*(.117+.043*r(i,3)),y=H*((i+.88+.12*r(i,1))/(n+.76))
        const b=springs[i]
        b.style.left=x+'px'
        b.style.top=y+'px'
        b.style.fontSize=Math.min(H/(n+.76)*.39,S*.049,W*.087/(String(flow[i]).length*.58))+'px'
        return {x,y,first,last}
      }
      const mid=Math.round((first+last)/2)
      const north=branch(first,mid),south=branch(mid,last)
      const phase=Math.log2(last-first)/Math.log2(n)
      const x=W*(.21+.53*phase+.019*r(first,last))
      const y=(north.y+south.y)/2+H*.026*r(first+3,last)
      const junction={x,y,first,last}
      connect(north,junction,first*11+last)
      connect(south,junction,first*11+last+1)
      return junction
    }
    const trunk=branch(0,n)
    connect(trunk,{x:W*1.09,y:H*.79},31,true)
    render(current)
  }
  api.resize((w,h)=>{
    W=w;H=h;S=Math.min(w,h)
    svg.setAttribute('viewBox','0 0 '+Math.max(w,1)+' '+Math.max(h,1))
    terrain()
  })
  function seek(t){
    const state=flow.map((_,i)=>clamp((t*(n+1.5)-i+.65)/2))
    mark(state)
    render(state)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
