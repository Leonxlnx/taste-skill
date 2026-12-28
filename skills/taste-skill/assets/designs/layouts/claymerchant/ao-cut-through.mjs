export const meta={
 id:'ao-cut-through',title:'A cut through the clay',kind:'layout',brand:'Ao Ware',role:'story',ratio:1.55,
 tags:['porcelain','marbling','neriage','material'],parts:['marbled-wedge'],
 use:'Show how the studio varies the balance of blue and white porcelain in its marbled dishes.',
 interaction:'Move the cutting wire across the clay, then release to see the mix in the dish. Arrow keys make fine adjustments.',
 defaults:{brandName:'Ao Ware',paper:'#0e2e9f',ink:'#fffefb',accent:'#193dc1',slip:'#fffdf5',font:'Newsreader, Georgia, serif',
   title:'Neriage',story:'We stack white porcelain with clay stained blue, then fold, slice and press the layers into a dish. The pattern runs right through it.',
   hint:'Slide the wire to try a different mix.',bodies:['Cobalt clay','White clay'],grams:1200,share:36,duration:3200}
}

// Marbling stays inside the porcelain. The well, glaze and reflections sit above it.
function dish(surface,p,api){
 const S=api.svg
 const drawing=S('svg',{viewBox:'-416 -416 832 832',class:'basin',role:'img','aria-label':'Marbled porcelain serving dish'},surface)
 const defs=S('defs',{},drawing)
 function radial(name,stops,position={}){
  const g=S('radialGradient',{id:name,...position},defs)
  for(const [offset,c,v] of stops)S('stop',{offset,'stop-color':c,'stop-opacity':v},g)
  return 'url(#'+name+')'
 }
 const blue='#011744'
 const well=radial('aoWell',[[0,blue,0],[.55,blue,.018],[.7,blue,.13],[.787,blue,.31],[.82,blue,.19],[.862,'white',.24],[.89,'white',.07],[.97,'white',.01],[.984,blue,.12],[.995,blue,.23],[1,'white',.69]])
 const gleam=radial('aoSky',[[0,'white',.035],[.42,'white',0],[.75,blue,.075],[.91,blue,.21],[1,blue,.24]],{cx:'.76',cy:'.66',r:'.78'})
 const edge=radial('aoTurn',[[0,'white',0],[.55,'white',.03],[1,'white',.41]],{cx:'.28',cy:'.22',r:'.79'})
 const shade=radial('aoShadow',[[.68,'#020a31',.57],[.89,'#040c43',.34],[1,'#02114a',0]])
 S('circle',{r:433,cx:-17,cy:23,fill:shade},drawing)
 S('circle',{r:402,cx:-3,cy:5,fill:'#a6aeb8'},drawing)
 S('circle',{r:400,fill:p.slip},drawing)
 S('circle',{r:399},S('clipPath',{id:'aoVein'},defs))
 const marble=S('g',{'clip-path':'url(#aoVein)',fill:'none'},drawing)
 const field=S('g',{},marble)
 // Bend parallel strata around three differently oriented folds.
 function bend(x,y,ox,oy,r,twist,axis){
  let a=x-ox,b=(y-oy)*axis
  const phi=twist*Math.exp(-(a*a+b*b)/(r*r)),s=Math.sin(phi),c=Math.cos(phi)
  return [ox+a*c-b*s,oy+(a*s+b*c)/axis]
 }
 const traces=[]
 for(let i=-22;i<22;i++){
  const coords=[]
  for(let x=-520;x<=520;x+=5){
   const y=i*29+24*Math.sin(x*.013+i*.2)+11*Math.cos(.006*x-i*.45)+4*Math.sin(x*.031+i*.87)-x*.256
   let a=bend(x,y,-152,84,187,4.14,1.43)
   a=bend(...a,86,-150,162,-3.3,1.2)
   a=bend(...a,-227,-203,99,-2.36,.98)
   a=bend(...a,195,205,126,2.4,.78)
   coords.push(a[0].toFixed(1)+' '+a[1].toFixed(1))
  }
  const id='aoStratum'+(i+24)
  S('path',{id,d:'M'+coords.join('L')},defs)
  const width=28+6*Math.cos(i*3.71)+4*Math.sin(i*.281)
  const path=S('use',{href:'#'+id,stroke:p.accent,opacity:.938+.056*Math.cos(i*.51)},field)
  const tine=S('use',{href:'#'+id,stroke:p.slip,opacity:.38,transform:'translate(-1 2.45)'},field)
  traces.push({path,tine,width})
 }
 for(const fill of [well,gleam,edge])S('circle',{r:400,fill},drawing)
 const lip=S('g',{fill:'none',stroke:'#fffefa','stroke-linecap':'round'},drawing)
 for(const [r,w,alpha] of [[399,3.8,.73],[394,1.1,.33],[388,1,.21],[343,1,.25],[339,1.2,.18],[270,1.3,.13],[256,1,.09]])S('circle',{r,'stroke-width':w,opacity:alpha},lip)
 for(const [d,w,o] of [
  ['M-380 -95A392 392 0 0 1 -225 -321',5,.65],
  ['M-363 -163A399 399 0 0 1 -296 -265',2.4,.79],
  ['M-237 -260A352 352 0 0 1 -28 -351',8,.46],
  ['M-299 -178A348 348 0 0 1 -115 -328',2.8,.38],
  ['M-51 310A314 314 0 0 0 120 290',10,.48],
  ['M-107 290A309 309 0 0 0 19 308',2.7,.73]
 ])S('path',{d,'stroke-width':w,opacity:o},lip)
 let prev=-1
 return percent=>{
  const mix=Math.max(5,Math.min(95,Math.round(percent)))
  if(mix===prev)return
  prev=mix
  field.setAttribute('transform','rotate('+(mix-36)*.38+')')
  for(const {path,tine,width} of traces){
   path.setAttribute('stroke-width',(.01*mix*width).toFixed(2))
   tine.setAttribute('stroke-width',(.0014*mix*width).toFixed(2))
  }
 }
}

