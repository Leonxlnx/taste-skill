export const meta = {
  id: 'vellum-dogear', title: 'Vellum dog-ear', kind: 'transition',
  tags: ['paper', 'fold', 'diagonal'],
  use: 'Peel back a print to uncover the next plate in an editorial sequence.',
  interaction: 'Scrub to fold the lower corner across the sheet.',
  ratio: 1.56, defaults: {paper:'#e5e3d8', ink:'#251f22', accent:'#fffefa', duration:1430}
}

export function mount(root,p,api) {
  const {from,to} = api
  api.css(`
    .vellum-light,.vellum-back,.vellum-shade{position:absolute;inset:0;pointer-events:none}
    .vellum-shade{z-index:2}
    .vellum-back{background-color:var(--paper)}
    .vellum-light{z-index:3}
  `)
  from.style.zIndex='1'
  to.style.zIndex='0'
  const shade=api.el('div',{class:'vellum-shade','aria-hidden':'true'},root)
  const back=api.el('div',{class:'vellum-back'},shade)
  const light=api.el('div',{class:'vellum-light','aria-hidden':'true'},root)
  let w=1,h=1,time=0
  const px=x=>x.toFixed(2)+'px'
  const polygon=pts=>'polygon('+pts.map(([x,y])=>px(x)+' '+px(y)).join(',')+')'
  // Split the actual rectangle along the fold, then reflect its free portion.
  function seek(t) {
    from.inert=t>=.5
    to.inert=t<.5
    time=Math.min(1,Math.max(0,t))
    from.style.visibility=time===1?'hidden':'visible'
    to.style.visibility=time===0?'hidden':'visible'
    const flat=time===0||time===1
    shade.hidden=light.hidden=flat
    if(flat){
      from.style.clipPath='none'
      return
    }
    const e=time*time*(3-2*time)
    const tilt=(.86+.44*Math.sin(Math.PI*(time-.21)))*w/h
    const x=1/Math.hypot(1,tilt),y=x*tilt
    const range=w*x+h*y
    const fold=range*(1-e)
    const dist=([a,b])=>a*x+b*y-fold
    const corners=[[0,0],[w,0],[w,h],[0,h]]
    const face=[],tail=[]
    for(let i=0;i<4;i++){
      const a=corners[i], b=corners[(i+1)%4]
      const da=dist(a), db=dist(b)
      const piece=da<=0?face:tail
      piece.push(a)
      if((da<0)!==(db<0)){
        const u=da/(da-db)
        const crossing=[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]
        face.push(crossing)
        tail.push(crossing)
      }
    }
    const folded=tail.map(q=>[q[0]-2*x*dist(q),q[1]-2*y*dist(q)])
    from.style.clipPath=polygon(face)
    back.style.clipPath=polygon(folded)
    const normal=Math.atan2(x,-y)+'rad'
    const bend=range*(.038+.055*Math.sin(Math.PI*time))
    const mix=(color,percent)=>`color-mix(in srgb,var(--${color}) ${percent}%,transparent)`
    const stop=q=>px(fold+q*bend)
    // CSS gradient distances are measured from the top left for this normal.
    back.style.backgroundImage=`linear-gradient(${normal},
      ${mix('ink',11)} ${stop(-4.1)},transparent ${stop(-2.2)},
      ${mix('accent',43)} ${stop(-1)},${mix('ink',14)} ${stop(-.26)},
      ${mix('accent',74)} ${stop(-.04)},var(--paper) ${stop(0)}),
      repeating-linear-gradient(15deg,${mix('ink',3)} 0 1px,transparent 1px 3px)`
    shade.style.filter=`drop-shadow(${px(-x*bend*.25)} ${px(-y*bend*.19)} ${px(bend*.32)} ${mix('ink',29)})`
    light.style.background=`linear-gradient(${normal},transparent ${stop(-.02)},
      ${mix('ink',28)} ${stop(.01)},${mix('ink',10)} ${stop(.26)},transparent ${stop(1.05)})`
    light.style.opacity=String(Math.min(1,e*25,(1-e)*16))
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
