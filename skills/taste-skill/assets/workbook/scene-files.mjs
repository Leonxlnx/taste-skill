// Export source only. The caller decides where it belongs in the application.
import { readFileSync } from 'node:fs'
import { scenes } from './scenes.mjs'
import { reserve } from '../../scripts/lib/style-folders.mjs'
import { writeNew } from '../../scripts/lib/files.mjs'

export function sceneFiles(name) {
  if(typeof name!=='string'||!scenes().some(s=>s.name===name))
    throw Error('Choose a scene from --scenes.')
  const component=name[0].toUpperCase()+name.slice(1)
  return [component+'.tsx',name+'.css','README.md','Example.tsx']
}

export function exportScene(name) {
  const sources=sceneFiles(name).map(f=>[f,readFileSync(new URL('./react/'+name+'/'+f,import.meta.url))])
  if(name==='typeset'){
    // The local variable font is part of the animation. Share the installed
    // specimen rather than relying on a host font with a different axis range.
    const font=new URL('../identity/fonts/mona-sans/',import.meta.url)
    sources.push(['InkPress.woff2',readFileSync(new URL('latin.woff2',font))],
      ['OFL.txt',readFileSync(new URL('OFL.txt',font))])
  }
  const folder=reserve('.taste-skill/scene-'+name)
  for(const [file,data]of sources)writeNew(folder+'/'+file,data)
  return folder+'/README.md'
}
