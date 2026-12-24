// node tests/decal.mjs [--no-browser]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
import {editor,makeProof,options} from '../skills/taste-skill/scripts/decal.mjs'
import {matrix} from '../skills/taste-skill/scripts/mount.mjs'
import {pictureLab} from '../skills/taste-skill/scripts/lib/style-picture.mjs'
import {bundle} from '../skills/taste-skill/scripts/lib/style-export.mjs'
import {prepare} from '../skills/taste-skill/assets/prints/registration.mjs'
import {center,cut,placement,printLayer,quad} from '../skills/taste-skill/assets/prints/decal.mjs'

const pins=[[7,3],[94,12],[88,70],[14,56]]
const row=pins.flat().join(',')
const args=options(['a.jpg','b.png','--mode','label','--open','--edge','e54321','--ratio','3:2',
  '--direction=-63.4','--pins',row,'--border','.05','--render'])
assert.equal(args.photo,'a.jpg')
assert.equal(args.art,'b.png')
assert.equal(args.settings.ratio,1.5)
assert.equal(args.settings.open,true)
assert.equal(args.settings.edge,'#e54321')
assert.equal(args.settings.direction,-63.4)
assert.equal(options([]).settings.mode,'flat')
assert.deepEqual(args.settings.pins,pins)
for(const cmd of [
  ['--help-other'],['--x','1.1'],['--x','1e-1'],['--size','0'],['--max','320.4'],['--max','8192'],
  ['--ratio','0:1'],['--ratio','23:0'],['--ratio','0.001'],['--ratio','1:1:2'],['--ratio','-1:-1'],
  ['--tilt','181'],['--mode','label','--border','0.3'],['--edge','abc123'],['--mode','ink','--open'],
  ['--mode','label','--edge','000;'],['--mode','web'],['--pins','2,2,6,3,7,9,4,0'],
  ['--pins','1,1,1,1,1,1,,1'],['--pins','0,0,9,0,9,5'],['--render'],['a','--render'],['a','b','c']
])assert.throws(()=>options(cmd),undefined,String(cmd))
for(const bad of [{pins:new Array(4)},{mode:null},{open:1},{max:NaN},{edge:2},{radius:0},{fill:'yes'}])
  assert.throws(()=>prepare(bad))
for(const bad of [null,[[1],[1],[2],[3]],new Array(4),pins.toReversed(),[[0,0],[5,6],[1,8],[9,1]],
  [[-1,0],[7,0],[8,9],[0,9]],[[0,0],[70,0],[90,50],[89,50]]])assert.throws(()=>quad(100,75,bad))

const close=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,a+' vs '+b)
function project(m,u,v){
  const k=m[6]*u+m[7]*v+m[8]
  return [(m[0]*u+m[1]*v+m[2])/k,(m[3]*u+m[4]*v+m[5])/k]
}
const corners=[[0,0],[1,0],[1,1],[0,1]]
const spec={w:100,h:75,pins}
const fit=placement({...spec,fill:true},120,39)
const css=matrix('100x75','1x1',row)
for(const [i,n] of [0,4,12,1,5,13,3,7,15].entries())close(fit.front[i],css[n])
const base=quad(100,75,pins)
const screen=placement({w:100,h:75,pins:center(100,75),ratio:1.5},3,2)
assert.deepEqual(screen.corners.map(p=>p.map(Math.round)),center(100,75).map(p=>p.map(Math.round)))
for(const ratio of [.5,1.2,2])for(const tilt of [-166,-60,-5,0,5,30,90,120,180])for(const x of [0,.5,1]){
  const pic=placement({...spec,ratio,tilt,x,y:1-x,size:.86},12,8)
  const local=[]
  for(const [i,[u,v]] of corners.entries()){
    const [a,b]=project(pic.front,u,v)
    close(a,pic.corners[i][0])
    close(b,pic.corners[i][1])
    const [m,n]=project(pic.back,a,b)
    close(m,u);close(n,v)
    const [j,k]=project(fit.back,a,b)
    assert(j>=-1e-8&&j<=1.00000001&&k>=-1e-8&&k<=1.00000001)
    local.push([j*ratio,k])
    assert.deepEqual(project(base,...corners[i]).map(Math.round),pins[i])
  }
  const span=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
  close(span(local[0],local[1])/span(local[0],local[3]),1.5)
}

