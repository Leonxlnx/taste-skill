export const meta={
  id:'yard-hoist',title:'Yard hoist',kind:'text',
  tags:['crane','assembly','industrial','signage'],
  use:'Pick a letter out of a construction title with a twin-cable gantry.',
  interaction:'Touch a letter to hoist it. The left and right arrows move the crane. Enter runs a delivery.',
  ratio:1.75,defaults:{text:'LOAD',paper:'#f3c947',ink:'#171818',accent:'#e54c22',font:'Anton, Impact, sans-serif',duration:2750}
}

export function mount(root,p,api){
  const copy=String(p.text||'LOAD').trim()||'LOAD'
  api.css('button{display:block;width:100%;height:100%;border:0;padding:0;background:none;cursor:pointer;touch-action:manipulation;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':'Hoist a letter in '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button)
  const g=canvas.getContext('2d')
  const letters=Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment)
  const blocks=letters.map((letter,index)=>({letter,index})).filter(b=>b.letter.trim())
  const home=Math.floor((blocks.length-1)*.47+.4)
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  let active=home,source=home,aim=home,time=0,w,h,s,cap,base,travel
  function layout(W,H){
    w=W;h=H
    if(!w||!h)return
    const px=Math.min(2,1800/w,1300/h)
    canvas.width=Math.round(px*w);canvas.height=Math.round(px*h)
    g.scale(px,px);g.font='400 150px '+p.font
    const m=g.measureText(copy), tall=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
    let extent=0, cursor=0
    letters.forEach((v,i)=>{
      const metrics=g.measureText(v), width=Math.max(1,metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight)
      const block=blocks[cursor]
      if(block&&block.index===i){
        Object.assign(block,{left:extent,wide:width,top:metrics.actualBoundingBoxAscent,start:metrics.actualBoundingBoxLeft})
        cursor++;extent+=width+10
      }else extent+=metrics.width*.8
    })
    extent=Math.max(1,extent-10)
    s=Math.min(.845*w/extent,h*.495/tall)
    cap=tall*s
    base=.608*h+cap*.505-m.actualBoundingBoxDescent*s
    travel=Math.min(cap*.52,h*.158)
    for(const block of blocks){
      block.x=(w-extent*s)/2+(block.left+block.wide/2)*s
      block.y=base-block.top*s
    }
    draw()
  }
  function line(a,b,x,y,width,color){
    g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.lineWidth=width;g.strokeStyle=color;g.stroke()
  }
  function circle(x,y,r,color){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()
  }
  function rig(x,y,size,ends){
    g.save()
    g.translate(x,y)
    g.scale(size,size)
    for(const d of [-1,1]){
      line(.26*d,-h/size-2,.26*d,0,.043,p.ink)
      if(ends){
        line(.14*d,.25,(ends.x-x)/size+d*ends.gap/size,(ends.y-y)/size,.038,p.ink)
        circle((ends.x-x)/size+d*ends.gap/size,(ends.y-y)/size,.069,p.accent)
      }
    }
    g.fillStyle=p.ink
    g.fillRect(-.51,-.24,1.02,.46)
    g.fillRect(-.215,.17,.43,.155)
    if(!ends){g.lineWidth=.066;g.strokeStyle=p.ink;g.beginPath();g.arc(0,.39,.117,-.5,Math.PI*1.5);g.stroke()}
    g.beginPath();g.rect(-.45,-.18,.9,.29);g.clip()
    g.fillStyle=p.accent
    g.fillRect(-.45,-.18,.9,.29)
    for(let i=-2;i<=2;i++)line(i*.31-.1,.22,i*.31+.17,-.28,.116,p.ink)
    g.restore()
  }
  function draw(){
    if(!w||!h)return
    g.clearRect(0,0,w,h)
    const a=blocks[source],b=blocks[aim],t=time
    const drop=ease(t/.245), go=ease((t-.285)/.39), rise=ease((t-.738)/.262)
    const carried=t<.304?a:t>.68?b:null
    const amount=t<.3?1-drop:rise
    const harness=t<.5?1-ease((t-.245)/.059):ease((t-.68)/.058)
    const x=a.x+(b.x-a.x)*go
    const size=Math.max(1,cap*.234), sway=Math.sin(Math.PI*t*4)*amount*.043*cap
    const bridge=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.262)/.46)))
    const y=a.y+(b.y-a.y)*go-travel*amount-size*.98-bridge*cap*.385
    for(const item of blocks){
      const offset=carried===item?amount:0,dx=carried===item?sway:0,dy=-travel*offset
      const shadow=base+cap*.035, width=item.wide*s
      g.save();g.translate(item.x,shadow)
      g.scale(width*(.68+offset*.17),cap*(.052+.035*offset))
      const gradient=g.createRadialGradient(0,0,0,0,0,1)
      gradient.addColorStop(0,p.ink);gradient.addColorStop(1,'transparent')
      g.globalAlpha=.35-.23*offset;g.fillStyle=gradient;g.fillRect(-1,-1,2,2)
      g.restore()
      g.save()
      g.translate(item.x+dx,item.y+dy)
      if(carried===item)g.rotate(-sway/cap*.68)
      g.scale(s,s)
      const tx=item.start-item.wide/2,ty=item.top
      g.lineJoin='round';g.lineWidth=.92
      for(let j=7;j>=1;j--){
        g.fillStyle=j===7?p.ink:p.accent
        g.fillText(item.letter,tx+j*.78,ty+j*.62)
        if(j===7){g.strokeStyle=p.ink;g.strokeText(item.letter,tx+j*.78,ty+j*.62)}
      }
      g.fillStyle=p.ink;g.fillText(item.letter,tx,ty)
      g.restore()
    }
    rig(x,y,size,carried?{x:x+sway,y:y+(carried.y-travel*amount+cap*.045-y)*harness+size*.32*(1-harness),gap:Math.min(cap*.111,carried.wide*s*.31)*harness+size*.12*(1-harness)}:null)
  }
  function dispatch(index){
    source=active;aim=(index+blocks.length)%blocks.length;active=aim
    api.tween(p.duration*.77,t=>{time=t;draw()})
  }
  function seek(t){
    source=home;aim=(home+1)%blocks.length;active=t<.5?source:aim;time=t;draw()
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail){dispatch(active+1);return}
    const box=button.getBoundingClientRect()
    const hit=(e.clientX-box.left)*w/Math.max(1,box.width)
    let chosen=0
    blocks.forEach(({x},i)=>{if(Math.abs(hit-x)<Math.abs(hit-blocks[chosen].x))chosen=i})
    dispatch(chosen)
  })
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();dispatch(active+(e.key==='ArrowRight'?1:-1))}
  })
  api.resize(layout)
  root.ownerDocument.fonts?.load('400 150px '+p.font,copy).then(()=>{if(!api.signal.aborted)layout(w,h)}).catch(()=>{})
  return {seek,play}
}
