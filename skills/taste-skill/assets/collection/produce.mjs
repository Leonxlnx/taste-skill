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
// This is an offline view of the same delivered HTML helper. Put only
// text in the two runs and keep the photograph credited in PHOTO.txt.
function nativeTitle(files,cfg){
  const words=cfg.text.trim().split(/\s+/)
  if(words.length!==2||!/^data:image\/(?:jpeg|png|webp|avif);base64,[a-zA-Z0-9+/=]+$/.test(cfg.imageSource||''))return false
  const escape=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const [a,b]=words.map(escape)
  const size=Math.max(2,Math.min(15,120/(words.join('').length+2)))
  const page=[
    '<!doctype html><html lang="en"><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>'+a+' '+b+'</title><link rel="stylesheet" href="./word-space.css">',
    '<style>body{display:grid;align-items:center;margin:0;min-height:100vh;min-height:100svh;color:#111;background:white}',
    'h1{font:800 min('+size.toFixed(2)+'vw,35vh)/1 Arial,sans-serif;letter-spacing:-.05em;min-width:0;margin:0}</style>',
    '<h1 data-word-space data-motion="T036"><span>'+a+'</span> <i aria-hidden="true"><img src="'+cfg.imageSource+'" alt=""></i> <span>'+b+'</span></h1>',
    '<script type="module">',decoder.decode(files.get('word-space.mjs')),
    "bindWordSpace(document.querySelector('h1'))","</script></html>"
  ].join('\n')
  files.set('native.html',encoder.encode(page))
  return true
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
  const files=motionFiles(spec,cfg,await open('motion/engine.txt'),await open('motion/'+row.code+'.md'),await open('LICENSE.txt'),fonts)
  if(row.code==='T036'){
    for(const name of ['word-space.mjs','word-space.css','word-space.d.mts','WordSpace.tsx']){
      files.set(name,await read('motion/word-space/'+name))
    }
    const demo=nativeTitle(files,cfg)?'Open native.html to see the photographic version offline. ':''
    const note=demo+'For a photo between two words, follow the WordSpace.tsx and word-space.mjs examples in SKILL.md. Use the project’s photograph, font and crop. Keep the two words legible together at rest.'
    for(const file of ['README.md','CLAUDE.md']){
      const original=decoder.decode(files.get(file))
      files.set(file,encoder.encode(original.replace('\n\n',()=> '\n\n'+note+'\n\n')))
    }
  }
  return files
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
