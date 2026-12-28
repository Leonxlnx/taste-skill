export const meta={
  id:'sidechain-form',title:'Sidechain form',kind:'component',ratio:1.98,
  tags:['audio','envelope','automation','waveform'],
  use:'Draw a level dip in a synthetic music bed. The edited waveform follows the gain curve over its original peaks.',
  interaction:'Pull any of the three automation nodes. Left and Right adjust time, Up and Down adjust level. Tab to the next node.',
  defaults:{paper:'#17161b',ink:'#a197ff',accent:'#e9ff86',font:'IBM Plex Mono, monospace',depth:15,seconds:4,duration:3900}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;overflow:visible}.key{outline:none;cursor:move;touch-action:none}.key:hover .point,.key:focus-visible .point{stroke-width:6}svg:active .pencil{visibility:hidden}')
  const svg=api.svg('svg',{viewBox:'0 0 720 360',role:'group','aria-label':'Music volume automation'},root)
  const paper='var(--paper)',ink='var(--ink)',acid='var(--accent)'
  const path=(g,d,c,w,opacity=1)=>api.svg('path',{d,fill:'none',stroke:c,'stroke-width':w,opacity},g)
  const seconds=Math.max(1,Math.min(60,Number(p.seconds)||4))
  const depth=Math.max(0,Math.min(30,Number(p.depth)||0))
  const x=t=>720*t,y=loss=>62+loss*7.6
  for(let n=0;n<64;n++){
    const u=n*720/64,beat=n%4===0
    path(svg,'M'+u+' 38V'+(beat?53:43),ink,beat?1.6:1,beat ? .95:.65)
    if(beat)path(svg,'M'+u+' 54V316',ink,1,n%16===0 ? .34:.13)
    if(n%16===8)api.svg('text',{x:u,y:29,'font-size':15,fill:ink,'text-anchor':'middle'},svg,(seconds*n/64).toFixed(2)+'s')
  }
  path(svg,'M0 37H720M0 316H720',ink,1,.4)
  const samples=[]
  // A fixed damped pulse train with harmonic partials and separate transient peaks.
  for(let i=0;i<432;i++){
    const t=(i+.5)/432,b=t*16,q=b%1
    const amplitude=[1,.38,.82,.6,.87,.49,.79,.34,.97,.48,.7,.56,.84,.33,.72,.44][Math.floor(b)]
    const body=(.3+.67*Math.exp(-q*2.7)+.19*Math.sin(Math.PI*q))*amplitude
    const hit=.24*Math.exp(-((b*2)%1)*13)
    const rough=.7+.16*Math.cos(2371*t)+.095*Math.sin(433*t)+.13*Math.sin(1176*t)
    const h=(body+hit)*rough*101
    samples.push([t,h*(1+.11*Math.cos(416*t)),h*(1-.12*Math.sin(822*t))])
  }
  function peaks(gain){
    let d=''
    for(const [t,h,l] of samples){
      const a=gain(t)
      d+='M'+x(t).toFixed(2)+' '+(184-h*a).toFixed(2)+'V'+(184+l*a).toFixed(2)
    }
    return d
  }
  path(svg,peaks(()=>1),ink,1.3,.28)
  const audio=path(svg,'',ink,1.36)
  path(svg,'M0 184H720',ink,1)
  const lineShadow=path(svg,'',paper,5,.65),line=path(svg,'',acid,2.4)
  const defaults=[[.22,2],[.53,depth],[.81,4]]
  let points=defaults.map(pt=>pt.slice()),active=1,drag=null
  const nodes=points.map((_,i)=>{
    const g=api.svg('g',{class:'key',role:'slider',tabindex:0,'aria-label':['Lead-in level','Ducked level','Release level'][i],'aria-valuemin':-30,'aria-valuemax':0},svg)
    api.svg('circle',{r:24,fill:'transparent'},g)
    const dot=api.svg('circle',{class:'point',r:6.5,stroke:acid,'stroke-width':2.8,fill:paper},g)
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={id:e.pointerId};g.setPointerCapture(e.pointerId);active=i;g.focus({preventScroll:true});plot()
    })
    api.on(g,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      const pt=svg.createSVGPoint()
      pt.x=e.clientX;pt.y=e.clientY
      const m=pt.matrixTransform(svg.getScreenCTM().inverse())
      adjust(i,m.x/720,(m.y-62)/7.6)
    })
    api.on(g,'lostpointercapture',()=>{drag=null})
    api.on(g,'focus',()=>{active=i;plot()})
    api.on(g,'keydown',e=>{
      const key=e.key
      if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home','End'].includes(key))return
      e.preventDefault();api.stop();active=i
      const [t,loss]=points[i],step=e.shiftKey?5:1
      adjust(i,t+.01*step*((key==='ArrowRight')-(key==='ArrowLeft')),key==='Home'?30:key==='End'?0:loss+step*((key==='ArrowDown')-(key==='ArrowUp')))
    })
    return {g,dot}
  })
  const note=api.svg('g',{'pointer-events':'none'},svg)
  api.svg('rect',{x:-42,y:-14,width:84,height:28,rx:4,fill:acid},note)
  const label=api.svg('text',{y:5,'font-weight':600,fill:paper,'font-size':15,'text-anchor':'middle'},note)
  const pencil=api.svg('g',{class:'pencil','pointer-events':'none'},svg)
  api.svg('path',{d:'M0 0 3 -12 23 -32Q27 -36 32 -31Q37 -26 33 -22L13 -2Z',stroke:paper,'stroke-width':2.2,fill:'#fff'},pencil)
  path(pencil,'M3 -12L13 -2M19 -28L29 -18M8 -7L24 -23',paper,1.9)
  function adjust(i,time,loss){
    const lower=i===0 ? .08:points[i-1][0]+.1,upper=i===2 ? .92:points[i+1][0]-.1
    points[i]=[Math.min(upper,Math.max(lower,time)),Math.round(Math.max(0,Math.min(30,loss))*2)/2];plot()
  }
  function plot(){
    const keys=[[0,points[0][1]],...points,[1,points[2][1]]]
    const db=t=>{
      let j=0
      while(j<3&&t>keys[j+1][0])j++
      const [a,u]=keys[j],[b,v]=keys[j+1],f=(t-a)/(b-a)
      return u+(v-u)*f*f*(3-2*f)
    }
    const d='M'+keys.map(([t,h],i)=>{
      if(!i)return '0 '+y(h)
      const [a,l]=keys[i-1]
      return 'C'+x((2*a+t)/3)+' '+y(l)+' '+x((a+2*t)/3)+' '+y(h)+' '+x(t)+' '+y(h)
    }).join('')
    line.setAttribute('d',d);lineShadow.setAttribute('d',d)
    audio.setAttribute('d',peaks(t=>10**(-db(t)/20)))
    nodes.forEach(({g,dot},i)=>{
      const [t,loss]=points[i],xx=x(t),yy=y(loss)
      g.setAttribute('transform','translate('+xx+' '+yy+')')
      g.setAttribute('aria-valuenow',-loss)
      g.setAttribute('aria-valuetext',(-loss).toFixed(1)+' dB at '+(t*seconds).toFixed(2)+' seconds')
      dot.setAttribute('fill',i===active?acid:paper)
      if(i!==active)return
      note.setAttribute('transform','translate('+xx+' '+(yy+37)+')')
      pencil.setAttribute('transform','translate('+(xx+4)+' '+(yy-4)+')')
      label.textContent=(-loss).toFixed(1)+' dB'
    })
  }
  function seek(t){
    active=1
    const a=2*Math.PI*(.5-.5*Math.cos(Math.PI*t)),v=(1-Math.cos(a))*.5
    points=[[.22+.07*v,2],[.53-.11*Math.sin(a),depth+(depth>9?2-depth:23-depth)*v],[.81+.05*v,4]]
    plot()
  }
  plot()
  return {seek,play(){api.tween(p.duration,seek)}}
}
