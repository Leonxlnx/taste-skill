// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fffefb",
  "ink": "#15293c",
  "colors": [
    "#dc4316",
    "#19354d",
    "#ebece6",
    "#ffffff",
    "#a2d4e4"
  ],
  "route": [
    {
      "x": 0.144,
      "y": 0.505
    },
    {
      "x": 0.31,
      "y": 0.345
    },
    {
      "x": 0.482,
      "y": 0.418
    },
    {
      "x": 0.631,
      "y": 0.35
    },
    {
      "x": 0.727,
      "y": 0.522
    },
    {
      "x": 0.768,
      "y": 0.689
    },
    {
      "x": 0.652,
      "y": 0.624
    },
    {
      "x": 0.411,
      "y": 0.546
    },
    {
      "x": 0.217,
      "y": 0.676
    }
  ],
  "profile": "12 13 14 16 24 22 15 11 11 13 22 24 31 25 21 17 26 27 35 33 32 21 18 15 13 12 16 13 11 14 18 22 23 25 23 19 18 16 14 11 9 10 14 13 11",
  "elevationUnit": "m",
  "distanceUnit": "km",
  "distanceFactor": 0.001,
  "finish": "Finish",
  "stops": [
    {
      "at": 0,
      "name": "Trailhead"
    },
    {
      "at": 0.313,
      "name": "First climb"
    },
    {
      "at": 0.539,
      "name": "Water stop"
    },
    {
      "at": 0.737,
      "name": "Lookout"
    },
    {
      "at": 0.861,
      "name": "Last turn"
    }
  ],
  "focus": 3,
  "line": 4.7,
  "zoom": 1,
  "snap": true,
  "split": 0.635,
  "geoJSON": "",
  "distanceLabel": "Distance",
  "heightLabel": "Elevation",
  "checkpointLabel": "Checkpoint",
  "previous": "Previous checkpoint",
  "next": "Next checkpoint",
  "mapLabel": "Route checkpoints",
  "missingLabel": "No elevation data",
  "stationaryLabel": "No route distance",
  "profileOnly": false,
  "profileDistance": 5,
  "columnProfile": false,
  "showReadout": true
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
function readSamples(data,signed=false,otherwise='0,1,0'){
  const parse=v=>Array.isArray(v)?v.slice(0,100000):String(v??'').trim().slice(0,2000000).split(/[\s,;]+/)
  const samples=parse(data).map(Number).filter(x=>Number.isFinite(x)).map(x=>signed?x:abs(x))
  if(samples.length<2)return parse(otherwise).map(Number)
  return samples
}
function sampleAt(arr,u,wrap=false){
  const n=arr.length,a=wrap?mod(u,n):clamp(u,0,n-1),i=floor(a)
  return lerp(arr[i],arr[(i+1)%n],a-i)
}
function reduceSamples(arr,n,mode='peak'){
  return range(n,i=>{
    if(n>=arr.length)return sampleAt(arr,i*(arr.length-1)/max(1,n-1))
    const a=floor(i*arr.length/n),b=floor((i+1)*arr.length/n)
    let sum=0,peak=0
    for(let j=a;j<b;j++){
      sum+=arr[j]*arr[j]
      if(abs(arr[j])>abs(peak))peak=arr[j]
    }
    return mode==='rms'?sqrt(sum/(b-a)):peak
  })
}
// Clipped street and water geometry from the U.S. Census Bureau, TIGERweb.
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer/1/query?where=1%3D1&geometry=-122.419%2C37.782%2C-122.386%2C37.803&geometryType=esriGeometryEnvelope&inSR=4326&outFields=OBJECTID&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/8/query?where=1%3D1&geometry=-122.419%2C37.782%2C-122.386%2C37.803&geometryType=esriGeometryEnvelope&inSR=4326&outFields=*&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/2/query?where=1%3D1&geometry=-122.419%2C37.782%2C-122.386%2C37.803&geometryType=esriGeometryEnvelope&inSR=4326&outFields=NAME%2CMTFCC&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json
const district={"city":"San Francisco","bounds":[-122.419,37.782,-122.386,37.803],"resolution":16380,"roads":"EwBmNvwf3jV6IAo1fyFVM50jnzG+JSExWibwL9YnPi7xKYcsEiw2KvMu+Ck/L9kopDA4KGwx0yYpMxAmGzTvI8E2lx8mPIoedD2AHPw/FQBYO6so7joxKb46ZylWOSYrnDdLLfE1XS8kNVswQDR3MYkylzNuMDU2SDBkNjIwgDYrMIg2GTCeNgQwtza1Lxo3OS7xOCwtQDoWLJg76ClMPo0o/D8CABYfVT+QHvw/AgBVFlM7pBL8PwMAjSGbPvwgTz9vIPw/SAAtEPw/sRBXP8wQPT/tEA0/WRGGPggTcDxJEx88YxMAPG0T8zuGE9Q7/xM+OwUV+TkgFdQ5ZRYNOKQYTDUWGYo0pRttMSMeYy4xH10tZh8aLdUggisDISkrFCEHK3MhkSrgIQgq+SHqKR8iwCk6IpkpiyS6JgslGybNJSglSSaSJGYmYySKJkEkAChyIiIoSiJDKCAitSlWINQpKyD2KQYgaSs6HokrFR78K3EdKy0NHEQt8BvOLgYaBi/2GfguPBpnLSscOCyiHQ4syh2sKz8e/ilgIEoofSKNJpUkLyVSJkQi8ynvIKIrVx+NLTAeyy70G5IxiRmUNJ0WLzhOFQ06PRRPOwAUmTusEwE8cBNLPDkTjzxSEes+9xBqP4kQ/D8PAP8TPjtvE5A7OhObOy4ToTvnErM7+A9JPMYM7TyhCyg9lwmRPTIHDD5pBjQ+6QO0PjgD1D4DAHg/AAB5PwkAIBXUOU4VDTpvFTU6VRZTO+kWDDw8F3U8RxjBPVcZFT8PGvw/BQDMED0/9xBqPx4Rkz9REdM/chH8PwQASxDYPtsPDD8lDcM/CQz8PwQApB3COfccmDpXGRU/nRj8Pw8A/xM+O28TkDs6E5s7LhOhO+cSszv4D0k8xgztPKELKD2XCZE9MgcMPmkGND7pA7Q+OAPUPgMAeD8AAHk/FgBfOMsk+TdhJao3wyVZNmUnoDSIKfMynCvSMQQtQTG3LYwwmC6KL9gvBS67MUktpDIRLeky9ywKM+gsHTM6KzE1FSncNxYoGDnqJow6HSQFPpci6T+IIvw/AgDGFp8/Dxf8PwIAICv3Pxwr/D8KAFE8iDe7O5I3ZzucNy07zjdyOrU4hzgVO2g3eTwWN+A8sTWaPpQ0/D8RADAeyy5cHukv+B6tMNkfuzHqIAsz8yFRNJkiHDXqIoA17yPBNg8lMDjjJT056iaMOtQo8jzoKUw+9yqfPy4r5D9BK/w/CQCJGZQ0sBoJNosbIDeRHG44pB3COZcfJjyNIZs+lyLpP6Yi/D8FAO8xkT++MYM/iTGJP1oxmz8NMfw/AwDvMZE/+zHPP/kx/D8UALE8dDAePHMwWDtuMPc6mjCZOg8x7zgdM6Y4QTOoN4I0aDfRNFs2IzbPNRg3tTVFN5Y1cjckNRU4HzREOTMzSzq5MtM6NzGzPA8vYD+RLvw/AgCGH44WLx/WEwIAmAETMgAAYzIFAMcW/BqWFuMZhxa9GYIWZBlUFlQYEgDwEAARpRDuEGEQABHaDycRkA8jEb8NiRHYDLYRqAvuEY0KKhLSCI4SnQibEu8HwhJiB+ASMQSDE4QDnxP+AAwUfQAkFAAAPxQCAOYFezQtBaE0BwCBE+UysxNMNNATwzQJFKk1XxSDOE4U0TggFdQ5AgDsDHEXmAy+FAUAtQciIqcHtyGIB8oghgegIFkHQR8DAEQOBi+8DSEvIQ0/LwMA7h+fJ74fNCaPH8skAgCwM3wuJDVbMB8ApB2iCGgdrQieHNMILRzqCAwbIwltGkMJ+BlbCYcZcQnIGJcJBRi+CUUX5AmAFgsK6hUqCgAVWwpdE7IKxhH7CjQQRAupDpILsA3ECwYN5QvCCyUM1AmHDJUIxwymBioNJQZDDXUDzA0gA90NxALwDUUCCA5FAG0OAAB7DgIAfQAkFAAAPxQCAMYGGx5zBoMbAgC4Mpg+7zGRPwIACxrlCfgZWwkCAHwAgykAAJwpAwDuH58nvh80Jo8fyyQCAI0xXDLBL5c0AwAkDH4eygn2HvQIIB8CAI8TFAxvEksMAgBwHGklERyTIgIAuB0oJVYdUyIDAA8V1if4FNon7RMPKAMAlRXFJlIVxiQ2FfAjBAADJ+YbuiRbHHci0BzXICMdAgBdCHE5MAgGOAgAUTyIN1A8BDg0PLc6LDxlOw88zjz5O2I++TuePuo7/D8IACIoSiLIJ9ohlCdGIDMnYB0DJ+Yb1iaOGqomPBl9JuEXAwBmIN4u+B6tMD4d2DIDAMgOtgWmDjYFWQ7lAgIAfBYQKEwWoSYMAD4y3DmDMgQ62zILOhEz8Dk7M8w53DPzOCc1OjddNdM2gjVhNpM1+jWYNZY1jzUxNQUA8BAAEcwQdBFpD94RXg/kEdcNRxIDAAEaIw18GHEN+ha+DQIACwTQF94DeBYUAF8D/D84A9Q+DgOMPewChDzaAv07rQKROoICLDlRAro3IgJWNvIB4zTFAX0zmAETMmoBojA7AUQvCgHPLdsAYyyrAO4qfACDKU4AISgAAMElBgAbMvA4YjKzOJsyjDjsMmU4FDNPOEIzOTgCANAXcSCeF/UeAwDmHWcs5BoBLeIXmi0EAAwOMC3KDHAtBwyXLdUK1S0DAMIYeg98GHENXxiUDAYAEigAEiQolhI2KCMTSii3E2UojRRsKMMUAgBlGo04YhvnOQIAQB99MmYgrjMMAAAAcBQFAT8UiwPVEzgEuBNoBxIT9Qf0EpQKYxKwCy0S4AzuEcUNvhGOD1IR2g8nEQIAeRqFMUkaDTACADcnlzdAJmE2KgACLgMTcS1lE+cspROlK+0TvSpFFN4orBRsKMMUeSf2FOYjthWwIvUVlyEvFoYfjhZoHsEW2htCFzobYRfVGaIXgRmyFx4ZxhdIGPAXRBckGMAWPhhUFlQY+BVlGC0VjhjUE9AYlhPcGBIT9xi7EggZ/REtGU8RUhloEIAZzg7RGToO7hmdC3IahQneGsYIBRtwCBYbVQdVG3MGgxtABcAbEAJiHAAA0BwPAF8UgzjKEtQ4IhEpOeAQNjmbD3Y5awwYOk8LUTo6Cbs6jwjdOtgGNTsLBl472gL9O9EBMjwNAVo8AACPPAIArwGuDIABQgscANcrchx6KescMydgHesk1R2oIkkeCyGcHnkf7B5rHVUfRhySH+AZCCBUGSQg0BdxIEYWvyA6FsIgKBX4IJ8UFiGnE0YhDxNiId0PBSJQDyEiIQ5dIq4MpyJ9CUwjTQbvI58FFiTUBEQkHwOlJAAAMiUCALAi9RVVIjQTAgDIGwEnmRuUJQIARxfDFhsXaxUHAKAwMzE/L+oyHC8lMxMvbjMbL7gzPy/zM8EvlzQCABwMyQTsCGkFAgCMMJguzzEqMCEAiyS6JsMj2yaYIH4n7h+fJ3gftydkHSEorhxFKPEbayhfGrsoWhdVKc8VpCktFPgp+xCcKl0QuyqzD90qkw/jKnQP6ioGD/8qyw0+K40NSisoDV8r3gxtK5YK4ivfCQYseQkbLMAIQCx5CE4sZgeFLMgEDC03BCkt6gGhLQoBzy0AAAMuFACmGMMDLxjbA0oXCgRgFjsExhVbBBIVfwRCFKcEhxPMBKwS9wR5D5MFyA62BfoMEQZLDDMGGwnVBv8HDgftBXkH7gSsB48Evge9AhoIAAClCAYAcCGCIQshnB7XICMdpyDKG3Mgdho9IBMZAwCGFV4CcRVmAu8UgAIUABIe0S0RG2suEBgFL+MUqC+yEUww/hBwMG4PwDCDDu8w6gxBMVILkzGGCrwxRgrJMQoK1TEhCDYygQdWMlgGkjLyBNoyOwT/MsUBfTMAANczFQBmJmMkjSaVJLkmziSTJ98laCjpJtYocyeLKVUolyqkKe0qESp9K8UqhywSLIktVS2bLWwtuC2PLUcuQy6FLpAuii/YL6AwMzGNMVwyiTKXM+IzRjUCAC4wZzt5LPw/AwDQM7Q1njSCNTE1TTUCABEdSRL5HIURAgD3CwEPMQpeDwIATx12AWgctQEDAJ0WLzhlFg046hXDNwIAHSQFPiolVj8GALUDHxWaA08UkAMBFI4D8BOLA9UThAOfExEAaB7BFvQcIhVJHGgUlhqPEiYaFRLFGJQQ6RelDxsXxQ6VFRwNXROyCg0RLgiaD5oGyA62BYYMQgPQC3wCPQrIAIQJAAAEAB48czD2O/Yyxju2Nrs7kjcCALgHOTWdB4M0HAAhHQAAiRtNAN0abwCmGawAchm3AG8Y6gAwGPYA2BcIAXQWTgFqFYIB0hShAewTzgFNEiACrRE/Ai8RVwJJEIMCHg+9AlkO5QKGDEID7QtfA1UKrwO+CP8D2gcsBI8FoQSIBNYEVAJIBaIAngUAAL0FBAAAFVsKohR7B20U6AVCFKcELwBJEx88OxPoOy4ToTsrE5I7yhLUOGwS+zUREi4z4xHKMbIRTDCWEXEvVxF0LfsQnCqcEMIncBBsJj4Q7ST8D/Ii3Q8FIn8PMh9WD/MdQA9MHScPghz8Dj0bzg7RGZkOMBiCDoEXdg4hF0oOyBUeDnEU2g1eEtcNRxLNDfYRxQ2+Eb8NiRG1DTwRbg0QD2MNuw4GDeULyAwACsMM2wmpDAsJiwwoCEsMMwYcDMkE7QtfA9ALfAKRC4YAgAsAAAIAaxw/Kzsc0ikCANMhOA6XIHkOBgCXKqQprSgCLEkm/C7jJLcwDCS/MfMhUTQCAKYiLCR0IsEiAgCGH44WLx/WEwMA6RYMPJQVsj3rFR8+AgAsLUA6Ly6FOwMAKwbpIrAFBSM8BSAjAgDiFn8l0xdOJQIAaQgCEiAIxw8GANgvYxivLxwYSC9DF/Uuaxa8LtUVSi76FAcAECYbNPMmNjVmJ8Q1FSncN6wq1TkqK3I6FiyYOwIAeSkmPNQo8jwCAHgeXymTHY0pAgAtAvED2wA0BAIAHxheOyEZsjwCADEfXS0SHtEtAwDSGCQMqBj+CrQZzgoCAJYT3BhpE4UXBgDUKSsgeinrHB0pGRrtKKYYxChsF2wowxQCABcABQ0AAAoNAwDqFcM3fBVKOF8UgzglAOoVwzedFVg1QhWMMuMUqC+MFM8sLRT4KfwTfyjtEw8ozhMfJ4sTIiVwE0skDxNiIeQSFiCwEo8ecRLGHFoSGhxXEt8b/REtGbIR4xalEYAWfhFLFXkRJxVOEdMTIxGGEvYQKxHwEAAR7hDvEOgQwxDlEKcQ3BBoEJEQGQ40EEQL1Q9qCJoPmgZ5D5MFHg+9AsUOAAAMAO84HTPgOG4z0Te/NJU3CjWeNj42ATY3NwQ28zeRNqM4HjdTOUM3gjmHOBU7VjpVPQIApxNGIXsT+R8CAFEboAdvHGcHAgBJK3IxvCsCMgIAtQ2NH1wN3hwCABME/D/pA7Q+BAAMGyMJ5xoBCN4avweuGksGCABHLkMu/C6QLXQvSC3TLy4tFzAsLXEwNy3aMG0tQTG3LQUAERmXJy4aXSdUGkwnUxsZJ8gbAScDAI0VDSiCFb0nYxXPJgIAawsGO08LUToDAKUH9R2eB48dVQdVGx4AOw4AAPgMPwCRC4YAbQq/AD0KyAD3CdcAYAgoATAFywEBAm8C5QFdAtQBYQKFAbwCeAG5AkgBawI3AWUCJwFuAvoA0gLtANoC3QDcAtQA1AKqAI8CmgCKAosAiwJ8AJkCWgDmAlAA9QI+APwCMgD3AhEAugIAALACAgBGFWsAihPCAAIAGg4RJ0YNOycCAOMLay8QC5QvIADYL2MYdSuhGR0pGRrWJo4ajSQDG0oidhunIMobGx8YHA4dgBzlG78c9RhQHfYXgh0+F6cdthbBHYsWyh3cFe0dRRQ+Hl8TbB6wEo8eAxKxHn8PMh+uDlwfxA2LH7UNjR9QDNUfIAl4IIgHyiC8BvQg8QUcIUEFPyHAAsAhAABUIgIAVBJcFigSBhUNAIkPlBEDD8MRzQ32EecMIxK2C10SmgqUEvwHIxNvB0ITPQTjE5ADARQLAXQUywB9FAAAoxQCAIwYuAYvGNsDAgAMHZw7ih50PQYAjzUxNYM1BTV/Nfg0bzW3NGU1kDRhNYA0HgADISkr+CBYKpggfic6IKgk2x/TIXkf7B4bHxgc7h7EGsEeZRmYHi0YaB7BFg8eDxT1HUkTzh0ZErYdYBF6HY8PWR2ODjYddw37HKoLwBzYCZ4c0whvHGcHQBz6BSAc7AQUHI8E6BsqA7obwgGZG8cAiRtNAH8bAAAiAJwkGwT+I38EtSHvBJMgJQVuH1sFsh5/BdUdqQVAHPoFaRsmBq4aSwYpGZkGjBi4BmoYvwanF+UGMRf9BiIWMgeHFVAHTxVaB6IUewe1E6cHBRPJBw0RLgjVD2oITA64CKkMCwl2Ca0JXAcXCkcGUArdBJcKIgPtCvIC9wqEAg4LgAFCCwAAkQsEACwkWyzRIgouTSHsL9kfuzECAE4JkRYoCWwVAwBhNYA0rTQQNdAztDUIAPUlWBPMJYIScyXTDxYlAw22JB0KWyRLBy0k4wX+I38EAwCkCRILdga6C0YDXQwCAK4cRShPHHAlBwCbLWwtQStVMAQrojCeKh8x6yn9MUspxDJZKO4zDgCJKxUerCs/Hqcu/yGfMb4loDSIKY429iucN0stKDk+L105gC98OacvpDnZL6o54i+8OfgvmToPMQYAYCSsGR4iHxpzIHYa7h7EGrUbXBvIGO8bAgCPNTE1XTYJNAwARC3wG2ctKxxbMOEfVTOdI1k2ZSdWOSYrtzrhLMw6/Cz/OjwtBztGLUE7jy2UO/gtAgDqFSoKhxVQBwIAPhMuFucSgRM5AOo7/D/5O54++TtiPg88zjwsPGU7NDy3OlA8BDhRPIg3YDxSN4w8ETSsPNIwsTx0ML88ODDDPNEvpTyZLZ086SxdPH8rUDxDKz488SorPK4qCzxDKos7BClYO6soLztcKJQ4HCVfOMskNDh1JOk36CN/N9oiJDeiIf02OCHFNqAggzY4IGY2/B8/NrEf2zUkH+U03x22MzscjDP/G1EzrhviMZYZYS9eFTsuZRMCLgMT1i25EsYrMg92K6UOvSmVC5QpOwtzKfkKXygUCeImdga4JiwGlibwBT4lmQP5I2EBLiMAAAIAFjfgPF050z8FAJMn3yUaJrMnJSQgKkQjOCvpIeIsAgDyAeM0AABHNQsADizKHfwrcR3XK3IcdSuhGW8rbxkZK/UW6iqVFb0qRRSbKjwTcir4EWQqihEKANUggivvIKIrECHNK+kh4izRIgouRSOfLt0jYS/jJLcwziXdMdMmKTMCALAi9RVVIjQTAgDlBkc0UAZmNAMAGiYrPgMnTT+QJ/w/AgBFAggOFgKbDAIAFA68CcgMAAoQANsb5AvlGUgMQxlnDN4YewxfGJQMmRe6DN4W3wyVFRwNbxUkDcMTfw0mEs0NrxHjDZEQGQ4MDpoOYw27DvcLAQ8CABUQIR1AD0wdAgDdBJcKrgQpCQQABwzbFLYLXRKwCy0SqAvuEQIAmBkxIokYZyICAAAAngrtAG4KAgD8D/IiHQ8eIwIAlgJ8IIoA5SACAHodjw/iHK0PAgDcGV8agRmyFwQAeSf2FF0n+hP+JggU0CZIEgQA7AJtCXcChglvAdEJ3QDvCQIA0gANB6IAngUJADUtpSh9K8UqoCkTLR8psi1gJ9wvMCciMAMnYjDOJd0xZiScMwQAQzeCOaE45DfyODo3GzmSNhkAlCk7CywpoQuiKBwMfig4DEwoUgwkKGAMXieNDBYlAw3NIngNmSG1DYUg7Q0iHzMO4R5ADgQeaw5ZHY4OxBvgDjoaLw/CGHoP6RelDzwXxw/PFQwQIRReEGMThBAOEscQ8BAAEQIALSTjBeQhVwYCAMIOEyzsDT4sJgBmJmMk0iWTI6slkSNmIwYkpiIsJPQghCQ6IKgkjx/LJLgdKCUGHUslcBxpJU8ccCWZG5QloRrFJQga4yWQGC0mBhd9JvoWfyZMFqEmlRXFJmMVzybOEx8nnBDCJ20NZyg2DXIoOQoLKb0IVynuB4ApngeRKQkHrilGBtUpywXuKXUFACo1BQ0q2ANSKqACjiqrAO4qAAAQKwIA7xSAAtIUoQECAHwAgykAAJwpAgCEDxIlVg+oIwIAqQ6SC38OSAoDAFMRhgNwELEDSRCDAgIAIBzsBEMbGQUCAMAgjwbvIPgHAgCTICUFwCCPBgIA8Q8NG/wOPRsHACE1bjpJNGE5HzREOe8zCjncM/M4QjM5OC8zFTgCANAFkyWfBRYkBABJLaQyYS4DNEwvKTVuMDU2AwCIFn4FcBbBBGAWOwQDAPwOPRvWDkEb2A11GwIAEhcPBgQWRAYHAIkylzOFMhE0nDJvNNYyADUuM1Q1hjOZNdAztDUCAE8ddgE2HbwAAgBxITkMRCHMCgMAlRXFJlIVxiQ2FfAjAwD2F4IdnRfSGkQXJBgDAJwkySryJDQrFiagLAIAcCGCIYEh8yICAN8CdhmuAhcYFAD0G5IxpRttMXAbVDF5GoUxbxjsMUIVjDKBE+UywBILMxESLjPhDs8zSQ0fNLELcDSLCqo0LAnwNIAIEjW4Bzk1cwZ5NVAFszUiAlY2AADBNgMApBEDHKIR7htPEVIZAgBFI58uyyF0MAIAXxiUDDIYKAsDAMQtLDz3Kp8/rCr8PwYAPjLcOXgyOjqbMls6yTJpOvsyaTozM0s6BABoKOkm8ia5KIElgyryJDQrAgCYHi0YYxvNGAMA8ia5KGYnRikbKB4qAgAPL2A/iy/8PwMAkTajOCE1bjp8NDw7IgASHtEt5h1nLL4d+yqTHY0pZB0hKDYdvSYGHUslqBx1IkYckh/lG78ctRtcG4obCxpjG80YOhthF/wajhXtGiAV3hqvFJYajxKHGgISWhqfEDYaiA86Gi8PPBrWDiIaHw4BGiMN5RlIDLQZzgqZGf4JhxlxCSkZmQbSGOYDyRjRA7oYygOmGMMDBADAFj4YohZAF4IWNRZuFo0VEgD4IFgqvB+WKr4d+yprHD8rtxqXK7YXLyyMFM8sVxF0LSgOGC7oDFguiwxqLiUMfi7yCrouxAdeL5QEATDmAyMwagGiMAAA6jACAOkWDDyUFbI9AgAhDl0ixA2LHwIAzjKpL7AzfC4CAHMXGwBVFlcABAAmH/EDFByPBNsbhQTxGrIEAgARFuES7xXhEQIAYRUQET8USREUAP02OCEkN6IhfzfaIuk36CM0OHUkXzjLJJQ4HCUvO1woWDurKIs7BCkLPEMqKzyuKj488SpQPEMrXTx/K5086SylPJktwzzRL788ODCxPHQwBgBJDR806gxBMboM1i+lDDUvlQy3LosMai4CAF8TbB4yExQdBwBXH40tZiDeLjYh4i9NIewvZSH1L8shdDBkIjMxBgACFfsj9hS3I58UFiGbFM0gRRQ+Hu8TjhsnAHAbVDERG2su5BoBLbcalyuUGmYqjRoqKn4asilfGrsoLhpdJwYaMSYIGuMlCxqbJbUZDCOYGTEiVBkkIPUYUB3IGO8bnRieGkgY8BccGJIWChgEFvEXQRWaF5QSYBfaEDwXxw81F40PGxfFDvoWvg3eFt8MgBYLCiIWMgcEFkQG1xXgBMYVWwSIFW4ChhVeAmoVggFGFWsAOBUAAAoAPjLcOf0xkzncMU050jH7ONsxpzj3MVc4HDIcOKIyfTcQM/M23DMlNgsAGzLwOC8ytThhMm84rzIkOPYy3Te2MzY3PTS+Np80YzbzNAg2bTViNY81MTUnALAsqhYZK/UWxChsF30m4Rc0JFYY8yN+GCsi1hj0Id4YPSATGcEeZRmKGwsa3BlfGp0YnhqdF9Iaxxb8GoQVPRvvE44bBRO9G1cS3xukEQMckxEGHL4QMRxKEEkcJw+CHIIOoxxcDd4c9wsnHSELUh2WCm4dngmfHckIyh2mBwQeQQcYHroGMx6ZBW0e9QSOHmgCER9FAH8fAACNHwIAFxBBPekQFz0FAEkJUCZQCY4mWAnJJmEJAydsCT8nIQAWGYo0uhhUNG8Y7DEQGAUv4heaLbYXLyyHF7MqWhdVKSoX6Sf6Fn8m3RabJZwWqSN1FociOhbCIAQWJh/cFe0dhBU9Gy0VjhjWFN0VfhQvEz8USREhFF4QABRgD+ATXw7DE38NjxMUDF0TsgotExsJBRPJB6wS9wR7EoIDTRIgAggSAAACANYxfD3TL/w/MgAsDfw/JQ3DP8YM7TxrDBg6Nwx9OA4MQTfiC+g13QvENbELcDRSC5MxIgshMBALlC/yCrou1QrVLcYKWi24Cu8slgriKzkKCyncCTMmfQlMIyAJeCARCfkf9AggH8kIyh2KCN8bdwhIG3AIFhsYCGkYBwjmF78HtBWpBwUVkwddFHIHXBNvB0ITbAcxE2gHEhNiB+ASMQdoERsHuBADB/8P1QaXDqYGKg12BroLRwZQChUGtQjtBXkHvgUOBo8FoQQwBcsB9gQAAAIAbxjqAFIYAAAZAJQpOwssKaELoigcDH4oOAxMKFIMJChgDF4njQwWJQMNzSJ4DZkhtQ2FIO0NIh8zDuEeQA4EHmsOWR2ODsQb4A46Gi8Pwhh6D+kXpQ88F8cPzxUMECEUXhBjE4QQDhLHEPAQABEEAG4FmCJBBT8hQAUVIRgF6B8CAJYRcS90EKsvAgDKIEEjlCCtISwAzBA9P5QQHz92EBA/SxDYPhcQQT34D0k8yg/lOscPzDqbD3Y5PQ+eNuEOzzODDu8wZw4UMEQOBi8xDmIuKA4YLgwOMC3sDT4syw0+K20NZyhGDTsnDw2PJa4MpyJQDNUfJAx+HvcLJx2dC3IaRQvGF+0KEhXACr0TmgqUEpQKYxKNCioSTwpJEDEKXg/UCYcMpAkSC3YJrQlICUIIGwnVBuwIaQW+CP8DYAgoATgIAAADABomKz4DJ00/kCf8PwIAhjR0PSozJj8CAMwsKDdRK/04AgBtCr8AVQoAAAIAEhP3GLkSSRYDALkPIBSSD/cSdg8gEgkAhS6QLl4uwC7/LHIwkCz7MCsseDH0K70x5yvOMbwrAjI0KugzAgDFGJQQYBfaEAIA9RtZEMQb4A4EAC4aXSdUGkwnUxsZJ8gbAScCAAUTvRviEm0aAgBLAUoNJwCDDQIArxbiHosWyh0CANkopDDrKf0xBAA+Mtw5GTJ/ORYyMTkbMvA4BwD1CJ0PIAjHD54H4Q8DB/8P0gOiEKMAQxEAAGQRBgAGL/YZ0zA4HBAyxR0KNX8h0zWDIu81qCICAFUKrwP3CdcAFADQM7Q1/jI3NjIyjDZCMZI2SDBkNtovKTYZL5Q1YC66NJotyjMRLeky1iyJMpEstzGQLPswkCzjMMksLjDTLA0wRy5DLp8vmizIL0Ys2C/zKwIAAydNP3Ym/D8DAHMGeTVQBmY0RQYJNAIALyCjExEg3xIZAIwz/xs5M1McEDLFHVsw4R+nLv8h9SwZJEIrNCaLKVUoGygeKqAntyoWJqAsOyWvLd0jYS9kIjMx6iALM2YgrjORHG444htIOWIb5zkhGbI85Rj+PEcYwT3zFmc/xhafP3sW/D8CAJAYLSZhGMYkFQDNJSgloyXgI6slkSNNJbsg6yTVHbokWxyNJAMbYCSsGTQkVhgKJAMX5iO2FYUj9hIrI0oQ4CILDs0ieA1vIpIKEiK+B+QhVwa1Ie8EXCEZAhghAAACAG0aQwlJGicIAgB5EScVSg7IFQIAth7FDIgeWgsDAJQVsj3rFR8+8xZnPwcAITVuOkk0YTkfNEQ57zMKOdwz8zhCMzk4LzMVOAIAUQK6NwAAMDgCANYxfD3TL/w/AgCADxgYWg/0FgIAyDMaPEEyAT4EAH0d2gKTHAkD6BsqAzsaeAMCANAFkyWfBRYkAgDvE44b2hOeGgIARxfDFhsXaxUCAOIL6DXxCTE2AgBFAH8fAABpHgMAyA62BaYONgVZDuUCAgBhFRARPxRJEQIAiRmUNBYZijQFAI0aKirCGVMqlhlcKr4YciqHF7MqAwA1HuQPBB5rDq8dhgsCAN8TAABoExcABAB0Fk4BVRZXAEYWSQA9FgAACAC4JiwGQSakBtgl/wZbJEsHEiK+B+8g+AfKHzUI4B5kCAIA0jEELfgycy4CAE8VWgchFfAFBABeE3kDxxQyA+UUKQMSFX8EAwAkIakSESDfEvUdSRM0AFM7/D9fO0E/uzuSN8Y7tjb2O/YyHjxzMDQ8AC8cPNotATwvLek7oizQOxcszjsJLMg77Cu3O5wrrTtvK5k7FCsvO+Ap7joxKX86jij5N2ElQzdxJKM2RCNVNmAiFzaFId41eiB2NYQf6DNMHTkzUxzPMsUbTDIeG+YxrxqBMVEaWTEoGrowjBkTMMgY2C9jGK8vHBhIL0MX9S5rFrwu1RVKLvoUQC7mFHEtZRPFKosOLCmhC98naAlBJqQGBiYpBssk9AMUJK4CfCOhAZgiAAACAMgYlwlqGL8GAwAeGcYX4RjvFcUYFxUCAOQTFQm1E6cHAgCHE8wEXhN5AwMAmRe6DGoXTwtYF8AKAwBAJgE2ISYsNg8lMDgCALYWwR2fFhIdEwAWGYo0nRVYNQkUqTXQE7U1bBL7NT0PnjbiDeQ2KA0INw4MQTfSC1M37AqBNy8KpzfQCbo3GwneN9wI5DcwCAY4rQWGOIICLDkAAKo5AgBrHVUfDh2AHAMAGiYrPiolVj+kJPw/AgAVBIwx5gMjMAoAAi4DE3EtZRPnLKUTpSvtE70qRRTeKKwUbCjDFHkn9hTmI7YVsCL1FQIAngfhD3AHdA4CAHYQ+hNVEP8SAgCHGCQVLxh0EgIAXAcXCi4HrQgCANsAYywAAI8sAwD0HCIVZBw+FfQbVBUGAD4Xpx0XF9UcBBemHPgWXxzmFs0bxxb8GgMAXR6CJuEdmyY2Hb0mBQBhNYA0VzVRNAw1/DLLNFMyQDR3MQIAfR3aAk8ddgEDAK8TWROAE/wRWxPfEAIALBaaFQAWSBQDABQA/D8DAHg/AABdPxcARRl2AKYZrAA8GtMBYhoeAn8acwKDGtECcRoWA1waTAM7GngDARqhA8kZsgOTGa0DbxmcA10ZlQMmGWAD+BgeA84Y0AKVGA0CXBhWATAY9gDnF4YA1hc+ANEXAAADAPoMEQayDOUDhgxCAwIAQA9MHRwOhR0CAAMEIBLeAlsSAgAzG+kNIhofDgIAOwFELwAAgi8DAH8OSApiDmMJTA64CAsAIihKIkoofSJCKzQmlSzeJzUtpSg+LvEp2C/zK0Exty1sMi4vzjKpL0A0dzEDAMUqiw4OKrsOtScqDwIAbxY+AogVbgICAOIK+QdICUIIBQCBGlokWRooI0oa7iI6Grgi4BkIIAIA8BAAEYkPlBECAJMRNSZwEGwmFQDUKSsg/ilgIPUsGSQ+LrUl8C/WJ4Ux0SnzMpwrXzRmLRc1TS7xNV0vpjeBMeA3yzHtN9ox9DfjMRI4CjIZOBMyTzhWMu84HTNgOaszVTrfNBw72TUCAGcOFDCLD9ovAwDjEcoxkhKoMcASCzMDAGE1gDQNNuozrTZHMwIAVg/zHTEOLB4CAKUZTBZ5GfUUAgAADYk13QvENQIApBhMNRYZijQCAHwAgykAAJwpAgCgJ7cqrSgCLAIAMQdoEQAEDRICAPgdwgbVHakFAgAmEs0N9xFgDC8A5wn8P5cJkT06Cbs6BwkqOdwI5DevCIY2mQjUNYAIEjVRCKwzIQg2Mv8HKjHEB14vZgeFLAkHrimsBtYmdAYjJU0G7yMrBukiCwboIfEFHCGZBW0eQAXAG+YEDhmNBFUWdASOFWEE/hQ9BOMTOwTPEzgEuBMxBIMTAwQgEgAEDRLSA6IQpAM5D3UDzA1GA10MMwPNCyADOQsiA+0K7AJtCb0CGgiEApIGVAJIBS0C8QMBAm8C0wH6ALMBAAADAD4fExEPH6gP4R5ADiEApAb8P2kGND4eBu87CwZeO60FhjhQBbM1LQWhNPIE2jKUBAEwRASTLTcEKS3YA1IqewN5Jx8DpSTAAsAhlgJ8IGgCER8QAmIcuQGyGYwBVxhfAfYWRQEyFhgB3BQVAcEUCwF0FAUBPxT+AAwUowBDEUUAbQ4nAIMNFwAFDQYAgAwAAFIMAwCYFZMOixUfDm8VJA0DAJMcCQNoHLUBURwFAQMAHxheO90Xrzs8F3U8AwAKJAMXxiFxF6EgqRctAGQqihESKAAS0CZIEswlghKFI/YSVSI0Ez8hbBMvIKMTLx/WEw8eDxRJHGgUdhuSFN4arxR5GfUUxRgXFYcYJBXxF0EVGxdrFaYWghVuFo0VLBaaFbkVsRXWFN0V9hMKFuMTDhY+Ey4WuRJJFlQSXBalEYAWWg/0FgwPAxd2DiEXxw1FF+wMcRdFC8YXrQkXGDoJMBiICFQYGAhpGOYEDhn4Az4Z3wJ2GbkBshkkAAQaAAAMGgMAsDN8LrgzTi5fNGYtAwCaA08UFQHBFAAA+BQDAH4asim8GdgpxRkaKgsArieICQEnqQm2JB0KbyKSCkQhzAoKIdgKJSAGC4geWgvGHYELrx2GC/scqgsDAOkGSyLWBrchvAb0IAQAGzmSNos5+DUFOk41VTrfNAUAqx5nM4sbIDfaGvw3dxp2OGUajTgDAHQEjhV1A8EVRQEyFgIAgRtkEFoanxACAK0CkToAABo7GgAfIsApRCLzKWgiJSpEIzgrLCRbLDslry1JJvwuMCciMDgobDFLKcQyNCroMzorMTXMLCg3OS7xOCwvIjptL3Q6dS9+OrQvzDq7L9c6LjBnOzcxszzWMXw9QTIBPrgymD4qMyY/1DP8PwIAiwwoCGcLYwgCAMMM2wmdCxcKAgCRG+w0sBoJNgIA9hMKFsoTshQCAIEh8yLKIEEjFQDDI9smZiMGJAgjMCGoIkkedyLQHEoidhseIh8a9CHeGMYhcReXIS8WPyFsEyQhqRLiIL4QlyB5DoUg7Q0lIAYLyh81CG4fWwVBH/gDEx+KAsAeAAACAOgMWC7KDHAtAgAGAIAMAAFPDAoAAi4DE3EtZRPnLKUTpSvtE70qRRTeKKwUbCjDFHkn9hTmI7YVsCL1FQUAEigAErUnKg9eJ40MASepCcUm6gcDAJgVkw6LFR8ObxUkDQIApAkSC3YGugsCACUMfi4HDJctAwDyJrkoZidGKRsoHioCABASWBIjEYYSAgA+EO0kGRGQIwQAVCO2AVwhGQITH4oCQR60AgIALSTjBeQhVwYCAK4R1xyTEQYcAgAPFGQX4xMOFiQA1CkrIJYp3h+UJ0YgTSW7IAgjMCGqIXYhcCGCIZQgrSHbH9MhVh1TIqgcdSIRHJMiShruIrUZDCOnFqgjnBapIzYV8CMCFfsjmBQPJHATSyQ+EO0khA8SJQ8NjyV3C+ElDQv2JdwJMyZJCVAmVAiBJqwG1ib9BfkmFAUoJ3sDeSfmApgnIQH1J04AISgAADAoAgDnDTsYxw1FFwIAsTWaPs02/D8FAMAKvRMvCD4UtgdWFJMHXRRhBP4UAgAJCJcF2gcsBAMAMB7LLiMeYy4SHtEtAgAPL2A/iy/8PwIArRToJIsTIiUCAAMnTT+QJ/w/AgDTMDgcgTFRGgIAhgzCFD8MjxICAPwUqx8oFfggAgDyAeM0AABHNQIADhLHEK8R4w0CAHILDxBPCkkQAgDrFR8+ZxT8PwIACQiXBb4FDgYCAPUQ6wDXEAAAAgDUDdwMsA3ECwIAkDE8Obky0zoDAAAArAIvAEgCAAC+AAIANyeXN+MlPTkCAMUYlBBYGXgQAgDGHYELmB0WCgIAEwT8P+kDtD4DAB4ZxhfhGO8VxRgXFQIAuRWxFZkVvRQEAAUYvgmnF+UGXBeXBEoXCgQMAO84HTPgOG4z0Te/NJU3CjWeNj42ATY3NwQ28zeRNqM4HjdTOUM3gjmHOBU7VjpVPQUA6hCJHb4QMRy+EAQcjhCbGmgQgBkkAA4quw61JyoPcyXTDysjShDiIL4QPh8TEbYdYBH5HIURlxvLEYcaAhImGhUSLxh0EpoXlBJWFtQSERbhEtkV7BJ+FC8T3hNQE68TWRPnEoETThHTE3YQ+hO5DyAUHg5xFDsNnhSYDL4UhgzCFAcM2xTtChIVKAlsFXwIjxW/B7QVjQRVFt4DeBZfAfYWAAA8FwIAphaCFXoWKxQ=","express":"BgBQPEMr9DvMK847CSz/OjwtXTmAL+A3yzETAMor/D+ILOk+fy3CPUkunzy0L8w6dDGwOI8xkjiuMXE4ojJ9N8kyVjd4NPE17jSJNTE1TTWDNQU19DWHNF02CTT/NjczdDdrMuA3yzEVABwr/D8gK/c/LivkP40tvDxtL3Q6CDF9OIoxBDiIMho33DMlNiQ07DVbNME1njSCNa80cjXYNEw1ATUmNQ41GjVfNcY0bzW3NBE2BDStNkcz4DfLMQQA/D/bJT0/+CZfPbUpUDxDKxMAyiv8P4gs6T5/LcI9SS6fPLQvzDp0MbA4jzGSOK4xcTiiMn03yTJWN3g08TXuNIk1MTVNNYM1BTX0NYc0XTYJNP82NzN0N2sy4DfLMQkA/D/bJT0/+CZfPbUpUDxDK/Q7zCvOOwks/zo8LV05gC/gN8sxFQAcK/w/ICv3Py4r5D+NLbw8bS90OggxfTiKMQQ4iDIaN9wzJTYkNOw1WzTBNZ40gjWvNHI12DRMNQE1JjUONRo1XzXGNG81tzQRNgQ0rTZHM+A3yzE=","water":"BQDbMssZajMjGeQz6hlUM20a2zLLGZAA/D8AAPw//D+OPPw/hTwlP/I88T78P6M+/D9WPTs9lD0HPY491Dx4PWo8PD1zPCc8vDznO0g96DsfPSA6+zw9N9I8QTfrPII18zxzNSo9VjVlPUQ1/D8ENfw/zi8CPv8vQj0EME89ji6cPWou/D/NLfw/fCzzPQEtrj1YK/w/jir8P7koij5FKV89tSk8PVIp3jxCKNE7qSiKO1UoSTvIJ6I7lyd8OyYnjTseJ3A7zSZhO5UmUjtwJus6qCZOOu4kijqhJJY2aB/jNCkdJjXcHGM00Bv9NEcb5DQdG/80BRveNM4awjTnGnU0ZxqbNEQa/TM/GdUzYxmOM+wY6TUAFiU1tBRqMqoWTjJ2FmMyYRYHMr8V5zHYFXoxKBWkMQgVZTGbFEExuhTCMOATyS+xFDQvphMnL44TAC9ME+0uKxN4L6oScC+dEsAwYxE4MccQmjFCEF4ykA+KMm0PkDJhD5EyUw8QMnsOBDJ4DsYufxHXLpYRgS7nETIu6hEjLtERMS6QEYsuPhFHLsYQ8i0VEbctFRGULdkQpy2cEFQxTQ1XMT8N2DBhDMwwXQx+LVoPSy18Dxotkg/dLKEP1SvbDecrzA2xK3MNoSuBDYkrWQ1UKwMNNSvQDBIqsAr0KXsK6imECmkpnwl9KXEJmylFCawtqQWuLZsFHC2oBBEtpQS9KHEI+ScXB0ssSgNRLC8DiCoAAF0qAAB8JmMDZyZwAzEmiQP8JZUDYCWDApYlMAIMKAAARiYAAJwllgBIJQAA"}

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
  const limits={"distanceFactor":[0.0001,0.02,0.0001],"focus":[1,64,1],"line":[1,9,0.1],"zoom":[1,3,0.01],"split":[0.45,0.78,0.005],"profileDistance":[0.01,10000,0.01]}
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
  const host=element('div',root,'view-route-and-elevation')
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
    function basemapData(raw){
     if(!raw)return null
     try{
        const data=typeof raw==='string'?JSON.parse(raw):raw
        const box=data?.bbox
        if(!Array.isArray(box)||box.length!==4||!box.every(Number.isFinite)||box[0]>=box[2]||box[1]>=box[3])return null
        if(!Array.isArray(data.features)||!data.features.length)return null
        return cityGeometry(data)
     }catch{return null}
    }
    const chartOnly=o.profileOnly===true, bars=o.columnProfile===true
    const geo=chartOnly?null:basemapData(o.geoJSON)||cityGeometry()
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
    dispose(()=>{background.width=background.height=1})
    const points=values('route',120,2).map(p=>[clamp(num(p?.x,.5)),clamp(num(p?.y,.5))])
    const route=o.snap&&!chartOnly?streets(geo).follow(points):points
    const path=chartOnly?null:chain(route,geo.distance),length=chartOnly?o.profileDistance:path.lens.at(-1)*o.distanceFactor
    const box=route.reduce(([a,b,c,d],[x,y])=>[min(x,a),min(y,b),max(x,c),max(y,d)],[1,1,0,0])
    const profile=(Array.isArray(o.profile)?o.profile:String(o.profile??'').trim().split(/[\s,;]+/))
      .slice(0,3200).filter(p=>p!=null&&String(p).trim()).map(Number).filter(Number.isFinite)
    if(profile.length===1)profile.push(profile[0])
    const lo=bars?min(0,...profile):min(...profile),hi=bars?max(0,...profile):max(...profile)
    const height=k=>!profile.length?null:bars?profile[floor((profile.length-1)*k+1e-8)]:sampleAt(profile,(profile.length-1)*k)
    const checkpoints=(Array.isArray(o.stops)&&!o.stops.length?[]:values('stops',63,1))
     .map(v=>({at:clamp(num(v?.at)),name:String(v?.name??'').trim()})).sort((a,b)=>a.at-b.at)
    checkpoints.push({at:1,name:String(o.finish||defaults.finish)})
    for(const [i,p] of checkpoints.entries()){
     p.xy=path?.at(p.at)
     p.title=p.name||o.checkpointLabel+' '+(i+1)
     p.distance=format(p.at*length,length>0&&length<.1?4:length>=100?1:2)+' '+o.distanceUnit
     p.height=height(p.at)==null?'—':format(height(p.at),hi-lo<3||bars&&!Number.isInteger(height(p.at))?1:0)+' '+o.elevationUnit
     p.label=[(i+1)+' · '+p.title,o.distanceLabel+' '+p.distance,height(p.at)==null?o.missingLabel:o.heightLabel+' '+p.height].join(', ')
    }
    const total=checkpoints.length
    host.style.fontFamily=face
    host.style.color=o.ink
    canvas.removeAttribute('aria-hidden')
    canvas.setAttribute('role','slider')
    canvas.tabIndex=0
    canvas.setAttribute('aria-label',o.mapLabel)
    canvas.setAttribute('aria-valuemin','1')
    canvas.setAttribute('aria-valuemax',String(total))
    const bar=element('div',host,'readout')
    if(o.showReadout===false)bar.style.display='none'
    function nav(label){
     const node=element('button',bar)
     node.type='button'
     node.setAttribute('aria-label',label)
     node.title=label
     return node
    }
    const back=nav(o.previous)
    const details=element('div',bar,'details')
    const name=element('strong',details)
    function metric(label){
     const group=element('div',details,'metric')
     element('span',group).textContent=label
     return element('b',group)
    }
    const distance=metric(o.distanceLabel),elevation=metric(o.heightLabel)
    const forward=nav(o.next)
    const itinerary=element('ol',host,'itinerary')
    itinerary.classList.add('sr')
    itinerary.setAttribute('aria-label',o.mapLabel)
    for(const p of checkpoints)element('li',itinerary).textContent=p.label
    const live=element('div',host,'itinerary')
    live.setAttribute('role','status')
    let active=-1,markers=[],targets=[],track=null,drag=null
    function select(i){
     const n=clamp(round(i),0,total-1)
     if(active===n)return
     active=n
     const p=checkpoints[active]
     name.textContent=p.title
     distance.textContent=p.distance
     elevation.textContent=p.height
     canvas.setAttribute('aria-valuenow',String(active+1))
     canvas.setAttribute('aria-valuetext',p.label)
     bar.title=p.label
     details.setAttribute('aria-label',p.label)
     back.setAttribute('aria-disabled',String(active===0))
     forward.setAttribute('aria-disabled',String(active===total-1))
     if(doc.activeElement!==canvas)live.textContent=p.label
     root.dispatchEvent(new win.CustomEvent('route:change',{detail:{index:n,name:p.title,at:p.at,distance:p.at*length,value:height(p.at)}}))
     request()
    }
    select(o.focus-1)
    on(root,'route:select',e=>{if(Number.isInteger(e.detail?.index))select(e.detail.index)})
    on(back,'click',()=>select(active-1))
    on(forward,'click',()=>select(active+1))
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const keys={Home:0,End:total-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
     if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key])}
    })
    function onPlot(x,y){return track&&x>=track.x&&y>=track.y}
    function hit(x,y){
     let pick=-1,best=Infinity
     if(onPlot(x,y)){
        for(const t of targets){
          const d=hypot(t.x-x,t.y-y)
          if(d<best&&d<22){best=d;pick=t.i}
        }
        if(pick===-1)for(const t of targets){
          const d=abs(t.anchor-x)
          if(d<best){best=d;pick=t.i}
        }
     }else for(const t of markers){
        const d=hypot(t.x-x,t.y-y)
        if(d<best&&d<max(23,t.r+6)){best=d;pick=t.i}
     }
     return pick
    }
    on(canvas,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return
     const [x,y]=point(e),i=hit(x,y)
     if(i<0)return
     if(onPlot(x,y)){drag=e.pointerId;canvas.setPointerCapture(drag)}
     select(i)
    })
    on(canvas,'pointermove',e=>{
     const [x,y]=point(e),i=hit(x,y)
     canvas.style.cursor=i<0?'default':'pointer'
     canvas.title=i<0?'':checkpoints[i].label
     if(i>=0&&e.pointerId===drag&&onPlot(x,y))select(i)
    })
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(canvas,ev,e=>{
     if(e.pointerId===drag)drag=null
    })
    function badge(x,y,r,i){
     const color=i===active?c(0):c(1)
     if(i===active)circle(ctx,x,y,r+7,rgba(color,.23))
     circle(ctx,x,y,r+2,paper)
     circle(ctx,x,y,r,color)
     if(r<8)return
     const [R,G,B]=rgb(color),fg=.299*R+.587*G+.114*B>154?'#121b26':'#ffffff'
     if(i===total-1){
       const u=r*.27,top=y-2*u
       line(x-2*u,top,x-2*u,y+2*u,fg,max(1.25,u*.5))
       for(let j=0;j<4;j++)for(let k=0;k<3;k++)if((j+k)%2===0)rect(x+u*(j-2),top+k*u,u+.3,u+.3,fg)
     }else txt(i+1,x,y+.45,max(11.5,r*1.08),fg,650)
    }
    function drawMap(W,H){
     const focus=checkpoints[active].xy
     const r=clamp(min(W*.037,H*.062),10.75,18.5)
     const pad=min(r+13,min(W,H)*.27)
     const [left,top,right,bottom]=box
     const scale=min((W-2*pad)/max(.0001,right-left),(H-2*pad)*geo.aspect/max(.0001,bottom-top),max(W,H)*60)/max(W,H*geo.aspect)
     const move=1-1/o.zoom**2
     const view={scale:scale*o.zoom,x:lerp((left+right)*.5,focus[0],move),y:lerp((top+bottom)*.5,focus[1],move)}
     const pen=clamp(o.line*min(W/690,H/270),2,8)
     ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
     const xy=basemap(0,0,W,H,view,c(3),c(3),c(4),clamp(H*.0086,1.4,4),'',c(2))
     const linePts=route.map(xy)
     poly(linePts,'',paper,pen+3.6)
     poly(linePts,'',c(0),pen)
     const arrows=[]
     if(pen>=3&&length>0)for(let k of [.058,.395,.624,.817,.939]){
        const [x,y]=xy(path.at(k)),[a,b]=xy(path.at(k+.002))
        if(arrows.some(([u,v])=>hypot(u-x,v-y)<pen*3.5))continue
        arrows.push([x,y])
        ctx.save();ctx.translate(x,y);ctx.rotate(atan2(b-y,a-x))
        poly([[-pen*.52,-pen*.5],[pen*.27,0],[-pen*.52,pen*.5]],'',paper,pen*.33)
        ctx.restore()
     }
     const [sx,sy]=linePts[0]
     if(checkpoints[0].at>0){circle(ctx,sx,sy,7,paper);circle(ctx,sx,sy,4.7,c(1))}
     markers=[]
     const positions=checkpoints.map(p=>xy(p.xy))
     const gap=2*r+5
     for(const [i,[ax,ay]] of positions.entries()){
       const radius=r*(i===active?1.12:1)
       if(i!==active&&(ax<r+3||ax>W-r-3||ay<r+3||ay>H-r-3))continue
       let x=ax,y=ay,best=Infinity
       for(let j=0;j<=96;j++){
          const angle=j*2.399963,span=gap*sqrt(j*.23)
          const u=ax+span*cos(angle),v=ay+span*sin(angle)
          if(u<r+8||u>W-r-8||v<r+8||v>H-r-8)continue
          const crowd=markers.reduce((s,t)=>s+max(0,gap-hypot(u-t.x,v-t.y)),0)
          const cost=span+crowd*80
          if(cost<best){best=cost;x=u;y=v}
          if(!crowd)break
       }
       markers.push({x,y,r:radius,i})
       if(hypot(x-ax,y-ay)>3){
         line(ax,ay,x,y,paper,3.8)
         line(ax,ay,x,y,c(1),1.4)
         circle(ctx,ax,ay,3.2,c(1))
       }
     }
     markers.sort((a,b)=>(a.i===active)-(b.i===active))
     for(const m of markers)badge(m.x,m.y,m.r,m.i)
     ctx.restore()
    }
    function drawProfile(x,y,W,H){
     const header=o.showReadout===false?0:clamp(H*.321,56,78)
     Object.assign(bar.style,{left:x+'px',top:y+'px',width:W+'px',height:header+'px'})
     track={x,y:y+header}
     const heightSpace=H-header
     const large=W>540&&heightSpace>110
     const showY=large&&length>0&&profile.length&&lo!==hi
     const labelSize=large?14:12
     const r=clamp(heightSpace*.105,9.5,13.3)
     const inset=clamp(W*.049,28,58)
     const gutter=showY?max(inset,width(format(max(abs(lo),abs(hi)),0),labelSize,500,smallFace)+32):inset
     const span=W-gutter-inset,start=x+gutter,base=y+H-(large?33:24)
     const X=v=>start+v*span
     const rail=y+header+r+5
     const chartTop=min(base-6,rail+r+(large?13:7))
     const chartBottom=bars?base:base-max(3,(base-chartTop)*.12)
     const Y=v=>lerp(chartBottom,chartTop,hi===lo?.5:(v-lo)/(hi-lo))
     const textColor=mix(paper,o.ink,.78)
     if(showY&&gutter<W*.3){
       for(const v of [hi,lo]){
         const yy=Y(v)
         cap(format(v,hi-lo<3?1:0),start-14,yy,labelSize,textColor,'right')
         line(start,yy,X(1),yy,rgba(o.ink,.12),1)
       }
     }
     if(profile.length&&length>0&&bars){
        const first=Y(0),last=profile.length-1
        let j=0
        while(j<last){
          const k=j,v=profile[j]
          while(j<last&&profile[j]===v)j++
          if(v){
            const left=X(k/last),right=X(j/last)
            const hot=checkpoints[active].at>=k/last-1e-8&&checkpoints[active].at<j/last-1e-8
            rect(left,min(first,Y(v)),max(1,right-left),abs(first-Y(v)),hot?c(0):c(1))
          }
        }
        const pos=X(checkpoints[active].at)
        line(pos,rail,pos,base,c(0),1.25)
     }else if(profile.length&&length>0){
        const pts=profile.map((v,i)=>[X(i/(profile.length-1)),Y(v)])
        poly([[start,base],...pts,[X(1),base]],rgba(c(0),.14))
        poly(pts,'',c(0),large?2.45:1.9)
     }else txt(length>0?o.missingLabel:o.stationaryLabel,X(.5),(base+chartTop)*.5,13,textColor,500,'center',span)
     line(start,base,X(1),base,rgba(o.ink,.28),1)
     const tickDecimals=length>=1?1:length>=.1?2:length>0?4:0
     const tickWidth=width(format(length,tickDecimals),labelSize,500,smallFace)
     const ticks=length>0?max(1,min(large?6:4,floor(span/(tickWidth+24)))):0
     for(let i=0;i<=ticks;i++){
       const k=i/max(1,ticks),label=format(length*k,tickDecimals)
       const half=width(label,labelSize,500,smallFace)*.5
       cap(label,clamp(X(k),x+half+4,x+W-half-4),base+(large?17:13),labelSize,textColor)
     }
     const gap=bars?0:min(r*2+5,span/max(1,total-1))
     const dense=gap<22
     targets=[]
     let last=-Infinity
     for(const [i,p] of checkpoints.entries()){
       const anchor=X(p.at)
       const u=clamp(anchor,last+gap,X(1)-gap*(total-i-1))
       targets.push({x:u,y:rail,anchor,i})
       last=u
     }
     for(const i of targets.map(t=>t.i).sort((a,b)=>(a===active)-(b===active))){
        const {x:u,anchor}=targets[i]
        const selected=i===active,v=height(checkpoints[i].at),level=v==null?base:Y(v)
        const col=selected?c(0):c(1)
        if(bars){
          if(selected)circle(ctx,anchor,rail,6.5,c(0))
          continue
        }
        if(v!=null&&length>0&&(!dense||selected)){
           poly([[u,rail],[anchor,chartTop-2],[anchor,level]],'',rgba(col,selected?1:.42),selected?1.8:1)
           circle(ctx,anchor,level,selected?5:3,paper)
           circle(ctx,anchor,level,selected?3.5:2,col)
        }
        badge(u,rail,dense&&!selected?4.25:r,i)
     }
    }
    return (w,h)=>{
     rect(0,0,w,h,paper)
     if(chartOnly){drawProfile(0,0,w,h);return}
     const side=w>=610&&w/h>=1.88
     const W=side?round(clamp(min(w*o.split,h*2.15),320,w-290)):w,H=side?h:round(clamp(h*o.split,max(92,h*.38),h-140))
     drawMap(W,H)
     if(side)drawProfile(W,0,w-W,h)
     else drawProfile(0,H,w,h-H)
    }
  }
}
