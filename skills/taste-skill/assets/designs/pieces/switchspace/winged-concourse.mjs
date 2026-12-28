export const meta = {
  id:'winged-concourse', title:'Winged concourse', kind:'transition',
  tags:['vault','canopy','station','roof'],
  use:'Travel beneath the ribbed canopy of a station between two skylit scenes.',
  interaction:'Look up across a vaulted roof. The lower tips fly past while the central skylight tracks across the view.',
  ratio:1.75,
  defaults:{paper:'#e1edf0',ink:'#142e4c',accent:'#47b8da',sweep:23,duration:1730}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  const sweep=Math.max(-.44,Math.min(.44,(Number(p.sweep)||0)/100))
  const light=api.el('div',{},root)
  light.style.cssText='position:absolute;inset:0'
  light.appendChild(to)
  const roof=svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  roof.style.cssText='position:absolute;inset:0;pointer-events:none'
  const ribbon=(fill,opacity=1)=>svg('path',{fill:`var(--${fill})`,opacity},roof)
  const shade=ribbon('ink',.27),returns=ribbon('ink'),shell=ribbon('paper')
  const soffit=ribbon('ink'),keel=ribbon('paper'),glass=ribbon('accent'),bead=ribbon('ink')
  let w=1,h=1,time=0
  function seek(t) {
    time=t
    from.inert=t>.5
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    light.style.visibility=t===0?'hidden':'visible'
    light.style.pointerEvents=to.inert?'none':'auto'
    light.style.background=t>0&&t<1?'var(--ink)':'transparent'
    roof.style.visibility=t===0||t===1?'hidden':'visible'
    if (t===0||t===1) {
      light.style.clipPath=from.style.transform=to.style.transform='none'
      return
    }
    const u=.5-.5*Math.cos(Math.PI*t)
    const lean=Math.sin(Math.PI*t)**2
    const eyeX=2*(u-.5),eyeY=.24*u
    const cant=sweep*lean
    const axis=.5-eyeX
    from.style.transform=`translate(${-8*u}%,${-4*u}%) scale(${1+.17*u})`
    to.style.transform=`translate(${8*(1-u)}%,${4*(1-u)}%) scale(${1+.17*(1-u)})`
    light.style.clipPath=`polygon(${100*(axis-.5*cant)}% 0,100% 0,100% 100%,${100*(axis+.5*cant)}% 100%)`
    // The soffit is highest at the keel. Lower parts of the rib are closer
    // to the lens, so the tips spread apart as the camera passes underneath.
    function point(x,y,z) {
      const row=(y-eyeY)/z
      return `${(w*(.5+(x-eyeX)/z+cant*row)).toFixed(2)},${(h*(.5+row)).toFixed(2)}`
    }
    function wing(side,row,shift,extra) {
      const edge=[],inner=[]
      for(let j=0;j<=13;j++) {
        const r=j/13
        const height=1-.39*r*r
        const x=side*(.028+.48*r)+shift
        const y=row-.203*r**1.65+shift*.9
        const half=(.024-.021*r)*extra
        edge.push(point(x,y-half,height))
        inner.push(point(x,y+half,height))
      }
      return 'M'+edge.join('L')+'L'+inner.reverse().join('L')+'Z'
    }
    let shadow='',face='',depth=''
    for (let i=-7;i<=10;i++) for(const side of [-1,1]) {
      const row=.096*i
      shadow+=wing(side,row,.036,1.3)
      depth+=wing(side,row,.011,1.17)
      face+=wing(side,row,0,1)
    }
    shade.setAttribute('d',shadow)
    returns.setAttribute('d',depth)
    shell.setAttribute('d',face)
    function spine(node,l,r) {
      node.setAttribute('d',`M${point(l,-1,1)}L${point(r,-1,1)}L${point(r,1,1)}L${point(l,1,1)}Z`)
    }
    spine(soffit,-.043,.061)
    spine(keel,-.041,.038)
    spine(glass,-.017,.014)
    spine(bead,-.016,-.011)
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
