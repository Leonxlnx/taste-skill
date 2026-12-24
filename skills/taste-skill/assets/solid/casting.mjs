// The command, the local editor and the exported starter all use these
// same settings. The mark carries coverage, including the holes between
// strokes. None of the original picture or font has to go to a visitor.
import '../../scripts/lib/help.mjs';
import { blank,pattern,solid } from './shape.mjs'
import { surfaces,pigment } from './booth.mjs'
import { fit,render } from './raster.mjs'
import { lightbox } from './display.mjs'
import { exportGLB } from './export.mjs'

export const profiles=['cast','press','record','foil']
export const faces=['anybody','bricolage','anton']
export const bases=['Anybody','Bricolage Grotesque','Anton']
export const axes={
  turn:[-180,180,17],lift:[-65,65,13],lean:[-65,65,-8],
  light:[-180,180,0],depth:[.4,2.2,1]
}

export function recipe(input={}){
  const {text='3D',face='anybody',cut='cast',tint=1,size=1600}=input
  if(typeof text!=='string'||text.length>64)throw Error('Use up to 12 Latin letters or numbers.')
  const word=text.normalize('NFC').trim()
  if(!/^(?=.*[a-zA-Z0-9À-ÖØ-öø-ÿ])[a-zA-Z0-9À-ÖØ-öø-ÿ!?&'.,+%#\- ]{1,12}$/u.test(word))
    throw Error('Use up to 12 Latin letters or numbers.')
  if(!faces.includes(face))throw Error('Choose a face from '+faces.join(', ')+'.')
  if(!profiles.includes(cut))throw Error('Choose a cut from '+profiles.join(', ')+'.')
  if(!pigment(tint)&&!(Number.isInteger(tint)&&tint>=0&&tint<surfaces.length))throw Error('Check the finish.')
  if(!Number.isInteger(size)||size<256||size>2400)throw Error('Use a size from 256 to 2400.')
  const result={text:word,cut,tint,face,size}
  if(input.wire!==undefined){
    if(!pigment(input.wire))throw Error('Use six hexadecimal digits for the contour lines.')
    const {wire,reveal=0}=input
    if(!Number.isFinite(reveal)||reveal<0||reveal>1)throw Error('Use reveal between 0 and 1.')
    Object.assign(result,{wire,reveal})
  }else if(input.reveal!==undefined)throw Error('Choose a wire color before using reveal.')
  for(const [key,[low,high,start]] of Object.entries(axes)){
    const value=input[key]===undefined?start:input[key]
    if(!Number.isFinite(value)||value<low||value>high)throw Error('Use '+key+' between '+low+' and '+high+'.')
    result[key]=value
  }
  return result
}

export function canvasOf(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return canvas
}
export function density(mask,high=false){
  return Math.max(1.25,Math.min(high?2.45:3.1,mask.px/(high?330:190)))
}
export async function letter(settings,fonts,high=false){
  const {text,face}=settings
  const i=faces.indexOf(face)
  const name='TasteSolid'+i
  if(!Array.from(document.fonts).some(f=>f.family===name&&f.status==='loaded')){
    const font=new FontFace(name,'url(data:font/woff2;base64,'+fonts[i]+')',{weight:i===2?'400':'100 900'})
    document.fonts.add(await font.load())
  }
  const width=(high?798:430)+(text.length-1)*(high?72:54)
  return blank(text,width,name,[875,780,400][i],[4,14,30][i])
}

async function fromPNG(url){
  if(typeof url!=='string'||url.length>17000000||!/^data:image\/(?:png|webp);base64,/.test(url))
    throw Error('Choose a local transparent PNG.')
  const image=new Image()
  image.src=url
  await image.decode()
  if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>16000000)
    throw Error('Choose an image below 16 megapixels.')
  return image
}

// Read the alpha channel only. Trim the transparent edges, preserve
// proportions, leave a margin for the rim and round the same way when
// the starter loads this shape. A photo is not a silhouette.
export async function cutout(url,high=false){
  const image=await fromPNG(url)
  const scale=Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight))
  const w=Math.max(1,Math.round(image.naturalWidth*scale)),h=Math.max(1,Math.round(image.naturalHeight*scale))
  const imageCanvas=canvasOf(w,h),source=imageCanvas.getContext('2d')
  source.drawImage(image,0,0,w,h)
  const bytes=source.getImageData(0,0,w,h).data
  let a=w,b=h,c=-1,d=-1,count=0
  for(let i=0;i<bytes.length;i+=4){
    if(bytes[i+3]<128)continue
    const x=(i/4)%w,y=Math.floor(i/(4*w))
    if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y
    count++
  }
  if(count===w*h||count<32)throw Error('Choose a solid mark on a transparent ground.')
  const width=c-a+1,height=d-b+1
  const size=high?882:485
  const ratio=size/Math.max(width,height)
  const x=Math.round(width*ratio),y=Math.round(height*ratio)
  if(Math.min(x,y)<size/16)throw Error('The silhouette is too narrow. Use a single mark.')
  const frame=canvasOf(x+18,y+18)
  const ctx=frame.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(imageCanvas,a,b,width,height,9,9,x,y)
  const data=ctx.getImageData(0,0,x+18,y+18).data
  return coverage(data,x+18,y+18,Math.max(76,Math.min(x,y)*1.3))
}
function coverage(bytes,w,h,px){
  const alpha=new Float32Array(w*h)
  for(let i=0;i<alpha.length;i++)alpha[i]=bytes[4*i+3]/255
  return {w,h,alpha,px,depth:100}
}
export function keep(mask){
  const {w,h,alpha,px}=mask
  const plate=canvasOf(w,h).getContext('2d')
  const cover=plate.createImageData(w,h)
  for(let i=0;i<alpha.length;i++)cover.data[4*i+3]=Math.round(255*alpha[i])
  plate.putImageData(cover,0,0)
  return {png:plate.canvas.toDataURL(),px}
}
export async function recover({png,px}){
  const img=await fromPNG(png)
  const w=img.naturalWidth,h=img.naturalHeight
  if(w*h>1600000)throw Error('Use a smaller stencil.')
  const ctx=canvasOf(w,h).getContext('2d')
  ctx.drawImage(img,0,0)
  return coverage(ctx.getImageData(0,0,w,h).data,w,h,px)
}

