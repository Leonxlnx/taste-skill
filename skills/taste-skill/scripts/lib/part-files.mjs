// Read only bundled assets. Files shared with the earlier collection have an
// explicit entry, so a missing photo cannot silently change to another photo.
import { readFileSync, realpathSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { locationFor,produce } from '../../assets/collection/produce.mjs'
import { entry } from './collection.mjs'

const assets=fileURLToPath(new URL('../../assets/', import.meta.url))
const decoder = new TextDecoder()
export function readLocal(section,key) {
  if(section!=='collection'&&section!=='studies')throw Error('Unknown asset folder.')
  if (!/^[\w.-]+(?:\/[\w.-]+)*$/.test(key) || key.includes('..')) throw Error('Invalid collection path.')
  const base=path.join(assets,section)
  const file=realpathSync(path.join(base,key))
  const rel=path.relative(base,file)
  if (rel.startsWith('..') || path.isAbsolute(rel)) throw Error('Asset outside the collection.')
  return readFileSync(file)
}
const shared=new Set(JSON.parse(readLocal('collection','shared.json')))
function read(key) {
  return readLocal(...locationFor(shared,key))
}
const json=key=>JSON.parse(read(key))
export function inspect(id) {
  const row=entry(id)
  if (!row) throw Error('Unknown reference. Use --find or --list.')
  if (row.type==='text') {
    const details=json('motion/notes.json')[row.code]
    return {...row,guide:'assets/collection/motion/'+row.code+'.md',
      customize:details.customize,reduced:details.reduced,defaults:details.settings}
  }
  const folder='designs/'+row.id+'/'
  const source=json(folder+'source.json')
  const example=json(folder+'example.json')
  return {...row,guide:'assets/collection/'+folder+'guide.md',
    interaction:source.interaction,options:Object.keys(example),
    declarations:decoder.decode(read(folder+'index.d.mts'))}
}

export async function filesFor(id,options) {
  return produce(entry(id),read,options)
}
