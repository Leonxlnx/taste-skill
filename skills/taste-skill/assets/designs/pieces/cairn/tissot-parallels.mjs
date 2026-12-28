export const meta={
  id:'tissot-parallels',title:'Tissot parallels',kind:'component',ratio:1.75,
  tags:['projection','cartography','equal area','distortion'],
  use:'Compare distortion on two equal-area maps. Tissot ellipses show the local stretch of a tiny circle at each point. The coasts are drawn by hand.',
  interaction:'Move the highlighted parallel with a tap, vertical drag or arrow keys. Choose a projection below the map.',
  defaults:{paper:'#edfbfa',ink:'#10337b',accent:'#e33636',font:'Newsreader, Georgia, serif',latitude:42,standardParallel:30,labels:['Sinusoidal','Cylindrical'],duration:2300}
}

// Generalized shorelines in degrees, split at the antimeridian.
const coast=[
  '-168 65 -161 66 -166 68 -157 71 -151 70 -141 69 -137 69 -133 70 -128 69 -121 70 -118 69 -112 68 -106 68 -101 67 -97 69 -92 69 -88 67 -90 63 -94 62 -94 58 -89 56 -85 55 -82 51 -79 54 -77 59 -78 62 -73 62 -69 59 -65 60 -61 56 -57 54 -59 51 -66 50 -70 47 -65 48 -64 45 -60 46 -66 43 -67 45 -71 41 -74 40 -76 35 -80 32 -81 30 -80 26 -82 25 -84 29 -89 29 -94 30 -97 26 -97 22 -95 19 -91 19 -90 21 -87 21 -88 17 -83 15 -83 11 -81 9 -78 9 -77 7 -80 8 -83 9 -88 13 -93 16 -96 16 -102 18 -106 22 -110 27 -114 32 -111 25 -110 23 -113 25 -117 32 -122 37 -124 42 -123 47 -128 51 -132 54 -135 58 -141 60 -145 60 -149 59 -152 59 -157 56 -164 55 -160 58 -163 59 -166 62 -161 64 -168 65',
  '-81 0 -79 4 -78 8 -75 11 -71 12 -66 11 -61 10 -58 7 -52 4 -49 0 -44 -2 -39 -3 -35 -7 -36 -11 -39 -14 -40 -20 -44 -23 -48 -25 -49 -29 -54 -34 -58 -35 -57 -38 -62 -40 -65 -41 -66 -44 -66 -47 -68 -49 -69 -52 -65 -55 -71 -55 -75 -51 -74 -46 -73 -40 -71 -34 -70 -26 -70 -18 -76 -14 -80 -7 -82 -5',
  '-74 78 -69 81 -54 83 -29 83 -17 81 -20 77 -23 74 -22 71 -26 69 -36 66 -41 64 -44 60 -47 60 -50 64 -53 68 -51 71 -56 73 -60 76',
  '-80 73 -82 69 -75 67 -69 64 -64 62 -65 67 -61 67 -69 72 -78 74',
  '-124 74 -119 76 -114 75 -108 77 -104 73 -110 71 -117 71',
  '-96 77 -92 81 -79 83 -64 82 -72 79 -80 77 -91 76',
  '-24 65 -22 67 -14 66 -13 64 -20 63',
  '-17 15 -16 21 -13 26 -10 29 -7 34 0 36 10 37 12 33 20 32 22 33 29 31 33 31 37 23 43 12 51 12 49 7 42 0 39 -5 40 -11 37 -18 35 -20 35 -25 31 -29 27 -33 19 -35 15 -30 12 -22 11 -17 13 -11 12 -6 9 -2 9 4 5 5 1 5 -5 5 -10 6 -16 11',
  '43 -23 44 -16 49 -12 50 -16 47 -24 45 -26',
  '-9 36 -9 43 -3 43 -1 46 -5 48 2 51 8 54 9 57 11 54 18 54 23 57 26 60 22 63 18 60 15 56 10 58 6 58 5 62 13 67 22 70 30 71 42 68 39 65 34 65 40 63 45 67 51 68 59 69 67 68 69 72 73 72 73 67 79 72 88 73 99 77 110 75 113 73 126 73 132 71 141 72 151 71 160 69 169 70 180 68 180 65 172 64 164 60 162 56 156 51 156 56 160 60 150 59 141 57 138 54 141 49 135 44 131 42 129 38 126 34 125 39 122 40 119 39 122 36 120 34 122 30 118 24 113 22 108 21 106 18 109 13 106 9 101 12 100 8 104 2 101 3 98 9 96 16 93 21 89 22 86 21 81 16 78 8 76 9 72 19 67 24 62 25 57 26 51 29 48 29 51 25 56 26 60 22 57 18 46 13 43 13 39 21 35 28 34 32 36 36 30 36 26 39 29 41 25 41 23 37 20 40 16 44 12 45 16 41 15 38 11 43 7 44 3 43 -1 38',
  '-6 50 -4 53 -5 57 -4 59 0 57 -2 54 2 52 0 51',
  '-10 52 -9 55 -6 55 -7 52',
  '131 33 136 35 140 40 141 42 142 38 139 34 134 33',
  '140 43 142 45 146 44 144 42',
  '95 6 101 2 106 -6 102 -4 98 0',
  '105 -6 110 -7 116 -8 112 -9 107 -8',
  '109 1 114 4 117 7 119 3 116 -4 111 -3',
  '120 18 123 15 123 10 121 13',
  '124 9 127 8 125 5 123 7',
  '131 -1 136 -3 142 -2 147 -5 151 -10 144 -8 140 -9 136 -5',
  '113 -22 116 -20 121 -18 123 -14 129 -15 131 -11 136 -12 139 -17 142 -11 145 -15 146 -19 151 -23 153 -28 152 -32 149 -37 146 -39 141 -38 137 -35 134 -32 130 -32 124 -34 117 -35 114 -32',
  '144 -41 148 -41 147 -44 145 -43',
  '173 -34 176 -37 178 -38 175 -41 174 -39',
  '173 -41 174 -42 170 -46 167 -46 169 -44',
  '-180 -79 -165 -78 -150 -76 -129 -74 -106 -74 -89 -71 -74 -71 -63 -63 -60 -65 -63 -71 -58 -76 -39 -78 -27 -74 -12 -71 1 -70 23 -70 41 -68 61 -67 75 -70 92 -67 110 -66 129 -67 143 -67 155 -70 162 -77 180 -79 180 -90 -180 -90'
].map(s=>s.split(' ').map(Number))

