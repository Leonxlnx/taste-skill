export const meta={
  id:'fiddlehead-type',title:'Fiddlehead type',kind:'text',
  tags:['botany','growth','leaves','fronds'],
  use:'Grow a botanical signature from a name or garden title.',
  interaction:'Touch the word to uncurl new fronds from that point. Enter starts growth on the left.',
  ratio:1.75,defaults:{text:'Fern',paper:'#113628',ink:'#d9f597',accent:'#55bc78',font:'Fraunces, Georgia, serif',duration:3100}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;background:none;cursor:pointer;touch-action:manipulation;border:0;padding:0}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Grow fronds'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button)
  const c=canvas.getContext('2d')
  const type=api.el('canvas'), a=type.getContext('2d',{willReadFrequently:true})
  const font='700 230px '+p.font,word=String(p.text).trim().replace(/\s+/gu,' ')
  const unit=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t)
  let w=0,h=0,stems=[],t=0,origin=0
  function plant(){
    if(!w||!h)return
    a.clearRect(0,0,w,h)
    a.font=font
    const m=a.measureText(word)
    const up=m.actualBoundingBoxAscent||170,down=m.actualBoundingBoxDescent||0
    const sc=Math.min(w*.834/Math.max(1,m.width),h*.52/Math.max(1,up+down))
    const y=h*.575+sc*(up-down)*.5
    a.save()
    a.textAlign='center'
    a.translate(w*.5,y)
    a.scale(sc,sc)
    a.fillStyle=p.ink
    a.fillText(word,0,0)
    a.restore()

    // Plant in the upper envelope of the actual glyphs. Skip narrow hairlines.
    const mask=a.getImageData(0,0,w,h).data
    let seed=94205
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const em=Math.min(h*.26,w*.185,sc*135)
    stems=[]
    if(em>1)for(let x=Math.round(w*.065);x<w*.947;){
      let row=0
      while(row<h&&mask[4*(row*w+x)+3]<125)row++
      if(row<h&&mask[4*((row+2)*w+x)+3]>90){
        const tall=rnd()>.56
        const height=Math.min(row*.82,em*(tall?1.12:.45)*(1+rnd()*.48))
        const dir=rnd()<.48?-1:1
        stems.push({x,y:row+2,l:height,bend:dir*(.12+rnd()*.66),
          curl:rnd()*.5+.35,n:tall?13:8,shade:rnd(),twist:rnd()*6})
        x+=Math.max(1,Math.floor(em*(.13+rnd()*.33)))
      }else x+=Math.max(1,Math.floor(em*.042))
    }
    render()
  }
  function frond(s,extent,wind){
    const L=s.l,steps=40,ds=L*extent/steps
    if(ds<.004)return
    let X=s.x,Y=s.y
    const pts=[]
    c.beginPath()
    c.moveTo(X,Y)
    for(let i=0;i<=steps;i++){
      const v=i/steps,u=v*extent
      const hook=(s.bend<0?-1:1)*s.curl*(.9+8*(1-extent))*v**3
      const angle=s.bend*(.35+u)+hook+wind*(v+.1)
      pts.push([X,Y,angle])
      X+=Math.sin(angle)*ds
      Y-=Math.cos(angle)*ds
      c.lineTo(X,Y)
    }
    c.strokeStyle=s.shade>.52?p.ink:p.accent
    c.lineWidth=Math.max(.65,L*.012)
    c.stroke()
    for(let j=1;j<=s.n;j++)for(const side of [-1,1]){
      const u=(j+(side>0?.38:0))/(s.n+1.35)
      const open=ease(unit((extent-u)*5.4))
      if(!open)continue
      const [x,y,a]=pts[Math.round(steps*u/extent)]
      const len=L*(.055+.132*Math.sin(u*3.4+.22))*(1-.38*u)*open
      c.save()
      c.translate(x,y)
      c.rotate(a)
      c.scale(side,1)
      c.rotate(-.97+.61*open-.22*u)
      c.fillStyle=s.shade>.52||j===s.n?p.ink:p.accent
      c.beginPath()
      c.moveTo(-.5,0)
      c.bezierCurveTo(.26*len,-.22*len,.66*len,-.31*len,len,-.19*len)
      c.bezierCurveTo(.71*len,-.13*len,.5*len,.14*len,-.5,0)
      c.fill()
      if(len>10){
        c.strokeStyle=p.paper
        c.globalAlpha=.34
        c.lineWidth=.6
        c.beginPath();c.moveTo(0,0);c.lineTo(.78*len,-.16*len);c.stroke()
      }
      c.restore()
    }
  }
  function render(){
    c.clearRect(0,0,w,h)
    c.lineCap='round'
    for(const s of stems){
      const f=unit((t-Math.abs(origin-s.x/w)*.25)/.74)
      const extent=1-.9*ease(unit(f*3.5))+.9*ease(unit((f-.26)/.66))
      const wind=.47*Math.sin(f*Math.PI*3+s.twist*.28)*Math.sin(f*Math.PI)
      frond(s,extent,wind)
    }
    c.drawImage(type,0,0)
  }
  function seek(v){t=v;origin=0;render()}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail){play();return}
    const box=button.getBoundingClientRect()
    origin=unit((e.clientX-box.left)/box.width)
    api.tween(p.duration,v=>{t=v;render()})
  })
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1550/Math.max(x,y))
    canvas.width=type.width=w=Math.max(1,Math.round(k*x))
    canvas.height=type.height=h=Math.max(1,Math.round(k*y))
    plant()
  })
  root.ownerDocument.fonts.load(font,word).then(()=>{if(!api.signal.aborted)plant()}).catch(()=>{})
  return {seek,play}
}
