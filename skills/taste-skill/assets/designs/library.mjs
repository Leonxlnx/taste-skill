import {readFileSync} from 'node:fs'
let library
export function readDesigns(){
  if(!library)library=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url),'utf8'))
  return library
}
