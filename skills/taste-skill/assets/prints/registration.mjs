// Decode trusted pictures in the local browser. Corners refer to the
// oriented original. Every exported image is a fresh canvas encoding.
import {center,cut,placement,printLayer,quad} from './decal.mjs'

export function prepare(input={}){
  const {mode='flat',edge='#ffffff',open=false,fill=false}=input
  if(!['label','flat','ink'].includes(mode))throw Error('Use label, flat or ink.')
  if(typeof edge!=='string'||!/^#[0-9a-f]{6}$/i.test(edge))throw Error('Choose a paper color in #RRGGBB.')
  if(typeof fill!=='boolean'||typeof open!=='boolean')throw Error('Use booleans for fill and open.')
  const read=(key,min,max,base)=>{
    const value=input[key]===undefined?base:input[key]
    if(!Number.isFinite(value)||value<min||value>max)throw Error('Use '+key+' from '+min+' to '+max+'.')
    return value
  }
  const state={mode,edge,open,fill,
    x:read('x',0,1,.5),y:read('y',0,1,.5),size:read('size',.01,1,1),
    tilt:read('tilt',-180,180,0),border:read('border',0,.25,.06),
    direction:read('direction',-180,180,-26),radius:read('radius',.012,.4,.085),
    max:read('max',320,2400,1920)
  }
  if(!Number.isInteger(state.max))throw Error('Use a whole number for max.')
  if(input.ratio!==undefined)state.ratio=read('ratio',.01,100)
  if(input.pins!==undefined){
    quad(99999,99999,input.pins)
    state.pins=input.pins.map(([x,y])=>[x,y])
  }
  return state
}

function canvasOf(width,height){
  const node=document.createElement('canvas')
  node.width=width
  node.height=height
  return node
}

export async function pictureOf(src,max){
  const img=new Image()
  img.src=src
  try{await img.decode()}catch{throw Error('Choose a readable photo or artwork file.')}
  const w=img.naturalWidth,h=img.naturalHeight
  if(w<2||h<2||w>99999||h>99999||w*h>50e6)throw Error('Use a still image up to 50 megapixels.')
  const k=Math.min(1,max/Math.max(w,h))
  const canvas=canvasOf(Math.max(2,Math.round(w*k)),Math.max(2,Math.round(h*k)))
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  return {w,h,canvas}
}

export function pixels(art,state){
  const {width:w,height:h}=art.canvas
  const label=state.mode==='label'
  const border=label?state.border:0
  // Leave room for both the die line and the alpha in the downloadable PNG.
  const pad=2*Math.min(w,h)*border
  const k=Math.min(1,Math.sqrt(1870000/((w+pad)*(h+pad))))
  const w1=Math.max(2,Math.floor(w*k)),h1=Math.max(2,Math.floor(h*k))
  const plain=canvasOf(w1,h1)
  const ctx=plain.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(art.canvas,0,0,w1,h1)
  const rgba=ctx.getImageData(0,0,w1,h1)
  if(!rgba.data.some((v,i)=>i%4===3&&v>0))throw Error('This artwork is empty.')
  return label?cut(rgba,{border,color:state.edge,open:state.open}):rgba
}

export function frameFor(photo,state){
  const {w,h}=photo
  const {ratio,size,x,y,tilt,fill,radius,direction,mode}=state
  return {w,h,pins:state.pins??center(w,h),ratio,size,x,y,tilt,fill,radius,direction,mode}
}

function inkCanvas({width,height,data}){
  const canvas=canvasOf(width,height)
  canvas.getContext('2d',{willReadFrequently:true}).putImageData(new ImageData(data,width,height),0,0)
  return canvas
}

// Preserve alpha in all three exports. The PNG button stays lossless.
// A WebP below the editor archive's per-file limit is enough for the page.
function webImage(canvas){
  for(const q of [.97,.91,.83,.72]){
    const src=canvas.toDataURL('image/webp',q)
    if(!src.startsWith('data:image/webp;base64,'))break
    if(src.length<10660000)return src
  }
  throw Error('Use a smaller photo or export in Chrome or Edge.')
}

export function together(photo,image,state){
  const {canvas}=photo
  const {width,height}=canvas
  const spec=frameFor(photo,state)
  const layer=inkCanvas(printLayer(image)(spec,width,height))
  const final=canvasOf(width,height)
  // Use one CPU canvas for both the command and editor downloads.
  const ctx=final.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(canvas,0,0)
  if(spec.mode==='ink')ctx.globalCompositeOperation='multiply'
  ctx.drawImage(layer,0,0)
  return final
}

export function proofOf(photo,image,state,png=true){
  const {canvas}=photo
  const {width,height}=canvas
  const spec=frameFor(photo,state)
  const {corners}=placement(spec,image.width,image.height)
  const pins=corners.flat().map(n=>Number(n.toFixed(4))).join(',')
  const final=together(photo,image,state)
  const file=inkCanvas(image)
  return {width,height,pins,spec,artWidth:image.width,artHeight:image.height,
    png:png?final.toDataURL('image/png'):undefined,poster:webImage(final),
    design:file.toDataURL('image/png'),scene:webImage(canvas)}
}

export async function photographs(settings,photoURL,artURL){
  const options=prepare(settings)
  const [photo,art]=await Promise.all([pictureOf(photoURL,options.max),pictureOf(artURL,1800)])
  return proofOf(photo,pixels(art,options),options)
}
