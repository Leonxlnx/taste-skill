// Reuse a name and shared colour and type roles across designs.
// A logo, illustration, local part override or photo is specific to its subject.
export const colorKeys=['paper','ink','accent']
export const identityKeys=[...colorKeys,'font','brandName']
const hex=/^#[\da-f]{6}$/i
const fontList=/^(?:"[\p{Letter}\p{Number} ._-]+"|'[\p{Letter}\p{Number} ._-]+'|[\p{Letter}\p{Number} ._-]+)(?:,\s*(?:"[\p{Letter}\p{Number} ._-]+"|'[\p{Letter}\p{Number} ._-]+'|[\p{Letter}\p{Number} ._-]+))*$/u
const isObject=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
export function identity(source){
  if(!isObject(source))throw TypeError('Expected a palette or a workbook result')
  const base=Object.hasOwn(source,'palette')?source.palette:source
  if(!isObject(base))throw TypeError('No palette in this workbook result')
  const style={}
  for(const key of colorKeys){
    const value=base[key]??(key==='accent'?base.action:undefined)
    if(value===undefined)continue
    if(typeof value!=='string'||!hex.test(value))throw TypeError('Use #RRGGBB for '+key)
    style[key]=value
  }
  if(base.font!==undefined){
    const font=base.font
    if(typeof font!=='string'||!font.trim()||font.length>240||!fontList.test(font))throw TypeError('Expected a list of font family names')
    style.font=font
  }
  const name=base.brandName??(base===source?undefined:source.brandName)
  if(name!==undefined){
    if(typeof name!=='string'||!name.trim()||name.trim().length>60||/[\0-\x1f\x7f]/.test(name))throw TypeError('Expected a project name of 1–60 characters')
    style.brandName=name.trim()
  }
  if(!Object.keys(style).length)throw TypeError('Supply paper, ink, accent, font or brandName')
  return style
}
export function readIdentity(props) {
  return identity(Object.fromEntries(identityKeys.filter(key=>typeof props[key]==='string').map(key=>[key,props[key]])))
}
export function fitIdentity(defaults,style,includeType=true,includeName=true){
  return Object.fromEntries(identityKeys.filter(key=>typeof defaults[key]==='string'&&style[key]!==undefined&&(includeType||key!=='font')&&(includeName||key!=='brandName')).map(key=>[key,style[key]]))
}

// WCAG relative luminance of opaque sRGB swatches. A photo needs its own inspection.
// https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
function light(color){
  const [r,g,b]=color.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}
export function contrast(a,b){
  if(!hex.test(a)||!hex.test(b))return null
  const x=light(a),y=light(b)
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}
