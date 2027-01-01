// Both the command line and the browser build the same bytes from bundled material.
const decoder = new TextDecoder()
const encoder = new TextEncoder()
export function locationFor(shared,key) {
  if (!/^[\w.-]+(?:\/[\w.-]+)*$/.test(key) || key.includes('..')) throw Error('Invalid collection path.')
  const local=key==='studio/LICENSE.txt' ? 'LICENSE.txt' : key.replace(/\/SKILL\.md$/,'/guide.md')
  return [shared.has(local)?'studies':'collection',local]
}
function base64(bytes) {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64')
  let raw=''
  for(let i=0;i<bytes.length;i+=0x4000)raw+=String.fromCharCode(...bytes.subarray(i,i+0x4000))
  return btoa(raw)
}
async function motion(row,phrase,read) {
  const open=async key=>decoder.decode(await read(key))
  const json=async key=>JSON.parse(await open(key))
  const { motionFiles, usedFaces, motionControls, checkedValue } = await import('./motion/bundle.mjs')
  const spec=(await json('motion/notes.json'))[row.code]
  const {imageFile,imageMime,...cfg}=spec.settings
  if (imageFile) cfg.imageSource='data:'+imageMime+';base64,'+base64(await read(imageFile))
  if (phrase!==undefined) cfg.text=checkedValue('text',motionControls(spec).text,phrase)
  const fonts=await Promise.all(usedFaces(await json('motion/faces.json'),cfg).map(async face=>({
    ...face,source:'data:font/woff2;base64,'+base64(await read('fonts/'+face.file)),
    terms:await open('fonts/'+face.notice)
  })))
  return motionFiles(spec,cfg,await open('motion/engine.txt'),await open('motion/'+row.code+'.md'),await open('LICENSE.txt'),fonts)
}
export async function produce(row,read,{phrase}={}) {
  if (!row) throw Error('Unknown reference. Use --find or --list.')
  if (phrase!==undefined && row.type!=='text') throw Error('--text requires a text effect.')
  let files
  if (row.type==='text') files=await motion(row,phrase,read)
  else {
    const {bundle}=await import('./bundle.mjs')
    files=await bundle(row.id,null,read)
    if (row.code==='V001') files.set('MODEL.md',await read('model.md'))
    if (row.code==='V002') files.set('MODEL.md',await read('wafer.md'))
    const extra=({R196:'surface',N28:'light-grid',R153:'stencil',R170:'window',N31:'dial',N32:'label',R231:'ingredient',V001:'assortment'})[row.code]
    if (extra) {
      for (const ext of ['.mjs','.d.mts']) {
        const name='designs/'+row.id+'/'+extra+ext
        files.set(name,await read(name))
      }
      const note='The additional '+extra+'.mjs variant has usage notes in SKILL.md and its own TypeScript declarations.'
      files.set('README.md',encoder.encode(decoder.decode(files.get('README.md')).trimEnd()+'\n\n'+note+'\n'))
    }
  }
  files.set('reference.json',encoder.encode(JSON.stringify(row,null,2)+'\n'))
  return files
}