export function mount(root,p,api){
  api.css(`
    .plate{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;align-content:center;padding:4cqh 4cqw 2.4cqh;gap:1cqh}
    canvas{width:100%;min-width:0;height:100%;min-height:0;display:block;touch-action:pan-x;cursor:ns-resize}
    .key{display:grid;align-items:center;grid-template-columns:1fr 22% 1fr;gap:2%;font-size:min(4.1cqw,7.3cqh);letter-spacing:-.034em}
    button{display:flex;padding:1.8cqh 0;align-items:center;gap:.45em;min-width:0;background:none;border:0;cursor:pointer;letter-spacing:inherit;opacity:.63}
    button:last-child{justify-content:end}
    button[aria-pressed=true],button:hover{opacity:1}
    button[aria-pressed=true] path{fill:currentColor}
    button svg{width:1.28em;flex:none}
    button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2}
    .number{font:500 min(2.6cqw,4.6cqh) 'IBM Plex Mono',monospace;text-align:center;letter-spacing:0;white-space:nowrap}
    @container(aspect-ratio < 1/1){
      .plate{padding:9cqh 2.5cqw;gap:4cqh;grid-template-rows:minmax(0,1fr) auto}
      .key{grid-template-columns:1fr 1fr;gap:2cqh 4%;font-size:min(6cqw,5.6cqh)}
      button{justify-content:center;flex-direction:column}
      button:last-child{flex-direction:column-reverse}
      .number{grid-column:span 2;grid-row:1;font-size:5.6cqw}
    }
  `)
  const plate=api.el('div',{class:'plate'},root)
  const map=api.el('canvas',{role:'slider',tabindex:0,'aria-label':'Latitude of distortion ellipses','aria-orientation':'vertical','aria-valuemin':-66,'aria-valuemax':66},plate)
  const c=map.getContext('2d')
  const key=api.el('div',{class:'key'},plate)
  const buttons=[]
  let output
  for(let i=0;i<2;i++){
    const name=String(p.labels?.[i]||meta.defaults.labels[i])
    const b=api.el('button',{type:'button',title:name,'aria-label':name},key)
    const icon=api.svg('svg',{viewBox:'0 0 42 26','aria-hidden':true},b)
    api.svg('path',{d:i?'M2 3H40V23H2Z':'M1 13Q21 -10 41 13Q21 36 1 13Z',stroke:'currentColor','stroke-width':1.6,fill:'none'},icon)
    const label=api.el('span',{},b,name)
    if(i)b.prepend(label)
    else output=api.el('div',{class:'number'},key)
    api.on(b,'click',()=>change(i))
    buttons.push(b)
  }
  const rad=Math.PI/180
  const limit=x=>Math.min(66,Math.max(-66,Math.round(Number(x)||0)))
  const lat0=limit(p.latitude)
  const k=Math.cos(limit(p.standardParallel)*rad)
  let lat=lat0, blend=0, w=0,h=0, scale=1, pointer=null, chosen=0
  const ordinate=new Float64Array(181)
  function render(){
    const a=1-blend,b=blend*k
    const parallel=d=>a*Math.cos(d*rad)+b
    // x = λf(φ). Integrate y' = cos(φ) / f(φ) to keep the surface scale constant.
    for(let i=1;i<=180;i++){
      const v=Math.cos((i-.5)*rad/2)
      ordinate[i]=ordinate[i-1]+v/(a*v+b)*rad/2
    }
    const y=d=>-Math.sign(d)*ordinate[Math.min(180,Math.round(2*Math.abs(d)))]
    const label=Math.abs(lat)+'°'+(lat?' '+(lat<0?'S':'N'):'')
    output.textContent=label
    map.setAttribute('aria-valuenow',lat)
    map.setAttribute('aria-valuetext',label)
    buttons.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===Number(blend>=.5))))
    if(!w||!h)return
    c.resetTransform()
    c.clearRect(0,0,w,h)
    scale=Math.min(w*.48/Math.PI/(a+b),h*.488/ordinate[180])
    c.translate(w*.5,h*.5)
    c.scale(scale,scale)
    const line=(ink,weight,opacity=1)=>{
      c.globalAlpha=opacity
      c.lineWidth=weight/355
      c.strokeStyle=ink
      c.stroke()
      c.globalAlpha=1
    }
    const to=(x,d)=>c.lineTo(x*rad*parallel(d),y(d))
    c.beginPath()
    for(let d=-90;d<=90;d+=2)to(-180,d)
    for(let d=90;d>=-90;d-=2)to(180,d)
    c.closePath()
    c.fillStyle=p.ink
    c.globalAlpha=.095
    c.fill()
    c.globalAlpha=1
    line(p.ink,2)
    c.beginPath()
    for(const pts of coast){
      c.moveTo(pts[0]*rad*parallel(pts[1]),y(pts[1]))
      for(let j=2;j<pts.length;j+=2){
        const x=pts[j-2],d=pts[j-1],du=pts[j]-x,dd=pts[j+1]-d,n=Math.max(1,Math.ceil(Math.abs(dd)/2))
        for(let l=1;l<=n;l++)to(x+du*l/n,d+dd*l/n)
      }
      c.closePath()
    }
    c.fillStyle=p.ink
    c.fill()
    c.save()
    c.clip()
    c.beginPath()
    for(let d=-90;d<90;d+=1.2){
      c.moveTo(-4,d*rad*1.5)
      c.lineTo(4,d*rad*1.5-2)
    }
    line(p.paper,1.3,.24)
    c.restore()
    function grid(){
      c.beginPath()
      for(let i=-165;i<=165;i+=15){
        c.moveTo(i*rad*parallel(-90),y(-90))
        for(let d=-88;d<=90;d+=2)to(i,d)
      }
      for(let i=-75;i<=75;i+=15){
        c.moveTo(-Math.PI*parallel(i),y(i));to(180,i)
      }
    }
    grid()
    line(p.paper,2.1,.69)
    line(p.ink,1.1,.52)
    c.beginPath()
    c.moveTo(-Math.PI*parallel(lat),y(lat))
    to(180,lat)
    line(p.accent,4)
    for(let lon=-150;lon<=150;lon+=50){
      const stretch=parallel(lat)/Math.cos(rad*lat)
      c.save()
      c.translate(lon*rad*parallel(lat),y(lat))
      c.transform(stretch,0,a*Math.sin(rad*lat)*lon*rad,1/stretch,0,0)
      c.beginPath()
      c.arc(0,0,.172,0,Math.PI*2)
      c.fillStyle=p.accent;c.fill()
      line(p.paper,2.6)
      c.restore()
    }
  }
  function change(index){
    const from=blend
    chosen=index
    api.tween(p.duration*.42,t=>{
      blend=from+(index-from)*(1-Math.cos(t*Math.PI))*.5
      render()
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function pick(e){
    const r=map.getBoundingClientRect()
    const delta=(.5-(e.clientY-r.top)/(r.height||1))*h/scale
    let best=0
    for(let i=1;i<=66;i++)if(Math.abs(ordinate[i*2]-Math.abs(delta))<Math.abs(ordinate[best*2]-Math.abs(delta)))best=i
    lat=best*Math.sign(delta)
    render()
  }
  api.on(map,'pointerdown',e=>{
    if(e.button!==0||pointer!=null)return
    api.stop()
    blend=chosen
    render()
    map.setPointerCapture(pointer=e.pointerId)
    pick(e)
  })
  api.on(map,'pointermove',e=>{if(pointer===e.pointerId)pick(e)})
  api.on(map,'lostpointercapture',()=>{pointer=null})
  api.on(map,'keydown',e=>{
    const d=e.shiftKey?10:1,next={ArrowLeft:lat-d,ArrowRight:lat+d,ArrowUp:lat+d,ArrowDown:lat-d,Home:-66,End:66}[e.key]
    if(next==null)return
    e.preventDefault();api.stop();blend=chosen;lat=limit(next);render()
  })
  api.resize(()=>{
    const r=map.getBoundingClientRect()
    const density=Math.min(2,2300/Math.max(1,r.width,r.height))
    w=map.width=Math.round(r.width*density);h=map.height=Math.round(r.height*density)
    render()
  })
  function seek(t){
    blend=(1-Math.cos(Math.PI*t))*.5
    chosen=Number(t>=.5)
    lat=limit(lat0*Math.cos(Math.PI*t))
    render()
  }
  return{seek,play(){api.tween(p.duration,seek)}}
}
