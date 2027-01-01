import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {checkPictures,photoRecords,localPhotographs,checkPlace} from '../skills/taste-skill/scripts/lib/photo-credits.mjs'
import {photoSubjectChecks} from '../skills/taste-skill/scripts/lib/photo-subject.mjs'

const tmp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'check-images-'))
try{
  const path=join(tmp,'photos')
  mkdirSync(path)
  const source=[
    {file:'one.webp',files:['one@2x.jpg'],title:'Stoneware cups',where:'Vík, Iceland'},
    {file:'two.jpg',title:'Dinnerware on a wooden board',where:['Húsavík','Iceland']},
    {file:'three.jpg',title:'Industrial silos',where:'Oslo, Norway'},
    {file:'four.jpg',title:'A stoneware cup',by:'Vík',page:'https://example.com/%'},
    {file:'logo.svg',title:'Not a photograph',trademark:true}
  ]
  const write=v=>writeFileSync(join(path,'credits.json'),JSON.stringify(v))
  const src='<main><section class="hero"><picture><source media="(max-width: 500px)" srcset="photos/three.jpg 1x,photos/two.jpg 2x"><img alt="Plates > cups" src="/photos/one.webp?new=1#focus" srcset="photos/one.webp 320w, ./photos/one@2x.jpg 640w" data-photo-place="Vik"></picture></section></main>'
  const claim={category:'stoneware cups plates'}
  for(const record of [source,{photos:source},{credits:source}]){
    write(record)
    assert.equal(photoRecords(record).size,5)
    assert.equal(checkPlace(photoRecords(record).get('one.webp'),'VIK, ICELAND'),'listed')
    assert.equal(checkPlace(photoRecords(record).get('two.jpg'),'Vík'),'review')
    assert.equal(checkPlace(photoRecords(record).get('four.jpg'),'Vík'),'unknown')
    assert.deepEqual(checkPictures(src,tmp),{
      candidates:4,matched:4,records:3,listed:2,notes:[{at:3,reason:'place-not-listed'},{at:4,reason:'place-not-listed'}]
    })
    const findings=photoSubjectChecks(src,tmp,claim)
    assert.equal(findings.filter(m=>m.check==='photo-place').length,2)
    const mismatches=findings.filter(m=>m.check==='photo-off-subject')
    assert.equal(mismatches.length,1)
    assert.equal(mismatches[0].sev,'FAIL')
    assert.match(mismatches[0].msg,/Industrial silos/)
    assert.equal(checkPictures(src.replace(' data-photo-place="Vik"',''),tmp,'Iceland').listed,3)
    const archive=checkPictures('<img src="photos/one.webp"><img src="photos/one@2x.jpg"><img src="photos/two.jpg">',tmp)
    assert.equal(archive.records,2)
    assert.deepEqual(checkPictures(src.replace(' data-photo-place="Vik"',''),tmp,'Oslo').notes,[
      {at:1,reason:'place-not-listed',also:1},{at:4,reason:'place-not-listed'}
    ])
    const repeated=photoSubjectChecks('<img src="photos/three.jpg">'+src,tmp,claim)
    assert(repeated.some(x=>x.sev==='FAIL'&&x.where.includes('hero')))
  }
  write(source)
  const none='<img src="data:image/jpeg;base64,abc"><img src="https://example.org/a.jpg"><img src="logo.svg"><source src="audio.mp3">'
  assert.equal(checkPictures(none,tmp).candidates,0)
  assert.equal(checkPictures('<script>'+src+'</script><template>'+src+'</template><!--'+src+'-->',tmp).candidates,0)
  const responsive='<img srcset="data:image/jpeg;base64,abc 1x, /photos/one%40%32x.jpg 2x">'
  assert.equal(checkPictures(responsive,tmp,'Vík').listed,1)
  assert.equal(checkPictures('<IMG SRCSET="photos/one.webp, photos/two.jpg">',tmp).matched,2)
  assert.equal(checkPictures('<img src=photos/one.webp>',tmp).matched,1)
  assert.equal(checkPictures('<img data-src="photos/one.webp">',tmp).candidates,0)
  const four='<img src="photos/four.jpg" alt="Vík" data-photo-place="Vík">'
  const missing='<img src="photos/missing.webp" data-photo-place="Vík">'
  assert.equal(photoSubjectChecks(missing,tmp,{}).at(0).sev,'WARN')
  assert.equal(photoSubjectChecks(four,tmp,claim).at(0).check,'photo-place')
  assert.deepEqual(checkPictures(four+missing,tmp).notes,[{at:1,reason:'place-unknown'},{at:2,reason:'no-credit'}])
  assert.equal(localPhotographs('<img src="../frame.jpg"><img src="//host/photo.jpg">',tmp).length,0)
  assert.equal(checkPictures('<img src="photos/four.jpg">',tmp,'Vík').listed,0)
  write({photos:[{},null,6,{file:'one.webp',files:5,title:'Vase'}]})
  assert.equal(checkPictures(src,tmp).matched,1)
  assert.doesNotThrow(()=>photoSubjectChecks(src,tmp,claim))
  write(source)
  const html=join(tmp,'screen.html')
  writeFileSync(html,src)
  const files=readdirSync(tmp)
  const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/material.mjs',import.meta.url))
  const run=args=>spawnSync(process.execPath,[cli,'check',...args],{cwd:tmp,encoding:'utf8',windowsHide:true})
  const result=run(['screen.html','--place','Iceland'])
  assert.equal(result.status,0,result.stderr)
  assert.deepEqual(JSON.parse(result.stdout),checkPictures(src,tmp,'Iceland'))
  assert.doesNotMatch(result.stdout,/Stoneware|Iceland|Vik|one\.webp/)
  assert.notEqual(run(['screen.html','--place',' ']).status,0)
  assert.notEqual(run(['photos/credits.json']).status,0)
  assert.deepEqual(readdirSync(tmp),files)
}finally{
  rmSync(tmp,{recursive:true,force:true})
}
console.log('PASS photo records, source titles, responsive crops, missing places and local CLI')
