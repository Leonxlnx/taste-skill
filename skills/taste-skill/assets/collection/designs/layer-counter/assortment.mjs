// V001 · make a fixed number of independent selections with a shared picker.
// The calling view owns the named slots and its dialog or inline detail view.
import {mount} from './index.mjs'

const itemKey = value => typeof value === 'string' && value.length <= 64 && /^[\p{L}\p{N}_-]+$/u.test(value)
export function assortment({items, parts, initial, value, onChange}) {
  if (!Array.isArray(initial) || !initial.length) throw Error('Provide one selection per slot')
  if (!Array.isArray(items) || !items.length || !Array.isArray(parts) || !parts.length) throw Error('Missing product parts')
  const book = new Map(items.map(item=>[item.key,item]))
  const ids = parts.map(p=>p.key)
  if (book.size !== items.length || new Set(ids).size !== ids.length ||
      !ids.every(itemKey) || !items.every(t=>itemKey(t.key))) throw Error('Use distinct item keys and part keys')
  const valid = row => row && ids.every(id=>Object.hasOwn(row,id) && book.has(row[id]))
  function normalized(row){
    if (!valid(row)) throw Error('Unknown product option')
    return Object.fromEntries(ids.map(id=>[id,row[id]]))
  }
  function parse(raw){
    if (typeof raw !== 'string' || raw.length > 65*ids.length*initial.length) return
    const list = raw.split(',')
    if (list.length !== initial.length) return
    const decoded = []
    for (const match of list) {
      const keys = match.split('.')
      if (keys.length !== ids.length || keys.some(k=>!book.has(k))) return
      decoded.push(Object.fromEntries(ids.map((id,i)=>[id,keys[i]])))
    }
    return decoded
  }
  const defaults = initial.map(normalized)
  const restored = parse(value)
  const rows = restored || defaults
  const check = i => {
    if (!Number.isInteger(i) || i < 0 || i >= rows.length) throw new RangeError('Slot outside assortment')
  }
  const selection = i => {
    check(i)
    return Object.fromEntries(ids.map(id=>[id,book.get(rows[i][id])]))
  }
  const snapshot = () => rows.map((row,i)=>selection(i))
  const serialize = () => rows.map(row=>ids.map(id=>row[id]).join('.')).join(',')
  let editing = null
  const cancel = () => { editing?.cancel() }
  function replace(i,row) {
    check(i)
    const next = normalized(row)
    if (editing?.index === i) cancel()
    if (ids.every(id=>rows[i][id]===next[id])) return false
    rows[i] = next
    onChange?.(snapshot(),i)
    return true
  }
  function edit(i,host,options={}) {
    check(i)
    cancel()
    let pending = rows[i]
    const unmount = mount(host,{
      ...options,items,parts,initial:{...pending},
      onChange(chosen,active,part) {
        pending = Object.fromEntries(ids.map(id=>[id,chosen[id].key]))
        options.onChange?.(chosen,active,part)
      }
    })
    const draft = {
      index:i,
      cancel(){
        if (editing !== draft) return
        editing = null
        unmount()
      },
      commit(){
        if (editing !== draft) return false
        draft.cancel()
        return replace(i,pending)
      }
    }
    editing = draft
    return draft
  }
  return {restored:Boolean(restored), selection, snapshot, serialize, replace, edit, cancel}
}
