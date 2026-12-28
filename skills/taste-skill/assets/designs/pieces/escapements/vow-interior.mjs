export const meta={
  id:'vow-interior',title:'Vow interior',kind:'component',ratio:1.55,
  tags:['engraving','personalization','ring','gold'],
  use:'Preview a short inscription on the inner curve of a polished wedding band.',
  interaction:'Tap the ring to edit the engraving. Drag sideways to rotate it or vertically to tilt it. Enter edits, Escape cancels and arrow keys change the view.',
  defaults:{paper:'#ead3d2',ink:'#562613',accent:'#e9b46b',font:'"Newsreader", Georgia, serif',text:'Always, in all ways',duration:3400}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}canvas:focus-visible{outline-offset:-4px}input{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:53%;padding:.08em 0;letter-spacing:.015em;text-align:center;border:0;background:transparent;outline:0;border-bottom:1px solid currentColor;font-size:min(4cqw,6cqh);border-radius:0}input:focus-visible{outline:none}')
  const v=api.el('canvas',{role:'button',tabindex:0,'aria-label':'Edit engraving or use arrow keys to turn the ring'},root)
  const edit=api.el('input',{type:'text','aria-label':'Ring inscription',maxlength:30,autocomplete:'off',hidden:''},root)
  const c=v.getContext('2d')
  let inscription=Array.from(String(p.text??'')).slice(0,30).join(''),before=inscription
  let k,W,H,turn=0,tilt=.48,drag
  const pi=Math.PI,{sin,cos}=Math
  const limit=(v,min,max)=>Math.min(max,Math.max(min,v))
  const env=[[0,'#271504'],[.018,'#ffefbf'],[.036,'#90602b'],[.06,'#361802'],[.102,'#6d421d'],[.19,'#f5c379'],[.258,'#fff8dd'],[.28,'#ffe7b0'],[.4,p.accent],[.52,'#965222'],[.635,'#3b1a08'],[.665,'#25160e'],[.693,'#725130'],[.797,'#e9b973'],[.859,'#fff4c4'],[.881,'#fffbe6'],[.897,'#cea15b'],[.935,'#6c3712'],[.976,'#b17f43'],[.989,'#fff9cf'],[1,'#47280d']]
  function stops(g,palette){for(const [x,color] of palette)g.addColorStop(x,color);return g}
  function gradient(y,Y,cols){
    const g=c.createLinearGradient(0,y,0,Y)
    cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
  }
  function wall(r,height,delta,far){
    const a=far?pi:0
    const path=new Path2D()
    path.ellipse(0,-height*.5,r,r*tilt,0,a,a+pi)
    path.ellipse(0,height*.5+delta,r,r*tilt,0,a+pi,a,true)
    path.closePath()
    return path
  }
  function shadow(y,w,h,alpha){
    c.save();c.translate(16,y);c.scale(w,h)
    const b=c.createRadialGradient(0,0,0,0,0,1)
    b.addColorStop(0,'#3b150e');b.addColorStop(.59,'#6f321c8d');b.addColorStop(1,'#2c110500')
    c.fillStyle=b;c.globalAlpha=alpha;c.fillRect(-1,-1,2,2);c.restore()
  }
  function lettering(r,h){
    const text=inscription||' '
    c.font='400 37px '+p.font
    c.textAlign='center';c.textBaseline='middle'
    const glyphs=Array.from(text),widths=glyphs.map(g=>c.measureText(g).width+2.25)
    const sum=widths.reduce((a,b)=>a+b,0),s=Math.min(1,r*1.72/sum)
    let pos=-s*sum/2
    const offset=turn+.075
    function onWall(theta,fn){
      if(Math.abs(theta)>1.47)return
      c.save();c.translate(r*sin(theta),-r*tilt*cos(theta));c.transform(cos(theta),tilt*sin(theta),0,1,0,0)
      c.scale(s,s);fn();c.restore()
    }
    for(let i=0;i<glyphs.length;i++){
      const delta=s*widths[i]
      onWall((pos+delta/2)/r+offset,()=>{
        c.fillStyle='#ffecb3';c.fillText(glyphs[i],1,1.35)
        c.fillStyle=p.ink;c.fillText(glyphs[i],0,0)
        c.fillStyle='#130b0542';c.fillText(glyphs[i],-.52,-.65)
      })
      pos+=delta
    }
    for(const side of [-1,1])onWall(side*(sum*s/2+27)/r+offset,()=>{
      const leaf=new Path2D('M0 -12Q1 -2 9 0Q1 2 0 12Q-1 2 -9 0Q-1 -2 0 -12Z')
      c.translate(1,1);c.fillStyle='#ffe0a2';c.fill(leaf)
      c.translate(-1,-1);c.fillStyle=p.ink;c.fill(leaf)
    })
  }
  function render(){
    if(!W)return
    v.setAttribute('aria-label','Engraving “'+inscription+'”. Press Enter to edit. Arrows turn and tilt the ring.')
    c.setTransform(k,0,0,k,v.width*.5,v.height*.486)
    c.fillStyle=p.paper;c.fillRect(-W,-H,2*W,2*H)
    c.fillStyle=gradient(-H/2,H/2,['#ffffff38','#ffffff00','#682f290d']);c.fillRect(-W,-H,2*W,2*H)
    const R=316,r=275,h=124*Math.sqrt(1-tilt*tilt),d=R*tilt+h*.5
    shadow(d-6,356,68,.22);shadow(d+2,238,21,.66)
    c.rotate(-.083)
    // The inside and outside walls have separate reflected environments.
    // The inscription is projected in the local tangent basis of each glyph.
    const inner=wall(r,h,1,true)
    c.save();c.clip(inner)
    const back=stops(c.createLinearGradient(-r,0,r,3),[[0,'#2b1706'],[.065,'#ae6f2e'],[.147,'#f9cd79'],[.24,'#edca93'],[.36,'#b87a3d'],[.58,'#ecc480'],[.73,'#ffd991'],[.815,'#9b602f'],[.922,'#381504'],[1,'#eba559']])
    c.fillStyle=back;c.fill(inner)
    for(let i=0;i<100;i++){
      c.beginPath();c.ellipse(0,-h/2+i*h/100,r,r*tilt,0,pi,2*pi)
      c.strokeStyle=i%3?'#fffbd612':'#2e12031a';c.lineWidth=.52;c.stroke()
    }
    c.fillStyle=gradient(-r*tilt-h/2,20,['#2814008f','#2b0d0000','#f5a13c00','#0009']);c.fill(inner)
    lettering(r,h)
    c.restore()
    const rim=new Path2D()
    rim.ellipse(0,-h/2,R,R*tilt,0,0,2*pi)
    rim.moveTo(r,-h/2);rim.ellipse(0,-h/2,r,r*tilt,0,0,2*pi)
    const top=c.createConicGradient(.25,0,-h/2)
    for(const [x,color] of env)top.addColorStop(x,color)
    c.fillStyle=top;c.fill(rim,'evenodd')
    function edge(radius,y,paint,w,a=0,b=2*pi){
      c.beginPath();c.ellipse(0,y,radius,tilt*radius,0,a,b)
      c.strokeStyle=paint;c.lineWidth=w;c.stroke()
    }
    edge(r,-h/2,'#633009',1.8)
    edge(r+2,-h/2,'#fff5ce',1.8)
    edge(R-3,-h/2,'#fff0c1',1.4)
    edge(R,-h/2,'#643c1c',.85)
    const outer=wall(R,h,0,false)
    const shift=turn*39
    c.save();c.clip(outer)
    c.fillStyle=stops(c.createLinearGradient(-R+shift,-67,R+shift,127),env);c.fill(outer)
    for(let i=0;i<108;i++){
      const u=i/108
      const strength=Math.pow(Math.abs(2*u-1),4)
      c.globalAlpha=strength*.76
      edge(R,-h/2+h*u,u<.5?'#fff1c3':'#4c1e0a',2,0,pi)
    }
    c.globalAlpha=1
    edge(R,-h/2+5,'#fffad19a',3,0,pi)
    edge(R,-h/2+9,'#55200a50',.9,0,pi)
    edge(R,h/2-7,'#f3bf788b',2,0,pi)
    edge(R,h/2-3,'#22110577',3,0,pi)
    c.restore()
    edge(R,h/2,'#784522',.95,0,pi)
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=Math.min(2,1550/Math.max(w,h))
    v.width=Math.round(w*d);v.height=Math.round(h*d)
    k=Math.min(v.width/762,v.height/514)
    W=v.width/k;H=v.height/k;render()
  })
  function begin(){
    api.stop();before=inscription;edit.value=inscription
    turn=0;tilt=.48;render()
    edit.hidden=false;edit.focus({preventScroll:true});edit.select()
  }
  api.on(edit,'input',()=>{inscription=edit.value;render()})
  api.on(edit,'keydown',e=>{
    if(e.isComposing)return
    if(e.key==='Escape')inscription=before
    if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();edit.blur();v.focus({preventScroll:true})}
  })
  api.on(edit,'blur',()=>{
    edit.hidden=true;render()
    if(before!==inscription)root.dispatchEvent(new CustomEvent('change',{detail:{text:inscription},bubbles:true,composed:true}))
  })
  api.on(v,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();v.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:turn,h:tilt}
  })
  api.on(v,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const b=v.getBoundingClientRect(),dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)>3)drag.moved=true
    turn=limit(drag.a+dx/b.width*2.35,-1.06,1.06)
    tilt=limit(drag.h-dy/b.height*.62,.32,.6);render()
  })
  api.on(v,'pointerup',e=>{if(drag?.id===e.pointerId&&!drag.moved)begin()})
  api.on(v,'lostpointercapture',()=>{drag=null})
  api.on(v,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();begin();return}
    const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.04],ArrowDown:[0,-.04],Home:[-turn,.48-tilt]}[e.key]
    if(d){api.stop();e.preventDefault();turn=limit(turn+d[0],-1,1);tilt=limit(tilt+d[1],.32,.6);render()}
  })
  function seek(t){
    const u=t*t*(3-2*t)
    turn=sin(2*pi*u)*.67;tilt=.48+.11*sin(pi*u);render()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
