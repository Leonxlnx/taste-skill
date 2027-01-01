// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#edecf1",
  "ink": "#201d2d",
  "colors": [
    "#b8b2f6",
    "#6dcadf",
    "#86e4d7",
    "#ffd993",
    "#ff8454",
    "#cb394d"
  ],
  "crossings": [
    {
      "x": 0.26,
      "y": 0.224
    },
    {
      "x": 0.583,
      "y": 0.236
    },
    {
      "x": 0.814,
      "y": 0.28
    },
    {
      "x": 0.39,
      "y": 0.463
    },
    {
      "x": 0.536,
      "y": 0.539
    },
    {
      "x": 0.712,
      "y": 0.502
    },
    {
      "x": 0.252,
      "y": 0.739
    },
    {
      "x": 0.451,
      "y": 0.699
    },
    {
      "x": 0.652,
      "y": 0.782
    },
    {
      "x": 0.762,
      "y": 0.826
    },
    {
      "x": 0.328,
      "y": 0.356
    },
    {
      "x": 0.833,
      "y": 0.465
    },
    {
      "x": 0.152,
      "y": 0.427
    },
    {
      "x": 0.794,
      "y": 0.662
    },
    {
      "x": 0.476,
      "y": 0.692
    },
    {
      "x": 0.069,
      "y": 0.146
    },
    {
      "x": 0.218,
      "y": 0.136
    },
    {
      "x": 0.369,
      "y": 0.113
    },
    {
      "x": 0.526,
      "y": 0.092
    },
    {
      "x": 0.689,
      "y": 0.087
    },
    {
      "x": 0.859,
      "y": 0.1
    },
    {
      "x": 0.045,
      "y": 0.309
    },
    {
      "x": 0.225,
      "y": 0.327
    },
    {
      "x": 0.406,
      "y": 0.328
    },
    {
      "x": 0.587,
      "y": 0.31
    },
    {
      "x": 0.763,
      "y": 0.286
    },
    {
      "x": 0.934,
      "y": 0.271
    },
    {
      "x": 0.107,
      "y": 0.459
    },
    {
      "x": 0.265,
      "y": 0.479
    },
    {
      "x": 0.417,
      "y": 0.503
    },
    {
      "x": 0.566,
      "y": 0.514
    },
    {
      "x": 0.714,
      "y": 0.506
    },
    {
      "x": 0.866,
      "y": 0.483
    },
    {
      "x": 0.032,
      "y": 0.645
    },
    {
      "x": 0.194,
      "y": 0.638
    },
    {
      "x": 0.363,
      "y": 0.651
    },
    {
      "x": 0.539,
      "y": 0.675
    },
    {
      "x": 0.718,
      "y": 0.694
    },
    {
      "x": 0.9,
      "y": 0.696
    },
    {
      "x": 0.09,
      "y": 0.864
    },
    {
      "x": 0.267,
      "y": 0.84
    },
    {
      "x": 0.438,
      "y": 0.823
    },
    {
      "x": 0.603,
      "y": 0.826
    },
    {
      "x": 0.761,
      "y": 0.845
    },
    {
      "x": 0.913,
      "y": 0.869
    }
  ],
  "routes": [
    {
      "from": 6,
      "to": 7,
      "weight": 21,
      "phase": 0
    },
    {
      "from": 7,
      "to": 4,
      "weight": 35,
      "phase": 1
    },
    {
      "from": 0,
      "to": 10,
      "weight": 26,
      "phase": 0
    },
    {
      "from": 4,
      "to": 3,
      "weight": 44,
      "phase": 1
    },
    {
      "from": 3,
      "to": 10,
      "weight": 32,
      "phase": 0
    },
    {
      "from": 4,
      "to": 8,
      "weight": 27,
      "phase": 1
    },
    {
      "from": 2,
      "to": 11,
      "weight": 45,
      "phase": 0
    },
    {
      "from": 8,
      "to": 9,
      "weight": 36,
      "phase": 1
    },
    {
      "from": 6,
      "to": 12,
      "weight": 16,
      "phase": 0
    },
    {
      "from": 9,
      "to": 11,
      "weight": 12,
      "phase": 1
    },
    {
      "from": 7,
      "to": 8,
      "weight": 21,
      "phase": 0
    },
    {
      "from": 4,
      "to": 1,
      "weight": 29,
      "phase": 1
    },
    {
      "from": 3,
      "to": 1,
      "weight": 24,
      "phase": 0
    },
    {
      "from": 4,
      "to": 5,
      "weight": 35,
      "phase": 1
    },
    {
      "from": 8,
      "to": 5,
      "weight": 21,
      "phase": 0
    },
    {
      "from": 5,
      "to": 11,
      "weight": 29,
      "phase": 1
    },
    {
      "from": 1,
      "to": 2,
      "weight": 12,
      "phase": 0
    },
    {
      "from": 13,
      "to": 5,
      "weight": 11,
      "phase": 1
    },
    {
      "from": 11,
      "to": 8,
      "weight": 9,
      "phase": 0
    },
    {
      "from": 7,
      "to": 3,
      "weight": 14,
      "phase": 1
    },
    {
      "from": 1,
      "to": 5,
      "weight": 27,
      "phase": 0
    },
    {
      "from": 5,
      "to": 10,
      "weight": 12,
      "phase": 1
    },
    {
      "from": 0,
      "to": 1,
      "weight": 5,
      "phase": 0
    },
    {
      "from": 2,
      "to": 10,
      "weight": 21,
      "phase": 1
    },
    {
      "from": 12,
      "to": 3,
      "weight": 7,
      "phase": 0
    },
    {
      "from": 5,
      "to": 13,
      "weight": 16,
      "phase": 1
    },
    {
      "from": 14,
      "to": 2,
      "weight": 33,
      "phase": 0
    },
    {
      "from": 14,
      "to": 12,
      "weight": 19,
      "phase": 1
    },
    {
      "from": 6,
      "to": 9,
      "weight": 22,
      "phase": 0
    },
    {
      "from": 12,
      "to": 8,
      "weight": 15,
      "phase": 1
    },
    {
      "from": 0,
      "to": 6,
      "weight": 9,
      "phase": 0
    },
    {
      "from": 4,
      "to": 6,
      "weight": 13,
      "phase": 1
    },
    {
      "from": 10,
      "to": 14,
      "weight": 24,
      "phase": 0
    },
    {
      "from": 3,
      "to": 7,
      "weight": 36,
      "phase": 1
    },
    {
      "from": 6,
      "to": 13,
      "weight": 25,
      "phase": 0
    },
    {
      "from": 11,
      "to": 10,
      "weight": 8,
      "phase": 1
    },
    {
      "from": 6,
      "to": 4,
      "weight": 21,
      "phase": 0
    },
    {
      "from": 14,
      "to": 12,
      "weight": 14,
      "phase": 1
    },
    {
      "from": 5,
      "to": 0,
      "weight": 29,
      "phase": 0
    },
    {
      "from": 5,
      "to": 2,
      "weight": 14,
      "phase": 1
    },
    {
      "from": 15,
      "to": 1,
      "weight": 3,
      "phase": 0
    },
    {
      "from": 15,
      "to": 40,
      "weight": 4,
      "phase": 1
    },
    {
      "from": 16,
      "to": 5,
      "weight": 5,
      "phase": 0
    },
    {
      "from": 16,
      "to": 24,
      "weight": 6,
      "phase": 1
    },
    {
      "from": 17,
      "to": 9,
      "weight": 7,
      "phase": 0
    },
    {
      "from": 17,
      "to": 38,
      "weight": 8,
      "phase": 1
    },
    {
      "from": 18,
      "to": 13,
      "weight": 9,
      "phase": 0
    },
    {
      "from": 18,
      "to": 22,
      "weight": 10,
      "phase": 1
    },
    {
      "from": 19,
      "to": 2,
      "weight": 11,
      "phase": 0
    },
    {
      "from": 19,
      "to": 36,
      "weight": 12,
      "phase": 1
    },
    {
      "from": 20,
      "to": 6,
      "weight": 13,
      "phase": 0
    },
    {
      "from": 20,
      "to": 20,
      "weight": 3,
      "phase": 1
    },
    {
      "from": 21,
      "to": 10,
      "weight": 4,
      "phase": 0
    },
    {
      "from": 21,
      "to": 34,
      "weight": 5,
      "phase": 1
    },
    {
      "from": 22,
      "to": 14,
      "weight": 6,
      "phase": 0
    },
    {
      "from": 22,
      "to": 18,
      "weight": 7,
      "phase": 1
    },
    {
      "from": 23,
      "to": 3,
      "weight": 8,
      "phase": 0
    },
    {
      "from": 23,
      "to": 32,
      "weight": 9,
      "phase": 1
    },
    {
      "from": 24,
      "to": 7,
      "weight": 10,
      "phase": 0
    },
    {
      "from": 24,
      "to": 16,
      "weight": 11,
      "phase": 1
    },
    {
      "from": 25,
      "to": 11,
      "weight": 12,
      "phase": 0
    },
    {
      "from": 25,
      "to": 30,
      "weight": 13,
      "phase": 1
    },
    {
      "from": 26,
      "to": 0,
      "weight": 3,
      "phase": 0
    },
    {
      "from": 26,
      "to": 44,
      "weight": 4,
      "phase": 1
    },
    {
      "from": 27,
      "to": 4,
      "weight": 5,
      "phase": 0
    },
    {
      "from": 27,
      "to": 28,
      "weight": 6,
      "phase": 1
    },
    {
      "from": 28,
      "to": 8,
      "weight": 7,
      "phase": 0
    },
    {
      "from": 28,
      "to": 42,
      "weight": 8,
      "phase": 1
    },
    {
      "from": 29,
      "to": 12,
      "weight": 9,
      "phase": 0
    },
    {
      "from": 29,
      "to": 26,
      "weight": 10,
      "phase": 1
    },
    {
      "from": 30,
      "to": 1,
      "weight": 11,
      "phase": 0
    },
    {
      "from": 30,
      "to": 40,
      "weight": 12,
      "phase": 1
    },
    {
      "from": 31,
      "to": 5,
      "weight": 13,
      "phase": 0
    },
    {
      "from": 31,
      "to": 24,
      "weight": 3,
      "phase": 1
    },
    {
      "from": 32,
      "to": 9,
      "weight": 4,
      "phase": 0
    },
    {
      "from": 32,
      "to": 38,
      "weight": 5,
      "phase": 1
    },
    {
      "from": 33,
      "to": 13,
      "weight": 6,
      "phase": 0
    },
    {
      "from": 33,
      "to": 22,
      "weight": 7,
      "phase": 1
    },
    {
      "from": 34,
      "to": 2,
      "weight": 8,
      "phase": 0
    },
    {
      "from": 34,
      "to": 36,
      "weight": 9,
      "phase": 1
    },
    {
      "from": 35,
      "to": 6,
      "weight": 10,
      "phase": 0
    },
    {
      "from": 35,
      "to": 20,
      "weight": 11,
      "phase": 1
    },
    {
      "from": 36,
      "to": 10,
      "weight": 12,
      "phase": 0
    },
    {
      "from": 36,
      "to": 34,
      "weight": 13,
      "phase": 1
    },
    {
      "from": 37,
      "to": 14,
      "weight": 3,
      "phase": 0
    },
    {
      "from": 37,
      "to": 18,
      "weight": 4,
      "phase": 1
    },
    {
      "from": 38,
      "to": 3,
      "weight": 5,
      "phase": 0
    },
    {
      "from": 38,
      "to": 32,
      "weight": 6,
      "phase": 1
    },
    {
      "from": 39,
      "to": 7,
      "weight": 7,
      "phase": 0
    },
    {
      "from": 39,
      "to": 16,
      "weight": 8,
      "phase": 1
    },
    {
      "from": 40,
      "to": 11,
      "weight": 9,
      "phase": 0
    },
    {
      "from": 40,
      "to": 30,
      "weight": 10,
      "phase": 1
    },
    {
      "from": 41,
      "to": 0,
      "weight": 11,
      "phase": 0
    },
    {
      "from": 41,
      "to": 44,
      "weight": 12,
      "phase": 1
    },
    {
      "from": 42,
      "to": 4,
      "weight": 13,
      "phase": 0
    },
    {
      "from": 42,
      "to": 28,
      "weight": 3,
      "phase": 1
    },
    {
      "from": 43,
      "to": 8,
      "weight": 4,
      "phase": 0
    },
    {
      "from": 43,
      "to": 42,
      "weight": 5,
      "phase": 1
    },
    {
      "from": 44,
      "to": 12,
      "weight": 6,
      "phase": 0
    },
    {
      "from": 44,
      "to": 26,
      "weight": 7,
      "phase": 1
    }
  ],
  "mode": "All",
  "labels": [
    {
      "name": "Logan Circle",
      "x": 0.6644,
      "y": 0.4605
    },
    {
      "name": "Washington Circle",
      "x": 0.2624,
      "y": 0.706
    },
    {
      "name": "Dupont Circle",
      "x": 0.3933,
      "y": 0.4606
    }
  ],
  "showLabels": true,
  "radius": 6.9,
  "spread": 1.04,
  "maxLoad": 177,
  "roads": "#c6c1de",
  "water": "#c9dfef",
  "baseWidth": 1.95,
  "geoJSON": ""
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
function lettering(ctx,o){
 const family=o.font||'Inter Tight, sans-serif',face=o.captionFont||family
 function set(size,weight=500,font=family,spacing=-.018){
   ctx.font=weight+' '+max(size,.1)+'px '+font
   ctx.letterSpacing=(size*spacing)+'px'
 }
 function width(str,size,weight,font,spacing){
   set(size,weight,font,spacing)
   return ctx.measureText(String(str)).width
 }
 function txt(str,x,y,size,color,weight=500,align='center',limit=Infinity,font=family,spacing=-.018){
   if(!(size>0&&limit>0)||str==null)return
   const value=String(str)
   set(size,weight,font,spacing)
   if(limit<1e6){
     const n=ctx.measureText(value).width
     if(n>limit)set(size*limit/n,weight,font,spacing)
   }
   ctx.textAlign=align
   ctx.textBaseline='middle'
   ctx.fillStyle=color
   ctx.fillText(value,x,y+size*.012)
   ctx.letterSpacing='0px'
 }
 const cap=(str,x,y,size,color,align='center',limit=Infinity)=>txt(str,x,y,size,color,500,align,limit,face,.012)
 function rect(x,y,w,h,fill,r=0,stroke='',lw=1){
    if(!(w>0&&h>0))return
    ctx.beginPath()
    if(r>0)ctx.roundRect(x,y,w,h,min(r,w*.5,h*.5))
    else ctx.rect(x,y,w,h)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 }
 const ink=(color,lw=1,end='round')=>{
   if(color&&lw>0){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap=end;ctx.lineJoin='round';ctx.stroke()}
 }
 const line=(x,y,X,Y,color,lw=1,end='round')=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(color,lw,end)
 }
 const poly=(points,fill='',color='',lw=1,close=!!fill)=>{
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   if(close)ctx.closePath()
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(color)ink(color,lw)
 }
 const arc=(x,y,r,start,finish,color,lw=1,end='butt')=>{
   if(!(r>0&&abs(finish-start)>.00001))return
   ctx.beginPath();ctx.arc(x,y,r,start,finish,finish<start);ink(color,lw,end)
 }
 return {txt,cap,width,rect,line,poly,ink,arc}
}
// Clipped street and water geometry from the U.S. Census Bureau, TIGERweb.
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer/1/query?where=1%3D1&geometry=-77.0635%2C38.894%2C-77.0125%2C38.923&geometryType=esriGeometryEnvelope&inSR=4326&outFields=OBJECTID&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/8/query?where=1%3D1&geometry=-77.0635%2C38.894%2C-77.0125%2C38.923&geometryType=esriGeometryEnvelope&inSR=4326&outFields=NAME%2CMTFCC&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/6/query?where=1%3D1&geometry=-77.0635%2C38.894%2C-77.0125%2C38.923&geometryType=esriGeometryEnvelope&inSR=4326&outFields=NAME%2CMTFCC&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/2/query?where=1%3D1&geometry=-77.0635%2C38.894%2C-77.0125%2C38.923&geometryType=esriGeometryEnvelope&inSR=4326&outFields=NAME%2CMTFCC&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
const district={"city":"Washington, DC","bounds":[-77.0635,38.894,-77.0125,38.923],"resolution":16380,"roads":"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","express":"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","water":"hQAnBugvKAbPLyoGwC8sBq8vLQafLy8GkS8yBoAvNgZwL0EGVS9FBkYvTgYqL2AG8C5lBuIubQbNLnIGwC53BrQuhgaOLo8Gci6VBmMupAZFLrkGDi7OBust3wbXLegGtS3rBqItCQe4LR0HyC0VB9ot/wYCLvcGFC7rBi4u4gZDLtkGVC7OBm0uuQaoLrEGxC6qBt8upQbtLp8GBC+VBi8vkQY+L4oGVy+FBmcvfQaLL3cGoC9xBrUvagbPL2cG3i9jBvcvZAYJMGkGHzB1BkQwegZSMIQGZDCOBngwlgaHMKEGmDCxBq4wvAbAMNcG3jDxBvcwCwcSMRgHIDFEB0sxTQdTMVoHYjFjB3ExcQeHMZQHuDG4B+kxyQcEMtUHKjLYBzoy4gdtMuQHfTLnB5cy6Qe/MuoH0TLpB+Yy6Af/MucHFjPkBzYz2Qd3M9UHiTPIB7UznQd8M4sHYzOTB1MzlgdIM5wHMzOgByMzpQcHM6gH8zKrB98yrge+Mq8HszKuB5wyqweHMqQHdDKfB2cymwddMpYHUzKGBzUyewcdMm0HCTJjB/0xWwfxMVYH6jFJB9YxQAfJMTkHwDEuB7UxGwedMREHkDH/Bnox6AZgMdgGUDHLBj8xvwYxMbEGIjGrBhsxlwYBMYsG7zB0BsswZQa8MF0GrzA6BnYwLAYvMDIGHTAtBhQwKwYKMCgG/i8nBugvcQAAADUpMwA3KUIAOSmOADspyQA+KeQAQCmnAUcpSQJQKZYCUynSAlgp7gJXKQYDVymYA2AprgNtKSUEfSk2BH4pRAR+KUwEbCmdBHQp2ASAKd0ElSnyBJspagWtKXkFqymJBagpkwWYKSYGrikuBsApRQbKKasG3Cm6BtopzQbTKeEGzCkHB80pGwfSKS0H1SlFB9gpUQfwKX0H/SmTB/wp8wcIKgMICyojCBkqNgglKkUINypMCEcqWQhkKmUIbippCG0qawiqKmwIzypXCMoqJQi+KiIItCoZCK8qFAilKg4IlyoICI4q/Ad+KvAHciroB2wq2wdgKssHViqdB0MqdwczKu0GHSrmBhsq4AYQKs4G+im6BvIpMgbgKSwG5ikpBvEpGQbzKcAF6CmgBeQpkgXjKY0F2imKBcopegXFKWsFwilcBcEp5gSzKd4ErynYBLwp1ATFKb8EwylTBLEpTAStKUYEpilDBJkpNgSYKSUEmCmaA4QplAOgKQgDoSnuAqEp1AKiKTICmimRAY8pMQGJKQcBiSnlAIopygCLKbkAiSm5AJUppACWKaQAhSl3AIcpXACIKUUAiCkyAIUpAACEKR0A8QaDLfwGbi0QB0gtHgc4LSsHIi1CB+gsTAfSLFEHwixcB6osZgeRLHEHdCx6B2AsrAc4LMUHJCy6BzwsrQdWLKYHaCyfB3kskgeoLI0HvCx9B+gsZQcjLVkHQi1FB28tPAeDLR0HyC0JB7gt6waiLfEGgy28BIkFrQ+QBZ8PkwVyD5cFag+ZBWAPnQUXD58F/g6nBcMOqQWqDq4FjA6xBX0OtwViDrsFUQ6+BUUOwQU2DsUFKA7TBe0N1QXjDdkF0w3eBbcN4QWpDeIFmg3pBXMN6wVmDe8FSQ30BSMNAgbhDBQGswwdBp4MLQZrDDYGUww/BjYMRwYcDEcGEgxJBgEMSgbxC0oG3gtjBrcLgAaPC6kGVAu0BkILvgYwC8cGHAvLBhIL5Ab4Cu4G7Qr3BuEKAAfRCg8HtwoVB64KKgeUCjEHjgo5B4oKPgd9CkcHeQpPB3IKagdgCo0HRwqWB0AKngc3CqYHLgq3Bx0KugcaCscHDgrQBwUK1wf+CeEH9wn0B+cJ/gffCQgI2QkSCNUJJwjOCS8Iywk5CMgJWAi6CWsIswl1CLIJmgioCaUIpgmuCKUJ1QieCd8Imgn/CIsJCAmJCREJiQklCYYJLQmECTgJgAlLCXcJVAlrCVkJYQlgCU4JZgk/CXwJLwmECSoJlgkhCaMJGwm6CQ0JwwkICdAJ/wjiCfII9QnmCP4J3wgECtcIIAq7CCcKsQg6CpoIPgqNCFkKYghlCkcIbwoxCHoKEgiACgYIiAr5B4wK6wePCtwHpgqGB64KaAe1ClgHuwpKB8IKOgfICioHzwobB9YKDwfmCvYG7wruBvsK4wYPC8wGGgvBBiQLuAYzC60GSQukBlgLmwZoC5YGdwuTBoULjgahC4IGrgt7Br0LdAbLC24G1wtpBvULVQb/C1AGFwxGBiMMRQY/DEYGRwxIBlQMUAZgDFoGdgxYBoMMTwaKDEoGngw6BqgMOgawDDwGuQxBBsoMQwbSDEUG4gxIBuwMSwb2DE4GAQ1VBgsNWgYeDWEGJw1jBjANYwY3DWEGQQ1jBkYNawZMDXIGUg16BlgNgQZkDX8Gaw2GBnINjQZ5DZUGmQ22BrUN1Aa7DdsGxw3nBs4N7gbPDfgG1g0FB+ENDAfrDRYH9g0lBwAOLQcKDjcHFg5FBycOVAc3Dl4HQw5hB1kOZgdkDmYHbw5iB5UOYAegDl4Hqw5aB7cOVAfUDkcH4Q5DB/sOPQcJDzgHGQ8yBz4PHwdLDxUHVw8JB2EP/AZuD/AGeQ/jBoUP0waKD8wGkQ/EBp4PqAaiD5wGpA+PBqUPcAaoD1wGrw9CBrQPNQa5DycGvw8aBsQPCgbHD/wF0g/dBdgPzQXkD68F7Q+UBfUPiAX4D3sF+w9qBQIQSwUFEDwFCRAuBQ0QIgUSEBQFHBD3BCUQ5AQtEOoELxD3BDgQ+gRHEOkETxDdBGAQwwRmELUEbRCkBHYQgwR6EHIEgBBaBIYQOQSIECgEkRAFBJYQ9gOrEMADwBCHA84QZgPUEFkD2xBFA+4QHwP2EBMDBxH+AhcR6AIeEdwCJhHOAi8RvwJAEZ4CUBGFAlcRewJsEWUCdhFYAn8RTwKSEUcCnRFAAqcROAK6ESUC0hEWAtwRCwLlEQAC7xH2AQUS2AEOEs0BHRK6ATMSmAE8Eo0BRhKCAVoSdgFjEm0BbBJhAXQSVAGIEi8BixIMAYsS/wCMEukAkBLUAJYSvACcEqIAnhKWAJ8SiAChElEAohJEAKUSHQCnEgQApxIAAPQSAADxEjYA7xJNANoSqgDQEtUAxxIGAb0SJwG2EjcBrBJJAZsSZwGREnYBfRKZAXQSpQFsErMBYxLEAUwS4QE5EvgBIhIQAgQSLAL0EUQC4xFXAtURZgKxEYoCkhGuAogRuwJyEdoCZBHrAlQRAgM6ESoDKhFCAx4RVAMXEV8DDhFqAwMRgQPyEKYD4hDDA9sQ1QPFEBEEnRB+BIYQvASAEMoEdRDbBGgQ6wRdEAAFURAbBUoQKwVBEEEFNxBdBS4QgAUiEKkFFhDTBRMQ5QUPEPUF+w80Bu0PXAbpD2sG5A96BtsPmQbSD7YGyQ/KBrkP4gavD+0Gnw8AB5YPCgeMDxUHgg8gB20PNAddDz4HRw9MBzUPWAclD2EHBg93B/wOgAfuDokH4g6VB9gOnwfODqcHug60B6MOtQd9DqwHaw6uB1cOrgdCDqMHMQ6YBxsOhQcSDnoHAA5sB+gNVwfGDT4Hsw0wB6QNJweaDRkHjA0LB3kN+AZWDdoGIw3FBhMNsQYCDZkG+AyTBuQMiwbNDIoGsQyPBmgMpAZZDKcGNQyoBhUMrAb8C68G5Qu0Bs4LvAbCC8AGnAvNBoYL0QZdC9IGSgvUBjoL2AYpC+cGFwv5BgsLBQcDCw8H7gomB+IKPgfXClcH0gppB8wKhQfGCqEHwArBB7cK2gesCu8HpAoECJ4KIgiOCmAIhwp/CIEKmgh5CqwIcAq6CGIKyghCCvEIMQoACSgKCwkXCh0J7QlBCdkJUAnKCVoJtwljCZ4JdQmLCX4JeQmECWAJlglVCZwJPwmkCS4JsQkKCccJ/wjMCfII0QnhCNwJ1QjiCb4I6wmYCP8JZggXClIIHwo1CCoKKQgvChIIOQr8B0MK6gdPCuAHVgrNB2AKwgdpCrIHeQqoB4IKmAeVCogHpgp3B7cKZAfIClkH0wpLB98KOQfsCjAH+AolBwELGAcSCw0HKAv+Bj0L8wZNC+cGVgviBmUL2gZ1C8sGiQumBsALiQbqC3wGBgxzBhsMawYvDF8GVgxRBnsMSQaODEIGpAw3BsYMLwbrDCoGBQ0lBh0NHQZSDRgGdw0PBs0NCwbrDQUGDQ4CBiUO/AVRDu8FlA7qBa8O5wXHDuUF5w7lBQ4P5gVED+cFUw/rBWUP8AWCD/AFnA/sBbcP5gXQD+QF4A/iBf8P5QUVEOwFPRDyBVYQ9wVlEAAGfBALBpQQEgagEB0GrhAwBrYQTQbAEFgGyBBlBtQQggb7EJQGFBGfBioRugZYEdMGexHhBo8R6wagEfQGqxEOB8oRGwfaESsH8RE+BwsSSgcYEmEHORJ7B1gShwdmEpgHehKlB4sSuQekEssHtRLXB78S5AfMEu4H2hL4B+YSAgjzEg0I/xIfCBITNQgoE14IThN5CGcThwh0E5IIfxOdCI8TswipE9AIvxPbCMcTAQnkExcJ/RMrCRsUNQktFD0JPhRECU8UTQlkFFQJcRReCX8UbwmUFIEJpRSdCbwUsAnKFLsJ1hTfCQMV6QkSFfYJKRX/CTcVCgpEFRAKUhUXCmUVIwqBFSoKkRUwCp8VOwqwFUIKwBVOCtkVXgr3FW4KFBaNCjQWrApSFswKaxbdCnUWAwuLFiULoxY1C6wWQQu0FksLvBZ2C9gWhAvgFpQL5BalC+8WxwsDF9cLCxf3Cx0XIwwzFzAMPBdLDE0XXQxVF48MaxerDH0X1wyVFwINshcQDbcXHQ29FyoNxhc1Dc8XPw3WF1wN6xdrDfUXeg0BGIgNDhiWDRsYxQ1JGNANVxjZDWMY/Q2ZGBUOvxggDs4YKw7eGEsODBlXDhsZXg4nGWYONRlyDkIZfQ5KGZ4OdRmtDoQZug6TGccOohnUDrQZ6w7bGQUPBRodDy8aKQ9HGkIPcBpND4UaWA+dGmEPshpsD8oafg/rGpgPHRujDzMbqg9BG8MPcBvlD6Ib8w+6GwQQzxsWEPIbKxAeHG4QiRyUEMwcoBDnHKgQ/xy2EBAdwRAVHdYQHB3lECkd6BBCHfkQfR0EEacdBBHCHf4Q2B34EPEd8BASHtsQPh7EEGYelRCqHosQuR5yENkeUxD7Hg0QKx/dD0QfqQ9dH38Pax9lD3IfWQ90H0kPdx8yD38fIw+HHxwPlB8gD6ofFg/QH/sOrR/xDpkf3w6OH8sOgh+/Dn0fmw5wH40ObB92DmcfOA5gHyUOXx/6DVkf5w1XH6MNVh+NDVkffQ1cH2wNYx9ZDWsfSw1xHzQNfB8pDYMfFA2WHwsNoh/+DLEf3QzUH7MM/h+pDAogkwwoIIQMSSB5DG4gYgywIF0MxSBSDOYgQwwNITIMMyEiDFghEAxyIf4LgyH1C5Qh4Au3IcEL7iG1CwYiqgsZIqMLJiKSC0cihwteIoILdCJ+C5gieQutInELyiJpC98iXgsLI1kLISNSCzkjTAtSIz0LoSM8C74jOQvOIywL9CMoCwgkIgsdJB8LOSQYC1AkFAtiJA8LcyQIC48kAQupJP0KvCTzCusk7Qr9JOYKDiXgCiEl2AowJdAKUSXLCmEltQqfJa8KriWpCsElogrUJZ0K5SWVCgEmkgoQJosKKyZ5Cl4mbgp8JloKuCZQCtcmTArmJjMKJyciClUnFwp0JxEKhicMCpYnBgqkJwAKtCf4Cccn3Qn+J88JGSi3CUsoqwllKKYJdCidCYYohAm9KG4J7ChiCQ0pXQkcKVcJKylTCTopPwlxKTsJfik0CYspLgmWKSgJoikXCcIpCwnaKQUJ5CkACe8p+gj6Ke0IECrfCCUq2QguKq4IbiqVCJgqgAi8KmwIzyprCKoqaQhtKnQIayqYCDoqtwgPKuQIzyn0CLYp+QikKQYJjSkMCX8pFAlqKSMJUSktCTspOAkjKUMJCilqCa0ogQl7KJYJTSieCTwopAkwKKoJJCiwCRcovQn+J8MJ8SfTCcgn1wm6J90JqyfmCY4n8QlxJ/sJVScMCicnHgr5JiYK4yY6CqImPwqVJkMKiCZHCnwmVApTJlYKRyZdCjImawoFJnAK9iV1CuslewrbJYEKxSWJCqMljgqTJZIKhiWUCnglmgpiJaMKRCWoCjIlqwooJa0KGyWxChElswoGJbcK+SS+CuEkwwrWJMkKviTLCrEkzwqkJNQKlSTbCnok7wo9JPYKIiT5Chck+wr9IwIL2iMLC7YjEAudIxILkiMUC4YjGQtxIxwLZCMeC1gjJAtBIy0LKiMzCxQjOQv9IkcLwSJLC7ciUgugIlYLkyJaC4giYQtuImMLWiJnC0wibQs6InYLJSJ5CxcifgsIIo8L4SGUC9chnwvBIaULtSG0C6AhywuAIeMLYiHqC1gh9gs9If0LMyEDDCghDQwSIRUMASEdDO0gLwy9IDQMrCA5DJwgSQxqIE4MXSBTDEsgWAw8IGIMHSBmDBIgawwAIH4M8h+JDOcfkAzeH5cM1B+4DK0fwwyiH90MjR/lDIUf/wxwHwsNaR8qDVMfOg1GH0QNQB9SDTsfbQ0zH3cNMh+RDS8frQ0tH9kNLR/9DTAfBA4yH1MONR+NDj0flQ4/H7AOQx/TDkcf6Q5NH/cOTx8ID08fJw9MH08PRB9yDzgfhg8yH70PHR/ODxUf3w8MHwEQ9x4WEOgeKhDXHjcQyB4+EMEeVRCrHnMQhx58EHoehxBsHo4QYh6iEDkepxArHq4QEh6yEAIethDwHbwQ0R29EMMdwhCoHcEQfR3AEFMdvBBFHbMQLR2oEB4dmhARHXYQ9hxZEN8cShDOHEAQwRw2ELUcMBCsHB4QixwVEHkcBRBYHP0PRBz5Dzcc8Q8oHOgPGBzeDwcc0g/wG7sPwxu2D7obrg+sG6QPlxuYD4MblA96G44PbRuCD1Ybbg8vG2oPJRtbDwUbTQ/mGjkPwxovD6waIw+WGhgPghoND3EaAQ9iGvcOUBruDj0a5A4tGt4OJBrMDgcaxA73GboO6BmlDsoZoA7DGZgOuhl+DpgZYQ53GVEOZhlDDlkZNQ5PGScOQxkcDjUZEQ4jGQcOEBn6DfUY8w3mGO0N0hjsDcQY6g21GOQNpxjcDZgY0g2KGMgNgBi8DXYYqQ1pGJINUhh6DUAYXw0wGFANKBhEDR8YKw0KGBEN9hcGDfAX1AzfF8QM2hemDNAXnAzLF4sMwRd5DK4XcwyfF2wMkxdgDIwXLAx6FxMMcxfrC2cX2wtgF8wLXBe9C1UXsAtNF6cLQxefCzwXlAs6F38LOxd0CzcXTgsdFzULCBcYC+4WCAviFv0K2hbyCtEW2wq8FqoKkxafCooWiwp4FnoKaxZoClsWVQpIFkoKQBZCCjgWPAopFjgKGRYzCgsWKwr7FSUK7RUWCs4VDgq5FQkKqRUCCokV/Ql7FfUJbRXsCWUV5AlaFdoJSRXNCTcVwgktFbYJJRWdCRUVlQkOFYgJ/BR+CfcUbgnrFGQJ4BRKCb4UQQmwFDYJmhQzCYwUKwmAFBwJeBQRCW4UCQliFAAJUxT6CEwU8AhDFOUIPhTeCDUU1AglFMsIHhTBCBUUtwgLFKkI+BOfCOwTlAjhE30IyRNxCLsTaAivE04IkRM5CHsTGwhZExIISxMICDoT/wcqE/UHHhPbBwkTzwf9EsMH8BKxB9wSqwfUEpAHthKIB6YSfQeZElYHdBJFB2ASMAdGEh4HLhIQBx0S+AYDEukG8hHRBtMRtQayEaEGlhGUBoERhwZwEW4GSxFQBhgRRAYIET8GABE1BvQQHwbfEBQG1RAJBs4QAQbJEPoFxRDyBb8Q3QWzENQFrxDLBacQxAWbELYFdhCuBV0QpgVAEJ8FHhCcBQ0QmAX8D5MF7w+OBecPjQXSD5EFwA+PBbQPiQWtDwkALA2aBjUNrwY+DboGVA3ABl0NtgZWDZwGRg2OBikNigYsDZoGBwCfAoIFsQJvBb0CcwXFAosFswKkBaICmAWfAoIFBABQCgAASgoYADoKCwA/CgAAiQAAAPw/AADqLVUABi7HAC8uyAAhLvEAMC71ADEuJQFNLoABgy4lAukuKQL3LjAC/i49AgovSwIUL1ICGC9hAiAvdwIpL4ICJi+ZAjMvugI2L8cCNi/TAjQv2AJLL9sCVi/gAmAv5gJpL+wCcS/0Angv+wJ9LwQDgC+VA9gvrAP4L7cDCDC/AxEwywMeMNkDKTDfAy4w9QM8MAoERTAjBEwwNAROMEQETzBVBE4wsASCMIAF/TCIBf0wpQUgMaQFKzGqBTcxsAVAMc0FYjHUBWkx2gVxMeMFfDHtBX4x7QWNMfIFmTH6BaMxEQa8MRcGxDElBtAxLQbUMTQG1jFiBh0ycgY3MnwGSDLFBsQy1gbgMvEG5DIHBwIzEAcDMx4H8jIsB+cySQfKMlEH3TJCB+4yHgcVMxsHHzMiByUzLQcbM0QHLjNLBzMzUgc6M3wHXDOLB2MznQd8M8gHtTO/B8oztQfgM7AH7zOtB/wzqgcHNKkHGTSpByM0rQctNLQHMzS5Bzs0twdINPcH4zT/B9s0IQgcNUsIXTVVCHg1XAiGNW4IozV4CLM1fQi7NYYI0jWMCN01kAjqNZQI+DWbCBo2nQgpNqAITDaZCHs3lwjkN4wIAzqJCGU6hwgJO4cIczyGCKc8hwgLPYoITT2MCH09kAi+PZYI/j2cCD4+oAhfPqQIfj6rCKg+swjaPrgI8j7CCCM/zghTP9QIaz/bCIM/+Qj8PzUBAAD8PyoD/D8tA+c/MQPaPzcD0D8+A8c/RwPBP04Duj9cA7E/YwOrP1sDpD9TA6Q/SwOmP0IDqD83A6k/LgOoPx8Doz8UA5s/CgOMPwcDgT/9Am8/+QJfP/kCVT/9Aj8/BAMxPwYDJj8HAxI/BgMAPwAD8j74AvE+6gLyPtgC6z7MAtU+xALEPsICrT7DApY+yQJ/PtICZj7XAk0+2AIxPtkCFD7SAuU91gLYPdoCzz3dArw92AKqPdMClj3XAoI93gJrPeECTz3gAjY93gInPdAC7DzOAuA8yALIPMMCsjzDAqU8xAKbPMMChzy9AnM8uAJmPLYCVjy2Akg8tgItPLMCETywAuo7qQLGO6kCrzuwAp87tgKWO7sChju3Ang7sQJyO6kCbjuaAmE7kAJUO4cCSDuFAjE7hwIgO4YCDDt0Au06cALZOpoC4jqlAu46tQL1OsEC+DrOAvo61gL6OucC+zr4Av06CgMEOxMDCzsXAxk7FQMqOxIDOTsNA0g7DQNWOxcDYzsjA247LQN8OywDjjshA6A7GAOyOxUDxTsWA+47FwP5OxsDEzwiAyc8KwM/PAcDiTwJA5g8CwOlPBEDszwXA788HAPHPCQD1zwmA+M8JgPyPCUDAz0jAxU9IQMoPSADOj0hA049IwNlPSYDez0oA5A9LAPKPTID/T00AxU+NgMoPjYDOj42A0k+NQNUPjMDYT4vA2w+KwN3PiADgz4ZA4g+AAOVPvoCoD79Aq8+AwO2PgsDuj4cA8A+JwPMPjMD7D44A/k+OQMHPzkDFD80Ayw/MgM8PzEDSz8xA1g/MwNiPzoDZz9DA2Q/VANhP10DYD9lA2E/bQNkP3UDaj98A3E/iAOEP44DlD+TA6g/lAO1P5IDwj+OA8w/iQPXP4ID4T97A+k/bAP3P2YD/D/dBPw/3QS5P94EVT/ZBAM/1ASsPtMEfD7TBGg+0ARBPs0EJT7KBAw+xgT1Pb8Erz28BJ09uwSNPbkEcT25BFo9ugRBPbsEHT28BAM9uwT3PLkE0zy2BKQ8tARyPLQEZzyyBFc8rgQcPK0E+zusBOw7qQTJO6kEtTunBJs7pQSAO6AERDucBP86nAThOp0ElDqcBDk6nAQcOpwE4zmbBMI5mASKOZYEaDmVBFg5kwQVOYsE1DiDBJs4dwRfOGgEFjhdBOY3VwTIN1AEqDdIBIE3RARpN0MEXTc/BEM3OQQuNzIEHDcrBAs3JAT2NhgE1jYHBKg2+AOANtwDKzbPAwU2xgPxNbsD3DWyA8s1ngOkNZYDkTWOA3g1dQNCNW0DNjVcAxI1SQPpNDsDzjQdA4c0EANrNPECLzTeAgs00gLuM8sC5zO9AtczrwLJM6ECvDOTArEzhQKnM3YCnjNqApgzXAKTM1ACkDM0AoozIwKKMwACjDPsAYwz1gGNM8UBjjOkAYkzlQGGM4cBfzN6AXczbQFwM2ABZzNKAVYzMAE+MyABMzP/ACEz5AAMM9wACDPZAP4y0AD7MsUA+TLBAO4ywwDkMscA2zLOANEy0ADGMs4AvDLBALQyuQC0MqkAtzKfAMIynADNMpYA2DKOANsyfwDcMmoA6DJiAO4yWwD0MlQA/zJMAA8zRAAWMzMAGTMfABAzDAAKMwMACjMAAAozIwCLBzwsugfZK9wHkSv7B00r/wdAKwQIMysGCCUrCAgVKwgI+yoHCOkqEAjdKh8I0SolCL4qVwjKKmwIzypgCNQqVQjdKk8I6ypKCPsqRQgaKz8IMys0CEorKwhWKyUIaSshCHgrHAiGKxUIlSsICK4r+gfGK+0H2CveB/MrxQckLKwHOCx6B2Asiwc8LDMA4z4AAL8+ZQC5PnsAsD6PALE+mwCuPqcApz6vAKk+vgCmPs0ApD7lAKM+/AChPhMBnj4kAZk+MwGRPkYBgj5jAXQ+cwFmPn4BWT6HAUk+kAESPqAB9D2lAaE9rwFmPbEBLT2uARk9rgEEPawB8TypAc48owGsPJsBeDyNAWQ8hgFPPH0BKTxsAQY8XgH0O1UB0TtEAb47OAGpOyoBljsfAYM7EwFZO/UAGTvBAOc6lgDROoEAuzptAKw6WgChOk0AhzosAHE6FABiOgAA"}

