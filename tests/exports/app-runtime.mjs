// Check the production outputs of app-router.mjs without a live server.
// node tests/exports/app-runtime.mjs scratch [chromium|firefox|webkit] [new-results]
import fs from 'node:fs'
import path from 'node:path'
import {writeNew} from '../../skills/taste-skill/scripts/lib/files.mjs'
import {launch,setup,open,require,wait} from './harness.mjs'
const sharp=require('sharp')
const [src,browser='chromium',report]=process.argv.slice(2)
if(!src||!['chromium','firefox','webkit'].includes(browser)||report&&fs.existsSync(report))throw Error('Provide the new test project, a browser and an optional fresh report directory')
const read=file=>fs.readFileSync(path.join(src,file),'utf8')
const routes=JSON.parse(read('routes.json'))
const out=path.join(src,'out')
const files=new Map()
function load(rel){
  const dir=path.join(out,rel)
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    const name=rel+item.name
    if(item.isDirectory())load(name+'/')
    else if(item.isFile())files.set(name,fs.readFileSync(path.join(out,name)))
  }
}
load('')
const errors=[],checks=[],b=await launch(browser)
try{
  for(const route of routes){
    for(const [w,h,quiet] of [[1280,800,false],[390,844,true]]){
      const code=route.replace('/','-')+'-'+w
      const problems=[]
      const p=await setup(b,w,h,quiet,problems,code)
      try{
        await open(p,files,problems,route+'/index.html')
        await p.locator('main > div').first().waitFor({state:'visible'})
        await p.evaluate(()=>document.fonts.ready)
        await wait(quiet?480:830)
        // The bento keeps an empty image in a closed dialog. Open all six
        // panels so a missing high-resolution image is also a real failure.
        if(route==='a30'||route==='a30/edit'){
          const links=p.locator('main button[aria-haspopup="dialog"]')
          if(await links.count()!==6)problems.push('Expected six images in the bento')
          for(let index=0;index<await links.count();index++){
            const item=links.nth(index)
            await item.click()
            const detail=p.locator('dialog[open] img')
            const picture=await detail.evaluate(async img=>{await img.decode();return [img.currentSrc,img.naturalWidth]})
            if(!picture[1]||picture[0]!==await item.locator('img').evaluate(i=>i.currentSrc))problems.push('Dialog '+index)
            await p.keyboard.press('Escape')
          }
          await p.evaluate(()=>scrollTo(0,0))
        }
        const hosts=await p.evaluate(()=>{
          const host=document.querySelector('main > div')
          const images=Array.from(host.querySelectorAll('img'))
          const missing=images.filter(i=>(i.currentSrc||i.getAttribute("src")||i.getClientRects().length)&&i.complete&&!i.naturalWidth).length
          const fonts=Array.from(document.fonts).filter(f=>f.status==='error').length
          return {width:host.clientWidth,height:host.clientHeight,overflow:document.documentElement.scrollWidth-innerWidth,
           mounted:!!host.firstChild,canvases:host.querySelectorAll('canvas').length,images:images.length,fonts,missing}
        })
        if(!hosts.mounted||hosts.height<5||hosts.overflow>2||hosts.fonts||hosts.missing)problems.push('Host '+JSON.stringify(hosts))
        if(route==='n28/custom'&&!(await p.locator('main [aria-label*="Rust user"]').count()))problems.push('Edited label is missing')
        const sample=async()=>{
          const frame=await sharp(await p.screenshot({type:'png'})).resize(w>700?416:207).removeAlpha().webp({quality:79}).toBuffer()
          const {channels}=await sharp(frame).stats()
          const range=Math.max(...channels.map(c=>c.max-c.min))
          const dev=Math.max(...channels.map(c=>c.stdev))
          return {frame,range,dev:+dev.toFixed(2)}
        }
        let pic=await sample()
        if(pic.range<14||pic.dev<.72){await wait(1310);pic=await sample()}
        if(pic.range<14||pic.dev<.72)problems.push('No contrast after entry')
        if(report)writeNew(path.join(report,code+'.webp'),pic.frame)
        checks.push({route,w,quiet,...hosts,range:pic.range,dev:pic.dev})
      }catch(e){problems.push(String(e.message).slice(0,224))}
      finally{await p.close()}
      if(problems.length){errors.push({code,problems});console.error(code,problems.slice(0,2))}
    }
  }
}finally{await b.close()}
if(report)writeNew(path.join(report,'report.json'),JSON.stringify({browser,checks,errors},null,2))
console.log(browser,checks.length+' pages, '+errors.length+' with problems')
if(errors.length)process.exitCode=1
