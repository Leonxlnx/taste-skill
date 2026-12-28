// node tests/workbook-titles.mjs
import assert from 'node:assert/strict'
import {catalog} from '../skills/taste-skill/assets/workbook/catalog.mjs'
import {titleStudy,fitting,typeProof} from '../skills/taste-skill/assets/workbook/type.mjs'

const sheets=Object.values(catalog().type).flat()
const faces=new Set()
const copy=structuredClone(sheets)
const overlong='Unverhältnismäßigkeitsprüfungsgesellschaft'
for(const raw of sheets){
  const title='Vor der Probe'
  const adapted=titleStudy(raw,title)
  const [key]=raw.title
  faces.add(key)
  assert.equal(raw.id,adapted.id)
  assert.equal(adapted.title[0],key)
  assert.equal(adapted.text,raw.text)
  assert.deepEqual(adapted,titleStudy(raw,title))
  const fit=fitting(title,adapted.title,284)
  assert.ok(fit.lines===1||fit.lines===2)
  assert(fit.size>=32)
  const {css,fonts,license}=typeProof(adapted,title,1040)
  assert(fonts.length&&license.length)
  assert.match(css,/font-size: clamp\(2rem, min\(/)
  assert.doesNotMatch(css,/NaN|Infinity|nowrap|ellipsis|scaleX|line-clamp/)
  const unwieldy=typeProof(titleStudy(raw,overlong),overlong)
  assert.equal(unwieldy.fit.check,true)
  const unknown=typeProof(titleStudy(raw,'我的照片'),'我的照片')
  assert.equal(unknown.fit.fallback,true)
  assert.equal(unknown.fit.check,true)
  assert.equal(unknown.fonts,'')
}
assert.equal(titleStudy(null,'Brand'),null)
assert.deepEqual(sheets,copy)
console.log('Title fits, full words, long copy warnings, unsupported scripts, repeatability and unchanged sources',sheets.length,faces.size)
