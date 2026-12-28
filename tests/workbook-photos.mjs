import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Script } from 'node:vm'
import { photoScan } from '../skills/taste-skill/assets/workbook/photos.mjs'

// A fresh realm catches accidental captures when look serializes the function.
const probe = new Script('('+photoScan+')()')
const source = 'file:///local/private-name/picture.jpg?token=redacted'
const css = { backgroundImage:'none', display:'block', visibility:'visible', contentVisibility:'visible', opacity:'1', position:'static',
  clipPath:'none', maskImage:'none', overflowX:'visible', overflowY:'visible' }
const clip = {overflowX:'clip',overflowY:'clip'}
function fixture(scrollY=0){
  function element(tags,parentElement,box,style={}){
    const children=[]
    const matches=sel=>sel.split(',').some(s=>tags.split(' ').includes(s))
    const el={
      parentElement,children,style:{...css,...style},matches,
      getBoundingClientRect(){
        const [left,y,width,height]=box||[0,0,0,0]
        return {left,top:y-scrollY,width,height,right:left+width,bottom:y+height-scrollY}
      },
      checkVisibility(){return this.style.display!=='none' && this.style.visibility==='visible' && Number(this.style.opacity)>0},
      closest(sel){return matches(sel)?this:parentElement?.closest(sel)||null},
      querySelectorAll(sel){return children.flatMap(c=>[...(c.matches(sel)?[c]:[]),...c.querySelectorAll(sel)])},
      querySelector(sel){return this.querySelectorAll(sel)[0]||null},
      get textContent(){throw Error('Never read text')},
      get id(){throw Error('Never read IDs')},
      get alt(){throw Error('Never read labels')},
      decode(){throw Error('Never fetch or decode')}
    }
    parentElement?.children.push(el)
    return el
  }
  const body=element('body',null,[0,0,1440,9000])
  const main=element('main',body,[0,900,1440,7500])
  const section=(parent=main)=>{
    const part=element('section',parent,[0,950,1440,7200])
    element('h2',part)
    return part
  }
  function picture(parent,box,src=source,style={}){
    return Object.assign(element('img',parent,box,style),{
      complete:true,naturalWidth:1500,naturalHeight:1000,currentSrc:src,src
    })
  }
  const evaluate=(script,input,w=1440,h=900)=>script.runInNewContext({
    document:{body,querySelector:sel=>body.querySelector(sel),querySelectorAll:sel=>body.querySelectorAll(sel)},getComputedStyle:e=>e.style,input,
    innerWidth:w,innerHeight:h,scrollY
  })
  const scan=(w,h)=>evaluate(probe,{},w,h)
  return {element,body,main,section,picture,scan,evaluate}
}
// 1440 × 900 screenshot coordinates. Document y = sample scroll + local y.
// The fixture uses synthetic sources. Nothing from a real reader enters it.
function framing(scrollY=0){
  const f=fixture(scrollY),part=f.section()
  const original=f.picture(f.element('button',part),[44,3189,761,507])
  // The actual source uses a lazy original plus two eagerly loaded crops.
  Object.assign(original,{currentSrc:'',complete:false,naturalWidth:0})
  const crops=[]
  for(const [top,offset] of [[3189,43],[3503,162]]){
    const button=f.element('button',part)
    const span=f.element('span',button,[837,top,559,205],clip)
    crops.push(f.picture(span,[837,top-offset,559,373]))
  }
  return {...f,part,original,crops}
}
test('A source and two clipped presets in one section',()=>{
  for(const y of [0,2920,5111]){
    const f=framing(y)
    const result=f.scan()
    assert.equal(result?.where,'images near 3189px')
    assert.deepEqual(Object.keys(result),['where','what'])
    assert.doesNotMatch(JSON.stringify(result),/token|private-name|redacted|picture\.jpg|file:/)
    assert.equal(f.scan(390,844),null)
    assert.equal(f.scan(1440,360),null)
  }
})
test('A large view then two crops next to one another',()=>{
  const f=fixture(),first=f.section(),second=f.section()
  f.picture(first,[44,3012,1352,712])
  f.picture(second,[44,5439,834,556])
  const detail=f.element('div [aria-hidden=true]',second,[907,5439,489,760],clip)
  f.picture(detail,[823,5097,856,1330])
  assert.equal(f.scan()?.where,'images near 3012 and 5439px')
  detail.style.display='none'
  assert.equal(f.scan(),null)
})
test('remaining thumbnail, choice and final enquiry after one preset is removed',()=>{
  const f=framing()
  f.crops[0].style.display='none'
  const choice=f.section()
  f.picture(f.element('button',choice),[230,5205,82,86])
  f.picture(f.element('aside',f.section()),[905,6300,490,295])
  const enquiry=f.section()
  f.element('form',enquiry)
  f.picture(enquiry,[920,4700,420,460])
  const result=f.section()
  f.picture(f.element('div [data-journey=result]',result),[480,4670,560,270])
  assert.equal(f.scan(),null)
})
test('Two substantial views and small selectors',()=>{
  const f=fixture(),a=f.section()
  f.picture(a,[52,1984,660,371])
  f.picture(a,[728,1984,660,371])
  f.picture(a,[1132,1903,50,36])
  f.picture(a,[1282,1903,50,36],source+'2')
  // An even stronger control than the real SVG pair, modelled as two img elements.
  f.picture(f.element('form',f.section()),[760,3350,660,371])
  assert.equal(f.scan(),null)
})
test('Lightbox, thumbnail clipping and offstage slides',()=>{
  const f=fixture(),a=f.section()
  for(let n=0;n<3;n++)f.picture(a,[492,2056,885,590])
  f.picture(a,[63,2887,731,487])
  const swatch=f.element('div',a,[900,2944,470,138],clip)
  f.picture(swatch,[100,2134,1920,1280])
  f.picture(f.element('dialog',a),[30,3650,1000,700])
  f.picture(f.element('div [role=dialog]',a),[30,3650,1000,700])
  f.picture(f.element('div [aria-hidden=true]',a),[30,3650,1000,700])
  f.picture(a,[1540,3650,1000,700])
  assert.equal(f.scan(),null)
})
test('Cards, preview and footer recurrence',()=>{
  const f=fixture(),a=f.section()
  f.picture(f.element('article',a),[76,6189,628,414])
  f.picture(f.element('article',a),[737,6189,628,414],source+'2')
  f.picture(f.element('button',a),[450,7100,58,42])
  f.picture(f.section(),[76,7400,420,275])
  f.picture(f.element('footer',a),[120,7950,1240,450])
  assert.equal(f.scan(),null)
})
test('hidden, composited, offscreen, empty or invalid images do not complete a triplet',()=>{
  for(const style of [{display:'none'},{opacity:'0.03'},{visibility:'hidden'},{contentVisibility:'hidden'},
    {position:'fixed'},{position:'sticky'},{clipPath:'inset(50%)'},{maskImage:'linear-gradient(black,transparent)'}]){
    const f=framing()
    Object.assign(f.crops[1].parentElement.style,style)
    assert.equal(f.scan(),null,JSON.stringify(style))
  }
  for(const props of [{naturalWidth:0},{currentSrc:source+'2'},{currentSrc:'',srcset:'uncertain.jpg 2x'},
    {currentSrc:'',src:''},{currentSrc:'https://example.invalid/vector.svg'},{currentSrc:'data:image/jpeg;base64,aa'}]){
    const f=framing()
    Object.assign(f.crops[1],props)
    assert.equal(f.scan(),null)
  }
})
test('large source boxes inside small clips, distant views and a single composite stay quiet',()=>{
  const f=fixture(),a=f.section()
  f.picture(a,[60,1000,640,420])
  f.picture(a,[720,1000,640,420])
  for(const x of [70,200,330])f.picture(f.element('span',a,[x,1700,75,60],clip),[0,1300,1400,800])
  f.picture(a,[30,4090,1000,700])
  assert.equal(f.scan(),null)
  const g=fixture(),fig=g.element('figure',g.section())
  for(const x of [10,480,950])g.picture(fig,[x,1200,460,360])
  assert.equal(g.scan(),null)
})
test('Different details across three separate illustrated chapters',()=>{
  const f=fixture()
  for(const y of [2690,3590,4490])f.picture(f.section(),[100,y,720,540])
  assert.equal(f.scan(),null)
})
test('three equal names from distinct paths or transformations are not a match',()=>{
  for(const cls of ['https://example.invalid/name.svg','blob:https://example.invalid/token','data:image/png;base64,abc']){
    const f=framing()
    for(const node of [f.original,...f.crops])node.currentSrc=cls
    assert.equal(f.scan(),null)
  }
  const f=framing()
  f.crops[0].currentSrc=source.replace('/local/','/another/')
  assert.equal(f.scan(),null)
})

