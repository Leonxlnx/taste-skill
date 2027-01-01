#!/usr/bin/env node
// Run only on request. The gallery sees the skill's public assets and nothing
// from the project in which the command happened to be invoked.
import path from 'node:path'
import { KIT,serveFolder } from './lib/serve.mjs'

const help='node scripts/browse.mjs [--port 1024..65535]\n  Preview and download installed components, text effects and layouts.\n  This read-only server runs on 127.0.0.1 until you press Ctrl+C. Port 3000 is reserved.'
const args=process.argv.slice(2)
if(args.length===1 && args[0]==='--help'){
  console.log(help)
}else if(args.length && (args.length!==2 || args[0]!=='--port' || !/^\d{4,5}$/.test(args[1]) || Number(args[1])<1024 || Number(args[1])>65535 || Number(args[1])===3000)){
  console.error(help)
  process.exitCode=2
}else{
  const {url,close}=await serveFolder(KIT,{from:Number(args[1]||0),gzip:true})
  const page=url(path.join(KIT,'collection','explore','index.html'))
  console.log('Taste Skill\n'+page.slice(0,-'index.html'.length)+'\nPress Ctrl+C to stop.')
  for(const name of ['SIGINT','SIGTERM'])process.once(name,async()=>{await close()})
}
