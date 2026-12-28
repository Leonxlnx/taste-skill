// Shared by the local gallery and CLI. read(key) supplies bytes from the installed kit.
const enc=new TextEncoder()
const dec=new TextDecoder()
const bytes=s=>typeof s==='string'?enc.encode(s):s
const text=a=>typeof a==='string'?a:dec.decode(a)
const json=data=>JSON.stringify(data,null,2)+'\n'
const mediaKey=/^media\/[a-z0-9-]+\/[a-z0-9_-]+\.(?:webp|png|jpe?g|avif)$/i
const moduleKey=/^designs\/[a-z0-9_-]+\/[a-z][a-z0-9-]*\.(?:mjs|css|d\.mts|json)$/
const imports=/(?:\bfrom\s*|@import\s*|\bimport\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g
const imageData=/^data:image\/(png|jpeg|webp|avif);base64,([A-Za-z0-9+/]+=*)$/
function resolve(key,relative){
  const [base,folder]=key.split('/')
  const file=relative.startsWith('../')?base+'/'+relative.slice(3):base+'/'+folder+'/'+relative.slice(2)
  if(!moduleKey.test(file))throw Error('Unsupported import '+relative)
  return file
}
function asData(data,mime){
  const arr=bytes(data)
  let bin=''
  for(let i=0;i<arr.length;i+=0x4000)bin+=String.fromCharCode(...arr.subarray(i,i+0x4000))
  return 'data:'+mime+';base64,'+btoa(bin)
}
function replace(value,apply){
  if(typeof value==='string')return apply(value)
  if(Array.isArray(value))return value.map(v=>replace(v,apply))
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,replace(v,apply)]))
  return value
}
const styleName=id=>id.split('-').map(s=>s.slice(0,1).toUpperCase()+s.slice(1)).join('')
function react(id,title){
  return `'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { mount, type Options } from './designs/${id}/index.mjs'
import { example } from './example'
import './fonts/fonts.css'
import './designs/${id}/style.css'

export type { Options }
export { example }

export interface Props {
  options?: Options
  style?: CSSProperties
  className?: string
}

/** Pass a stable options object. A change remounts this instance and clears its old listeners. */
export default function ${title}({ options = example, className, style }: Props) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = host.current
    if (!element) return
    const remove = mount(element, options)
    return () => { remove() }
  }, [options])
  return <div ref={host} className={className} style={{ width:'100%', height:'100dvh', position:'relative', ...style }} />
}
`
}

