export const meta={
  id:'passing-loop',title:'Passing loop',kind:'component',ratio:1.72,
  tags:['mobility','rail','time–distance','timetable'],
  use:'Read opposing services on a graphical timetable. The sample line uses elapsed minutes at each stop and a regular departure interval.',
  interaction:'Scrub across the lines to locate every service at a given time. Use arrows for a minute and Shift for ten minutes.',
  defaults:{paper:'#fff8eb',ink:'#18273e',accent:'#d53526',font:'Barlow Condensed, Impact, sans-serif',duration:12500,
    stops:[{name:'Central',minute:0},{name:'Ash Yard',minute:9},{name:'Meadow',minute:22},{name:'Longford',minute:40},{name:'Junction',minute:55},{name:'Harbour',minute:68}],
    interval:24,startHour:6,hours:3}
}
export function mount(root,p,api){
  const stations=p.stops?.length>1?p.stops:meta.defaults.stops
  const gap=Math.min(120,Math.max(4,+p.interval||24)),span=Math.min(360,Math.max(60,(+p.hours||3)*60))
  const first=(+p.startHour||0)*60
  let d=+stations[0].minute||0
  const times=stations.map((s,i)=>i===0?0:(d=Math.max(d+1,+s.minute||0))-(+stations[0].minute||0))
  const trip=Math.min(600,times.at(-1)),clock=x=>[Math.floor((x+first)/60),Math.round(x+first)%60].map((k,i)=>String((k+(i?60:24))%(i?60:24)).padStart(2,'0')).join(':')
  const diagram=api.el('div',{class:'plot',role:'slider','aria-label':'Train positions by time',tabindex:0,'aria-valuemin':0,'aria-valuemax':span},root)
  const pane=api.svg('svg',{'aria-hidden':true},diagram)
  const labels=api.el('div',{class:'names','aria-hidden':true},diagram)
  const face=api.el('div',{class:'clock','aria-hidden':true},diagram)
  api.css(`
   .plot,.plot svg,.names{position:absolute;inset:0;width:100%;height:100%}
   .plot{cursor:ew-resize;user-select:none;touch-action:pan-y;outline-offset:-4px}
   .names div{position:absolute;transform:translateY(-50%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:min(3.2cqw,5.25cqh);font-weight:600;letter-spacing:-.02em;line-height:1.17}
   .clock{position:absolute;top:10.3%;font-size:min(13cqw,20cqh);font-weight:700;letter-spacing:-.045em;line-height:.95;color:var(--accent);font-variant-numeric:tabular-nums;transform:translate(-50%,-50%)}
   @container (aspect-ratio < 1){.clock{font-size:min(22cqw,14cqh)}.names div{font-size:min(5cqw,4.2cqh)}}
  `)
  let w,h,left,top,bottom,dx,cursor,pointer,active,minutes=span*.39,selected=-1,drag=null,journeys=[]
  const line=(x1,y1,x2,y2,stroke,width,attrs={})=>api.svg('line',{x1,y1,x2,y2,stroke,'stroke-width':width,...attrs},pane)
  const x=m=>left+m*dx,y=t=>top+t/trip*(bottom-top)
  function build(W,H){
    w=W;h=H
    if(!w||!h)return
    pane.replaceChildren();labels.replaceChildren();journeys=[]
    const tall=w<h
    left=w*(tall?.276:.203);top=h*.266;bottom=h*.896;dx=(w*.963-left)/span
    const scale=Math.min(w/900,h/500),fat=Math.max(.87,scale*2.08)
    for(let i=0;i<span;i+=30){
      line(x(i),top,x(i),bottom,p.ink,.8,{'stroke-dasharray':i%60?'2 4':'none',opacity:i%60?.19:.33})
      if(i%60===0||!tall&&span<=180)api.svg('text',{x:x(i),y:bottom+h*.065,'font-family':'IBM Plex Mono, monospace','font-size':Math.min(w*(tall?.033:.018),h*.038),fill:p.ink,'text-anchor':'middle'},pane,clock(i))
    }
    stations.forEach((s,i)=>{
      const height=y(times[i]),name=api.el('div',{},labels,s.name)
      name.style.left=w*.029+'px';name.style.width=left-w*.05+'px';name.style.top=height+'px';name.style.maxHeight=(bottom-top)/(stations.length-1)*.92+'px'
      line(left-w*.009,height,x(span),height,p.ink,1,{opacity:.7})
      api.svg('circle',{cx:left,cy:height,r:Math.max(2,scale*3.1),fill:p.ink},pane)
    })
    for(const dir of [1,-1]){
      const color=dir>0?p.accent:p.ink
      for(let departure=-Math.ceil(trip/gap)*gap+(dir>0?0:gap*.42);departure<span;departure+=gap){
        const t0=Math.max(0,departure),t1=Math.min(span,departure+trip)
        if(t1<=t0)continue
        const rise=t=>dir===1?t-departure:trip-(t-departure)
        const A=x(t0),B=y(rise(t0)),C=x(t1),D=y(rise(t1))
        line(A,B,C,D,color,fat,{opacity:.78})
        if(t1-t0>trip*.44){
          const u=dir===1?.29:.74
          api.svg('path',{d:'M-5 -3.2L3 0L-5 3.2',fill:'none',stroke:color,'stroke-width':1.65,
            transform:'translate('+(A+(C-A)*u)+' '+(B+(D-B)*u)+')rotate('+Math.atan2(D-B,C-A)*180/Math.PI+')scale('+Math.max(.54,scale)+')'},pane)
        }
        journeys.push({departure,rise,color})
      }
    }
    cursor=line(0,top,0,bottom,p.ink,Math.max(1.4,2*scale))
    pointer=api.svg('path',{fill:p.ink},pane)
    active=journeys.map(j=>api.svg('circle',{r:Math.max(3,scale*7.7),fill:j.color,stroke:p.paper,'stroke-width':Math.max(1.25,2.4*scale)},pane))
    render(minutes)
  }
  function render(value){
    minutes=Math.max(0,Math.min(span,value))
    if(!cursor)return
    const xx=x(minutes),pad=w*(w<h?.28:.168),u=Math.max(3,Math.min(w,h)*.014)
    face.style.left=Math.max(pad,Math.min(w-pad,xx))+'px'
    const k=Math.round(minutes)
    if(k!==selected){
      const last=selected;selected=k
      face.textContent=clock(k);diagram.setAttribute('aria-valuenow',k);diagram.setAttribute('aria-valuetext',clock(k))
      if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:k},bubbles:true,composed:true}))
    }
    cursor.setAttribute('x1',xx);cursor.setAttribute('x2',xx)
    pointer.setAttribute('d','M'+xx+' '+(top-2)+'l'+(-u)+' '+(-u*1.7)+'h'+2*u+'z')
    journeys.forEach((j,i)=>{
      let elapsed=minutes-j.departure,ball=active[i]
      ball.setAttribute('visibility',elapsed<0||elapsed>trip?'hidden':'visible')
      ball.setAttribute('cx',xx);ball.setAttribute('cy',y(j.rise(minutes)))
    })
  }
  api.resize(build)
  const read=e=>Math.max(0,Math.min(span,(e.clientX-diagram.getBoundingClientRect().left-left)/(dx||1)))
  api.on(diagram,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    drag=e.pointerId;diagram.setPointerCapture(drag)
    const from=minutes,end=read(e)
    api.tween(340,t=>render(from+(end-from)*(1-(1-t)**3)))
  })
  api.on(diagram,'pointermove',e=>{if(e.pointerId===drag){api.stop();render(read(e))}})
  api.on(diagram,'lostpointercapture',()=>drag=null)
  api.on(diagram,'keydown',e=>{
    const jump=e.shiftKey?10:1
    const to={ArrowLeft:selected-jump,ArrowRight:selected+jump,Home:0,End:span}[e.key]
    if(to!=null){e.preventDefault();api.stop();render(to)}
  })
  const seek=t=>render(t*span)
  return {seek,play(){api.tween(p.duration,seek)}}
}
