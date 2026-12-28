import {section,sectionNames} from './sections.mjs'
// Read the page's actual decisions before picking a shape. The only required
// inputs are things the agent can write in ordinary words from a brief.
export const kinds=['software','portfolio','product','place','dashboard','site']
export const media=['ui','data','photo','work','type','film','model']
export const roles=['feature','process','proof','gallery','people','workspace','visit','pricing','help','action',...sectionNames]
const one=(v,list,label)=>{
  if(!list.includes(v))throw Error('Use '+list.join(', ')+' for '+label+'.')
  return v
}
const words=(s,limit,name)=>{
  if(typeof s!=='string'||!s.trim()||[...s].length>limit||/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(s))
    throw Error('Write '+name+' as plain text up to '+limit+' characters.')
  return s.trim().replace(/\s+/g,' ')
}
const object=(o,names,label)=>{
  if(!o||Array.isArray(o)||typeof o!=='object'||Object.keys(o).some(k=>!names.includes(k)))
    throw Error(label+' accepts only '+names.join(', ')+'.')
}
const count=(n,label)=>{
  if(!Number.isInteger(n)||n<0||n>250)throw Error('Use an integer from 0 to 250 for '+label+'.')
  return Math.min(4,n)
}

export function readBrief(kind, input) {
  one(kind,kinds,'kind')
  object(input,'offer reader action proof title media views sections carry colors swatch brand voice motion language'.split(' '),'The workbook')
  const offer=words(input.offer,360,'the offer'), reader=words(input.reader,180,'the reader')
  const action=words(input.action,140,'the real next action'), proof=words(input.proof,420,'something the reader can inspect')
  const title=words(input.title||offer,360,'a provisional title')
  const main=one(input.media??(['dashboard','software'].includes(kind)?'ui':'type'),media,'media')
  const views=count(input.views??Number(main!=='type'),'views')
  if((main==='type')!==!views)throw Error('For type use 0 views. Otherwise count at least one usable view or working state.')
  if(input.brand!==undefined&&typeof input.brand!=='boolean')throw Error('Set brand to true to preserve an existing identity.')
  const brand=!!input.brand
  const colors=input.colors??{}
  object(colors,['ink','paper','accent','dark'],'Colors')
  for(const [k,v] of Object.entries(colors)){
    if(k==='dark'?typeof v!=='boolean':!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)||typeof v!=='string')throw Error('Use #RGB or #RRGGBB colors and a boolean dark flag.')
  }
  // A single color observed in the work is a material, not a finished palette.
  let swatch=input.swatch
  if(swatch!==undefined){
    if(brand||colors.ink||colors.accent||colors.paper)
      throw Error('Use swatch only for a new identity without fixed colors.')
    if(typeof swatch!=='string'||!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(swatch))
      throw Error('Use one #RGB or #RRGGBB swatch from the subject.')
    swatch=(swatch.length===4?swatch.replace(/[\da-f]/gi,d=>d+d):swatch).toLowerCase()
  }
  const voice=input.voice&&one(input.voice,['open','quiet','sharp','printed','technical'],'voice')
  const motion=one(input.motion??(kind==='dashboard'?'calm':'normal'),['still','calm','normal','showcase'],'motion')
  const language=input.language?words(input.language,50,'the language'):'as briefed'
  const sections=input.sections??[]
  if(!Array.isArray(sections)||sections.length>24)throw Error('Use up to 24 section rows.')
  const parts=sections.map((line,i)=>{
    const label='section '+(i+1)
    if(!Array.isArray(line)||line.length<2||line.length>4)throw Error('Use [role, decision, optional media, optional views] for '+label+'.')
    const declared=one(line[0],[...roles,'faq','end'],'role')
    if(declared==='end'&&(kind==='dashboard'||i!==sections.length-1))
      throw Error('Use end only for the last row of a public page. A dashboard ends inside the task.')
    const role=declared==='faq'?'help':declared
    const goal=words(line[1],280,'the question or decision at '+label)
    // The total in the brief describes the material available at the start.
    // Reusing it for every chapter used to give a three-shot FAQ, a second
    // gallery at checkout, or pictures to an otherwise textual timetable.
    const extra=section(role)
    const desk=extra?.material==='type'||['help','pricing','action','visit','end'].includes(role)
    const source=one(line[2]??(desk?'type':main),media,'material')
    const all=role!=='end'&&(extra?.material==='all'||['gallery','people'].includes(role)||!!line[2])
    const n=count(line[3]??(source==='type'?0:source===main&&all?views:1),'views')
    if((source==='type')!==!n)throw Error('Check material and number of views in '+label+'.')
    return {role,goal,source,views:n,...(declared==='faq'?{faq:true}:declared==='end'?{finish:true}:{})}
  })
  // Use indices into sections, not arbitrary IDs or selectors from the page.
  // An authored end can finish the journey. No implicit step is added to it.
  let carry
  if(input.carry!==undefined){
    const chain=input.carry
    if(!Array.isArray(chain)||chain.length<3||chain.length>parts.length+2)
      throw Error('Use carry [subject, first row, next row, ...]. Row 0 is the opening.')
    const name=words(chain[0],120,'the shared selection')
    const rows=chain.slice(1)
    if(!rows.every((r,i)=>Number.isInteger(r)&&r>=0&&r<=parts.length&&(!i||r>rows[i-1])))
      throw Error('Use increasing row numbers in carry. Opening is 0, first section is 1.')
    carry={name,rows}
  }
  const start={role:kind==='dashboard'?'workspace':'hero',goal:proof,source:main,views}
  const tail=['photo','work'].includes(main)&&views>1?main:'type'
  // An automatic footer can link back. It never requests a second copy
  // of the goal, its control, form, or result.
  const close=kind==='dashboard'||parts.at(-1)?.finish?[]:[{role:'end',goal:'Existing routes and credits',source:tail,views:Number(tail!=='type')}]
  return {kind,offer,reader,action,proof,title,brand,voice,motion,language,colors,...(swatch?{swatch}:{}),...(carry?{carry}:{}),parts:[start,...parts,...close]}
}
