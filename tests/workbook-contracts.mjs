// node tests/workbook-contracts.mjs
// Each rejection happens before drawing anything or removing a working mount.
import assert from 'node:assert/strict'
import {mount as interval} from '../skills/taste-skill/assets/workbook/interval/interval.mjs'
import {mount as run} from '../skills/taste-skill/assets/workbook/runbook/runbook.mjs'
import {mount as transfer} from '../skills/taste-skill/assets/workbook/handoff/handoff.mjs'
import {mount as retry} from '../skills/taste-skill/assets/workbook/retry/retry.mjs'

const points=[{label:'Day',value:1},{label:'Night',value:2}]
for(const stride of [0,-1,2.1,Number.NaN,Infinity,'10'])
  assert.throws(()=>interval({},{points,strides:[1,stride]}),/strides/)
for(const tick of [-1,Number.NaN,Infinity,'100'])
  assert.throws(()=>interval({},{points,ticks:[0,tick]}),/ticks/)
assert.throws(()=>interval({},{points:[null,points[1]]}),RangeError)
assert.throws(()=>run({},{limits:[140,190,140]}),/distinct limits/)
assert.throws(()=>transfer({querySelector:()=>null}),/data-stage/)

// The retry form accepts an optional quick-fix button. A plain editable
// field must support server rejection, manual correction and cleanup too.
class Element extends EventTarget {
  constructor(children={}){
    super()
    this.children=children
    this.dataset={}
    this.attrs=new Map()
  }
  querySelector(sel){return this.children[sel]??null}
  querySelectorAll(sel){return [this.querySelector(sel)]}
  getAttribute(k){return this.attrs.get(k)??null}
  setAttribute(k,v){this.attrs.set(k,v)}
  removeAttribute(k){this.attrs.delete(k)}
  appendChild(el){return el}
  remove(){}
}
for(const button of [false,true]){
  const field=new Element(),note=new Element(),accept=button?new Element():null
  const fix=new Element({span:note,button:accept})
  const entry=new Element({input:field,'[data-fix]':fix,'[data-status]':new Element()})
  const form=new Element({'[data-save]':new Element(),'[data-count]':new Element(),
    '[data-meter]':new Element(),'[data-entry]':entry})
  form.ownerDocument={createElement:()=>new Element(),activeElement:null}
  const submit=async()=>{
    form.dispatchEvent(new Event('submit',{cancelable:true}))
    await new Promise(resolve=>setImmediate(resolve))
  }
  field.focus=field.select=()=>{}
  entry.dataset.entry='venue'
  field.value='Rome'
  const cleanup=retry(form,{save:async({id,value})=>{
    assert.equal(id,'venue')
    return value==='Roma'?{ok:true}:{ok:false,invalid:true,message:'Check city',
      suggestion:{label:'Use Roma',value:'Roma'}}
  }})
  await submit()
  assert.equal(entry.dataset.state,'failed')
  assert.equal(note.textContent,'Check city')
  if(accept){
    assert.equal(accept.hidden,false)
    accept.dispatchEvent(new Event('click'))
  }else{
    field.value='Roma'
    field.dispatchEvent(new Event('input'))
  }
  assert.equal(field.value,'Roma')
  assert.equal(entry.dataset.state,'edited')
  await submit()
  assert.equal(entry.dataset.state,'saved')
  cleanup()
  cleanup()
  assert.equal(note.textContent,'')
  assert.equal(field.readOnly,false)
}
console.log('Data boundaries, optional correction controls, retry and cleanup OK')
