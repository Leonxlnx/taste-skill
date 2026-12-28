export const meta={
  id:'poles-and-needle',title:'Poles and needle',kind:'component',
  tags:['magnetism','science centre','field lines'],
  use:'Compare the direction of a compass needle with iron filings in a two-pole model of a magnet.',
  interaction:'Place the compass with the pointer or arrow keys. Tap a pole or press Space to reverse it.',
  ratio:1.55,
  defaults:{paper:'#e5e6ca',ink:'#182d42',accent:'#ea4535',brass:'#edb640',font:'Space Grotesk, sans-serif',duration:3300}
}
export function mount(root,p,api){
  const n=p.ink,c=p.accent,b=p.brass,w='#fffaeb',steel='#8db6bc',a='#188070'
  api.css('svg{display:block;width:100%;height:100%;cursor:crosshair;touch-action:pan-y;user-select:none}svg:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}')
  const v=api.svg,svg=v('svg',{tabindex:0,role:'button','aria-label':'Reverse the magnet. Move the compass with arrow keys.'},root)
  const g=(parent,transform)=>v('g',{transform},parent)
  const path=(parent,d,fill,stroke,width)=>v('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'},parent)
  const disk=(parent,cx,cy,r,fill,stroke,sw)=>v('circle',{cx,cy,r,fill,stroke,'stroke-width':sw},parent)
  const tx=(el,d)=>el.setAttribute('transform',d)
  const plane=g(svg,'rotate(-18)')
  function field(x,y){
    const l=x+111,r=x-111,d=y+83
    const l3=Math.pow(l*l+d*d+32,-1.5),r3=Math.pow(r*r+d*d+32,-1.5)
    const vx=l*l3-r*r3,vy=d*(l3-r3),length=Math.hypot(vx,vy)||1
    return [vx/length,vy/length]
  }
  // Short nib impressions follow the local field direction. Group them into three plates.
  const plates=['','','']
  for(let i=-38;i<=38;i++){
    for(let j=-38;j<=38;j++){
      const x=i*15+4*Math.sin(i*3.1+j*9.67),z=j*15+5*Math.sin(i*13.4-j*.84)
      const [dx,dz]=field(x,z)
      const radius=Math.min(Math.hypot(x-111,z+83),Math.hypot(x+111,z+83))
      const q=3.1+2.6*Math.cos(j*2.7-i*21.73)**2+Math.max(0,2.7-radius*.015)
      const plate=radius<155?0:radius<305?1:2
      plates[plate]+='M'+(x-q*dx).toFixed(1)+' '+(z-q*dz).toFixed(1)+'l'+(dx*2*q).toFixed(1)+' '+(dz*2*q).toFixed(1)
    }
  }
  plates.forEach((d,i)=>path(plane,d,'none',n,[2.8,2,1.4][i]).setAttribute('opacity',[.82,.57,.34][i]))
  const line=path(plane,'','none',a,5)
  const magnet=g(plane)
  const arch='M-163 -114H-59V48C-59 132 59 132 59 48V-114H163V48C163 266 -163 266 -163 48Z'
  const under=g(magnet,'translate(14 16)')
  path(under,arch,n,n,4)
  path(magnet,arch,c,n,4)
  path(magnet,'M-151 -43H-138V53C-138 108 -93 164 -39 177Q-151 157 -151 55ZM73 67V-45H87V31Z',w)
  path(magnet,'M-129 148Q28 264 126 116L142 -19H162L161 54Q146 180 38 205Q-56 221 -129 148Z',n).setAttribute('opacity','.25')
  const labels=[]
  for(const x of [-111,111]){
    const cap=g(magnet,'translate('+x+' -83)')
    path(cap,'M-52 -31H52V32H-52Z',steel,n,4)
    path(cap,'M-52 -31L-40 -46L65 -46L52 -31Z',w,n,4)
    path(cap,'M52 -31L65 -46V18L52 32Z',n,n,4)
    path(cap,'M-46 -25H-28L-37 25H-46ZM25 -25H33L24 25H18Z',w)
    labels.push(v('text',{x:0,y:16,'text-anchor':'middle','font-size':46,'font-weight':700,'font-family':'var(--font)',fill:n},cap))
    let strokes=''
    for(let i=0;i<15;i++)strokes+='M'+(x+18+i*2)+' 35l1 '+(36+7*Math.sin(i*3))
    path(magnet,strokes,'none',n,1.1).setAttribute('opacity','.4')
  }
  path(magnet,'M-60 157Q5 182 74 149','none',n,2.5)
  const rose=g(plane)
  disk(rose,8,11,77,n)
  disk(rose,0,-80,18,b,n,4);disk(rose,0,-80,9,p.paper,n,2.5)
  disk(rose,0,0,79,b,n,4)
  disk(rose,0,0,68,w,n,4)
  for(let i=0;i<40;i++){
    const tick=g(rose,'rotate('+(i*9)+')')
    path(tick,'M-1 -63L1 -63L0 '+(i%5?-56:-47)+'Z',n,n,i%5?1:2)
    if(i%5===0)path(tick,'M0 -43L6 -7L0 0L-6 -7Z',i%10?n:steel).setAttribute('opacity','.34')
  }
  disk(rose,0,0,36,'none',steel,1.5)
  const needle=g(rose)
  path(needle,'M-57 0L0 -13L57 0L0 13Z',n,n,3)
  path(needle,'M0 -12L57 0L0 12Z',c)
  path(needle,'M-49 0L0 -10L0 0Z',steel)
  path(needle,'M3 -10L52 0L3 -1Z',w)
  disk(rose,0,0,9,b,n,3)
  disk(rose,-2,-2,2.7,w)
  let x=-225,y=-115,polarity=1,maxX=340,maxY=192,portrait=false
  const rad=-18*Math.PI/180
  function trace(x,y,step){
    let line=''
    for(let i=0;i<142;i++){
      const [vx,vy]=field(x,y)
      const [ux,uy]=field(x+vx*step*.5,y+vy*step*.5)
      x+=ux*step;y+=uy*step
      line+='L'+x.toFixed(1)+' '+y.toFixed(1)
      if(Math.abs(x)>600||Math.abs(y)>600||Math.hypot(Math.abs(x)-111,y+83)<9)break
    }
    return line
  }
  function place(xx,yy,halfTurn=0){
    const ux=Math.max(-maxX,Math.min(maxX,xx)),uy=Math.max(-maxY,Math.min(maxY,yy))
    x=ux;y=uy
    const mx=ux*Math.cos(rad)+uy*Math.sin(rad),my=-ux*Math.sin(rad)+uy*Math.cos(rad)
    const [dx,dy]=field(mx,my)
    const m='M'+mx+' '+my
    line.setAttribute('d',m+trace(mx,my,-7)+m+trace(mx,my,7))
    tx(rose,'translate('+mx+' '+my+') rotate(18)')
    tx(needle,'rotate('+(Math.atan2(dy,dx)*180/Math.PI-18+(polarity<0?180:0)+halfTurn)+')')
  }
  function poles(sign){
    polarity=sign
    labels[0].textContent=sign>0?'N':'S'
    labels[1].textContent=sign>0?'S':'N'
  }
  api.resize((width,height)=>{
    portrait=width<height
    maxX=portrait?185:340;maxY=portrait?259:186
    svg.setAttribute('viewBox',portrait?'-276 -365 552 730':'-438 -286 876 572')
    place(x,y)
  })
  function follow(e){
    if(!e.isPrimary)return
    const matrix=svg.getScreenCTM()
    if(!matrix)return
    const pt=svg.createSVGPoint()
    pt.x=e.clientX;pt.y=e.clientY
    const q=pt.matrixTransform(matrix.inverse())
    api.stop();place(q.x,q.y)
  }
  function flip(){
    poles(-polarity)
    api.tween(p.duration*.21,t=>place(x,y,180*(1-t)**3))
  }
  api.on(svg,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    const map=plane.getScreenCTM()
    if(!map)return
    const at=svg.createSVGPoint()
    at.x=e.clientX;at.y=e.clientY
    const point=at.matrixTransform(map.inverse())
    if(Math.abs(Math.abs(point.x)-111)<59&&Math.abs(point.y+83)<44)flip()
    else follow(e)
  })
  api.on(svg,'pointermove',follow)
  api.on(svg,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault();flip()
      return
    }
    const a={ArrowRight:[16,0],ArrowLeft:[-16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key]
    if(a){e.preventDefault();api.stop();place(x+a[0],y+a[1])}
  })
  function seek(t){
    poles(1)
    const u=(.5-.5*Math.cos(t*Math.PI))*Math.PI*1.65
    place(-(maxX*.85)*Math.cos(u),-maxY*Math.sin(u+.52))
  }
  poles(1);seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
