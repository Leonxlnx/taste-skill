export const meta={
  id:'offshoot-sun-paper', title:'Offshoot · Blue prints', kind:'layout', brand:'Offshoot', role:'feature',
  parts:['iodine-tide'], ratio:1.6,
  tags:['botanical','cyanotype','fern','printmaking','workshop'],
  use:'Let visitors try the morning cyanotype workshop by washing a fern silhouette into a sheet of blue paper.',
  interaction:'Pull the flower between Fern and Print, use the arrow keys, or tap the sheet to reverse the wash.',
  defaults:{
    paper:'#d6fe8a',ink:'#102c20',accent:'#55e038',font:'Unbounded, Arial, sans-serif',
    title:'Blue prints',time:'10.30',blue:'#123ca5',stock:'#fffef1',
    note:'The fern keeps the sun off the paper. Rinse the sheet and a white frond appears against the blue.',
    start:'Fern',finish:'Print',duration:1980
  }
}

// A contact pair. Both sheets are struck from exactly the same branching paths.
function fronds(canvas,api,p,blue,wide){
  const w=wide?1300:1050,h=wide?890:1310
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  const dye=blue?p.blue:p.paper
  const depth=blue?'#061551':'#9fba54'
  c.fillStyle=dye;c.fillRect(0,0,w,h)
  let seed=38193
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Soft variations in the brushed coating and fibres; no animation in the canvas.
  const wash=api.el('canvas')
  for(const size of [9,38,151,550]){
    wash.width=size;wash.height=Math.round(h*size/w)
    const b=wash.getContext('2d'),im=b.createImageData(wash.width,wash.height)
    for(let i=0;i<im.data.length;i+=4){
      const k=rnd()
      im.data[i]=im.data[i+1]=im.data[i+2]=Math.round(255*k)
      im.data[i+3]=255
    }
    b.putImageData(im,0,0)
    c.globalCompositeOperation='overlay'
    c.globalAlpha=(blue?.31:.18)*Math.pow(9/size,.23)
    c.drawImage(wash,0,0,w,h)
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
  c.scale(w/1000,h/1000)
  c.lineCap=c.lineJoin='round'
  const pt=([x0,y0,x1,y1,x2,y2,x3,y3],t)=>{
    const u=1-t
    return [x0*u**3+3*x1*u*u*t+3*x2*u*t*t+x3*t**3,
            y0*u**3+3*y1*u*u*t+3*y2*u*t*t+y3*t**3]
  }
  function blade(curve,size,n){
    const rachis=blue?p.stock:p.ink
    c.fillStyle=rachis
    c.beginPath()
    for(const dir of [1,-1])for(let i=0;i<=80;i++){
      const u=dir>0?i/80:1-i/80
      const [x,y]=pt(curve,u),[a,b]=pt(curve,u+.005)
      const r=dir*size*(6.5-6*u)/Math.hypot(a-x,b-y)
      c.lineTo(x-r*(b-y),y+r*(a-x))
    }
    c.fill()
    for(let i=0;i<n;i++)for(const side of [-1,1]){
      const f=(i+(side>0?.37:0))/n
      const t=.114+.88*f
      const [x,y]=pt(curve,t),[a,b]=pt(curve,t+.004)
      c.save()
      c.translate(x,y)
      c.rotate(Math.atan2(b-y,a-x))
      c.scale(size,side*size)
      c.rotate(1.19-.53*f+.10*Math.sin(i*.72+side)+.075*rnd())
      const L=(.90+.13*rnd())*305*(1-f**1.18)**.72*(.79+.21*Math.sin(f*5.2+.22))
      const curl=L*(rnd()*.18-.045)
      const tone=blue?p.stock:i%4===0?'#266232':i%4===1?'#1a4c24':i%4===2?'#235729':p.ink
      c.lineWidth=Math.max(.9,3.8*(1-.8*f))
      c.strokeStyle=tone
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.56*L,curl,L,-curl*.4);c.stroke()
      const m=Math.max(2,Math.round(L/11))
      const height=(26-10*f)*Math.min(1,L/67)
      c.fillStyle=tone
      const leaves=new Path2D(),veins=new Path2D()
      for(let j=0;j<m;j++)for(const dir of [-1,1]){
        const v=(j+(dir>0?.6:.18))/m
        const base=v*L
        const mid=curl*(2*v-2.4*v*v)
        const length=height*(.84+.24*rnd())*(1-.79*v**2.5)
        const reach=(.22+.39*v+.16*rnd())*length
        const breadth=L/m*(.47+.23*rnd())
        const skew=(2-4.8*v)*curl/L
        const point=(u,k)=>{
          const dx=reach*k+u*breadth
          return [base+dx,mid+dir*length*k+skew*dx]
        }
        leaves.moveTo(...point(-.95,0))
        leaves.bezierCurveTo(...point(-1.32,.2),...point(-.5,.36),...point(-.98,.63))
        leaves.quadraticCurveTo(...point(-.58,.57),...point(-.71,.86))
        leaves.lineTo(...point(-.32,.8))
        leaves.quadraticCurveTo(...point(-.20,1.08),...point(.18,.98))
        leaves.lineTo(...point(.56,1.02))
        leaves.bezierCurveTo(...point(1.24,.84),...point(.15,.55),...point(.9,0))
        leaves.closePath()
        veins.moveTo(...point(0,0));veins.quadraticCurveTo(...point(-.18,.44),...point(.05,.81))
      }
      const coverage=.87+.12*rnd()
      c.globalAlpha=blue?coverage:.965
      c.fill(leaves)
      c.globalAlpha=blue?.17:.32
      c.strokeStyle=blue?dye:p.paper
      c.lineWidth=blue?.56:.78
      c.stroke(veins)
      c.globalAlpha=blue?.36:.48
      c.lineWidth=1.05
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.56*L,curl,.94*L,-curl*.28);c.stroke()
      c.restore()
    }
  }
  if(wide){
    blade([1070,920,920,560,780,560,528,525],.64,14)
    blade([90,-75,350,13,396,59,562,104],.51,13)
    blade([34,1085,98,698,460,340,879,102],1.22,18)
  }else{
    blade([-50,575,60,250,151,164,448,-16],.79,15)
    blade([1050,1030,792,886,655,673,707,472],.81,14)
    blade([184,1100,223,727,293,384,880,96],1.12,18)
  }
  const shade=c.createRadialGradient(495,485,285,515,490,682)
  shade.addColorStop(0,'transparent');shade.addColorStop(1,depth)
  c.globalAlpha=.35;c.fillStyle=shade;c.fillRect(0,0,1000,1000)
}

