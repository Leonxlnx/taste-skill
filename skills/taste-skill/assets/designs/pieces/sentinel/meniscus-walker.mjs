export const meta={
  id:'meniscus-walker',title:'Meniscus walker',kind:'component',ratio:1.88,
  tags:['surface tension','water strider','natural history','illustration'],
  use:'Explore the small menisci that bear the weight of an insect on water.',
  interaction:'Press or pull the insect toward the water and release for ripples. Use the arrow keys to change its load or Space to pulse.',
  defaults:{paper:'#eef4dd',ink:'#142c45',accent:'#c75639',water:'#4888af',load:.54,duration:3350}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;cursor:pointer;user-select:none}svg:focus-visible{outline-offset:-4px}.insect{touch-action:none;cursor:ns-resize}')
  const svg=api.svg('svg',{role:'slider','aria-label':'Pressure on the water surface','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const s=(type,at,g=svg)=>api.svg(type,at,g)
  const path=(g,d,fill='none',stroke=p.ink,w=1,opacity=1)=>s('path',{d,fill,stroke,'stroke-width':w,opacity,'stroke-linecap':'round','stroke-linejoin':'round'},g)
  const def=s('defs',{})
  const tone=s('linearGradient',{id:'walker-depth',x1:0,x2:0,y1:0,y2:1},def)
  for(const [offset,c] of [[0,p.water],[.34,p.water],[1,p.ink]])s('stop',{offset,'stop-color':c},tone)
  const wash=s('pattern',{id:'walker-litho',width:7,height:7,patternUnits:'userSpaceOnUse'},def)
  s('path',{d:'M0 6H5',stroke:p.paper,'stroke-width':1.4,opacity:.31},wash)
  const sky=s('g',{},svg)
  s('circle',{cx:216,cy:150,r:90,fill:p.accent},sky)
  for(let i=0;i<8;i++){
    const y=147+i*10
    path(sky,'M82 '+y+'h'+(216+i*6),'none',p.paper,1.3+i*.62)
  }
  const water=s('g',{})
  const sea=path(water,'','url(#walker-depth)',p.ink,3)
  const litho=path(water,'','url(#walker-litho)','none')
  const currents=Array.from({length:18},(_,i)=>path(water,'','none',i%3?p.paper:p.ink,1+(i%4)*.68,.74-i*.026))
  const highlight=path(water,'','none',p.paper,5)
  const creature=s('g',{class:'insect'})
  const limbs=[[-10,-265,157,-470,1],[-74,-273,95,-614,.88],[64,217,124,451,1],[-66,-148,40,-395,1],[10,126,69,355,.96],[76,175,206,222,.78]]
  const rear=s('g',{},creature),body=s('g',{},creature),front=s('g',{},creature)
  const insect=s('g',{transform:'rotate(-10)'},body)
  path(insect,'M-163 11Q-113 -10 -37 -15L21 -15L58 -20L80 0Q41 26 6 22Q-77 31 -163 11Z',p.ink,p.ink,3)
  path(insect,'M-158 10C-99 -11 -34 -27 -3 -12Q-44 12 -158 10Z',p.accent)
  path(insect,'M-148 12Q-64 8 -13 -10C25 -2 -68 25 -148 12Z',p.paper,p.ink,1)
  path(insect,'M-137 11Q-74 -2 -35 -10 M-119 17Q-67 13 -46 8 M-29 17Q-11 20 24 11','none',p.ink,2)
  for(let i=0;i<12;i++){
    const x=-137+i*10
    path(insect,'M'+x+' 10l'+(10+i*.52)+' '+(-6-i*.78),'none',p.ink,1.2)
  }
  path(insect,'M-33 -12Q-1 -37 36 -21C52 -16 49 15 13 14Q-39 14 -33 -12Z',p.ink,p.ink,2)
  path(insect,'M-25 -14Q1 -29 30 -18Q21 -12 -3 -10Z',p.accent,p.accent)
  path(insect,'M-19 -14Q1 -23 20 -19 M-17 8Q18 14 29 5','none',p.paper,1.7)
  path(insect,'M39 -17C57 -35 93 -26 99 -5Q100 16 77 17Q53 17 39 -17Z',p.ink,p.ink)
  s('ellipse',{cx:78,cy:-8,rx:14,ry:12,fill:p.accent},insect)
  s('circle',{cx:81,cy:-9,r:9,fill:p.ink},insect)
  s('circle',{cx:84,cy:-12,r:3.2,fill:p.paper},insect)
  path(insect,'M92 2Q121 11 124 25L91 10Z',p.ink)
  path(insect,'M87 -15Q129 -72 185 -60L225 -66 M93 -9Q159 -45 219 -26L262 -39','none',p.ink,3)
  for(const [x,y] of [[133,-53],[183,-60],[157,-29],[217,-26]])s('circle',{cx:x,cy:y,r:3.2,fill:p.ink},insect)
  const legs=limbs.map(([x,k,j,dx,weight],i)=>{
    const g=i<3?rear:front
    const width=i<3?6:9
    return {x,k,j,dx,weight,width,
      stroke:path(g,'','none',p.ink,width),
      stripe:path(g,'','none',i<3?p.paper:p.accent,2),
      joint:s('circle',{r:width*.76,fill:p.ink},g),
      foot:path(g,'','none',p.ink,width*.69),
      reflected:path(water,'','none',p.ink,2.4,.64),
      ripple:path(water,'','none',p.paper,2.8,.89)}
  })
  // Locations are expressed in the section plane through the feet.
  const X=554,datum=343
  const clamp=x=>Math.max(0,Math.min(1,x))
  const quiet=clamp(Number(p.load)||0)
  let load=quiet
  function pose(a,wave=0,strength=0){
    load=clamp(a)
    const depth=14+48*load,base=188+82*load,reach=25+10*load
    const drift=strength*Math.sin(Math.PI*wave)*5
    body.setAttribute('transform','translate('+(X+drift)+' '+base+')')
    const contacts=legs.map(({dx,weight},i)=>({x:X+dx*.79,h:depth*weight,w:reach*(i===5?.72:1)}))
    function level(x){
      let z=0
      for(const pt of contacts){
        const dist=Math.abs(x-pt.x)
        const support=pt.h*Math.exp(-dist/pt.w)
        z=Math.max(z,support)
      }
      if(strength){
        const u=Math.abs(x-X)-wave*780
        z+=Math.sin(u*.081)*Math.exp(-u*u/19200)*strength*(1-wave)*18
      }
      return datum+z
    }
    const profile=[]
    for(let x=-600;x<=1680;x+=7)profile.push(x+' '+level(x).toFixed(2))
    const contour='M'+profile.join('L')
    sea.setAttribute('d',contour+'V900H-600Z')
    litho.setAttribute('d',contour+'V900H-600Z')
    highlight.setAttribute('d',contour)
    currents.forEach((f,i)=>{
      const pts=[],y=10+i*8+i*i*.77
      for(let x=-580;x<=1700;x+=14){
        const cy=datum+y+(level(x)-datum)*Math.exp(-i*.075)+4*Math.sin(x*.024+i*.87)
        pts.push(x+' '+cy.toFixed(2))
      }
      f.setAttribute('d','M'+pts.join('L'))
    })
    legs.forEach(({x,k,j,width,stroke,stripe,joint,foot,reflected,ripple},i)=>{
      const xx=X+x+drift,yy=base-x*.16+10
      const kx=X+k*.84+drift,ky=base+(j-166)*.57
      const tx=contacts[i].x,ty=level(tx)-2,dir=Math.sign(k)
      const midX=.55*kx+.45*tx,midY=.46*ky+.54*ty
      stroke.setAttribute('d','M'+xx+' '+yy+'Q'+((xx+kx)*.5)+' '+(ky-10)+' '+kx+' '+ky+'L'+midX+' '+midY)
      stripe.setAttribute('d','M'+(xx+dir*6)+' '+(yy-1)+'Q'+((xx+kx)*.5)+' '+(ky-12)+' '+(kx-dir*5)+' '+(ky-1))
      joint.setAttribute('cx',kx);joint.setAttribute('cy',ky)
      foot.setAttribute('d','M'+midX+' '+midY+'L'+tx+' '+ty+'l'+(16*dir)+' -6')
      const w=27+load*24
      ripple.setAttribute('d','M'+(tx-w)+' '+(ty+2)+'q'+w+' 22 '+2*w+' 0')
      reflected.setAttribute('d','M'+tx+' '+(ty+9)+'l'+(-dir*13)+' 17m'+(-dir*2)+' 6l'+(-dir*8)+' 13')
    })
    svg.setAttribute('aria-valuenow',Math.round(load*100))
  }
  api.resize((w,h)=>{
    const a=w/Math.max(1,h)
    const width=Math.max(1028,Math.min(1740,a*522)),height=Math.max(496,Math.min(910,width/Math.max(.5,a)))
    svg.setAttribute('viewBox',[(1056-width)/2,266-height*.5,width,height].join(' '))
  })
  function rebound(from){
    api.tween(.56*p.duration,t=>pose(quiet+(from-quiet)*Math.cos(3*pi*t)*(1-t)**3,t,Math.min(1,Math.abs(from-quiet)*2)))
  }
  const pi=Math.PI
  let drag
  api.on(svg,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();drag={id:e.pointerId,y:e.clientY,a:load}
    svg.setPointerCapture(e.pointerId)
    pose(Math.max(.84,load))
  })
  api.on(svg,'pointermove',e=>{
    if(e.pointerId===drag?.id)pose(Math.max(.84,drag.a)+(e.clientY-drag.y)/(95*svg.getScreenCTM().d))
  })
  api.on(svg,'lostpointercapture',()=>{if(drag){drag=null;rebound(load)}})
  function seek(t){
    if(t<.34)pose(.16+.84*(.5-.5*Math.cos(t*pi/.34)))
    else{
      const u=(t-.34)/.66
      pose(quiet+(1-quiet)*Math.cos(3*pi*u)*(1-u)**3,u,1)
    }
  }
  api.on(svg,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();api.tween(p.duration,seek);return}
    const q={ArrowUp:load-.1,ArrowDown:load+.1,ArrowLeft:load-.1,ArrowRight:load+.1,Home:0,End:1}[e.key]
    if(q!=null){e.preventDefault();api.stop();pose(q)}
  })
  pose(quiet)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
