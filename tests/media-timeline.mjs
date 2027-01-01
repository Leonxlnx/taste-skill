// Run in a local browser. One in-memory silent clip, no audio playback.
import {mkdtempSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {serveFolder} from '../skills/taste-skill/scripts/lib/serve.mjs'
import {inspectVisits} from '../skills/taste-skill/scripts/sequence.mjs'

const root=mkdtempSync(join(tmpdir(),'taste-media-'))
const audio=Buffer.alloc(8044,128)
audio.write('RIFF',0)
audio.writeUInt32LE(audio.length-8,4)
audio.write('WAVEfmt ',8)
audio.writeUInt32LE(16,16)
for(const [at,n] of [[20,1],[22,1],[32,1],[34,8]])audio.writeUInt16LE(n,at)
for(const at of [24,28,40])audio.writeUInt32LE(8000,at)
audio.write('data',36)
writeFileSync(join(root,'second.wav'),audio)
const parts={
 'Playback':{},'Random value':{control:''},'Browser default':{style:''},'Decorative':{max:40},
 'No title':{name:''},'Out of sync':{value:.8},'Disabled':{extra:'disabled'},'Unreachable':{extra:'tabindex="-1"'},
 'Other chapter':{control:'clip0'},'Unavailable':{src:''},'Too small':{style:'height:12px;appearance:none'}
}
const page='<!doctype html><meta name="viewport" content="width=device-width"><style>section{min-height:75px}audio{height:36px;width:148px}</style>'+
 Object.entries(parts).map(([title,opts],i)=>{
    const {control='clip'+i,max=1,value=0,style='height:28px;appearance:none',src='src="second.wav"',name='Seek',extra=''}=opts
    return '<section data-chapter="'+title+'"><audio preload="auto" controls '+src+' id="clip'+i+'"></audio>'+
     '<input type="range" min="0" max="'+max+'" step=".01" value="'+value+'" aria-label="'+name+'" aria-valuetext="0:00" aria-controls="'+control+'" style="'+style+'" '+extra+'></section>'
 }).join('')+'<script>document.querySelector("input").oninput=e=>document.getElementById("clip0").currentTime=e.target.valueAsNumber</script>'
const test=join(root,'index.html')
writeFileSync(test,page)
const server=await serveFolder(root)
try{
 const {sites}=await inspectVisits([server.url(test)],{modes:[false,true],sizes:[[390,790]],strict:true,wait:640,pace:360})
 for(const {controls,notes,problems} of sites[0].views){
    assert.equal(controls,Object.keys(parts).length)
    const flags=problems.filter(p=>p.includes('exposes a range input'))
    assert.deepEqual(flags.map(p=>p.split(' exposes a range')[0]).sort(),Object.keys(parts).slice(1).sort(),JSON.stringify({notes,problems}))
    assert.equal(notes.filter(s=>s.includes('media timeline')).length,1)
    assert.ok(notes.some(s=>s.startsWith('Playback')&&s.includes('media timeline')))
 }
 console.log('PASS a custom playback timeline remains a manual check and ten invalid ranges are flagged in both motion modes')
}finally{await server.close()}
