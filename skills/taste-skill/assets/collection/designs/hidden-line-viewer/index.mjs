// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "obj": "",
  "upAxis": "Y",
  "partsBy": "auto",
  "shortNames": true,
  "label": "Inspect the model",
  "part": "",
  "paper": "#F8F6EF",
  "ink": "#102344",
  "accent": "#FF6337",
  "grid": true,
  "pitch": 21,
  "density": 0.18,
  "stroke": 1.55,
  "crease": 38,
  "hatching": 0.85,
  "spacing": 4.7,
  "bearing": -27,
  "elevation": 21,
  "roll": 0,
  "scale": 0.935,
  "showHidden": false,
  "controls": true,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "allLabel": "All parts",
  "edgesLabel": "Hidden lines",
  "resetLabel": "Reset view"
}
const { PI, sin, cos, tan, asin, atan2, pow, exp, floor, ceil, round, abs, min, max, sqrt, hypot, log } = Math
const tau=2*PI, rad=PI/180
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const lerp=(a,b,t)=>a+(b-a)*t
const fract=x=>x-floor(x)
const mod=(n,d)=>(n%d+d)%d
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function random(seed){
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
const rgb=hex=>[1,3,5].map(i=>parseInt(String(hex).slice(i,i+2),16)||0)
const hex=v=>'#'+v.map(x=>round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mix=(from,to,n)=>{
  const a=rgb(from),b=rgb(to)
  return hex(a.map((x,i)=>lerp(x,b[i],clamp(n))))
}
const rgba=(color,alpha)=>'rgba('+rgb(color).join(',')+','+clamp(alpha)+')'
function colors(o,defaults){
  const valid=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
  const pal=Array.isArray(o.colors)?o.colors.filter(valid):[]
  const seq=pal.length?pal:defaults.colors
  return i=>seq[mod(i,seq.length)]
}
function stops(paint,list){
  for(let i=0;i<list.length;i++){
    const a=list[i]
    if(typeof a==='string')paint.addColorStop(i/max(list.length-1,1),a)
    else paint.addColorStop(clamp(a[0]),a[1])
  }
  return paint
}
function circle(ctx,x,y,r,fill){
  if(!(r>0))return
  ctx.beginPath();ctx.arc(x,y,r,0,tau)
  ctx.fillStyle=fill;ctx.fill()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.3,1,0.005],"pitch":[8,64,1],"density":[0.01,0.5,0.005],"stroke":[0.75,3.8,0.05],"crease":[1,89,1],"hatching":[0,1,0.01],"spacing":[2.5,12,0.1],"bearing":[-180,180,0.5],"elevation":[-90,90,0.5],"roll":[-180,180,0.5]}
  for(const [key,[lo,hi,step]] of Object.entries(limits)){
    let n=Number(o[key])
    if(!Number.isFinite(n))n=defaults[key]
    o[key]=clamp(step===1?round(n):n,lo,hi)
  }
  const element=(tag,parent,name)=>{
    const node=doc.createElement(tag)
    if(name)node.className=name
    if(parent)parent.append(node)
    return node
  }
  const host=element('div',root,'view-hidden-line-viewer')
  const canvas=element('canvas',host),ctx=canvas.getContext('2d')
  canvas.setAttribute('aria-hidden','true')
  const off=[],dispose=fn=>off.push(fn)
  const on=(node,type,fn,opts)=>{node.addEventListener(type,fn,opts);dispose(()=>node.removeEventListener(type,fn,opts))}
  const query=win.matchMedia('(prefers-reduced-motion: reduce)')
  const description=s=>{if(s){canvas.setAttribute('role','img');canvas.setAttribute('aria-label',s);canvas.removeAttribute('aria-hidden')}}
  const point=ev=>{
    const box=host.getBoundingClientRect()
    return [(ev.clientX-box.left)*w/max(box.width,.01),(ev.clientY-box.top)*h/max(box.height,.01)]
  }
  let w=1,h=1,ratio=1,reduced=query.matches,alive=true,visible=true,frame=0,last=0,wall=0,t=0
  let dirty=true,again=false,drawing=false
  const speed=()=>reduced?0:clamp(Number(o.speed)||0,0,6)
  // A decoded image or font can arrive after the host leaves the viewport.
  // Allow one static repaint. Never drive animation from an offscreen draw.
  const schedule=()=>{if(alive&&(visible||dirty&&!drawing)&&!doc.hidden&&!frame)frame=win.requestAnimationFrame(update)}
  const request=()=>{dirty=true;schedule()}
  const animate=()=>{if(!reduced){again=true;schedule()}else request()}
  function update(now){
    frame=0
    if(!alive||doc.hidden)return
    if(!visible){if(dirty)paint(0);return}
    if(!dirty&&!again&&!speed())return
    const dt=last?clamp((now-last)/1000,0,.06):0
    if(last&&!dirty&&!again&&dt<1/54){schedule();return}
    t+=dt*speed();wall+=dt;last=now
    paint(dt)
    if(speed()||again||dirty)schedule()
  }
  function paint(dt){
    again=false;dirty=false
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    drawing=true
    try{draw(w,h,t,dt,ratio)}finally{drawing=false;ctx.restore()}
  }
  const draw=initialize()
  const resize=()=>{
    if(!alive)return
    const x=max(1,host.clientWidth),y=max(1,host.clientHeight)
    const r=min(2,win.devicePixelRatio||1,sqrt(4800000/(x*y)))
    if(x===w&&y===h&&r===ratio&&canvas.width===round(w*r))return
    w=x;h=y;ratio=r
    canvas.width=max(1,round(w*r));canvas.height=max(1,round(h*r))
    paint(0)
    if(speed()||again)schedule()
  }
  const observer=new win.ResizeObserver(resize)
  observer.observe(host)
  if(win.IntersectionObserver){
    const io=new win.IntersectionObserver(entries=>{
      visible=entries.at(-1)?.isIntersecting??true
      last=0
      if(visible&&(dirty||again||speed()))schedule()
    })
    io.observe(host)
    dispose(()=>io.disconnect())
  }
  on(query,'change',()=>{reduced=query.matches;last=0;request()})
  on(doc,'visibilitychange',()=>{last=0;if(!doc.hidden&&(dirty||again||speed()))schedule()})
  resize()
  return ()=>{
    if(!alive)return
    alive=false
    if(frame)win.cancelAnimationFrame(frame)
    observer.disconnect()
    for(const fn of off.reverse())fn()
    host.remove()
    canvas.width=canvas.height=1
  }
  function initialize(){
    const clean=(s,d='')=>typeof s==='string'&&s.trim()||d
    const px=v=>v+'px'
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
    const unit=a=>{const d=hypot(...a)||1;return [a[0]/d,a[1]/d,a[2]/d]}
    const fail=message=>{throw new Error(message)}
    const verts=[],faces=[],parts=[]
    const addPart=name=>(parts.push(name),parts.length-1)
    const vertex=(x,y,z)=>(verts.push([x,y,z]),verts.length-1)
    const triangle=(a,b,c,k)=>faces.push([a,b,c,k])
    const quad=(a,b,c,d,k)=>{triangle(a,b,c,k);triangle(a,c,d,k)}
    const custom=!!clean(o.obj)
    host.style.backgroundColor=o.paper
    host.style.setProperty('--paper',o.paper)
    host.style.color=o.ink
    host.style.fontFamily=clean(o.font,defaults.font)
    host.setAttribute('role','region')
    host.setAttribute('aria-label',clean(o.label,defaults.label))
    const alert=element('div',host,'message')
    alert.hidden=true;alert.setAttribute('role','status')
    function warn(message){
     alert.hidden=!message;alert.textContent=message||''
    }
    /* Adapted from the Studio clasp.py model.
    MIT License

    Copyright (c) 2026 Leonxlnx

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
    */
    // Move the original Z-up profiles into a right-handed Y-up frame.
    function clipModel(){
     const body=addPart('Frame'),lock=addPart('Screw lock'),trim=addPart('Collars'),ring=addPart('Split ring')
     function bridge(a,b,k){
       for(let j=0;j<a.length;j++){
         const n=(j+1)%a.length
         quad(a[j],a[n],b[n],b[j],k)
       }
     }
     function cap(row,k,reverse){
       for(let j=2;j<row.length;j++){
         if(reverse)triangle(row[0],row[j],row[j-1],k)
         else triangle(row[0],row[j-1],row[j],k)
       }
     }
     function tube(path,radius,n,k){
       let last
       path.forEach((v,i)=>{
         const axis=unit(sub(path[min(path.length-1,i+1)],path[max(0,i-1)]))
         const x=unit(cross([0,0,1],axis)),y=cross(axis,x)
         const row=range(n,j=>vertex(...v.map((q,m)=>q+radius*(x[m]*cos(tau*j/n)+y[m]*sin(tau*j/n)))))
         if(last)bridge(last,row,k)
         else cap(row,k,true)
         last=row
       })
       cap(last,k,false)
     }
     const side=.294,path=[[side,1.55,0]]
     for(let j=0;j<=96;j++){
       const a=j*PI/48
       if(j===48){path.push([-side,1.698,0]);path.push([-side,1.092,0])}
       else path.push([side*cos(a),(j<48?1.698:1.092)+side*sin(a),0])
     }
     path.push([side,1.213,0])
     tube(path,.0632,30,body)
     function turn(y,h,r,k,bevel=true,band=0){
       const start=faces.length
       const b=min(h*.15,.0095)
       const profile=bevel?[[-h/2,r-b],[-h/2+b,r],[h/2-b,r],[h/2,r-b]]:[[-h/2,r],[h/2,r]]
       let last
       for(const [dy,R] of profile){
         const row=range(42,j=>vertex(side+R*cos(tau*j/42),y+dy,-R*sin(tau*j/42)))
         if(last)bridge(last,row,k)
         else cap(row,k,true)
         last=row
       }
       cap(last,k,false)
       if(band)for(let i=start;i<faces.length;i++)faces[i][4]=band
     }
     turn(1.401,.531,.052,body)
     turn(1.376,.318,.098,lock)
     turn(1.366,.197,.103,lock)
     for(let j=0;j<13;j++)turn(1.28+.014*j,.0096,.109,lock,false,j+1)
     for(const y of [1.207,1.539]){
       turn(y,.047,.085,trim);turn(y,.016,.088,trim,false)
     }
     for(let i=0;i<2;i++){
       const split=range(151,j=>{
         const a=(j/150*2.013+i*.01)*PI
         return [.355*cos(a),.471+.355*sin(a),.022-.046*i+.149*sin(a)]
       })
       tube(split,.0242,16,ring)
     }
     // Present the linked pieces on a diagonal. Uploaded models keep their own axes.
     const a=43*rad
     for(const p of verts){
       const x=p[0],y=p[1]-1
       p[0]=x*cos(a)+y*sin(a);p[1]=y*cos(a)-x*sin(a)
     }
    }
    // Read positions and polygon topology only. No material or texture files are opened.
    function loadOBJ(text){
     if(text.length>2097152||new TextEncoder().encode(text).length>2097152)fail('Use an OBJ file up to 2 MiB.')
     if(/[\0\uFFFD]/.test(text))fail('Use a UTF-8 text OBJ file.')
     const raw=[],weld=new Map(),records=[]
     const names=['','',''],categories=names.map(()=>new Set())
     let count=0,lineNo=0
     const invalid=message=>fail('Line '+lineNo+'. '+message)
     for(const line of text.replace(/\\\r?\n/g,' ').split(/\r\n?|\n/)){
       lineNo++
       const s=line.split('#',1)[0].trim()
       if(!s||! /^(v|f|o|g|usemtl)\s/.test(s))continue
       if(s.length>8192)invalid('Shorten this record.')
       const tok=s.split(/\s+/),kind=tok.shift()
       if(kind==='v'){
         if(raw.length>=32000)fail('Simplify the model to 32,000 vertices or fewer.')
         const p=tok.slice(0,3).map(Number)
         if(p.length!==3||p.some(x=>!Number.isFinite(x)||abs(x)>1e12))invalid('Use three finite coordinates per vertex.')
         const [x,y,z]=p,key=p.join(',')
         if(!weld.has(key))weld.set(key,o.upAxis==='Z'?vertex(x,z,-y):o.upAxis==='X'?vertex(-y,x,z):vertex(x,y,z))
         raw.push(weld.get(key))
       }else if(kind==='f'){
         if(tok.length<3||tok.length>64)invalid('Use 3 to 64 vertices per face.')
         if((count+=tok.length-2)>40000)fail('Simplify the model to 40,000 triangles or fewer.')
         const ids=[]
         for(const token of tok){
           const index=Number(token.split('/',1)[0])
           const i=index<0?raw.length+index:index-1
           if(!Number.isInteger(index)||i<0||i>=raw.length)invalid('A face points to a missing vertex.')
           if(raw[i]!==ids.at(-1))ids.push(raw[i])
         }
         if(ids.length>2&&ids[0]===ids.at(-1))ids.pop()
         if(ids.length>=3){
           records.push({ids,names:names.slice(),lineNo})
           names.forEach((v,i)=>categories[i].add(v))
         }
       }else{
         const i=kind==='g'?0:kind==='o'?1:2
         names[i]=tok.join(' ').slice(0,112)
         if(i===1)names[0]=''
       }
     }
     // Prefer named groups. Fall back to distinct objects and then to materials.
     const manual=['group','object','material'].indexOf(o.partsBy)
     let column=manual<0?categories.findIndex(c=>c.size>1):manual
     if(column<0)column=max(0,categories.findIndex(c=>!c.has('')))
     const map=new Map()
     for(const record of records){
       lineNo=record.lineNo
       const key=record.names[column]||'Ungrouped'
       if(!map.has(key)){
         if(map.size>=256)fail('Choose a grouping with no more than 256 parts.')
         map.set(key,addPart(key))
       }
       splitFace(record.ids,map.get(key))
     }
     function splitFace(ids,k){
       const emit=(a,b,c)=>triangle(a,b,c,k)
       if(ids.length===3){emit(...ids);return}
       // Project along the dominant normal and clip ears, including concave faces.
       const normal=[0,0,0],ref=verts[ids[0]]
       for(let j=2;j<ids.length;j++){
         const n=cross(sub(verts[ids[j-1]],ref),sub(verts[ids[j]],ref))
         for(let q=0;q<3;q++)normal[q]+=n[q]
       }
       let axis=0
       for(let j=1;j<3;j++)if(abs(normal[j])>abs(normal[axis]))axis=j
       if(!normal[axis])return
       const sign=Math.sign(normal[axis]),x=(axis+1)%3,y=(axis+2)%3
       const turn=(a,b,c)=>sign*((b[x]-a[x])*(c[y]-a[y])-(b[y]-a[y])*(c[x]-a[x]))
       const eps=abs(normal[axis])*1e-12
       while(ids.length>3){
         const n=ids.length
         let found=false
         for(let i=0;i<n;i++){
           const ia=ids[(i+n-1)%n],ib=ids[i],ic=ids[(i+1)%n]
           const a=verts[ia],b=verts[ib],c=verts[ic],area=turn(a,b,c)
           if(area< -eps)continue
           if(area>eps){
             let inside=false
             for(const id of ids){
               if(id===ia||id===ib||id===ic)continue
               const p=verts[id]
               if(turn(a,b,p)>= -eps&&turn(b,c,p)>= -eps&&turn(c,a,p)>= -eps){inside=true;break}
             }
             if(inside)continue
             emit(ia,ib,ic)
           }
           ids.splice(i,1);found=true;break
         }
         if(!found)invalid('Export this polygon as triangles.')
       }
       emit(...ids)
     }
    }
    let edges=[],normals=[],averages=[],radius=0
    function prepare(){
     if(custom)loadOBJ(o.obj);else clipModel()
     const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity]
     const used=new Set()
     let keep=0
     for(const f of faces){
       const [a,b,c]=f
       const normal=unit(cross(sub(verts[b],verts[a]),sub(verts[c],verts[a])))
       if(dot(normal,normal)<.5)continue
       normals.push(normal);faces[keep++]=f
       used.add(a);used.add(b);used.add(c)
     }
     faces.length=keep
     if(!keep)fail('Choose an OBJ with vertices and polygon faces.')
     for(const id of used){
       const p=verts[id]
       for(let i=0;i<3;i++){low[i]=min(low[i],p[i]);high[i]=max(high[i],p[i])}
     }
     const mid=low.map((q,i)=>(q+high[i])/2)
     const size=max(...sub(high,low))
     if(!(size>1e-12))fail('Export the model in larger units.')
     averages=verts.map((v,id)=>{
       if(used.has(id)){
         const p=verts[id]=v.map((q,i)=>(q-mid[i])/size)
         radius=max(radius,hypot(...p))
       }else verts[id]=[0,0,0]
       return [0,0,0]
     })
     // A shared edge is a crease, part seam or silhouette. Suppress triangulation seams.
     const table=new Map(),stride=verts.length
     for(let i=0;i<faces.length;i++){
       const f=faces[i],n=normals[i]
       for(let j=0;j<3;j++){
         const a=f[j],b=f[(j+1)%3],p=averages[a]
         p[0]+=n[0];p[1]+=n[1];p[2]+=n[2]
         const key=min(a,b)*stride+max(a,b)
         const edge=table.get(key)
         if(!edge){table.set(key,[a,b,i,-1,0]);continue}
         edge[3]=i
         const old=normals[edge[2]]
         const facing=edge[0]===a?-1:1
         edge[4]=dot(n,old)*facing<cos(o.crease*rad)||faces[edge[2]][3]!==f[3]?1:2
         if(facing===-1)edge[4]*=-1
       }
     }
     edges=Array.from(table.values())
     averages=averages.map(unit)
    }
    try{prepare()}catch(error){warn(error.message||'Unable to read the model.');return()=>{}}
    const proj=new Float32Array(verts.length*3)
    const front=new Float32Array(faces.length)
    const brightness=new Float32Array(faces.length)
    const shading=new Float32Array(verts.length)
    let depth,owner,pixels,image,sw=0,sh=0,ribStride=1,magnify=1,sceneH=0
    const surface=element('canvas'),buffer=surface.getContext('2d')
    dispose(()=>{
     surface.width=surface.height=1
     image=pixels=depth=owner=null
     verts.length=faces.length=edges.length=normals.length=averages.length=0
    })
    let yaw=o.bearing,pitch=o.elevation,roll=o.roll,hidden=o.showHidden,drag=null
    let selected=clean(o.part)?parts.indexOf(clean(o.part)):(custom?-1:1)
    const stage=element('button',host,'orbit')
    stage.type='button'
    stage.setAttribute('aria-label',clean(o.label,defaults.label))
    stage.setAttribute('aria-description','Drag or use arrow keys to rotate. Enter selects the next part. Home resets the view.')
    stage.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home')
    const footer=element('div',host,'mesh-controls')
    const picker=element('span',footer,'part-holder'),select=element('select',picker)
    select.setAttribute('aria-label','Highlight part')
    // A CAD export often repeats the asset name on every part. Retain the source keys for events.
    const displayNames=(()=>{
     if(!custom||!o.shortNames)return parts
     const stem=parts[0].split('_')
     let prefix=''
     for(let i=1;i<stem.length;i++){
       const attempt=stem.slice(0,i).join('_')+'_'
       if(parts.every(key=>key.startsWith(attempt)&&key.length>attempt.length))prefix=attempt
     }
     const names=parts.map(key=>{
       const tail=key.slice(prefix.length).replaceAll('_',' ').trim()
       return tail?tail[0].toUpperCase()+tail.slice(1):key
     })
     return new Set(names).size===parts.length?names:parts
    })()
    for(const [i,name] of [clean(o.allLabel,defaults.allLabel),...displayNames].entries()){
     const opt=element('option',select)
     opt.value=String(i-1);opt.textContent=name;opt.title=parts[i-1]||name
    }
    select.value=String(selected)
    picker.hidden=parts.length<2
    const actions=element('div',footer,'actions')
    const button=(name,cls)=>{
     const b=element('button',actions,cls)
     b.textContent=b.title=name;b.type='button'
     return b
    }
    const back=button(clean(o.edgesLabel,defaults.edgesLabel),'hidden-lines')
    back.setAttribute('aria-pressed',String(hidden))
    const home=button(clean(o.resetLabel,defaults.resetLabel),'reset')
    footer.hidden=!o.controls
    const status=element('span',host,'readout')
    status.setAttribute('role','status')
    const announce=()=>{
     const selection=displayNames[selected]||clean(o.allLabel,defaults.allLabel)
     const words=selection+', '+round(yaw)+'° bearing, '+round(pitch)+'° elevation'
     status.textContent=words
     select.title=parts[selected]||selection
    }
    announce()
    function notify(){
     host.dispatchEvent(new win.CustomEvent('meshchange',{bubbles:true,detail:{
       part:parts[selected]||'',index:selected,bearing:yaw,elevation:pitch,roll,showHidden:hidden
     }}))
    }
    function commit(){
     announce();request();notify()
    }
    function choose(i){
     selected=i;select.value=String(selected);commit()
    }
    on(select,'change',()=>choose(Number(select.value)))
    on(back,'click',()=>{hidden=!hidden;back.setAttribute('aria-pressed',String(hidden));commit()})
    function reset(){
     yaw=o.bearing;pitch=o.elevation;roll=o.roll;commit()
    }
    on(home,'click',reset)
    const wrap=a=>mod(a+180,360)-180
    on(stage,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const step=e.shiftKey?2:10
     if(e.key==='Home')reset()
     else if(e.key==='Escape')choose(-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
       yaw=wrap(yaw+step*(e.key==='ArrowRight'?1:-1));commit()
     }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
       pitch=clamp(pitch+step*(e.key==='ArrowDown'?1:-1),-90,90);commit()
     }else return
     e.preventDefault()
    })
    on(stage,'click',e=>{if(e.detail===0)choose(selected>=parts.length-1?-1:selected+1)})
    on(stage,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag)return
     const [x,y]=point(e)
     drag={x,y,yaw,pitch,id:e.pointerId,moved:false}
     stage.setPointerCapture(e.pointerId)
    })
    on(stage,'pointermove',e=>{
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y
     if(!drag.moved&&hypot(dx,dy)<4)return
     drag.moved=true
     const gain=210/max(180,min(w,sceneH))
     yaw=wrap(drag.yaw+dx*gain);pitch=clamp(drag.pitch+dy*gain,-90,90)
     request()
    })
    function release(e){
     if(drag?.id!==e.pointerId)return
     const d=drag;drag=null
     if(e.type!=='pointerup'){yaw=d.yaw;pitch=d.pitch;request();return}
     if(d.moved){commit();return}
     const [x,y]=point(e)
     let pick=-1,dist=Infinity
     if(owner){
       const cx=floor(x*magnify),cy=floor(y*magnify)
       const pad=ceil(magnify*(e.pointerType==='touch'?6:2))
       for(let j=max(0,cy-pad);j<=min(sh-1,cy+pad);j++)for(let i=max(0,cx-pad);i<=min(sw-1,cx+pad);i++){
         const face=owner[j*sw+i],d=(j-cy)**2+(i-cx)**2
         if(face>=0&&d<dist){dist=d;pick=faces[face][3]}
       }
     }
     choose(pick===selected?-1:pick)
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(stage,type,release)
    // Orthographic projection. Keep the apparent scale close to the home view while orbiting.
    function homeBounds(){
     const a=o.bearing*rad,b=o.elevation*rad,r=o.roll*rad
     let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
     for(const [x,y,z] of verts){
       const u=cos(a)*x+sin(a)*z,v=sin(a)*sin(b)*x+cos(b)*y-cos(a)*sin(b)*z
       const i=u*cos(r)+v*sin(r),j=u*sin(r)-v*cos(r)
       x0=min(x0,i);x1=max(x1,i);y0=min(y0,j);y1=max(y1,j)
     }
     return [max(x1-x0,.001),max(y1-y0,.001)]
    }
    const [homeWidth,homeHeight]=homeBounds()
    function project(W,H,detail){
     const a=yaw*rad,b=pitch*rad,r=roll*rad
     const left=[cos(a),0,sin(a)],up=[sin(a)*sin(b),cos(b),-cos(a)*sin(b)]
     const X=left.map((q,i)=>cos(r)*q+sin(r)*up[i]),Y=left.map((q,i)=>sin(r)*q-cos(r)*up[i])
     const Z=cross(left,up),light=X.map((q,i)=>-.44*q-.73*Y[i]+.52*Z[i])
     let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
     for(let i=0;i<verts.length;i++){
       const k=i*3,p=verts[i]
       const x=proj[k]=dot(p,X),y=proj[k+1]=dot(p,Y)
       proj[k+2]=dot(p,Z)
       x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y)
       const n=averages[i]
       shading[i]=dot(n,light)
     }
     let work=0
     for(let i=0;i<faces.length;i++){
       const face=faces[i],n=normals[i],f=front[i]=dot(n,Z)
       brightness[i]=dot(n,light)*(f<0?-1:1)
       const a=face[0]*3,b=face[1]*3,c=face[2]*3
       const x=proj[a],y=proj[a+1],u=proj[b],v=proj[b+1],s=proj[c],t=proj[c+1]
       work+=(max(x,u,s)-min(x,u,s))*(max(y,v,t)-min(y,v,t))
     }
     const fit=min(max(1,W-12)/max(x1-x0,.001),max(1,H-12)/max(y1-y0,.001))
     const homeSize=min(max(1,W-12)/homeWidth,max(1,H-12)/homeHeight,min(W,H)/max(.001,radius*1.35))
     const zoom=o.scale*min(homeSize,fit)
     ribStride=zoom<238?4:zoom<344?3:zoom<515?2:1
     // Cap raster work, including models with many overlapping surfaces.
     magnify=min(detail,sqrt((drag?.moved?420000:1580000)/(W*H)),sqrt(19000000/max(1,work*zoom*zoom)))
     if(magnify<.25){warn('This mesh has too many overlapping surfaces. Export a lighter version.');owner=null;return false}
     warn('')
     const u=ceil(W*magnify),v=ceil(H*magnify)
     if(sw!==u||sh!==v||!owner){
       sw=surface.width=u;sh=surface.height=v
       image=buffer.createImageData(sw,sh);pixels=new Uint32Array(image.data.buffer)
       depth=new Float32Array(sw*sh);owner=new Int32Array(sw*sh)
     }
     const cx=(x0+x1)/2,cy=(y0+y1)/2
     for(let i=0;i<proj.length;i+=3){
       proj[i]=(W*.5+(proj[i]-cx)*zoom)*magnify
       proj[i+1]=(H*.5+(proj[i+1]-cy)*zoom)*magnify
       proj[i+2]*=zoom*magnify
     }
     return true
    }
    function inkTable(base,ink){
     const a=rgb(base),b=rgb(ink),bytes=new Uint8ClampedArray(256*4)
     for(let i=0;i<256;i++){
       for(let j=0;j<3;j++)bytes[i*4+j]=lerp(a[j],b[j],i/255)
       bytes[i*4+3]=255
     }
     return new Uint32Array(bytes.buffer)
    }
    const flat=inkTable(o.paper,o.ink),tinted=inkTable(o.accent,o.ink)
    function raster(){
     depth.fill(-Infinity);owner.fill(-1);pixels.fill(0)
     const pitch=max(3.2,o.spacing*clamp(min(w,sceneH)/546,.74,1.42))*magnify
     const slope=.707107/pitch,threshold=cos(o.crease*rad)
     for(let id=0;id<faces.length;id++){
       const f=faces[id],n=normals[id],ai=f[0],bi=f[1],ci=f[2]
       if(f[4]&&(f[4]-1)%ribStride)continue
       const a=ai*3,b=bi*3,c=ci*3
       const x=proj[a],y=proj[a+1],z=proj[a+2]
       const u=proj[b],v=proj[b+1],p=proj[c],q=proj[c+1]
       const det=(u-x)*(q-y)-(v-y)*(p-x)
       if(abs(det)<.00001)continue
       const l=max(0,ceil(min(x,u,p)-.5)),r=min(sw-1,floor(max(x,u,p)-.5))
       const t=max(0,ceil(min(y,v,q)-.5)),end=min(sh-1,floor(max(y,v,q)-.5))
       if(l>r||t>end)continue
       const bx=(q-y)/det,by=(x-p)/det,cx=(y-v)/det,cy=(u-x)/det
       const dzb=proj[b+2]-z,dzc=proj[c+2]-z
       const startB=(l+.5-x)*bx,startC=(l+.5-x)*cx
       const sign=front[id]<0?-1:1
       const L=brightness[id],A=dot(n,averages[ai])>=threshold?sign*shading[ai]:L
       const B=(dot(n,averages[bi])>=threshold?sign*shading[bi]:L)-A
       const C=(dot(n,averages[ci])>=threshold?sign*shading[ci]:L)-A
       const palette=f[3]===selected?tinted:flat
       for(let j=t;j<=end;j++){
         let s=startB+(j+.5-y)*by,d=startC+(j+.5-y)*cy
         for(let i=l,index=j*sw+l;i<=r;i++,index++,s+=bx,d+=cx){
           if(s< -1e-6||d< -1e-6||s+d>1.000001)continue
           const distance=z+s*dzb+d*dzc
           if(distance<depth[index])continue
           depth[index]=distance;owner[index]=id
           let tone=0
           if(o.hatching){
             const shade=clamp(.65-(A+s*B+d*C)*.72)
             const a=(i+j)*slope,coverage=abs(fract(a)-.5)
             const stripe=clamp((shade*.33-coverage)*pitch+.45)
             const b=(i-j)*slope*.71,extra=clamp(((shade-.72)*.56-abs(fract(b)-.5))*pitch+.2)
             tone=round(o.hatching*(max(stripe,extra)*202+shade*29))
           }
           pixels[index]=palette[tone]
         }
       }
     }
     buffer.putImageData(image,0,0)
     ctx.drawImage(surface,0,0,sw/magnify,sh/magnify)
    }
    // Compare each candidate segment to the frontmost triangle along its projected length.
    function trace(){
     const visible=[],crease=[],ghost=[]
     const s=magnify
     for(const [a,b,f,g,type] of edges){
       if(faces[f][4]&&(faces[f][4]-1)%ribStride)continue
       const outline=g<0||(front[f]>1e-7)!==(front[g]*(type<0?-1:1)>1e-7)
       if(!outline&&abs(type)===2)continue
       const i=a*3,j=b*3,x=proj[i],y=proj[i+1],z=proj[i+2]
       const dx=proj[j]-x,dy=proj[j+1]-y,dz=proj[j+2]-z
       const len=hypot(dx,dy)
       if(len<.38*s)continue
       const samples=clamp(ceil(len*.95),1,1200)
       let from=0,state
       for(let k=0;k<=samples;k++){
         const t=(k+.5)/samples
         const index=floor(y+dy*t)*sw+floor(x+dx*t)
         const face=owner[index]
         const d=z+dz*t+.85
         let show=face===f||face===g||d>=depth[index]
         if(outline&&!show){
           // A grazing contour can straddle two pixels. Test either side of the edge.
           const step=abs(dx)>abs(dy)?sw:1
           show=d>=depth[index-step]||d>=depth[index+step]
         }
         if(!k)state=show
         if(k===samples||state!==show){
           const end=k/samples
           if(state||hidden){
             const data=state?(outline?visible:crease):ghost
             data.push((x+dx*from)/s,(y+dy*from)/s,(x+dx*end)/s,(y+dy*end)/s)
           }
           state=show;from=end
         }
       }
     }
     const width=clamp(o.stroke*clamp(min(w,sceneH)/485,.74,1.35),1.25,4)
     const draw=(segments,width,color)=>{
       ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath()
       for(let i=0;i<segments.length;i+=4){
         ctx.moveTo(segments[i],segments[i+1]);ctx.lineTo(segments[i+2],segments[i+3])
       }
       ctx.stroke()
     }
     ctx.lineJoin=ctx.lineCap='round'
     if(hidden){
       ctx.setLineDash([2.4,4.2]);draw(ghost,max(1,width*.68),rgba(o.ink,.46));ctx.setLineDash([])
     }
     draw(crease,max(1.02,width*.72),o.ink)
     draw(visible,width,o.ink)
    }
    return(W,H)=>{
     const foot=o.controls?clamp(H*.099,46,74):0
     sceneH=max(1,H-foot)
     host.style.setProperty('--bottom',px(foot))
     host.style.setProperty('--unit',px(clamp(min(W/48,H/40),13,18)))
     if(o.grid){
       const d=max(10,o.pitch*clamp(W/755,.75,1.3))
       ctx.fillStyle=rgba(o.ink,o.density);ctx.beginPath()
       const r=clamp(d/30,.52,1)
       for(let y=sceneH/2%d;y<sceneH;y+=d)for(let x=W/2%d;x<W;x+=d){
         ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,tau)
       }
       ctx.fill()
     }
     const detail=drag?.moved?min(1.32,ratio):max(2,ratio)
     if(!project(W,sceneH,detail))return
     raster();trace()
    }
  }
}
