#!/usr/bin/env node
// Maintainer build of the full V3 tree. Node 22+, Git. Use the committed
// skill contents even when the working directory contains private previews.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {inflateRawSync} from 'node:zlib'
import {writeNew} from '../skills/taste-skill/scripts/lib/files.mjs'

const help='node tools/pack-v3.mjs [--out new.zip | --verify existing.zip]\nBuild the committed local skill with its collection and licenses. No examples, session data or installation.'
const args=process.argv.slice(2)
if(args.length===1&&['-h','--help'].includes(args[0])){console.log(help);process.exit(0)}
if(args.length&&!(args.length===2&&['--out','--verify'].includes(args[0])&&/\.zip$/i.test(args[1])))throw Error(help)

const cwd=fileURLToPath(new URL('../',import.meta.url))
const git=(...args)=>execFileSync('git',['-c','core.autocrlf=false','-c','core.eol=lf',...args],{cwd,maxBuffer:360*1024*1024,windowsHide:true})
const rev=git('rev-parse','--verify','HEAD').toString().trim()
const tree=rev+':skills/taste-skill'
const prefix='design-taste-frontend/'
const license=git('show',rev+':LICENSE')
const algo=git('rev-parse','--show-object-format').toString().trim()
const blob=raw=>createHash(algo).update('blob '+raw.length+'\0').update(raw).digest('hex')
const paths=new Map([['LICENSE',blob(license)]])
const names=new Set(['license'])
for(const line of git('ls-tree','-rz',tree).toString().split('\0').filter(Boolean)){
  const fields=/^(100644|100755) blob ([a-f0-9]+)\t([^\t\n]+)$/.exec(line)
  if(!fields)throw Error('The skill can contain only regular files')
  const [,mode,id,path]=fields
  const key=path.toLowerCase()
  if(names.has(key)||path.split('/').some(s=>!s||s.startsWith('.')||s==='node_modules'||/[. ]$|[\\<>:"|?*]|[\x00-\x1f]/.test(s)))throw Error('Invalid portable path '+path)
  paths.set(path,id)
  names.add(key)
}
for(const file of ['SKILL.md','references/from-one-sentence.md','assets/collection/parts.json','scripts/parts.mjs','scripts/request.mjs','scripts/sequence.mjs','scripts/browse.mjs',
  'assets/collection/search.mjs','assets/collection/produce.mjs','assets/collection/explore/index.html',
  'assets/collection/explore/plates/N28.webp','assets/collection/explore/plates/T052.webp','assets/collection/LICENSE.txt']){
  if(!paths.has(file))throw Error('Missing '+file)
}
const stamp=git('log','-1','--format=%ct',rev,'--','skills/taste-skill','LICENSE').toString().trim()
const path=args[1]||'.taste-skill/design-taste-frontend-v3-'+rev.slice(0,10)+'.zip'
const checking=args[0]==='--verify'
if(checking&&statSync(path).size>360*1024*1024)throw Error('Archive too large')
const archive=checking?readFileSync(path):git('archive','--format=zip','-6','--mtime=@'+stamp,'--prefix='+prefix,
 '--add-virtual-file='+prefix+'LICENSE:'+license.toString(),tree)

// Read the directory and compare each inflated payload with its Git blob.
// The check runs in memory and never extracts untrusted paths.
const u16=at=>archive.readUInt16LE(at)
const u32=at=>archive.readUInt32LE(at)
const end=archive.length-22
if(u32(end)!==0x06054b50||u16(end+20)!==0||u32(end+4)!==0)throw Error('Expected a single, complete Git tree ZIP')
const count=u16(end+10)
const seen=new Set()
let offset=u32(end+16),size=0
for(let i=0;i<count;i++){
  if(u32(offset)!==0x02014b50)throw Error('Invalid file record')
  const n=u16(offset+28),method=u16(offset+10),len=u32(offset+20),rawSize=u32(offset+24),local=u32(offset+42)
  const name=archive.toString('utf8',offset+46,offset+46+n)
  offset+=46+n+u16(offset+30)+u16(offset+32)
  if(!name.startsWith(prefix)||name.includes('\\')||name.split('/').includes('..')||
     u32(local)!==0x04034b50||archive.toString('utf8',local+30,local+30+u16(local+26))!==name||
     method!==u16(local+8)||![0,8].includes(method))throw Error('Unexpected ZIP entry '+name)
  if(name.endsWith('/')&&len===0)continue
  const file=name.slice(prefix.length)
  if(!paths.has(file)||seen.has(file)||rawSize>32*1024*1024)throw Error('Unexpected ZIP member '+name)
  const at=local+30+u16(local+26)+u16(local+28)
  const data=archive.subarray(at,at+len)
  const raw=method===8?inflateRawSync(data,{maxOutputLength:Math.max(rawSize,1)}):data
  if(raw.length!==rawSize||blob(raw)!==paths.get(file))throw Error('Different from committed file '+file)
  seen.add(file)
  size+=rawSize
}
if(offset!==end||seen.size!==paths.size)throw Error('Incomplete archive, checked '+seen.size+' of '+paths.size)
const sha256=createHash('sha256').update(archive).digest('hex')
if(!checking)writeNew(path,archive)
console.log(JSON.stringify({file:path,revision:rev,skillFiles:seen.size,bytes:size,zipBytes:archive.length,sha256},null,2))