function ink(width,height,fn){
  const data=new Uint8ClampedArray(width*height*4)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)data.set(fn(x,y),(y*width+x)*4)
  return {data,width,height}
}
const ring=ink(44,40,(x,y)=>{
  const r=Math.hypot(x-22,y-20)
  return [241,12,37,r>8&&r<=17?255:0]
})
const at=({data,width},x,y)=>Array.from(data.subarray((y*width+x)*4,(y*width+x+1)*4))
const mid=im=>at(im,im.width>>1,im.height>>1)
const solid=cut(ring,{border:.075,color:'#20f514'})
assert.deepEqual(mid(solid),[32,245,20,255])
assert.deepEqual(mid(cut(ring,{border:.075,open:true})),[241,12,37,0])
assert.deepEqual(at(solid,39,25),[241,12,37,255])
assert.equal(at(solid,0,0)[3],0)
assert.deepEqual(cut(ring,{border:0}),ring)
assert(solid.data.some((v,i)=>i%4===3&&v>0&&v<255),'antialiased edge')
for(const bad of [{border:-1},{border:NaN},{open:42},{color:'red'},{border:.9}])assert.throws(()=>cut(ring,bad))
assert.throws(()=>cut(ink(3,3,()=>[1,2,3,0])))
assert.throws(()=>cut({...ring,data:new Int8Array(ring.data.length)}))
assert.throws(()=>cut({width:1550,height:1550,data:new Uint8Array(1550*1550*4)}))
const paint=printLayer(solid)
const flat=paint(spec,100,75)
assert.deepEqual(flat,paint({...spec,mode:'ink'},100,75,0))
assert.deepEqual(flat,paint({...spec,mode:'flat'},100,75,.3))
assert.equal(flat.data.filter((v,i)=>i%4===3&&v).length>300,true)
assert(!paint(spec,100,75,0).data.some(Boolean))
for(const dir of [-180,-133,-15,0,45,90,164]){
  const spec1={...spec,direction:dir,radius:.1}
  const a=paint(spec1,106,82,.48)
  assert.notDeepEqual(a,paint(spec1,106,82,.83))
  assert.deepEqual(a,paint(spec1,106,82,.48))
  assert.deepEqual(flat,paint(spec1,100,75,1))
  assert.equal(at(a,0,0)[3],0)
}
const clean=printLayer(ink(200,100,(x,y)=>x>102?[255,0,0,255]:[0,255,255,0]))({...spec,mode:'flat'},74,52)
for(let i=0;i<clean.data.length;i+=4){
  const [r,g,b,a]=clean.data.subarray(i,i+4)
  if(a){assert(r===255);assert(g===0);assert(b===0)}
}
for(const bad of [[spec,0,32],[spec,33.2,2],[spec,4200,3600],[spec,2,2,1.2],
  [{...spec,radius:Infinity},20,20],[{...spec,mode:'live'},20,20]])assert.throws(()=>paint(...bad))

const blank=editor()
const js=blank.split('<script>')[1].split('</script>')[0]
new Script(js)
assert(blank.includes("default-src 'none'")&&blank.includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"))
assert.throws(()=>editor({},'data:image/svg+xml;base64,QQ=='))
assert.throws(()=>editor({},null,'https://example.test/print.png'))
assert.throws(()=>bundle({'../decal.d.mts':'x'}))
console.log('ok - camera registration, die line and holes, reversible motion, alpha, sizes and offline policy')

if(!process.argv.includes('--no-browser'))await pictureLab(async tab=>{
  const [photo,art]=await tab.evaluate(()=>{
    function make(w,h,pattern){
      const c=document.createElement('canvas')
      c.width=w;c.height=h
      pattern(c.getContext('2d'))
      return c.toDataURL('image/png')
    }
    return [
      make(100,75,c=>{c.fillStyle='#ffcb22';c.fillRect(0,0,100,75)}),
      make(48,28,c=>{c.fillStyle='#002564';c.fillRect(4,4,40,20);c.clearRect(12,9,24,10)})
    ]
  })
  const {width,height,files,pins:coords}=await makeProof(tab,args.settings,photo,art)
  assert.equal(width,100);assert.equal(height,75)
  const {['still.png']:still,...zip}=files
  assert.deepEqual([...still.subarray(0,8)],[137,80,78,71,13,10,26,10])
  assert.equal(files['scene.webp'].length>30,true)
  const pack=bundle(zip)
  assert(pack.size>1000)
  assert(!zip['decal.mjs'].includes(photo.split(',')[1]))
  assert(zip['Projection.tsx'].includes('current.destroy()'))
  assert.match(coords,/^\d[\d.,]+$/)
  const {frameTree}=await tab.call('Page.getFrameTree')
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:editor(args.settings,photo,art)})
  const results=await tab.evaluate(async()=>{
    function waitFor(fn){
      const start=Date.now()
      return new Promise((resolve,reject)=>{
        function next(){
          if(fn())resolve()
          else if(Date.now()-start>19000)reject(new Error('Preview did not appear.'))
          else setTimeout(next,30)
        }
        next()
      })
    }
    const by=id=>document.getElementById(id)
    await waitFor(()=>by('mount').value&&!by('still').disabled)
    const points=by('mount').value
    by('edit').click()
    document.querySelector('.knob').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
    await waitFor(()=>by('mount').value!==points)
    const moved=by('coords').value
    document.querySelector('[data-key=ink]').click()
    await waitFor(()=>by('print').style.mixBlendMode==='multiply')
    by('fill').click()
    await waitFor(()=>by('mount').value===moved)
    by('reset').click()
    by('progress').value='38'
    by('progress').dispatchEvent(new Event('input'))
    await waitFor(()=>by('mount').value===points)
    by('more').open=true
    return {points,moved,reset:by('coords').value,preview:by('progress-out').value}
  })
  assert.deepEqual(results,{points:coords,moved:'8,3,94,12,88,70,14,56',reset:row,preview:'38%'})
  for(const [width,zoom] of [[1440,100],[900,100],[390,100],[320,100],[390,200],[320,200]]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height:810,mobile:false,deviceScaleFactor:1})
    const clear=await tab.evaluate(async z=>{
      document.documentElement.style.fontSize=z+'%'
      await document.fonts.ready
      return document.documentElement.scrollWidth<=innerWidth+1&&
        [...document.querySelectorAll('fieldset,label,button')].every(b=>b.scrollWidth<=b.clientWidth+1)
    },zoom)
    assert(clear,'Clip at '+width+' and '+zoom+'%')
  }
  console.log('ok - offline rendering, ZIP, keyboard placement, preview, reset, 320px and 200% type')
})