export function mount(root,p,api){
  const {el,svg}=api
  api.css(`
    .bath{position:relative;width:100%;height:100%;background:var(--ink);color:var(--paper);overflow:hidden}
    .sheet{position:absolute;left:-6%;width:60%;height:118%;top:-9%;rotate:-6deg;cursor:pointer;background:var(--stock);padding:1.4cqmin;
      box-shadow:1.1cqmin 1.8cqmin 2.4cqmin #00140c70;touch-action:manipulation}
    .print,.wash{display:block;width:100%;height:100%;pointer-events:none}
    .wash{position:relative}
    .session{position:absolute;left:55%;width:44%;height:100%;top:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:3.4cqh;
      padding:5.7cqh 0 6.1cqh;text-align:center;align-items:center;justify-items:center;pointer-events:none}
    .dial{display:block;width:94%;height:100%;overflow:visible}
    .dial text{fill:var(--ink);font-weight:680;letter-spacing:-.052em}
    .dial .time{font-family:'DM Sans',Arial,sans-serif;font-weight:650;letter-spacing:-.055em}
    .touch{font-family:'DM Sans',Arial,sans-serif;width:82%;pointer-events:auto}
    .note{font-size:clamp(15px,min(1.76cqw,3.15cqh),39px);line-height:1.24;letter-spacing:-.027em;font-weight:480;
      max-height:18cqh;overflow:auto;overflow-wrap:anywhere;max-width:31ch;margin:0 auto;text-wrap:pretty}
    .handle{display:flex;align-items:center;gap:1.05em;margin:3.4cqh auto 0;width:95%;font-size:clamp(17px,min(1.95cqw,3.7cqh),46px)}
    button{min-height:44px;background:transparent;border:none;padding:0;letter-spacing:-.035em;font-weight:650;cursor:pointer;max-width:31%;
      text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
    button:hover{color:var(--accent)}
    button[aria-pressed=true]{text-decoration:underline;text-underline-offset:.18em}
    .rail{flex:1;position:relative;height:max(44px,2.1em);min-width:1em}
    .rail::before{content:'';position:absolute;top:50%;left:0;right:0;height:2px;transform:translateY(-1px);background:var(--paper)}
    .rail input{position:absolute;left:-12px;width:calc(100% + 24px);top:0;height:100%;margin:0;padding:0;opacity:0;cursor:ew-resize}
    .rail input::-webkit-slider-thumb{width:24px;height:40px;-webkit-appearance:none}
    .rail input::-moz-range-thumb{width:24px;height:40px;border:none}
    .rail:focus-within{outline:2px solid currentColor;outline-offset:6px}
    .knob{position:absolute;top:50%;width:1.82em;transform:translate(-50%,-50%);pointer-events:none;overflow:visible}
    @container(max-aspect-ratio: 1/1){
      .sheet{left:-8%;width:116%;height:57%;top:-9%;rotate:6deg;padding:2.6cqmin}
      .session{left:0;width:100%;top:32%;height:65%;padding:0 6.6cqw;gap:1.8cqh}
      .dial{width:82%;margin-left:17%;rotate:-9deg}
      .touch{width:100%}
      .note{font-size:clamp(15px,min(4.79cqw,2.85cqh),30px);max-width:34ch;max-height:17cqh}
      .handle{margin-top:1.55cqh;font-size:clamp(17px,min(5.5cqw,3.35cqh),30px)}
    }
    @container(max-aspect-ratio: 7/10){.dial{margin-left:14%;width:89%}}
    @container(min-aspect-ratio:1/1) and (max-height:480px){
      .session{gap:1.4cqh;padding:2.6cqh 0}.note{font-size:13px;max-height:19cqh}.handle{margin-top:1cqh;font-size:15px}
    }
  `)
  const bath=el('div',{class:'bath'},root)
  bath.style.setProperty('--stock',p.stock)
  const sheet=el('div',{class:'sheet','aria-hidden':'true'},bath)
  const paper=el('div',{class:'wash'},sheet)
  const plant=el('canvas',{class:'print'}),print=el('canvas',{class:'print'})
  const water=api.transition('iodine-tide',paper,plant,print,{paper:p.stock,ink:p.blue,accent:p.paper})
  const session=el('section',{class:'session','aria-label':[p.title,p.time].join(' · ')},bath)
  const dial=svg('svg',{class:'dial',viewBox:'0 0 500 500','aria-hidden':true},session)
  const pts=Array.from({length:56},(_,i)=>{
    const r=i%2?213:249,angle=i*Math.PI/28
    return (250+r*Math.cos(angle)).toFixed(2)+','+(250+r*Math.sin(angle)).toFixed(2)
  })
  const wheel=svg('polygon',{points:pts.join(' '),fill:p.paper},dial)
  function flower(host,x,y,r,color){
    const mark=svg('g',{transform:'translate('+x+' '+y+') scale('+(r/48)+')',fill:color},host)
    for(let k=0;k<6;k++)svg('path',{d:'M0 -2C-14 -10 -19 -37 0 -48C19 -37 14 -10 0 -2Z',transform:'rotate('+(k*60)+')'},mark)
    return mark
  }
  const icon=flower(dial,250,242,73,p.ink)
  const top='M 102 250 A 148 148 0 0 1 398 250',bottom='M 74 250 A 176 176 0 0 0 426 250'
  function curve(path,id,text,size,span,cls){
    svg('path',{id,d:path,fill:'none'},dial)
    const type=svg('text',{'font-size':size,'text-anchor':'middle',class:cls},dial)
    svg('textPath',{href:'#'+id,startOffset:'50%',textLength:Math.min(span,String(text).length*size*.66),lengthAdjust:'spacingAndGlyphs'},type,text)
  }
  curve(top,'sun-band',p.title,59,383,'title')
  curve(bottom,'sun-time',p.time,58,208,'time')
  const box=el('div',{class:'touch'},session)
  el('p',{class:'note'},box,p.note)
  const bar=el('div',{class:'handle'},box)
  const start=el('button',{type:'button'},bar,p.start)
  const rail=el('div',{class:'rail'},bar)
  const input=el('input',{type:'range',min:0,max:100,step:1,value:100,'aria-label':'Cyanotype wash'},rail)
  const thumb=svg('svg',{class:'knob',viewBox:'-52 -52 104 104','aria-hidden':true},rail)
  svg('circle',{r:50,fill:p.ink},thumb)
  const bud=flower(thumb,0,0,48,p.accent)
  const finish=el('button',{type:'button'},bar,p.finish)
  let wide,last=1
  api.resize((w,h)=>{
    const horizontal=w<=h
    if(horizontal===wide)return
    wide=horizontal
    fronds(plant,api,p,false,wide);fronds(print,api,p,true,wide)
  })
  function render(u){
    last=Math.min(1,Math.max(0,u))
    water.seek(last)
    wheel.setAttribute('transform','rotate('+(last*90)+' 250 250)')
    icon.setAttribute('transform','translate(250 242) rotate('+(-120*last)+') scale(1.52)')
    thumb.style.left=last*100+'%'
    bud.setAttribute('transform','rotate('+(last*240)+')')
    start.setAttribute('aria-pressed',String(last===0))
    finish.setAttribute('aria-pressed',String(last===1))
    input.value=String(Math.round(last*100))
    input.setAttribute('aria-valuetext',last===1?p.finish:last===0?p.start:input.value+'% washed')
  }
  function selected(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Number(last>=.5)},bubbles:true,composed:true}))
  }
  function move(to,notify){
    const from=last
    api.tween(p.duration*Math.abs(to-from),t=>{
      render(t===1?to:from+(to-from)*t)
      if(t===1&&notify)selected()
    })
  }
  api.on(input,'input',()=>{api.stop();render(input.valueAsNumber/100)})
  api.on(input,'change',selected)
  api.on(start,'click',()=>move(0,true))
  api.on(finish,'click',()=>move(1,true))
  api.on(sheet,'click',()=>move(last>.5?0:1,true))
  render(1)
  return {seek:t=>render(1-t),play:()=>move(last>.5?0:1,false)}
}
