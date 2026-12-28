export const meta = {
  id:'night-meridian',title:'Night meridian',kind:'component',ratio:1.55,
  tags:['celestial','illustration','stargazing','atlas','globe'],
  use:'A turning globe of invented constellations for a literary atlas. Place each figure by its longitude and latitude, expressed in degrees.',
  interaction:'Pull the sky horizontally or tap one of its figures. Left and Right centre adjacent constellations.',
  defaults:{
    paper:'#151935',ink:'#f3dfa9',accent:'#90bcff',dome:'#202b51',
    font:'Instrument Serif, Georgia, serif',duration:8500,initial:0,
    points:[
      {name:'The Lyre',caption:'Seven bright strings held between the horns of an ox.',lon:8,lat:18,figure:'lyre'},
      {name:'The Carp',caption:'A little shoal swims in the wake of its tail.',lon:64,lat:-22,figure:'fish'},
      {name:'The Crown',caption:'One of its points fell into the eastern sea.',lon:113,lat:26,figure:'crown'},
      {name:'The Kite',caption:'A silk tail reaches across the winter meridian.',lon:168,lat:-14,figure:'kite'},
      {name:'The Gate',caption:'The last stars of evening pass beneath this arch.',lon:229,lat:20,figure:'gate'},
      {name:'The Swan',caption:'Its wings gather the two halves of the river.',lon:294,lat:-22,figure:'swan'}
    ]
  }
}
const figures={
  lyre:{
    lines:'M-40 -49Q-33 -36 -44 -14C-57 14 -33 42 -11 43H11C33 42 57 14 44 -14Q33 -36 40 -49M-30 -44Q-21 -31 -34 -8C-45 15 -23 31 -11 29H11C23 31 45 15 34 -8Q21 -31 30 -44M-40 -49Q-37 -56 -28 -52L-30 -44L-40 -49M40 -49Q37 -56 28 -52L30 -44L40 -49M-32 -30H32M-32 -24H32M-19 41L-24 51H24L19 41M-18 -24V28M-12 -24V28M-6 -24V28M0 -24V28M6 -24V28M12 -24V28M18 -24V28M-28 33Q0 21 28 33',
    stars:[[-36,-50],[-45,-2],[-21,34],[0,49],[33,27],[45,-4],[36,-50]],links:[[0,1,2,3,4,5,6],[1,5]]
  },
  fish:{
    lines:'M-60 2Q-37 -37 -7 -28Q14 -21 35 -6L58 -34Q50 -6 65 19L35 5Q-4 32 -38 18ZM-47 -11Q-19 -5 -37 18M-59 2L-46 6M-27 -25L-8 -44Q10 -38 18 -15M-13 22L5 35L14 17M-32 19Q-3 -7 33 0M-8 -27Q8 -6 -5 19M5 -20Q19 -7 8 16M19 -12Q28 -2 20 12M-21 -25Q-5 -3 -20 20M-6 -22L0 -37M2 -18L9 -32M39 -3L54 -23M40 1L58 13',
    stars:[[-47,-5],[-18,-29],[14,-14],[35,0],[59,-34],[63,18],[-13,21]],links:[[0,1,2,3,4],[3,5],[0,6,3]]
  },
  crown:{
    lines:'M-55 -25L-40 32Q0 45 40 32L55 -25L23 4L0 -46L-23 4ZM-51 -14L-25 13L0 -34L25 13L51 -14M-44 17Q0 27 44 17M-41 27Q0 38 41 27M0 -16L-9 2L0 14L9 2ZM-43 -6L-34 11L-42 9ZM43 -6L34 11L42 9ZM-5 -53L0 -60L5 -53L0 -46ZM-60 -32L-55 -39L-50 -32L-55 -25ZM60 -32L55 -39L50 -32L55 -25Z',
    stars:[[-55,-32],[-22,6],[0,-53],[22,6],[55,-32],[39,32],[-39,32]],links:[[0,1,2,3,4,5,6,0]]
  },
  kite:{
    lines:'M-50 -5L-28 -50L24 -28L8 32ZM-28 -50L8 32M-50 -5L24 -28M-47 -11L-25 -45L18 -27L5 26ZM8 32Q34 64 47 28Q54 5 67 22M21 43L20 33L34 51L35 40ZM46 29L37 19L60 23L52 33ZM-50 -5L-58 6M-50 -5L-54 9M24 -28L37 -25M24 -28L35 -20',
    stars:[[-50,-5],[-28,-50],[24,-28],[8,32],[29,45],[48,25],[65,18]],links:[[0,1,2,3,0],[3,4,5,6]]
  },
  gate:{
    lines:'M-53 40V-6A53 53 0 0 1 53 -6V40M-38 40V-6A38 38 0 0 1 38 -6V40M-60 40H-30V48H-60ZM30 40H60V48H30ZM-59 -6H-33V0H-59ZM59 -6H33V0H59ZM-47 4V34M-43 4V34M47 4V34M43 4V34M-46 -30L-33 -23M-27 -52L-19 -39M0 -59V-44M27 -52L19 -39M46 -30L33 -23M-31 31H31M-23 24H23M-16 17H16',
    stars:[[-46,44],[-46,-3],[-32,-40],[0,-54],[32,-40],[46,-3],[46,44]],links:[[0,1,2,3,4,5,6],[1,5]]
  },
  swan:{
    lines:'M-61 -14L-43 -25C-19 -33 -23 11 -4 5L39 -45Q46 -43 34 -19L54 -29Q57 -23 41 -8L64 -14Q52 4 25 15L56 20Q51 31 14 28Q-27 35 -28 0Q-30 -20 -42 -17ZM-25 -18L-5 -43L-2 -31L10 -44L5 -19L19 -34L16 -17M-9 13Q13 4 34 -19M15 13Q29 5 41 -8M-30 6Q-10 29 28 22M-62 40H-5M9 34H45M-37 47H23',
    stars:[[-43,-22],[-25,-5],[-4,8],[39,-45],[56,-29],[26,15],[53,20]],links:[[0,1,2,3],[2,5,4],[5,6]]
  }
}
const rad=Math.PI/180
const wrap=d=>((d+180)%360+360)%360-180
export function mount(root,p,api){
  const stops=(Array.isArray(p.points)&&p.points.length?p.points:meta.defaults.points).slice(0,12).map((s,i)=>{
    const shape=Object.hasOwn(figures,s?.figure)?figures[s.figure]:figures.lyre
    return {shape,glyph:new Path2D(shape.lines),name:s?.name??'',caption:s?.caption??'',lon:Number.isFinite(+s?.lon)?+s.lon:360*i/6,lat:Math.min(73,Math.max(-73,+s?.lat||0))}
  })
  api.css(`
  .sky{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom;outline-offset:-4px}
  .sky:focus-visible{outline:2px solid var(--ink)}.sky:active{cursor:grabbing}
  canvas{position:absolute;inset:0;width:100%;height:100%}
  .verse{position:absolute;left:64%;right:4.7%;top:50%;transform:translateY(-50%);pointer-events:none}
  .verse strong{font:400 min(8.7cqw,14cqh)/.98 var(--font);letter-spacing:-.043em;display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere;padding:.05em 0 .11em}
  .verse p{margin:2cqh 0 0;max-width:16em;font:400 min(2.34cqw,4.1cqh)/1.2 'Newsreader', Georgia, serif;color:var(--accent);text-wrap:balance;display:-webkit-box;overflow:hidden;overflow-wrap:anywhere;-webkit-line-clamp:4;-webkit-box-orient:vertical}
  @container(max-aspect-ratio:1.1){.verse{top:72%;left:5%;right:5%;text-align:center;transform:none}.verse strong{font-size:min(12cqw,10cqh);-webkit-line-clamp:1}.verse p{margin:.65cqh auto 0;font-size:min(5.3cqw,4.4cqh);-webkit-line-clamp:2}}
  `)
  const view=api.el('div',{class:'sky',role:'slider',tabindex:0,'aria-label':'Imaginary constellations','aria-valuemin':1,'aria-valuemax':stops.length},root)
  const canvas=api.el('canvas',{'aria-hidden':true},view),c=canvas.getContext('2d')
  const verse=api.el('div',{class:'verse','aria-hidden':true},view)
  const title=api.el('strong',{},verse),text=api.el('p',{},verse)
  const initial=Math.min(stops.length-1,Math.max(0,Math.round(Number(p.initial)||0)))
  let w=1,h=1,R=1,cx=0,cy=0,lon=0,lat=0,current=-1,target=initial
  const projected=[]
  const star=new Path2D('M0 -8L1.3 -2L5 -5L2 -1.3L8 0L2 1.3L5 5L1.3 2L0 8L-1.3 2L-5 5L-2 1.3L-8 0L-2 -1.3L-5 -5L-1.3 -2Z')
  function turn(x,y){
    lon=x;lat=y
    const a=lat*rad,ca=Math.cos(a),sa=Math.sin(a)
    c.clearRect(0,0,w,h);c.save();c.translate(cx,cy);c.lineJoin='round'
    function sphere(l,b){
      const u=(l-lon)*rad,v=b*rad,vx=Math.sin(u)*Math.cos(v),vy=Math.sin(v),vz=Math.cos(u)*Math.cos(v)
      return [R*vx,R*(sa*vz-ca*vy),sa*vy+ca*vz]
    }
    function circle(r,fill,stroke,width=1){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2)
      if(fill){c.fillStyle=fill;c.fill()}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
    }
    circle(R,p.dome,p.ink,1)
    c.save();c.clip()
    function arc(start,end,at){
      c.beginPath();let drawing=false
      for(let j=start;j<=end;j+=3){
        const [px,py,z]=at(j)
        if(z<0){drawing=false;continue}
        if(drawing)c.lineTo(px,py);else c.moveTo(px,py)
        drawing=true
      }
      c.stroke()
    }
    c.strokeStyle=p.accent;c.lineWidth=Math.max(.56,R*.002);c.globalAlpha=.35
    for(let b=-75;b<=75;b+=15)arc(0,360,l=>sphere(l,b))
    for(let l=0;l<360;l+=15)arc(-90,90,b=>sphere(l,b))
    c.globalAlpha=.62;c.strokeStyle=p.ink;c.setLineDash([R*.018,R*.023])
    arc(0,360,l=>sphere(l,26*Math.sin(l*rad-.37)))
    c.setLineDash([])
    // The local axes are the east and north tangents of the projected sphere.
    let nearest=0,best=-2
    stops.forEach((s,i)=>{
      projected[i]=sphere(s.lon,s.lat)
      if(projected[i][2]>best){best=projected[i][2];nearest=i}
    })
    for(let k=1;k<=stops.length;k++){
      const i=(nearest+k)%stops.length,s=stops[i],[px,py,z]=projected[i]
      if(z<.005)continue
      const u=(s.lon-lon)*rad,v=s.lat*rad,cs=Math.cos(u),ss=Math.sin(u)
      const scale=R*(i===nearest?.0087:.0071)
      c.save();c.translate(px,py)
      c.transform(scale*cs,-scale*sa*ss,scale*ss*Math.sin(v),scale*(ca*Math.cos(v)+sa*cs*Math.sin(v)),0,0)
      c.globalAlpha=(i===nearest?.89:.65)*Math.min(1,z*3)
      c.strokeStyle=p.accent;c.lineWidth=Math.max(.59,.83/scale);c.stroke(s.glyph)
      c.globalAlpha=Math.min(1,z*4);c.strokeStyle=p.ink;c.lineWidth=1.15
      for(const row of s.shape.links){
        c.beginPath()
        row.forEach((j,n)=>{const [u,v]=s.shape.stars[j];if(n)c.lineTo(u,v);else c.moveTo(u,v)})
        c.stroke()
      }
      c.fillStyle=p.ink
      s.shape.stars.forEach(([u,v],j)=>{
        const weight=j===0||j===3?1:.62
        c.save();c.translate(u,v);c.scale(weight,weight);c.fill(star);c.restore()
      })
      c.restore()
    }
    c.restore()
    circle(R*1.022,null,p.ink,.75);circle(R*1.097,null,p.ink,.85)
    c.strokeStyle=p.ink;c.lineWidth=Math.max(.6,R*.0027);c.beginPath()
    for(let i=0;i<180;i++){
      const angle=(2*i-lon)*rad,s=Math.sin(angle),d=Math.cos(angle),r=R*(i%15===0?1.094:i%5===0?1.071:1.048)
      c.moveTo(s*R*1.022,d*R*1.022);c.lineTo(s*r,d*r)
    }
    c.stroke()
    c.fillStyle=p.ink;c.beginPath();c.moveTo(-.022*R,-1.13*R);c.lineTo(.022*R,-1.13*R);c.lineTo(0,-1.075*R);c.fill()
    c.restore()
    if(nearest!==current){
      current=nearest;title.textContent=stops[current].name;text.textContent=stops[current].caption
      view.setAttribute('aria-valuenow',current+1);view.setAttribute('aria-valuetext',title.textContent+'. '+text.textContent)
    }
  }
  lon=stops[target].lon;lat=stops[target].lat
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    const s=Math.max(1,Math.min(2,1750/w))
    canvas.width=w*s;canvas.height=h*s;c.setTransform(s,0,0,s,0,0)
    const portrait=w/h<=1.1
    R=portrait?Math.min(h*.29,w*.42):Math.min(h*.418,w*.25)
    cx=w*(portrait?.5:.316);cy=h*(portrait?.355:.5)
    turn(lon,lat)
  })
  function report(i){
    if(target===i)return
    target=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function visit(index){
    const i=(index+stops.length)%stops.length
    const x=lon,y=lat,dx=wrap(stops[i].lon-x),dy=stops[i].lat-y
    api.tween(Math.min(p.duration,370+Math.hypot(dx,dy)*4.7),t=>{
      const a=.5-.5*Math.cos(t*Math.PI);turn(x+dx*a,y+dy*a)
    })
    report(i)
  }
  let drag=null
  api.on(view,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();drag={x:e.clientX,lon,id:e.pointerId,moved:false};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>5)drag.moved=true
    if(drag.moved)turn(drag.lon-dx/R*90,lat)
  })
  api.on(view,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(drag.moved)visit(current)
    else{
      const b=view.getBoundingClientRect(),u=e.clientX-b.left-cx,v=e.clientY-b.top-cy
      const distances=projected.map(([x,y,z])=>z>0?Math.hypot(u-x,v-y):Infinity)
      const d=Math.min(...distances)
      visit(d<R*.53?distances.indexOf(d):current+(u<0?-1:1))
    }
    drag=null
  })
  api.on(view,'lostpointercapture',()=>{if(drag){drag=null;visit(current)}})
  api.on(view,'keydown',e=>{
    const jump={ArrowLeft:target-1,ArrowRight:target+1,Home:0,End:stops.length-1}
    if(Object.hasOwn(jump,e.key)){e.preventDefault();visit(jump[e.key])}
  })
  function seek(t){
    const q=t*(stops.length-1),i=Math.floor(q),a=stops[i],b=stops[Math.min(i+1,stops.length-1)]
    const f=.5-.5*Math.cos((q-i)*Math.PI)
    turn(a.lon+wrap(b.lon-a.lon)*f,a.lat+(b.lat-a.lat)*f);report(current)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
