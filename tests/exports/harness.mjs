// Optional developer checks. Skill installation and browser previews need none
// of these npm packages. Only mount files returned by the real export function.
import { createRequire } from 'node:module'
import { setTimeout as wait } from 'node:timers/promises'
import path from 'node:path'
import fs from 'node:fs'
import { entries } from '../../skills/taste-skill/scripts/lib/collection.mjs'

export { filesFor } from '../../skills/taste-skill/scripts/lib/part-files.mjs'
export { wait }
export const require=createRequire(import.meta.url)

export function batch(name,defaults){
  const help='node tests/exports/'+name+'.mjs [--all | --only CODES] [--engine chromium|firefox|webkit] [--out NEW_DIRECTORY] [--images]'
  const args=process.argv.slice(2)
  let only,folder,engine='chromium',images=false
  const next=()=>{
    if(!args.length||args[0].startsWith('-'))throw Error(help)
    return args.shift()
  }
  while(args.length){
    const flag=args.shift()
    if(flag==='--help'){console.log(help);process.exit(0)}
    else if(flag==='--out'&&!folder)folder=next()
    else if(flag==='--images'&&name==='preview')images=true
    else if(flag==='--engine'&&name!=='typecheck')engine=next()
    else if(flag==='--only'&&!only)only=next().toUpperCase()
    else if(flag==='--all'&&!only)only='all'
    else throw Error(help)
  }
  if(!['chromium','firefox','webkit'].includes(engine)||(images&&!folder))throw Error(help)
  const codes=(only||defaults).split(',')
  const rows=only==='all'||(!only&&defaults==='all')?entries:entries.filter(row=>codes.includes(row.code))
  if(!rows.length||(rows!==entries&&rows.length!==new Set(codes).size))throw Error('Unknown selection '+codes.join(','))
  // One new directory. No deletions or writes into an existing report.
  if(folder)fs.mkdirSync(path.resolve(folder))
  const save=(value,filename=name+'.json')=>{
    if(!folder)return
    fs.writeFileSync(path.resolve(folder,filename),Buffer.isBuffer(value)?value:JSON.stringify(value)+'\n',{flag:'wx'})
  }
  return {rows,engine,images,save}
}

export const base='http://127.0.0.1:46951/'

export function launch(engine='chromium'){
  const { [engine]: browser }=require('playwright-core')
  const options={headless:true}
  if(engine==='chromium'){
    const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
    if(executablePath)options.executablePath=executablePath
    options.chromiumSandbox=true
    options.args=['--enable-gpu','--disable-sync','--disable-background-networking','--no-default-browser-check','--no-first-run']
    if(process.platform==='win32')options.args.push('--use-angle=d3d11')
  }
  return browser.launch(options)
}

export async function setup(b,width,height,reduced,issues,tag){
  const p=await b.newPage({
    viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference',hasTouch:width<640,
    locale:'de-DE',timezoneId:'Europe/Berlin',serviceWorkers:'block'
  })
  p.on('pageerror',err=>issues.push(tag+' '+err.toString().slice(0,200)))
  p.on('response',resp=>{if(resp.status()>=400)issues.push(tag+' '+resp.status()+' '+resp.url().split('/').slice(-2).join('/'))})
  p.on('console',c=>{if(c.type()==='error')issues.push(tag+' '+c.text().slice(0,144))})
  p.setDefaultTimeout(12800)
  return p
}

const types={
  '.html':'text/html;charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg',
  '.png':'image/png','.avif':'image/avif','.woff2':'font/woff2','.mjs':'text/javascript;charset=utf-8',
  '.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json',
  '.mp3':'audio/mpeg','.wav':'audio/wav','.svg':'image/svg+xml','.glb':'model/gltf-binary'
}
// Fulfil directly from memory. Nothing is listening at this address.
export async function open(p,src,issues,file='index.html',extra=new Map()){
  await p.context().route('**/*',async r=>{
    const url=r.request().url()
    let key
    try{key=decodeURIComponent(url.slice(base.length).split(/[?#]/)[0])}catch{}
    if(!url.startsWith(base)||!(src.has(key)||extra.has(key))){
      issues.push('Missing: '+url.slice(0,120))
      return r.abort()
    }
    const contentType=types[path.extname(key)]||'application/octet-stream'
    return r.fulfill({status:200,body:Buffer.from(extra.get(key)??src.get(key)),contentType})
  })
  await p.goto(base+file)
}
