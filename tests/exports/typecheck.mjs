// Each export has its own virtual folder. No files are materialised in the repository.
import path from 'node:path'
import { require, batch, filesFor } from './harness.mjs'
const ts=require('typescript')
const {rows,save}=batch('typecheck','all')
const options={
  target:ts.ScriptTarget.ES2022,
  module:ts.ModuleKind.ESNext,
  moduleResolution:ts.ModuleResolutionKind.Bundler,
  jsx:ts.JsxEmit.ReactJSX,
  strict:true,noEmit:true,esModuleInterop:true,
  resolveJsonModule:true,skipLibCheck:false,
  forceConsistentCasingInFileNames:true,
}
const key=x=>{
  const normalized=path.resolve(x).replaceAll('\\','/')
  return ts.sys.useCaseSensitiveFileNames?normalized:normalized.toLowerCase()
}
const content=new Map(),folders=new Set(),fileNames=[]
const host=ts.createCompilerHost(options)
// The generated folders have to be siblings of node_modules so TypeScript
// sees the same React type roots as a newly exported working project.
const base=path.join(path.dirname(require.resolve('@types/react/package.json')),'../../..','exports')
const saw=[]
for(const row of rows){
 const src=await filesFor(row.code)
 for(const [name,data] of src){
   if(!/\.(?:tsx|ts|d\.mts|json)$/.test(name)||['credits.json','reference.json','source.json'].includes(name)||name.endsWith('/source.json'))continue
   const dest=path.resolve(base,row.code,name)
   let dir=path.dirname(dest)
   while(dir!==path.dirname(dir)&&!folders.has(key(dir))){folders.add(key(dir));dir=path.dirname(dir)}
   content.set(key(dest),Buffer.from(data).toString())
   if(!/\.json$/.test(name))fileNames.push(dest)
 }
 if(!src.has('Component.tsx'))throw Error(row.code)
 saw.push(row.code)
}
for(const [id,fallback] of [['directoryExists',host.directoryExists],['fileExists',host.fileExists],['readFile',host.readFile],['getSourceFile',host.getSourceFile],['realpath',host.realpath]]){
 host[id]=function(p,...rest){
  const n=key(p)
  if(id==='directoryExists'&&folders.has(n))return true
  if(content.has(n)){
   if(id==='fileExists')return true
   if(id==='readFile')return content.get(n)
   if(id==='getSourceFile')return ts.createSourceFile(p,content.get(n),rest[0])
   if(id==='realpath')return path.resolve(p)
  }
  return fallback.call(host,p,...rest)
 }
}
console.log('Compiling',saw.length,'independent packages in memory,',fileNames.length,'TS files, compiler',ts.version)
const program=ts.createProgram(fileNames,options,host)
const diags=ts.getPreEmitDiagnostics(program)
const list=diags.map(d=>[d.file?.fileName.split(/exports[\\/]/).at(-1),d.start,d.code,ts.flattenDiagnosticMessageText(d.messageText,' ')])
const log={samples:saw,inputs:fileNames.length,compiler:ts.version,errors:list}
save(log)
console.log('Total',diags.length,'errors',list.slice(0,5))
process.exitCode=Number(!!diags.length)