test('existing look advisory and workbook reviewer produce one review entry',async()=>{
  const {checkSpace}=await import('../skills/taste-skill/scripts/lib/look-space.mjs')
  const {reviewer}=await import('../skills/taste-skill/assets/workbook/check.mjs')
  const legacy=new Script('('+checkSpace+')(input)')
  for(const kind of ['portfolio','place','other']){
    const f=framing()
    const cover=f.element('section',f.body,[0,0,1440,900])
    f.element('h1',cover,[44,110,740,240])
    f.picture(cover,[44,385,500,473])
    const choice=f.section()
    f.picture(choice,[756,4950,640,426])
    const old=f.evaluate(legacy,kind).filter(x=>x.code==='photo-reuse')
    assert.equal(old.length,kind==='other'?0:1)
    const view={width:1440,height:900,counts:old.length?{'photo-reuse':1}:{},findings:old}
    const run=fn=>fn.name==='frameScan'?{pair:false,body:[]}:fn.name==='photoScan'?f.evaluate(new Script('('+fn+')()')):[]
    await reviewer(run,view)
    assert.equal(view.findings.length,1)
    assert.equal(view.findings[0].level,'review')
    assert.equal(view.findings[0].code,'photo-reuse')
    assert.equal(view.findings[0].where,'images near 3189px')
    assert.equal(view.counts['photo-reuse'],1)
    for(const mode of [{width:390},{width:1440,typeset:true}]){
      const quiet={width:mode.width,height:900,counts:{},findings:[]}
      await reviewer(run,quiet,undefined,mode.typeset)
      assert.equal(quiet.findings.length,0)
    }
  }
})