// The HTML file runs from disk. Its import map is limited to this export's modules.
function standalone(id,files,example,src){
  const map={},seen=new Set()
  function css(key){
    if(seen.has(key))return ''
    seen.add(key)
    return text(files.get(key)).replace(/@import\s*['"]([^'"]+)['"];?/g,(_,s)=>css(resolve(key,s)))
      .replace(/url\(["']\.\/([a-z0-9-]+\.woff2)["']\)/g,(_,s)=>'url("'+asData(files.get('fonts/'+s),'font/woff2')+'")')
  }
  for(const [key,body] of files)if(key.endsWith('.mjs')){
    const code=text(body).replace(imports,(all,relative)=>all.replace(relative,'@study/'+resolve(key,relative)))
    map['@study/'+key]=asData(code,'text/javascript')
  }
  const embedded=replace(example,s=>mediaKey.test(s)?asData(files.get(s),'image/'+s.split('.').pop().replace(/^jpg$/,'jpeg')):s)
  const safe=v=>JSON.stringify(v).replaceAll('<','\\u003c')
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${src.name.replaceAll('&','&amp;').replaceAll('<','&lt;')}</title>
<style>html,body,#root{width:100%;height:100%;margin:0;overflow:hidden}#root{position:relative;isolation:isolate}body{font-family:"Inter Tight",sans-serif}button,input,textarea,select{font:inherit}
${css('fonts/fonts.css')}
${css('designs/'+id+'/style.css')}
</style>
<script type="importmap">${safe({imports:map})}</script>
</head><body><main id="root"></main>
<script type="application/json" id="options">${safe(embedded)}</script>
<script type="module">
import { mount } from '@study/designs/${id}/index.mjs'
const options=JSON.parse(document.getElementById('options').textContent)
const release=mount(document.getElementById('root'),options)
addEventListener('pagehide',event=>{if(!event.persisted)release()})
</script></body></html>
`
}

function instructions(id,name,s,credits){
  const list=credits.map(c=>'- '+c.file+' · '+c.creator+' · ['+c.license+']('+c.licenseUrl+') · [original]('+c.source+')').join('\n')
  return [
    '# '+s.name,'',s.interaction,'',s.adaptation,'',
    '## Try it locally','',
    'Open `preview.html` directly. Its images and fonts are embedded. This file is a snapshot of the exported options.',
    'For an editable web project, serve this directory as a static folder and open `index.html`. Edit `example.json` and refresh.',
    '','## React and Next.js','',
    'Copy the directory into your project, then import the client component. The typed example resolves bundled images relative to the module. For your own media, pass public URLs in `options`.',
    '',
    '```tsx',
    "import "+name+", { example, type Options } from './"+id+"/Component'",
    '','const options: Options = { ...example }','','export default function Page() {',
    '  return <'+name+' options={options} style={{ height: "90dvh" }} />','}','```','',
    'Edit the typed sample in `example.ts` or provide your own options. Keep the options reference stable to preserve the current interaction. The default container is one viewport tall. Size it via `style` or a parent with a definite height. If your framework restricts global CSS imports, move the two CSS imports from `Component.tsx` to its root entry.',
    '','## Plain JavaScript','',
    'Load `fonts/fonts.css` and `designs/'+id+'/style.css`, then import `mount` from `designs/'+id+'/index.mjs`. Call `const remove = mount(element, options)` and call `remove()` before replacing the content. The options contract lives beside the module.',
    '','## Reference','',
    '['+s.source+']('+s.url+') · '+s.section+' · observed '+s.observed,
    ...(s.credit?['','[Awwwards reference]('+s.credit+')']:[]),
    '','## Media','',
    'The implementation is independent. The reference site’s artwork and code are excluded. Replace sample media and copy before shipping a client project. Font licenses are under `fonts/`. The MIT license covers the implementation. Each example image retains its own terms.',
    '',list||'No external sample images are needed.',''
  ].join('\n')
}

export async function bundle(id,config,read){
  if(!/^[a-z][a-z0-9-]+$/.test(id))throw Error('Invalid template ID')
  const files=new Map()
  const load=async file=>{
    if(!files.has(file))files.set(file,bytes(await read(file)))
    return text(files.get(file))
  }
  const entry='designs/'+id+'/'
  const source=JSON.parse(await load(entry+'source.json'))
  const example=config??JSON.parse(text(await read(entry+'example.json')))
  async function walk(file){
    if(!moduleKey.test(file))throw Error('Unsupported module '+file)
    if(files.has(file))return
    const body=await load(file)
    for(const [,dep] of body.matchAll(imports))await walk(resolve(file,dep))
    if(file.endsWith('/index.mjs')){
      const base=file.slice(0,-9)
      await walk(base+'index.d.mts')
      await load(base+'source.json')
    }
  }
  await walk(entry+'index.mjs')
  await walk(entry+'style.css')
  const fonts=text(await read('fonts/fonts.css')).trim().split(/\r?\n/)
  const allText=Array.from(files.values(),text).join(' ')+json(example)
  const keep=fonts.filter(line=>{
    const fam=line.match(/font-family:"([^"]+)"/)?.[1]
    return fam&&(fam==='Inter Tight'||allText.includes(fam))
  })
  for(const line of keep){
    const file=line.match(/\.\/([a-z0-9-]+\.woff2)/)?.[1]
    if(!file)throw Error('Unknown font filename')
    const name=file.split('-latin-')[0]
    files.set('fonts/'+file,await read('fonts/'+file))
    await load('fonts/'+name+'-OFL.txt')
  }
  files.set('fonts/fonts.css',keep.join('\n')+'\n')
  const photos=new Set(),mine=new Map(),credits=[],groups=new Map()
  const options=replace(example,s=>{
    if(mediaKey.test(s))photos.add(s)
    else if(s.startsWith('media/'))throw Error('Invalid image path')
    else if(s.startsWith('data:image/')){
      if(mine.has(s))return mine.get(s)
      const m=imageData.exec(s)
      if(!m)throw Error('Please use PNG, WebP, JPG or AVIF uploads')
      const file='media/uploads/photo-'+(mine.size+1)+'.'+m[1]
      files.set(file,Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)))
      mine.set(s,file)
      return file
    }
    return s
  })
  for(const src of photos){
    const folder=src.slice(0,src.lastIndexOf('/')+1)
    if(!groups.has(folder))groups.set(folder,JSON.parse(text(await read(folder+'credits.json'))))
    const record=groups.get(folder).find(c=>folder+c.file===src)
    if(!record)throw Error('Missing credit for '+src)
    credits.push({...record,file:src});files.set(src,await read(src))
  }
  files.set('LICENSE.txt',await read('review/LICENSE.txt'))
  files.set('credits.json',json(credits))
  const name=styleName(id)
  files.set('Component.tsx',react(id,name))
  files.set('styles.d.ts',"declare module '*.css'\n")
  files.set('example.json',json(options))
  // Only rewrite complete media string literals. Never interpolate user copy into code.
  const typed=json(options).replace(/"media\/[a-z0-9-]+\/[a-z0-9_-]+\.(?:webp|png|jpe?g|avif)"/gi,(literal,pos,input)=>{
    if(input[pos-1]==='\\'||input[pos+literal.length]===':')return literal
    return 'new URL("./'+literal.slice(1,-1)+'", import.meta.url).href'
  })
  files.set('example.ts',"import type { Options } from './"+entry+"index.mjs'\n\nexport const example: Options = "+typed)
  files.set('preview.html',standalone(id,files,options,source))
  files.set('index.html',`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${id}</title>
  <link rel="stylesheet" href="./fonts/fonts.css">
  <link rel="stylesheet" href="./${entry}style.css">
  <style>html,body,main{margin:0;height:100%}main{position:relative;isolation:isolate}body{font-family:"Inter Tight",sans-serif}button,input,textarea,select{font:inherit}</style>
</head>
<body>
  <main></main>
  <script type="module">
    import { mount } from './${entry}index.mjs'
    const options = await fetch('./example.json').then(response => response.json())
    const remove = mount(document.querySelector('main'), options)
    addEventListener('pagehide', event => { if (!event.persisted) remove() })
  </script>
</body>
</html>
`)
  files.set('README.md',instructions(id,name,source,credits))
  const result=new Map()
  for(const [key,value] of files)result.set(key,bytes(value))
  return result
}
