// Exercise a real offline export via file:// with no local web server.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { launch, setup } from './harness.mjs'

const engine=process.argv[2]||'chromium'
if(!['chromium','webkit','firefox'].includes(engine))throw Error('Use chromium, webkit or firefox.')
const file=fileURLToPath(new URL('../../skills/taste-skill/scripts/parts.mjs',import.meta.url))
const tmp=mkdtempSync(join(tmpdir(),'taste-board-')),folder=join(tmp,'open me')
const views=[[1280,790],[320,590]]
const codes=['R204','T015','N28','L07','R211','V001']
const issues=[]
let browser
try {
  execFileSync(process.execPath,[file,'--board',codes.join(','),'--out',folder],{windowsHide:true})
  const url=pathToFileURL(join(folder,'index.html')).href
  const refs=JSON.parse(readFileSync(join(folder,'studies.json'),'utf8'))
  browser=await launch(engine)
  for(const [w,h] of views){
    const p=await setup(browser,w,h,w<700,issues,engine+' '+w)
    try{
      await p.route(/^https?:/,route=>{issues.push('External resource requested');return route.abort()})
      const q=sel=>p.locator(sel)
      const current=async (ix,dimensions)=>{
        await p.waitForFunction(name=>document.getElementById('name').textContent===name,refs[ix].name)
        const box=q('iframe')
        const frame=p.frameLocator('iframe')
        await frame.locator('#root > *,main > *').first().waitFor({state:'attached'})
        assert.equal(await box.count(),1)
        assert.equal(await box.getAttribute('sandbox'),'allow-scripts')
        const inner=await frame.locator('body').evaluate(el=>[el.ownerDocument.defaultView.innerWidth,el.ownerDocument.defaultView.innerHeight,el.ownerDocument.title])
        if(dimensions)assert.deepEqual(inner.slice(0,2),dimensions)
        assert.equal(inner[2],refs[ix].name)
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
        assert.equal(await q('#source').getAttribute('href'),refs[ix].url||refs[ix].source)
        const bb=await box.boundingBox(),bg=await q('#surround').boundingBox()
        assert.ok(bb.x>=bg.x-1&&bb.y>=bg.y-1&&bb.width<=bg.width+2&&bb.height<=bg.height+2)
      }
      await p.goto(url+'#R204',{waitUntil:'domcontentloaded'})
      await current(0)
      assert.ok(await q('#save').isDisabled())
      await q('#keep').click()
      await q('#next').click()
      await current(1)
      await q('#keep').click()
      await q('[data-size=phone]').click()
      await current(1,[390,844])
      if(w>700){
        await q('#index button').nth(1).focus()
        await p.keyboard.press('ArrowDown')
      }else await q('#choice').selectOption('2')
      await current(2,[390,844])
      await q('[data-size=wide]').click()
      await current(2,[1280,800])
      await q('#refresh').click()
      await current(2,[1280,800])
      await q('#next').click()
      await current(3,[1280,800])
      await q('[data-size=fit]').click()
      await current(3)
      await q('#next').click()
      await current(4)
      await q('#next').click()
      await current(5)
      await q('#keep').click()
      await p.reload({waitUntil:'domcontentloaded'})
      await current(5)
      assert.equal(await q('.save-count').textContent(),'3')
      assert.equal(await q('#keep').getAttribute('aria-pressed'),'true')
      await q('#keep').click()
      await q('#next').click()
      await current(0)
      await q('#prev').click()
      await current(5)
      const [download]=await Promise.all([p.waitForEvent('download'),q('#save').click()])
      const text=readFileSync(await download.path(),'utf8')
      assert.ok(text.includes('\nR204,T015\n')&&!text.includes('V001'))
      for(let i=0;i<2;i++)assert.ok(text.includes(refs[i].source)&&text.includes('parts/'+codes[i]+'/SKILL.md'))
      await p.goto(url+'#invalid/constructor+XXXX,../../,ZZZ')
      await current(0)
      assert.ok(await q('#save').isDisabled())
    } finally {await p.close()}
  }
  assert.deepEqual(issues,[])
  console.log('ok - '+engine+' offline board, '+codes.length+' source packages, two widths, exact viewports, keyboard, reload and filtered export')
} finally {
  await browser?.close()
  rmSync(tmp,{recursive:true,force:true})
}
