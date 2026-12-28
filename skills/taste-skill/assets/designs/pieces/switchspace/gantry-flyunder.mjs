export const meta = {
  id:'gantry-flyunder', title:'Gantry flyunder', kind:'transition',
  tags:['truss','transport','crane','flyover'],
  use:'Carry a fast sequence between two overhead views of a site or a circuit.',
  interaction:'The view tips forward, races under the steelwork and catches up to the shadow it throws across the ground.',
  ratio:1.75,
  defaults:{paper:'#36434b',ink:'#101c27',accent:'#e5ee54',pitch:28,duration:1540}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  const pitch=Math.max(8,Math.min(34,Number(p.pitch)||28))*Math.PI/180
  const bridge=svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  bridge.style.cssText='position:absolute;inset:0;pointer-events:none'
  const part=(tone,opacity=1)=>svg('path',{fill:`var(--${tone})`,opacity},bridge)
  const shadow=part('ink'),legs=part('paper'),back=part('ink'),web=part('accent'),underside=part('paper')
  const contour=points=>'M'+points.map(pt=>pt.join(',')).join('L')+'Z'
  const axis=-.5
  const lattice=[]
  function bar(x,y,X,Y,r) {
    const length=Math.hypot(X-x,Y-y),a=(Y-y)*r/length,b=(x-X)*r/length
    lattice.push([[x-a,y-b],[X-a,Y-b],[X+a,Y+b],[x+a,y+b]])
  }
  bar(-1.3,.275,1.3,.275,.018)
  bar(-1.3,.45,1.3,.45,.014)
  for(let i=-9;i<9;i++) {
    const upper=i%2===0
    bar(i*.14,upper?.45:.275,(i+1)*.14,upper?.275:.45,.011)
  }
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    bridge.style.visibility=t===0||t===1?'hidden':'visible'
    if (t===0||t===1) {
      from.style.transform=to.style.transform='none'
      return
    }
    const progress=t*t*(3-2*t)
    const dive=Math.sin(Math.PI*t)**2
    const a=pitch*dive,c=Math.cos(a),s=Math.sin(a)
    const height=1-.19*dive
    const cameraY=2*axis*progress+height*Math.tan(a)
    const cameraX=-.044*Math.sin(2*Math.PI*progress)
    function project(x,y,z) {
      const dy=y-cameraY,d=(height-z)*c-dy*s
      return [w*(.5+(x-cameraX)/d),h*(.5+(dy*c+(height-z)*s)/d)]
    }
    // The ground planes meet directly under the bridge. Overlap their
    // antialiased edges just during the dive, preserving exact endpoints.
    const inset=.5-.0025*dive
    for (const [layer,y] of [[from,axis+inset],[to,axis-inset]]) {
      const dy=y-cameraY
      layer.style.transform=`matrix3d(1,0,0,0,0,${c},0,${-s/h},0,0,1,0,${-cameraX*w},${(dy*c+height*s)*h},0,${height*c-dy*s})`
    }
    const truss=fn=>lattice.map(quad=>contour(quad.map(([x,z])=>fn(x,z)))).join('')
    // Flatten the same truss along a ray of sunlight for the travelling shadow.
    shadow.setAttribute('d',truss((x,z)=>project(x+.31*z,axis+.72*z,0)))
    shadow.style.opacity=String(.53*dive)
    back.setAttribute('d',truss((x,z)=>project(x,axis-.025,z)))
    web.setAttribute('d',truss((x,z)=>project(x,axis+.025,z)))
    legs.setAttribute('d',[-.463,.463].map(x=>contour([
      project(x-.017,axis,0),project(x+.017,axis,0),project(x+.017,axis,.45),project(x-.017,axis,.45)
    ])).join(''))
    underside.setAttribute('d',[.257,.436].map(z=>contour([
      project(-1.3,axis-.025,z),project(1.3,axis-.025,z),project(1.3,axis+.025,z),project(-1.3,axis+.025,z)
    ])).join(''))
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
