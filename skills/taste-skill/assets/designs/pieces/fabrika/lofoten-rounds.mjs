export const meta={
 id:'lofoten-rounds',title:'Lofoten rounds',kind:'component',ratio:1.55,
 tags:['sweater','colourwork','knitting','palette'],
 use:'Build a three-yarn palette for a round yoke. Each ball supplies a different part of the stranded repeat.',
 interaction:'Press a ball of yarn to wind on the next shade. Tab and press Space or Enter to change each yarn independently.',
 defaults:{paper:'#9abbad',ink:'#183747',accent:'#c33427',wool:'#f7edcf',purl:'#518ba2',duration:3000}
}
export function mount(root,p,api){
 api.css(`
  .loom{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
  .loom canvas{width:100%;height:100%;display:block}
  .loom button{position:absolute;display:block;border:0;background:transparent;padding:0;cursor:pointer;border-radius:50%;color:var(--ink);outline-offset:0}
  .loom button:hover{filter:brightness(1.055)}
 `)
 const frame=api.el('div',{class:'loom'},root)
 const flat=api.el('canvas',{'aria-hidden':'true'},frame),c=flat.getContext('2d')
 const colors=[[p.ink,'#862943','#2a5841'],[p.accent,'#d49520','#9c4273'],[p.purl,'#8164a6','#ec7e39']]
 const yarnNames=['Ground stripe','Stars','Diamonds']
 const balls=yarnNames.map((name,i)=>{
  const btn=api.el('button',{type:'button','aria-label':'Change yarn for '+name.toLowerCase(),title:name},frame)
  const canvas=api.el('canvas',{width:270,height:270,'aria-hidden':'true'},btn)
  api.on(btn,'click',()=>wind(i))
  return {btn,ctx:canvas.getContext('2d')}
 })
 let width=860,height=540,offsetX=525,offsetY=0,compact=false,rows=760
 const shades=[0,0,0],active=[0,0,0]
 const wool=p.wool,dark='#112b34'
 const fabric=api.el('canvas'),f=fabric.getContext('2d')
 const size=1.5
 function line(ctx,d,color,w){
  ctx.strokeStyle=color;ctx.lineWidth=w
  ctx.stroke(new Path2D(d))
 }
 function ellipse(ctx,x,y,a,b,color){
  ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()
 }
 function gradient(ctx,x,y,xx,yy,stops){
  const g=ctx.createLinearGradient(x,y,xx,yy)
  for(const [t,col] of stops)g.addColorStop(t,col)
  return g
 }
 const jumper=new Path2D('M-110 48Q-224 67 -307 134Q-337 160 -356 291L-456 1350H456L356 291Q337 160 307 134Q224 67 110 48Z')
 const motif=[
  '000000010000000','010000111000010','001001111100100','000101111101000','000010111010000',
  '001100010001100','011110101011110','111111010111111','011110101011110','001100010001100',
  '000010111010000','000101111101000','001001111100100','010000111000010','000000010000000'
 ]
 function thread(i,j){
  const x=((i%18)+18)%18,y=j-9
  if(j===0||j===3||j===8||j===26||j===31||j===34)return 0
  if(j===2||j===32)return (x%3===0)?1:2
  if(j===5||j===7||j===28||j===30)return (x%4===0)?2:-1
  if(j===6||j===29)return (x%2===1)?2:(x%4?1:0)
  if(j>8&&j<26){
   if(x===0||x===1||x===17)return Math.abs(x===0?0:1)+Math.abs(y-8)<=2?2:0
   if(motif[y-1]?.[x-2]==='1')return 1
   return Math.abs(x-9)+Math.abs(y-8)===3?2:-1
  }
  if(j>35&&j%6===1&&(i+(j%12===1?0:3))%6===0)return 2
  return -1
 }
 function prepare(){
  fabric.width=1170;fabric.height=rows*size
  f.setTransform(size,0,0,size,585,0)
  f.lineJoin='round';f.lineCap='round'
  f.save()
  f.clip(jumper)
  f.fillStyle='#817967';f.fillRect(-390,0,780,rows)
  const fibers=Array.from({length:4},()=>new Path2D())
  const glint=new Path2D()
  for(let j=-19;j<Math.ceil((rows-125)/7.2);j++){
   for(let i=-54;i<=54;i++){
    const x=i*7.5,y=168+j*7.2-148*(1-Math.exp(-x*x/47200))*Math.max(.15,1-Math.max(j-30,0)/58)
    if(y<34||y>rows+5)continue
    const a=thread(i,j)+1
    const g=fibers[a],slope=-.0062*x*Math.exp(-x*x/47200)
    g.moveTo(x-2.6,y-2.8-2.6*slope);g.lineTo(x,y+3.1);g.lineTo(x+2.6,y-2.8+2.6*slope)
    glint.moveTo(x-2.8,y-2.8-2.6*slope);glint.lineTo(x-.6,y+2.6)
    glint.moveTo(x+.5,y+1.6);glint.lineTo(x+2.1,y-2.7+2.1*slope)
   }
  }
  for(const [i,g] of fibers.entries()){
   f.strokeStyle=i===0?wool:colors[i-1][shades[i-1]];f.lineWidth=4.68;f.stroke(g)
  }
  f.strokeStyle='rgba(255,255,255,.35)';f.lineWidth=1.05;f.stroke(glint)
  f.fillStyle=gradient(f,-374,0,372,0,[[0,'#11273580'],[.11,'#17223915'],[.165,'#1c243e52'],[.25,'#1b243115'],[.45,'#fffcec16'],[.71,'#1c243500'],[.86,'#0c182d54'],[.96,'#ffffff0d'],[1,'#0e203583']])
  f.fillRect(-390,0,780,rows)
  f.restore()
  ellipse(f,0,100,137,86,'#10223251')
  ellipse(f,0,91,137,85,colors[0][shades[0]])
  for(let i=0;i<122;i++){
   const a=i/122*Math.PI*2,x=Math.cos(a),y=Math.sin(a)
   const d=`M${x*97} ${90+y*51}L${x*136} ${91+y*84}`
   line(f,d,'#0816228a',3.3)
   line(f,`M${x*97-1} ${89+y*51}L${x*136-1} ${90+y*84}`,'#fffae76b',1.8)
  }
  ellipse(f,0,90,98,51,gradient(f,0,38,0,143,[[0,dark],[1,colors[0][shades[0]]]]))
  f.beginPath();f.ellipse(0,91,102,56,0,0,2*Math.PI);f.strokeStyle=wool;f.lineWidth=4;f.stroke()
  f.beginPath();f.ellipse(0,91,128,78,0,0,2*Math.PI);f.strokeStyle=colors[1][shades[1]];f.lineWidth=5;f.stroke()
 }
 function center(i){return compact?[115+i*204,93]:[Math.max(82,106+(width-860)*.28)+(i===1?-9:16),99+169*i]}
 function ball(i){
  const k=balls[i].ctx,col=colors[i][shades[i]]
  k.setTransform(1.8,0,0,1.8,135,135);k.clearRect(-75,-75,150,150)
  ellipse(k,2,7,67,65,'#09192032')
  ellipse(k,0,0,65,65,col)
  k.save();k.clip()
  for(let j=0;j<4;j++){
   k.save();k.rotate(.2+j*1.23)
   for(let h=-65;h<68-j*18;h+=5){
    const d=`M${h-29} -80Q${h+35} 8 ${h-26} 80`
    line(k,d,'#0713237a',6.9);line(k,d,col,5.7)
    line(k,`M${h-30} -80Q${h+34} 8 ${h-27} 80`,'#fff7da60',1.25)
   }
   k.restore()
  }
  const shade=k.createRadialGradient(-21,-27,8,-11,-13,82)
  shade.addColorStop(0,'#fff8e535');shade.addColorStop(.63,'#07132300');shade.addColorStop(1,'#031329a3')
  k.fillStyle=shade;k.fillRect(-75,-75,150,150);k.restore()
  balls[i].btn.setAttribute('aria-label',yarnNames[i]+', yarn '+(shades[i]+1)+' of 3. Change shade')
 }
 function render(){
  prepare()
  c.setTransform(size,0,0,size,0,0)
  c.clearRect(0,0,width,height)
  for(let i=0;i<3;i++){
   const [x,y]=center(i)
   const d=compact?`M${x} ${y}c-104 129 125 55 56 246`:`M${x} ${y}c78 -65 41 96 138 42s52 -53 ${offsetX-x-115} -58`
   line(c,d,'#10233780',8);line(c,d,colors[i][shades[i]],6);line(c,d,'#fffdee59',1.6)
   ball(i)
  }
  c.drawImage(fabric,offsetX-390,offsetY,780,rows)
 }
 function update(arr){
  if(arr.every((a,i)=>a===shades[i]))return
  shades.splice(0,3,...arr);render()
 }
 function wind(i){
  for(const {btn} of balls)btn.style.transform=''
  active[i]=(active[i]+1)%3
  const to=active.slice()
  api.tween(Math.min(700,p.duration*.24),t=>{
   if(t>=.45)update(to)
   balls[i].btn.style.transform='rotate('+(360*(.5-.5*Math.cos(t*Math.PI)))+'deg)'
  })
  root.dispatchEvent(new CustomEvent('select',{detail:{index:i,shades:to},bubbles:true,composed:true}))
 }
 api.resize((w,h)=>{
  const ratio=Math.max(.41,Math.min(2.45,w/Math.max(1,h)))
  compact=ratio<1.27
  width=compact?636:Math.round(540*ratio);height=compact?Math.ceil(636/ratio):540
  offsetX=compact?318:Math.min(width-286,Math.max(width-402,width*.62));offsetY=compact?172:0
  rows=compact?Math.max(760,height-offsetY+4):560
  flat.width=width*size;flat.height=height*size
  const scale=Math.min(w/width,h/height)*1.02
  frame.style.top=h-height*scale*.5+'px'
  frame.style.width=width*scale+'px';frame.style.height=height*scale+'px'
  balls.forEach(({btn},i)=>{
   const [x,y]=center(i)
   Object.assign(btn.style,{left:(x-75)/width*100+'%',top:(y-75)/height*100+'%',width:150/width*100+'%',height:150/height*100+'%'})
  })
  render()
 })
 function seek(t){
  const next=balls.map(({btn},i)=>{
   const u=Math.max(0,Math.min(1,t*3-i))
   btn.style.transform='rotate('+(360*(.5-.5*Math.cos(u*Math.PI)))+'deg)'
   return u>.45?1:0
  })
  active.splice(0,3,...next);update(next)
 }
 return {seek,play:()=>api.tween(p.duration,seek)}
}
