// Stable IDs for design choices. No visitor text or account information.
import {hash as digest} from 'node:crypto'
export const hash = value=>digest('sha256',value,'buffer').readUInt32BE()

export function trace(entries,head) {
  const opening=entries[0]
  return [opening.shape,opening.form,opening.layoutId,head?.title[0]??'',head?.id??'',
    ...(opening.reading?['read/'+opening.reading]:[]),
    ...(opening.relationship?['space/'+opening.relationship]:[]),
    ...(opening.surface?['surface/'+opening.surface]:[]),
    ...entries.slice(1).map(t=>t.layoutId),...entries.flatMap(t=>t.effects.map(e=>e.id))].map(s=>hash(s))
}
export function repeated(recent, key, n=4, index=-1) {
  const id=hash(key)
  return recent.slice(-n).some(row=>index<0?row.includes(id):row[index]===id)
}
