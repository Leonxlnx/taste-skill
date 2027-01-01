// Make an isolated App Router test project from the TSX blocks in the public
// readmes. No app implementation, stylesheet or asset is rewritten.
// node tests/exports/app-router.mjs --out scratch [--only N28,N46,T052]
// cd scratch && npm install && npm run build
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {filesFor} from './harness.mjs'
import {entry} from '../../skills/taste-skill/scripts/lib/collection.mjs'
import {writeNew} from '../../skills/taste-skill/scripts/lib/files.mjs'
const args=process.argv.slice(2)
const usage='node tests/exports/app-router.mjs --out new-project [--only N28,N46,T052]'
if(args[0]==='--help'){console.log(usage);process.exit(0)}
if(args[0]!=='--out'||![2,4].includes(args.length)||(args.length===4&&args[2]!=='--only'))throw Error(usage)
const codes=[...new Set((args[3]||'N28,N27,N24,N34,N46,A30,C24,M19,R196,R234,R304,R381,V001,V002,L04,T052,T043,T065').split(','))]
if(!codes.length||codes.length>48||codes.some(c=>!/^[A-Z]\d{2,3}$/.test(c)||!entry(c)))throw Error(usage)
const out=resolve(args[1])
assert(!existsSync(out),'Choose a fresh test directory')
const put=(key,bytes)=>{
  assert(key.split(/[\\/]/).every(t=>t&&t!=='.'&&t!=='..'&&!t.includes(':')))
  writeNew(join(out,key),bytes)
}
put('package.json',JSON.stringify({name:'taste-check-app-router',version:'0.0.0',private:true,scripts:{build:'next build'},
  dependencies:{next:'16.5.3',react:'19.3.1','react-dom':'19.3.1'},
  devDependencies:{typescript:'5.9.3','@types/node':'26.6.12','@types/react':'19.3.4','@types/react-dom':'19.3.0'}
},null,2))
put('tsconfig.json',JSON.stringify({compilerOptions:{target:'ES2022',module:'esnext',jsx:'react-jsx',moduleResolution:'bundler',strict:true,esModuleInterop:true,noEmit:true,lib:['ES2022','DOM','DOM.Iterable'],skipLibCheck:true,resolveJsonModule:true,isolatedModules:true,plugins:[{name:'next'}]},include:['next-env.d.ts','.next/types/**/*.ts','app/**/*.ts','app/**/*.tsx'],exclude:['node_modules']},null,2))
put('next.config.mjs',"export default {output:'export',trailingSlash:true,experimental:{cpus:2},turbopack:{root:process.env.TASTE_FIXTURE_WORKSPACE || process.cwd()}}\n")
put('app/layout.tsx',"import type {ReactNode} from 'react'\nexport default function Root({children}:{children:ReactNode}){return <html lang='en'><body style={{margin:0}}><main>{children}</main></body></html>}\n")
const routes=[]
for(const code of codes){
  const files=await filesFor(code),record=entry(code)
  const base='app/'+code.toLowerCase()+'/'
  const dir=record.type==='text'?code:record.id
  for(const [name,bytes] of files)put(base+dir+'/'+name,bytes)
  const readme=Buffer.from(files.get('README.md')).toString('utf8')
  const blocks=readme.split('\x60\x60\x60tsx\n').slice(1).map(t=>t.split('\x60\x60\x60')[0])
  assert.equal(blocks.length,record.type==='text'?1:2,code+' TSX examples')
  assert(!blocks[0].includes('...example'),code+' client data in server example')
  put(base+'page.tsx',blocks[0])
  routes.push(code.toLowerCase())
  if(blocks[1]){
    assert(blocks[1].startsWith("'use client'"),code+' client wrapper')
    put(base+'Adapted.tsx',blocks[1])
    put(base+"edit/page.tsx","import Adapted from '../Adapted'\nexport default function Page(){return <Adapted/>}\n")
    routes.push(code.toLowerCase()+'/edit')
    if(code==='N28'){
      const changed=blocks[1].replace('{ ...example }','{ ...example, center: { ...example.center, label: example.center.label + " user" } }')
      assert.notEqual(changed,blocks[1])
      put(base+'Custom.tsx',changed)
      put(base+'custom/page.tsx',"import Custom from '../Custom'\nexport default function Page(){return <Custom/>}\n")
      routes.push('n28/custom')
    }
  }
}
put('app/page.tsx','export default function Page(){return <nav>'+routes.map(p=>'<p><a href="/'+p+'/">'+p+'</a></p>').join('')+'</nav>}\n')
put('routes.json',JSON.stringify(routes,null,2))
console.log(codes.length+' exported folders, '+routes.length+' pages for the App Router')
