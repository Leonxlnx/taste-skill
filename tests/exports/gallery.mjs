// Against the actual loopback server and the installed skill, check the
// sandboxed preview, then read the ZIP just downloaded by the browser.
import assert from 'node:assert/strict'
import { crc32 } from 'node:zlib'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { batch, filesFor, setup, launch, wait } from './harness.mjs'
import { KIT,serveFolder } from '../../skills/taste-skill/scripts/lib/serve.mjs'

const {rows,engine,save}=batch('gallery','N28,N32,N46,N27,M04,M08,C24,V001,V002,T001,T017,L04,R304,R381,R140,T052,R211,R225,R367,R319,C01,T065,T068,L07')
const server=await serveFolder(KIT,{gzip:true})
const url=server.url(path.join(KIT,'collection','explore','index.html'))
const base=new URL(url).origin+'/'
const checked=[],problems=[]
let browser,p,errors=[]
async function renew(){
  await browser?.close()
  browser=await launch(engine)
  p=await setup(browser,1280,790,false,errors,'')
  await p.context().route('**/*',r=>{
    const v=r.request().url()
    if(v.startsWith(base)||v.startsWith('blob:')||v.startsWith('data:'))return r.continue()
    errors.push('Request outside the gallery')
    return r.abort()
  })
  await p.goto(url)
  await p.waitForSelector('article')
}
async function checkZip(row){
  const [file]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()])
  const prefix='taste-'+row.code+'-'+row.id
  const files=await filesFor(row.code)
  try {
    assert.equal(file.suggestedFilename(),prefix+'.zip')
    const zip=await readFile(await file.path())
    const count=files.size
    let pos=0
    while(zip.readUInt32LE(pos)===0x04034b50) {
      assert.equal(zip.readUInt16LE(pos+8),0)
      const n=zip.readUInt16LE(pos+26),start=pos+30+n+zip.readUInt16LE(pos+28)
      const name=zip.toString('utf8',pos+30,pos+30+n)
      assert.ok(name.startsWith(prefix+'/'))
      const entry=name.slice(prefix.length+1)
      const body=zip.subarray(start,start+zip.readUInt32LE(pos+18))
      assert.equal(crc32(body),zip.readUInt32LE(pos+14),name)
      assert.ok(files.has(entry),name)
      assert.ok(body.equals(files.get(entry)),name)
      files.delete(entry)
      pos=start+body.length
    }
    assert.equal(zip.readUInt32LE(pos),0x02014b50)
    assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50)
    assert.equal(zip.readUInt16LE(zip.length-12),count)
    assert.equal(files.size,0)
    return {files:count,bytes:zip.length}
  }finally{await file.delete()}
}
try{
  for(const [i,row] of rows.entries()){
    errors.length=0
    try{
      if(!p||i%40===0||!browser?.isConnected())await renew()
      await p.evaluate(code=>location.hash=code,row.code)
      await p.waitForFunction(code=>document.getElementById('code').textContent===code&&
        !document.getElementById('download').disabled&&
        document.getElementById('loading').textContent==='',row.code)
      const node=p.locator('#screen iframe')
      assert.equal(await node.count(),1)
      assert.equal(await node.getAttribute('sandbox'),'allow-scripts')
      assert.ok((await p.locator('#position').innerText()).match(/^[1-9]/))
      const inner=await (await node.elementHandle()).contentFrame()
      assert.ok(inner)
      await inner.waitForLoadState()
      await inner.evaluate(()=>document.fonts.ready)
      await wait(120)
      const view=await inner.evaluate(()=>{
        const area=document.querySelector('main')||document.body
        return {content:area.querySelectorAll('*:not(script,style)').length,
          overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
          broken:[...area.querySelectorAll('img')].filter(el=>el.currentSrc&&el.complete&&!el.naturalWidth).length}
      })
      assert.ok(view.content>0,'empty frame')
      assert.equal(view.broken,0,'broken image')
      assert.ok(view.overflow<2,'overflow '+view.overflow)
      const archive=await checkZip(row)
      checked.push({code:row.code,...view,...archive})
    }catch(error){errors.push(String(error).slice(0,210))}
    if(errors.length){
      problems.push({code:row.code,issues:[...new Set(errors)].slice(0,4)})
      if(problems.length<=4)console.log(JSON.stringify(problems.at(-1)))
    }
    if(i%80===79)console.log(i+1+'/'+rows.length+', '+problems.length+' to review')
    if(problems.length>=10)break
  }
}finally{await browser?.close();await server.close()}
save({engine,checked,problems})
console.log(engine,checked.length,'previews and',checked.reduce((s,x)=>s+x.files,0),'matching files.',problems.length,'flagged.')
if(problems.length||checked.length!==rows.length)process.exitCode=1
