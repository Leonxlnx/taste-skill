export const meta={
  id:'daylength-loom',title:'Daylength loom',kind:'component',ratio:1.72,
  tags:['seasons','latitude','calendar','daylight'],
  use:'Compare the daylight hours of a 365-day year. Each gold thread spans geometric sunrise to sunset around solar noon using a sinusoidal approximation of solar declination.',
  interaction:'Move horizontally to select a date and vertically to change latitude. Left and Right step one day. Up and Down step one degree. Space crosses the equator.',
  defaults:{paper:'#202052',ink:'#ffdd39',accent:'#ff827f',font:'Space Grotesk, Arial, sans-serif',latitude:57,day:143,duration:7400}
}
export function mount(root,p,api) {
  api.css('.year{display:block;width:100%;height:100%;outline-offset:-4px;touch-action:none;cursor:crosshair;font-variant-numeric:tabular-nums}')
  const chart=api.el('canvas',{class:'year',tabindex:0,role:'slider','aria-label':'Day of year. Up and down change latitude.','aria-valuemin':1,'aria-valuemax':365},root)
  const c=chart.getContext('2d')
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const first=[1,32,60,91,121,152,182,213,244,274,305,335,366]
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
  const day0=clamp(Math.round(+p.day||1),1,365),lat0=clamp(+p.latitude||0,-78,78)
  let day=day0,lat=lat0,w=1,h=1,s=1,grab=null,last=day-1
  const dec=n=>.4091*Math.sin((n-80)*2*Math.PI/365)
  const hours=n=>24*Math.acos(clamp(-Math.tan(lat*Math.PI/180)*Math.tan(dec(n)),-1,1))/Math.PI
  function draw(){
    c.clearRect(0,0,w,h)
    const slim=w<h,top=.035*h,bot=(slim?.68:.75)*h,mid=(top+bot)/2,range=bot-top
    const unit=w/365,dx=Math.max(1,Math.ceil(1.76/unit)),column=unit*dx
    const m=first.findIndex(n=>n>day)-1,yearDay=months[m]+' '+(day-first[m]+1)
    const minutes=Math.round(60*hours(day)),value=Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m'
    const latitude=Math.abs(Math.round(lat))+'°'+(Math.round(lat)<0?'S':Math.round(lat)>0?'N':'')
    const yy=n=>range*hours(n)/48
    c.lineCap='butt'
    // Parallel warp threads use the exact duration of each sampled day.
    for(let n=1;n<=365;n+=dx){
      const x=(n-1+dx/2)*unit,b=yy(Math.min(n+(dx-1)/2,365))
      const q=first.findIndex(a=>a>n)-1
      c.lineWidth=column*(q%2?.88:.71);c.strokeStyle=p.ink
      c.beginPath();c.moveTo(x,mid-b);c.lineTo(x,mid+b);c.stroke()
      if(b>.5){
        c.strokeStyle=p.paper;c.globalAlpha=.52;c.lineWidth=Math.max(.56,unit*.62)
        c.beginPath()
        for(let i=1;i<=5;i++){
          const y=mid+b*(i/3-1)
          c.moveTo(x-column*.48,y);c.lineTo(x+column*.48,y)
        }
        c.stroke();c.globalAlpha=1
      }
    }
    for(const side of [-1,1]){
      c.strokeStyle=p.accent;c.lineWidth=Math.max(1,s*.005)
      c.beginPath()
      for(let j=1;j<=365;j++)c.lineTo((j-.5)*unit,mid+side*yy(j))
      c.stroke()
      c.fillStyle=p.accent
      for(const date of first.slice(1,-1)){
        const x=(date-.5)*unit,y=mid+side*yy(date)
        c.beginPath();c.arc(x,y,.007*s,0,Math.PI*2);c.fill()
      }
    }
    c.fillStyle=p.paper;c.textAlign='center';c.textBaseline='middle'
    c.font='700 '+Math.min(.051*h,.039*w)+'px '+p.font
    for(let i=0;i<12;i++){
      const n=(first[i]+first[i+1])/2,x=(n-.5)*unit
      c.fillStyle=yy(n)>.04*s?p.paper:p.ink
      if(Math.abs(x-day*unit)>.035*s)c.fillText(months[i][0],x,mid,.052*w)
    }
    const x=(day-.5)*unit,b=yy(day)
    c.strokeStyle=p.accent;c.lineWidth=.004*s;c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke()
    c.strokeStyle=p.paper;c.lineWidth=.009*s;c.beginPath();c.moveTo(x,mid-b);c.lineTo(x,mid+b);c.stroke()
    for(const sign of [-1,1]){
      c.fillStyle=p.accent;c.beginPath();c.arc(x,mid+sign*b,.017*s,0,Math.PI*2);c.fill()
      c.fillStyle=p.paper;c.beginPath();c.arc(x,mid+sign*b,.006*s,0,Math.PI*2);c.fill()
    }
    // A single baseline ties the date, latitude and resulting duration together.
    const bottom=h*(slim?.817:.881),size=Math.min(.165*w,.146*h)
    c.fillStyle=p.ink;c.font='600 '+size+'px '+p.font
    c.textAlign=slim?'center':'right'
    c.fillText(value,slim?w*.5:w*.946,bottom,w*(slim?.86:.483))
    c.textAlign='left'
    c.font='500 '+Math.min(.077*w,.07*h)+'px '+p.font
    c.fillStyle=p.accent;c.fillText(yearDay,.065*w,slim?.928*h:bottom+.016*h,w*(slim?.42:.204))
    c.textAlign='right'
    c.fillText(latitude,w*(slim?.935:.42),slim?.928*h:bottom+.016*h,w*(slim?.31:.136))
    chart.setAttribute('aria-valuenow',day)
    chart.setAttribute('aria-valuetext',yearDay+', '+latitude+', '+value+' daylight')
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w,h)
    const d=Math.min(2.4,1920/Math.max(w,h))
    chart.width=Math.round(w*d);chart.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);draw()
  })
  function place(n,phi){
    day=clamp(Math.round(n),1,365);lat=clamp(phi,-78,78);draw()
    if(day-1!==last){
      last=day-1
      root.dispatchEvent(new CustomEvent('select',{detail:{index:last},bubbles:true,composed:true}))
    }
  }
  function change(e){
    const r=chart.getBoundingClientRect()
    place(1+364*(e.clientX-r.left)/r.width,Math.round(grab.lat-(e.clientY-grab.y)*156/r.height))
  }
  api.on(chart,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,lat,y:e.clientY};chart.setPointerCapture(grab.id);change(e)
  })
  api.on(chart,'pointermove',e=>{if(e.pointerId===grab?.id)change(e)})
  api.on(chart,'lostpointercapture',()=>{grab=null})
  api.on(chart,'keydown',e=>{
    const jump={Home:[1,lat],End:[365,lat],ArrowRight:[day+1,lat],ArrowLeft:[day-1,lat],ArrowUp:[day,lat+1],ArrowDown:[day,lat-1],' ':[day,-lat]}[e.key]
    if(!jump)return
    api.stop();e.preventDefault();place(...jump)
  })
  function seek(t){
    const k=.5-.5*Math.cos(t*Math.PI)
    day=Math.round(1+364*k);last=day-1;lat=lat0*Math.cos(Math.PI*k);draw()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
