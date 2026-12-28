// An original studio with asymmetric white flags and a low bounce card.
// Store at the resolution of the normal field. The CPU and GPU sample the
// same chart, including the transparent PNG export.
const {hypot,sin,cos,max,min,sqrt,abs,pow,round,exp}=Math
const clip=x=>max(0,min(1,x))
const ramp=x=>clip(x)**2*(3-2*clip(x))
const rect=(x,extent,t)=>ramp((extent-abs(x))/t+.5)
const cache=new Map()
export const surfaces=['Vermilion','Silver','Gold','Midnight','Pearl','Violet','Lemon','Prism']
const dyes=[[.98,.036,.009],[.81,.86,.97],[1,.55,.124],[.06,.08,.14],[.92,.94,.98],[.25,.04,1],[.98,.9,.03],[.85,.88,.95]]
const tone=x=>{
  x=max(0,x)
  // Soft shoulder above the white point, with deep black in the flags.
  return Math.round(255*clip((x>.54?.54+.46*(1-exp(-2.18*(x-.54))):x)**.48))
}
// A custom finish starts from the brand's sRGB ink. Use linear channel
// values both here and in the material exported to the 3D file.
export function pigment(tint){
  if(typeof tint!=='string')return
  if(!/^#[a-f0-9]{6}$/i.test(tint))throw Error('Supply six hexadecimal digits for the ink.')
  return tint.slice(1).match(/../g).map(s=>{
    const v=parseInt(s,16)/255
    return v<=.04045?v/12.92:((v+.055)/1.055)**2.4
  })
}
export function booth(tint=0,w=384){
  if(!Number.isInteger(w)||w<24||w>1024)throw Error('Check the light map size.')
  const dye=pigment(tint)||(Number.isInteger(tint)&&dyes[tint])
  if(!dye)throw Error('Unknown finish.')
  const key=tint+'-'+w
  if(cache.has(key)){
    const map=cache.get(key);cache.delete(key);cache.set(key,map);return map
  }
  const pixels=new Uint8ClampedArray(w*w*4)
  const metallic=tint===1||tint===2||tint===7
  const soft=tint===4||tint===6
  const glass=tint===5
  const sharp=soft?2.4:metallic?1.18:1
  for(let i=0;i<w*w;i++){
    let nx=((i%w)+.5)*2/w-1,ny=(Math.floor(i/w)+.5)*2/w-1
    const scale=1/max(.999997,hypot(nx,ny))
    nx*=scale;ny*=scale
    const nz=sqrt(max(.0000001,1-nx*nx-ny*ny))
    const x=2*nz*nx,y=2*nz*ny,z=2*nz*nz-1
    // Reflected ray. An overhead strip, a tall window with a black flag,
    // a floor and two snoots. The flags give polished contours their edge.
    const u=.976*x-.217*y,v=.217*x+.976*y
    const t=(v+.17*z-.08),spec=soft?.16:1
    const long=rect(v+.66-.26*z,.138,.027*sharp)*ramp((z+.39)*6)*rect(u+.16,.93,.12*sharp)
    const kiss=rect(v+.46-.26*z,.014,.026*sharp)*rect(u,.81,.07)*ramp((z+.2)*3)
    const side=rect(u+.78-z*.21,.13,.06*sharp)*rect(v+.07,.72,.08)*ramp((z+.5)*3)*(1-.9*rect(v-.18,.024,.016))
    const bevel=rect(u-.88-z*.29,.037,.023*sharp)*rect(v+.21,.44,.12)
    const bar=rect(z+.62,.052,.04*sharp)*ramp((v+.33)*2.3)*ramp((u+.42)*2.3)
    const fill=rect(v-.52-.12*z,.19,.28*sharp)*ramp((z+.86)*2.8)
    const rim=rect(z+.84,.012,.02)*ramp((u+.05)*5)
    const tail=ramp((v-.59)*6)*rect(z-.11,.14,.08)
    const hotspot=pow(max(0,-.52*u-.44*v+.73*z),18)
    const blue=pow(max(0,.35*u-.78*z-.52*v),16)
    const lamps=long*(2+.28*v)+side*1.12+kiss*.78+bevel*1.9+bar*1.8+rim*1.65+tail*.76
    const gloss=(lamps*spec+.47*hotspot+.62*blue+fill*.31)
    const diffuse=clip(.43+.48*(-.41*nx-.64*ny+.54*nz))
    const lobe=clip(.5+.5*(.84*nx+.35*ny+.23*nz))**3
    const fresnel=pow(1-nz,3.8)
    const upper=1-ramp((t+.04)*15)
    const horizon=(.022+.43*upper+.12*abs(x))*ramp((z+.98)*1.8)
    const dark=rect(t+.185,.191,.17)*ramp((u+.06)*7)*ramp((z+.4)*6)
    const fall=rect(t-.018,.088,.03)*ramp((z+.6)*7)
    const flag=rect(u+.048,.11,.08)*ramp((-z+.35)*2)
    const body=(horizon+fill*.42+blue*.31)*(1-.95*dark)*(1-.89*fall)*(1-.73*flag)
    const lit=.006+.17*body+diffuse*diffuse*.94+.22*lobe+.41*hotspot
    for(let k=0;k<3;k++){
      const cold=k===2?1.14:k===1?1.024:.969
      const gold=k===2?.69:k===1?.93:1.04
      const light=gloss*(cold+.16*gold*fill)
      let value
      if(metallic){
        const hue=tint===7?.25+.76*(.5+.5*cos((z+.7*nx-.3*ny)*4.3+k*2-.45)):dye[k]
        const reflection=body*(v<0?cold:gold)+light
        value=.003+hue*(reflection+fresnel*.42)+lamps*.22
      }else if(glass){
        const refraction=rect(v+.23+.31*z,.48,.6)*(1-.83*dark)
        value=.009+dye[k]*(.066+refraction*1.9+2.9*bar+1.1*tail+upper*.39)
          +.25*blue*cold+light*.57+fresnel*.51+(k!==1?.47*lobe:0)
      }else{
        const base=(soft?.12:0)+lit*(tint===0?1.06:.93)
        value=.002+dye[k]*base+.02*body*cold+(soft?.46:.7)*light
          *(soft?.76:.27+.76*pow(1-nz,1.3)+.21*long)+fresnel*.42
        if(tint===0&&k===1)value*=.82+.13*clip(light)
      }
      pixels[4*i+k]=tone(value)
    }
    pixels[4*i+3]=255
  }
  const map={w,pixels}
  if(cache.size>6)cache.delete(cache.keys().next().value)
  cache.set(key,map)
  return map
}
