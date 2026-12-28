import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

let library
export function readDesigns(){
  if(!library)library=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url),'utf8'))
  return library
}

export async function takeDesign({take,to,images,preset,brand,series,chapters}) {
  const [{generate},{pairFor},{writeNew,lockDir}]=await Promise.all([
    import('./portable.mjs'),import('./play.mjs'),import('../../scripts/lib/files.mjs')
  ])
  return generate({
    source:readDesigns(),base:fileURLToPath(new URL('.',import.meta.url)),id:take,
    target:to,presetFile:preset,brand,images,
    chapters:typeof chapters==='string'?chapters.split(',').map(value=>value.trim()):chapters,
    series:series||chapters?JSON.parse(readFileSync(new URL('./curation.json',import.meta.url),'utf8')).series:null,
    pairFor,writeNew,lockDir,
    license:readFileSync(new URL('./LICENSE',import.meta.url),'utf8')
  })
}
