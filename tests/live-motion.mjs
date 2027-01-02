// Run from the repository with node tests/live-motion.mjs.
// Use the shipped runtimes. The local fixture records DOM and animation
// state from the real visit, before the first short entrance can finish.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {inspectVisits} from '../skills/taste-skill/scripts/sequence.mjs'
import {inspectArrival} from '../skills/taste-skill/scripts/arrival.mjs'

const read=name=>readFile(new URL('../skills/taste-skill/assets/'+name,import.meta.url),'utf8')
const scripts=new Map(await Promise.all(['motion/motion','openings/openings','layout/heroes-b']
  .map(async name=>['/'+name+'.js',await read(name+'.js')])))
const quote=(await read('parts/close-text-left-quote-stack-right.html')).split('<script type="module">')[1].split('</script>')[0]
function page(off) {
  return `<!doctype html><html class="m-enter" ${off?'data-motion="off"':''}>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width">
  <title>Ticket office</title><link rel="icon" href="data:,">
  <style>body{margin:0}section{min-height:77vh;padding:3vw}h1{font:500 6vw/1 Arial}</style>
  <main>
    <section class="hero" data-enter="rise" data-opening="sheet-rises">
      <h1>Ticket office</h1>
      <p data-hb-turn="04"><span>05</span></p>
      <a href="#times" data-primary>Times</a>
    </section>
    <section id="times" data-op-next>
      <h2>Matinee</h2>
      <div data-part="close-text-left-quote-stack-right">
        <div class="said"><div class="deck"><p>One</p><p>Two</p></div>
        <button class="pause">Pause</button></div>
      </div>
    </section>
  </main>
  <script type="module" src="/motion/motion.js"></script>
  <script type="module" src="/layout/heroes-b.js"></script>
  <script defer src="/openings/openings.js"></script>
  <script type="module">${quote}</script>
  <script>
    addEventListener('DOMContentLoaded',()=>{
      const q=selector=>document.querySelector(selector)
      const states=[
        matchMedia('(prefers-reduced-motion: reduce)').matches,
        document.documentElement.classList.contains('m-live'),
        !!q('h1').getAnimations().length,
        document.documentElement.classList.contains('op-on'),
        !!q('[data-hb-turn]').getAnimations({subtree:true}).length,
        q('.pause').getAttribute('aria-label')==='Pause the quotes'
      ]
      fetch('/seen/'+states.map(Number).join(''))
    })
  </script></html>`
}
const visits=[]
const server=createServer((req,res)=>{
  const path=req.url
  if(path==='/on'||path==='/off'){
    res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'})
    res.end(page(path==='/off'))
  }else if(scripts.has(path)){
    res.writeHead(200,{'Content-Type':'text/javascript'})
    res.end(scripts.get(path))
  }else if(/^\/seen\/[01]{6}$/.test(path)){
    visits.push(path.slice(-6))
    res.writeHead(204)
    res.end()
  }else{res.writeHead(404);res.end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
const sizes=[[960,640]]
try{
  await inspectVisits([origin+'/on',origin+'/off'],{sizes,strict:false,software:true,wait:180,pace:1600})
  assert.deepEqual(visits,['011111','100000','000000','100000'],'journey '+visits)
  visits.length=0
  await inspectArrival([origin+'/on'],{sizes,save(){}})
  await inspectArrival([origin+'/on'],{sizes,reduce:true,save(){}})
  assert.deepEqual(visits,['011111','100000'],'arrival '+visits)
  console.log('ok - live entry, text, opening and quote in both passes. Reduced motion and explicit off stay still.')
}finally{
  server.close()
  server.closeAllConnections()
}