// Public basemap or a replacement GeoJSON FeatureCollection using geographic degrees.
// Normalized points use x from the west and y down from the north.
function cityGeometry(input) {
 const readStock=raw=>{
   const b=atob(raw),u=i=>b.charCodeAt(i)+256*b.charCodeAt(i+1)
   const lines=[]
   for(let i=0;i<b.length;){
      const size=u(i);i+=2
      const line=range(size,()=>{const p=[u(i)/district.resolution,u(i+2)/district.resolution];i+=4;return p})
      lines.push(line)
   }
   return lines
 }
 let custom=null
 if(input)try{const candidate=typeof input==='string'?JSON.parse(input):input;if(candidate.features?.length&&candidate.bbox?.length===4)custom=candidate}catch{}
 const bbox=custom?.bbox||district.bounds
 const [west,south,east,north]=bbox
 const widthM=111320*(east-west)*cos((north+south)*.5*rad),heightM=111195*(north-south),aspect=max(.2,widthM/max(.01,heightM))
 const convert=([x,y])=>[(x-west)/(east-west),(north-y)/(north-south)]
 const lines={roads:[],express:[],water:[]}
 if(!custom)for(const k of Object.keys(lines))lines[k]=readStock(district[k])
 else{
   for(let {geometry:g,properties} of custom.features.slice(0,6000)){
     if(!g||!Array.isArray(g.coordinates))continue
     const pts=g.coordinates
     const paths=g.type==='LineString'?[pts]:g.type==='MultiLineString'?pts:g.type==='Polygon'?pts:g.type==='MultiPolygon'?pts.flat():[]
     const store=g.type.includes('Polygon')?lines.water:properties?.major?lines.express:lines.roads
     for(const path of paths){
       const points=path.filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(convert)
       if(points.length>=2)store.push(points)
     }
   }
 }
 const distance=(a,b)=>hypot((a[0]-b[0])*widthM,(a[1]-b[1])*heightM)
 function frame(W,H,{x=.5,y=.5,scale=1,angle=0}={}){
    const u=scale*max(W,H*aspect),v=u/aspect
    const a=cos(angle),b=sin(angle)
    const xy=([X,Y])=>[W*.5+(X-x)*u*a-(Y-y)*v*b,H*.5+(X-x)*u*b+(Y-y)*v*a]
    return {xy,u,v}
 }
 function draw(context,xy,style){
   const {water,street,main=street,bank,weight=1}=style
   for(const k of ['water','roads','express']){
     const paths=lines[k]
     if(!paths.length)continue
     context.beginPath()
     for(const line of paths){
       context.moveTo(...xy(line[0]))
       for(let i=1;i<line.length;i++)context.lineTo(...xy(line[i]))
       if(k==='water')context.closePath()
     }
     if(k==='water'&&water){context.fillStyle=water;context.fill('evenodd')}
     const tone=k==='water'?bank:k==='express'?main:street
     if(tone&&weight>0){
       context.strokeStyle=tone;context.lineWidth=weight*(k==='express'?1.91:1)
       context.lineCap=context.lineJoin='round';context.stroke()
     }
   }
 }
 return {lines,draw,bbox,distance,aspect,frame,convert,widthM,heightM}
}
// Lightweight graph for schematic distance studies. No turn, access, safety or live traffic rules.
function streets(geometry){
 const {lines,distance}=geometry
 const nodes=[],lookup=new Map()
 function get(p){
    const key=p.map(v=>round(v*16380)).join('_')
    if(!lookup.has(key)){
       lookup.set(key,nodes.length)
       nodes.push({i:nodes.length,p,edges:[],part:-1})
    }
    return nodes[lookup.get(key)]
 }
 for(let line of [...lines.roads,...lines.express]){
    let a=get(line[0])
    for(let i=1;i<line.length;i++){
       let b=get(line[i])
       if(a!==b){
          const d=distance(a.p,b.p)
          if(d>.2){
             a.edges.push({j:b.i,d});b.edges.push({j:a.i,d})
          }
       }
       a=b
    }
 }
 if(!nodes.length){get([0,0]);get([1,1])}
 const components=[]
 for(let a of nodes){
   if(a.part!==-1)continue
   const part=[a],k=components.length;a.part=k
   for(let b of part)for(const edge of b.edges){
     const n=nodes[edge.j]
     if(n.part===-1){n.part=k;part.push(n)}
   }
   components.push(part)
 }
 const main=components.sort((a,b)=>b.length-a.length)[0]
 function nearest(p){
   let best=Infinity,at=-1
   for(let n of main){
     const d=distance(p,n.p)
     if(d<best){best=d;at=n.i}
   }
   return at
 }
 function reach(i,limit=Infinity,stop=-1){
    const distances=new Float64Array(nodes.length).fill(Infinity)
    const via=new Int32Array(nodes.length).fill(-1)
    const queue=[[0,i]];distances[i]=0
    const push=(d,i)=>{
       let a=queue.length
       queue.push(null)
       while(a>0){
         const b=floor((a-1)/2)
         if(queue[b][0]<=d)break
         queue[a]=queue[b];a=b
       }
       queue[a]=[d,i]
    }
    while(queue.length){
      const [d,j]=queue[0],last=queue.pop()
      if(queue.length){
        let a=0
        while(true){
          const b=2*a+1,c=b+1
          if(b>=queue.length)break
          const next=c<queue.length&&queue[c][0]<queue[b][0]?c:b
          if(last[0]<=queue[next][0])break
          queue[a]=queue[next];a=next
        }
        queue[a]=last
      }
      if(d!==distances[j])continue
      if(d>limit||j===stop)break
      for(const edge of nodes[j].edges){
         let n=edge.j,v=d+edge.d
         if(v<=limit&&distances[n]>v){
            distances[n]=v;via[n]=j
            push(v,n)
         }
      }
    }
    return {via,distances}
 }
 function segment(i,j){
    const {via,distances}=reach(i,Infinity,j)
    if(!Number.isFinite(distances[j]))return []
    const ids=[]
    for(let k=j;k!==-1;k=via[k])ids.push(k)
    return ids.reverse().map(k=>nodes[k].p)
 }
 const follow=fixes=>{
    const route=[]
    for(let i=1;i<fixes.length;i++){
       const s=segment(nearest(fixes[i-1]),nearest(fixes[i]))
       route.push(...s.slice(i===1?0:1))
    }
    return route.length>1?route:fixes
 }
 return {nodes,main,nearest,reach,segment,follow}
}
function chain(points,distance){
 const lens=[0]
 for(let i=1;i<points.length;i++)lens.push(lens[i-1]+distance(points[i-1],points[i]))
 const total=max(.00001,lens.at(-1))
 const at=k=>{
   const d=clamp(k)*total
   let i=1,j=lens.length-1
   while(i<j){
     let q=(i+j)>>1
     if(lens[q]>=d)j=q;else i=q+1
   }
   const a=points[i-1],b=points[i],v=clamp((d-lens[i-1])/max(.000001,lens[i]-lens[i-1]))
   return [lerp(a[0],b[0],v),lerp(a[1],b[1],v)]
 }
 return {at,total,lens}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"radius":[2,18,0.2],"spread":[0.35,2.4,0.01],"baseWidth":[0.57,3.8,0.01],"maxLoad":[15,670,1]}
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
  const host=element('div',root,'view-route-density-heatmap')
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
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const geo=cityGeometry(o.geoJSON)
    const background=element('canvas')
    let cached=''
    function basemap(x,y,w,h,view,street,main,water,weight,bank='',land=o.paper){
     const {xy}=geo.frame(w,h,view)
     const key=JSON.stringify([w,h,view,street,main,water,weight,bank,land,ratio])
     if(cached!==key){
        const W=background.width=round(w*ratio),H=background.height=round(h*ratio)
        const p=background.getContext('2d')
        p.setTransform(W/w,0,0,H/h,0,0)
        p.fillStyle=land;p.fillRect(0,0,w,h)
        geo.draw(p,xy,{street,main,water,weight,bank})
        cached=key
     }
     ctx.drawImage(background,x,y,w,h)
     return p=>{const [a,b]=xy(p);return [x+a,y+b]}
    }
    const pointXY=p=>[num(p.x,.5),num(p.y,.5)]
    const graph=streets(geo)
    const stops=values('crossings',180,2).map(p=>graph.nearest(pointXY(p)))
    const records=values('routes',240).filter(d=>Number.isInteger(stops[d.from])&&Number.isInteger(stops[d.to])&&num(d.weight)>0&&(o.mode==='All'||Number(d.phase==1)===Number(o.mode==='Evening')))
    const routes=records.map(d=>({w:d.weight,path:graph.segment(stops[d.from],stops[d.to])}))
    const labels=values('labels',14)
    const ramps=range(256,i=>{const x=i/255*5;return rgb(mix(c(floor(x)),c(ceil(x)),fract(x)))})
    description('Route frequencies. '+o.mode+'. '+routes.length+' origin and destination pairs.')
    const field=element('canvas'),result=element('canvas'),g=field.getContext('2d',{willReadFrequently:true}),r=result.getContext('2d',{willReadFrequently:true})
    let saved=''
    return (w,h,t,dt,ratio)=>{
     const scale=min(1.3,ratio,1200/w),U=clamp(min(w,h)/578,.55,2)
     const xy=basemap(0,0,w,h,{},o.roads,o.roads,o.water,o.baseWidth*U)
     const key=w+' '+h+' '+ratio
     if(key!==saved){
       const W=result.width=field.width=round(w*scale),H=result.height=field.height=round(h*scale)
       g.setTransform(scale,0,0,scale,0,0)
       g.globalCompositeOperation='lighter'
       g.lineWidth=o.radius*U*.872;g.lineJoin=g.lineCap='round'
       for(let route of routes){
         g.beginPath()
         for(let p of route.path)g.lineTo(...xy(p))
         g.strokeStyle='rgba(255,255,255,'+clamp(route.w/o.maxLoad*.934)+')'
         g.stroke()
       }
       for(let k of [1.029,.313,.045]){
         r.filter='blur('+max(0,k*o.radius*o.spread*scale*U)+'px)'
         r.globalAlpha=k>.4?.979:k>.2?.937:.637
         r.drawImage(field,0,0)
       }
       const img=r.getImageData(0,0,W,H),d=img.data
       for(let i=0;i<d.length;i+=4){
          const v=d[i+3]
          if(!v)continue
          const color=ramps[round(pow(v/255,.857)*255)]
          d[i]=color[0];d[i+1]=color[1];d[i+2]=color[2];d[i+3]=min(255,round(10+v*3.1))
       }
       r.putImageData(img,0,0);saved=key
     }
     ctx.drawImage(result,0,0,w,h)
     if(o.showLabels)for(let d of labels){
       const [x,y]=xy(pointXY(d)),fs=min(w*.029,h*.031)
       ctx.save()
       ctx.shadowBlur=fs*.295;ctx.shadowColor=paper
       const mw=min(w*.319,fs*9.711),left=clamp(x,.02*w+mw/2,w*.98-mw/2)
       for(let j=0;j<2;j++)txt(d.name,left,y,fs,o.ink,525,'center',mw)
       ctx.restore()
     }
    }
  }
}