export function mount(root,p,api){
 const brandName=String(p.brandName??'').trim()||meta.brand
 api.css(`
  .work{position:absolute;inset:0;--type:'DM Sans',Arial,sans-serif;--side:min(100cqw,188cqh);--left:calc(50cqw - var(--side)*.5)}
  .basin{position:absolute;top:50%;left:calc(var(--left) + var(--side)*.56);transform:translateY(-50%);width:min(72cqw,112cqh);height:auto;overflow:visible}
  .essay{position:absolute;left:calc(var(--left) + var(--side)*.092);width:calc(var(--side)*.394);top:7.8%}
  h2,p{margin:0;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
  h2{font:400 min(9.85cqw,16cqh)/1.07 var(--font);letter-spacing:-.07em;margin-left:-.038em;-webkit-line-clamp:1;padding-top:.037em}
  p{font:400 min(1.46cqw,2.46cqh)/1.4 var(--type);letter-spacing:-.018em;text-wrap:pretty;max-width:44ch;-webkit-line-clamp:4}
  .slab,.guide{position:absolute;left:calc(var(--left) + var(--side)*.048);width:calc(var(--side)*.48)}
  .slab{top:36%;height:52%}
  .guide{top:90.8%;font-size:min(1.26cqw,2.07cqh);max-width:none;text-align:center;-webkit-line-clamp:2}
  @container (max-aspect-ratio: 11/10){
    .essay{top:7%;left:6.5%;width:43%}
    h2{font-size:min(13.45cqw,10cqh);line-height:1.15}
    p{font-size:min(3.84cqw,2.33cqh);line-height:1.36;-webkit-line-clamp:9}
    .basin{width:min(94cqw,49cqh);left:53%;top:24.6%}
    .slab,.guide{width:100%;left:0}
    .slab{top:49%;height:39%}
    .guide{top:91%;font-size:min(3.8cqw,2.14cqh);padding:0 6cqw}
  }
  @container (min-aspect-ratio: 3/4) and (max-aspect-ratio: 11/10){
    .slab{width:94%;left:3%;height:43%;top:46%}
    .essay{top:10%;width:41%}
    .basin{width:62cqw;top:21.5%}
  }
 `)
 const page=api.el('section',{class:'work','aria-label':'The '+brandName+' workshop'},root)
 const show=dish(page,p,api)
 const essay=api.el('div',{class:'essay'},page)
 api.el('h2',{},essay,p.title)
 api.el('p',{},essay,p.story)
 const holder=api.el('div',{class:'slab'},page)
 api.el('p',{class:'guide'},page,p.hint)
 const initial=Math.max(5,Math.min(95,Math.round(+p.share||38)))
 const clay=api.part('marbled-wedge',holder,{paper:'transparent',ink:p.ink,accent:p.accent,light:p.slip,font:p.font,share:initial,grams:p.grams,bodies:p.bodies,duration:p.duration})
 let current=initial
 show(current)
 function mix(v){show(current=v)}
 api.on(holder,'pointerdown',api.stop,true)
 api.on(holder,'keydown',api.stop,true)
 api.on(holder,'select',e=>{
  if(!Array.isArray(e.detail?.grams))return
  const from=current,to=e.detail.index
  api.tween(440,t=>mix(from+(to-from)*(1-(1-t)**3)))
 })
 function seek(t){
  clay.seek(t)
  mix(initial+(69-initial)*(.5-.5*Math.cos(t*Math.PI))+15*Math.sin(2*t*Math.PI)**3)
 }
 return {seek,play(){api.tween(p.duration,seek)}}
}
