export const meta = {
  id:'rime-deposits',title:'Rime deposits',kind:'component',ratio:1.16,
  tags:['snowfall','precipitation','radial chart','crystal'],
  use:'Read hourly snowfall in centimetres from the inside out. The six arms repeat one series. Twig length gives the hourly amount and the heart shows the running total.',
  interaction:'Draw outward from the heart or use the arrow keys to advance one hour. Select the outer tips for the whole storm.',
  defaults:{paper:'#272451',ink:'#d9faff',accent:'#ffcf56',font:'Instrument Serif, Georgia, serif',snowfall:[0.5,1.3,1.6,0.4,2.1,2.6,0.7,1.5,2.8,1.7,0.8,0.3],hour:9,duration:5200}
}
export function mount(root,p,api) {
  const values=(Array.isArray(p.snowfall)&&p.snowfall.length?p.snowfall:meta.defaults.snowfall).slice(0,32).map(v=>Math.max(0,Math.min(500,Number(v)||0)))
  const N=values.length,peak=Math.max(.001,...values),totals=[0]
  for(const amount of values)totals.push(totals.at(-1)+amount)
  api.css('.crystal{position:absolute;inset:0;width:100%;height:100%;outline-offset:-4px;cursor:crosshair;touch-action:none}')
  const ice=api.el('canvas',{class:'crystal',role:'slider',tabindex:0,'aria-label':'Hours of snowfall','aria-valuemin':1,'aria-valuemax':N},root)
  const c=ice.getContext('2d'),sixth=Math.PI/3
  const clamp=k=>Math.min(N,Math.max(1,k))
  let hour=clamp(Math.round(+p.hour||1)),last=hour,w=1,h=1,R=1,angle=0,grab=null
  function hex(r,delta=0){
    c.beginPath()
    for(let i=0;i<6;i++)c.lineTo(Math.cos(delta+i*sixth)*r,Math.sin(delta+i*sixth)*r)
    c.closePath()
  }
  function blade(length,width){
    c.beginPath()
    c.moveTo(-width,0);c.lineTo(0,-width);c.lineTo(length-width,-width*.64)
    c.lineTo(length,0);c.lineTo(length-width,width*.64);c.lineTo(0,width);c.closePath();c.fill()
  }
  function draw(){
    c.clearRect(0,0,w,h)
    c.save();c.translate(w/2,h/2);c.scale(R,R)
    c.rotate(angle);c.lineJoin='round'
    const step=.573/N,k=Math.ceil(hour-.00001)
    const r0=.334,thin=Math.min(.012,step*.23)
    for(let a=0;a<6;a++){
      c.rotate(sixth)
      c.globalAlpha=.72;c.fillStyle=p.ink
      c.save();c.translate(.245,0);blade(.715,.017);c.restore()
      c.fillStyle=p.paper;c.fillRect(.31,-.004,.615,.008)
      for(let j=0;j<N;j++){
        const reach=Math.max(0,Math.min(1,hour-j)),active=j===k-1
        const rise=values[j]/peak,r=r0+j*step
        const length=rise*.251,thickness=thin*(active?1.52:1)
        c.fillStyle=active?p.accent:p.ink
        c.globalAlpha=active?1:.21+.79*reach
        c.save();c.translate(r,0)
        if(length>0){
          for(let side of [-1,1]){
            c.save();c.rotate(side*sixth)
            blade(length*(.8+.2*reach),Math.min(thickness,.25*length))
            const count=Math.floor(length/.038)
            for(let t=1;t<count;t++){
              const along=t*length/count*(.8+.2*reach),spur=Math.min(step*.73,(length-along)*.62)
              c.save();c.translate(along,0);c.rotate(-side*sixth);blade(spur,thin*.46);c.restore()
            }
            c.translate(length*(.8+.2*reach),0)
            hex(Math.min(length*.21,thin*(active?1.75:1.2)));c.fill()
            c.restore()
          }
        }
        hex(thickness*1.6);c.fill();c.restore()
      }
      c.globalAlpha=.95;c.strokeStyle=p.ink;c.lineWidth=.006
      c.save();c.translate(.946,0);hex(.038);c.stroke();hex(.021);c.stroke();c.restore()
      for(const sign of [-1,1]){
        c.save();c.scale(1,sign)
        c.beginPath();c.moveTo(.245,.007);c.lineTo(.315,.131);c.lineTo(.234,.177);c.lineTo(.261,.118);c.closePath()
        c.fillStyle=p.ink;c.globalAlpha=.54;c.fill();c.restore()
      }
    }
    c.globalAlpha=1;c.fillStyle=p.paper;c.strokeStyle=p.ink
    hex(.306);c.fill();c.lineWidth=.013;c.stroke()
    hex(.281);c.lineWidth=.003;c.stroke()
    c.rotate(-angle);c.scale(1/R,1/R);c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=p.ink;c.font=R*.164+'px '+p.font
    const amount=totals[k-1]+values[k-1]*(hour-k+1)
    c.fillText(amount.toFixed(1),0,-.045*R,.39*R)
    c.fillStyle=p.accent;c.font=R*.076+'px '+p.font
    c.fillText('cm in '+k+' h',0,.104*R,.387*R)
    c.restore()
    ice.setAttribute('aria-valuenow',k)
    ice.setAttribute('aria-valuetext','Hour '+k+', '+values[k-1]+' centimetres this hour, '+totals[k].toFixed(1)+' centimetres so far')
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    const d=Math.min(2.4,1650/Math.max(w,h))
    ice.width=Math.round(w*d);ice.height=Math.round(h*d)
    c.setTransform(d,0,0,d,0,0)
    angle=w<h?Math.PI/2:0
    R=.487*(w<h?Math.min(w/.92,h):Math.min(w,h/.92))
    draw()
  })
  function commit(value){
    api.stop();hour=clamp(Math.round(value));draw()
    if(last!==hour){
      last=hour
      root.dispatchEvent(new CustomEvent('select',{detail:{index:hour-1},bubbles:true,composed:true}))
    }
  }
  function ring(e){
    const bounds=ice.getBoundingClientRect()
    const radial=Math.hypot((e.clientX-bounds.left)/bounds.width*w-w/2,(e.clientY-bounds.top)/bounds.height*h-h/2)/R
    commit(1+(radial-.334)*N/.573)
  }
  api.on(ice,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    grab=e.pointerId;ice.setPointerCapture(grab);ring(e)
  })
  api.on(ice,'pointermove',e=>{if(grab===e.pointerId)ring(e)})
  api.on(ice,'lostpointercapture',()=>{grab=null})
  api.on(ice,'keydown',e=>{
    const jump={Home:1,End:N,ArrowLeft:hour-1,ArrowDown:hour-1,ArrowRight:hour+1,ArrowUp:hour+1}[e.key]
    if(jump!=null){e.preventDefault();commit(jump)}
  })
  function seek(t){hour=1+(N-1)*(.5-.5*Math.cos(t*Math.PI));last=Math.ceil(hour);draw()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
