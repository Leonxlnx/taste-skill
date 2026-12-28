#!/usr/bin/env node
// Local catalog and portable exports of observed interactions. No browser dependencies.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { lockDir, writeNew } from './lib/files.mjs'
import { serveFolder } from './lib/serve.mjs'
import { bundle } from '../assets/studies/review/bundle.mjs'

const root=fs.realpathSync(fileURLToPath(new URL('../assets/studies/',import.meta.url)))
const help=`node scripts/studies.mjs --list [--json]
node scripts/studies.mjs --sources [--json]
node scripts/studies.mjs --find "photo" [--json]
node scripts/studies.mjs --show gallery-index [--json]
node scripts/studies.mjs --take gallery-index --out ./gallery-index [--json]
node scripts/studies.mjs --gallery

The export directory must be new. It includes a self-contained HTML preview, a
typed React component, a plain HTML entry, media, fonts and attribution.
Run the gallery on your computer to customize the options before downloading.`

function read(key){
  if(!/^(designs|fonts|media|review)\/[a-zA-Z0-9._/-]+$/.test(key)||key.includes('..'))throw Error('Invalid asset path')
  const file=fs.realpathSync(path.resolve(root,key))
  const rel=path.relative(root,file)
  if(rel.startsWith('..')||path.isAbsolute(rel))throw Error('Asset outside the library')
  return fs.readFileSync(file)
}

function writeFolder(dest,files){
  const output=path.resolve(dest)
  if(fs.existsSync(output))throw Error('Choose a new folder. Already exists at '+output)
  const paths=Array.from(files,([file,data])=>{
    if(!/^[A-Za-z0-9._/-]+$/.test(file)||file.includes('..')||path.isAbsolute(file))throw Error('Invalid output file')
    return [path.resolve(output,file),data]
  })
  lockDir(output)
  for(const [file,data] of paths)writeNew(file,data)
  return output
}

async function start(args){
  if(!args.length||args.includes('--help')||args.includes('-h')){console.log(help);return}
  const machine=args.includes('--json')
  const [command,...rest]=args.filter(v=>v!=='--json')
  const rows=JSON.parse(read('review/index.json'))
  const say=(record,display)=>console.log(machine?JSON.stringify(record,null,2):display)
  if(command==='--sources'&&!rest.length){
    const sources=JSON.parse(read('review/sources.json'))
    say(sources,sources.map(s=>s.name+'\n'+s.links.map(l=>'  '+l.url+'  ·  '+l.studies.map(t=>t.id).join(', ')).join('\n')).join('\n\n'))
    return
  }
  if(command==='--gallery'&&!rest.length){
    const site=await serveFolder(root)
    const address=site.url(path.join(root,'review','index.html'))
    say({url:address},address+'\nPress Ctrl+C to stop.')
    const close=()=>void site.close()
    process.once('SIGINT',close)
    process.once('SIGTERM',close)
    return
  }
  if(command==='--list'&&!rest.length||command==='--find'&&rest.length){
    const words=rest.join(' ').toLowerCase().split(/\s+/)
    const matches=rows.filter(r=>{
      const terms=[r.id,r.source,r.kind,r.name,r.section,r.interaction,r.url,r.credit,...(r.additionalSources||[])].join(' ').toLowerCase()
      return words.every(w=>terms.includes(w))
    })
    say(matches,matches.map(r=>[r.id,r.kind,r.name,r.source].join('  ·  ')).join('\n')||'No matches.')
    return
  }
  const [id,flag,dest]=rest
  if(command!=='--show'&&command!=='--take')throw Error(help)
  const row=rows.find(r=>r.id===id)
  if(!row)throw Error('Unknown template. Use --list to see the available IDs.')
  if(command==='--show'&&rest.length===1){
    const example=JSON.parse(read('designs/'+id+'/example.json'))
    const types=read('designs/'+id+'/index.d.mts').toString('utf8')
    say({...row,example,types},[row.name+'  ·  '+row.kind,row.source+'  ·  '+row.section,row.url,row.credit,
      row.interaction,row.adaptation,'Editable fields include '+Object.keys(example).join(', ')+'.',
      row.parts?.length?'Includes '+row.parts.join(', ')+'.':'',
      'node scripts/studies.mjs --take '+id+' --out ./'+id].filter(Boolean).join('\n'))
    return
  }
  if(command!=='--take'||flag!=='--out'||!dest||dest.startsWith('--')||rest.length!==3)throw Error(help)
  const files=await bundle(id,null,read)
  const out=writeFolder(dest,files)
  say({id,out,files:[...files.keys()]},'Exported '+row.name+'\n'+path.join(out,'preview.html'))
}
start(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1})