export function shape(mask,cut,high=false){
  return solid(pattern(mask),{cut,sample:density(mask,high)})
}

export function still(mesh,settings){
  const p={...settings,lock:false,size:.968,hq:true}
  const {aspect}=fit(mesh,512,512,p)
  const limit=settings.size
  const w=Math.max(1,Math.min(limit,Math.round(limit*aspect)))
  const h=Math.max(1,Math.min(limit,Math.round(limit/aspect)))
  const ctx=canvasOf(w,h).getContext('2d')
  const {data}=render(mesh,w,h,p)
  ctx.putImageData(new ImageData(data,w,h),0,0)
  return ctx.canvas
}
export function picture(canvas,accelerated=true){
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error('Use a canvas with a 2D context.')
  let gpu
  const stage=canvasOf(1,1)
  if(accelerated)try{gpu=lightbox(stage)}catch{}
  return {
    accelerated:!!gpu,
    draw(mesh,settings,w,h){
      if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>8000000||w>6000||h>6000)
        throw Error('Use a canvas up to 8 megapixels and 6000 pixels per side.')
      if(canvas.width!==w)canvas.width=w
      if(canvas.height!==h)canvas.height=h
      if(gpu?.draw(mesh,w,h,settings)){
        ctx.clearRect(0,0,w,h)
        ctx.drawImage(stage,0,0)
      }else{
        const {data}=render(mesh,w,h,settings)
        ctx.putImageData(new ImageData(data,w,h),0,0)
      }
    },
    close(){gpu?.dispose();gpu=null;stage.width=stage.height=1}
  }
}

export function dataUrl(content,type='model/gltf-binary'){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onerror=()=>reject(Error('Could not export a file.'))
    reader.onload=()=>resolve(reader.result)
    reader.readAsDataURL(new Blob([content],{type}))
  })
}

export async function artifacts(settings,fonts,upload){
  const get=high=>upload?cutout(upload,high):letter(settings,fonts,high)
  const stencil=keep(await get(false))
  const mesh=shape(await get(true),settings.cut,true)
  const canvas=still(mesh,settings)
  const glb=exportGLB(mesh,settings)
  return {stencil,png:canvas.toDataURL(),glb:await dataUrl(glb),width:canvas.width,height:canvas.height}
}
