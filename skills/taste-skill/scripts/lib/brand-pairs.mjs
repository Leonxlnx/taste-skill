function lum(h){return h.slice(1).match(/../g).reduce((a,p,i)=>{const u=parseInt(p,16)/255;return a+[.2126,.7152,.0722][i]*(u<=.04045?u/12.92:((u+.055)/1.055)**2.4)},0)}
export function contrast(a,b){const x=lum(a)+.05,y=lum(b)+.05;return Math.max(x,y)/Math.min(x,y)}
// wdth is a positive OpenType 16.16 coordinate. The contour builder checks
// the narrower limits of the selected font against its actual variation table.
export function checkWidthAxis(value){
  if(value!==undefined&&(!Number.isFinite(value)||value<=0||value>=32768))throw Error('Use a positive numeric widthAxis supported by the font')
}
export function widthDescriptor(value){
  checkWidthAxis(value)
  return value===undefined?'':'font-variation-settings:"wdth" '+value+';'
}
// The site plan and the printed brand file must evaluate identical color pairs.
export function palettePairs(t){
  if(![t.ink,t.paper,t.accent,t.secondary].every(s=>/^#[a-f0-9]{6}$/i.test(s)))throw Error('Use six-digit hex colors')
  if(contrast(t.ink,t.paper)<4.5)throw Error('Check text and control contrast')
  // A supporting color may be an unmarked background. Test the actual edge
  // or icon against the surfaces on which the user needs to perceive it.
  const roles=['ink','accent','secondary','paper']
  function checkPairs(pairs,min,kind){
    if(!Array.isArray(pairs)||(!pairs.length&&kind==='control'))throw Error('List the active '+kind+' colors')
    for(const pair of pairs){
      if(!Array.isArray(pair)||pair.length!==2||!pair.every(key=>roles.includes(key)))throw Error('Use two color names for each '+kind+' pair')
      if(contrast(t[pair[0]],t[pair[1]])<min)throw Error('Check '+kind+' contrast for '+pair.join(' on '))
    }
  }
  checkPairs(t.controlPairs===undefined?[['accent','paper']]:t.controlPairs,3,'control')
  checkPairs(t.textPairs===undefined?[]:t.textPairs,4.5,'small text')
  return t
}
