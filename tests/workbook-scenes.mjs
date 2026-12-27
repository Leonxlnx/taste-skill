// node tests/workbook-scenes.mjs
// Test recommendations without a browser. Real gesture tests run against local builds.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { sceneFor, scenes } from '../skills/taste-skill/assets/workbook/scenes.mjs'
import { sceneFiles } from '../skills/taste-skill/assets/workbook/scene-files.mjs'

const table=[
  ["panorama","Move through our curved series of six photographs. Open a gallery image uncropped.","photo",6],
  ["cascade","Which React components render when the festival day changes?","ui",2],
  ["ink","Pull two inks across the print and inspect their registration.","work",1],
  ["interval","Scroll from a wide view into the foreground through three photographs.","photo",3],
  ["typeset","Animate the weight axis of our new variable typeface.","type",0],
  ["gesture","Draw a freehand stroke and edit the Bézier handles.","ui",1],
  ["breakpoint","Repair the exhibition grid when its narrow viewport overflows.","ui",1],
  ["prism","Choose a lens and frame the bird at different focal lengths.","photo",1],
  ["","Travel through the items in our photo gallery.","photo",4],
  ["","View the team photo and visit the studio.","photo",1],
  ["","Choose a printed poster from the shop.","work",5],
  ["","See if the schedule fits on a phone.","ui",3],
  ["","Check whether the agent can fix a double charge.","ui",2],
  ["","Edit the weight for your parcel.","ui",1],
  ["","Discover the mountain panorama at sunrise.","photo",1],
  ["","Never add a freehand drawing tool.","ui",1],
  ["","Choose the font weight for the heading.","type",0],
  ["","Use the variable font. Build a motion demo with our camera.","type",0],
  ["","Show a cropped series of photographs with a panorama.","photo",2],
  ["","Choose our screen print at the gift shop.","work",6],
  ["","Try to draw a line. Buy a drawing tool.","ui",2],
  ["","Take our responsive layout and show a carousel.","ui",1],
  ["","Preview the image of a freehand drawing.","photo",1],
  ["interval","Scrolle von der Ferne in den Vordergrund.","photo",4],
  ["prism","Wähle die Brennweite und den Bildausschnitt.","photo",1],
  ["gesture","Zeichne und glätte die Freihandkurve.","ui",1],
  ["ink","Ziehe die zwei Druckfarben übereinander.","work",3],
  ["typeset","Animiere die variable Schrift im Verlauf.","work",1],
  ["breakpoint","Den Überlauf im Raster beheben.","ui",2],
  ["panorama","Die gebogene Galerie zeigt die Fotos.","photo",3],
  ["cascade","Welche Komponenten muss React neu zeichnen?","ui",2],
  ["forecast","Change the context to see the next word probabilities.","data",1],
  ["forecast","Compare odds of the next tokens.","ui",2],
  ["forecast","Ändere den Kontext und wähle das nächste Wort.","data",3],
  ["section","Move a cutting plane through the building and explore each floor.","work",1],
  ["section","Verschiebe die Schnittebene durch die Geschosse.","work",1],
  ["plume","Select a color and match it in another print.","work",7],
  ["plume","Find the closest colour on a related photograph.","photo",2],
  ["plume","Welche Bilder haben ähnliche Farbtöne?","photo",6],
  ["optics","Steer the light through the prism and change the colour of the beam.","ui",2],
  ["optics","Verändere das Spektrum und steuere die Brechung am Prisma.","work",3],
  ["prism","Compare the original and a tight crop of the same photo.","photo",1],
  ["prism","Frame a detail and crop a photo.","photo",1],
  ["","Look at the wall colour and show paint swatches.","photo",3],
  ["","Match a paint color from a single image.","photo",1],
  ["","Check pricing on tokens and usage predictions.","data",2],
  ["","We sell movie tickets. Use a cutting plane to illustrate cost.","ui",1],
  ["","The meeting rooms let people move between workshops.","work",2],
  ["","Choose a sawtooth waveform and switch the oscillator.","ui",3],
  ["","Design an AI browser that can change the next word.","ui",1],
  ["","Explore token probabilities with a calculator for estimating prompt costs.","data",1],
  ["","Change the light in the building.","work",1],
  ["","Look at the dispersion of a light beam.","work",2],
  ["","Compare one photograph with a sample and choose your favourite.","photo",5],
  ["","Compare magnification and focal length. Skip the camera.","photo",2],
  ["","There is no need to change the next word probabilities.","ui",3],
  ["","Drag our screen printed logo to explore the archive.","photo",5],
  ["","Choose which of the three concerts to attend from a photo of each one.","photo",3],
  ["","Options for export. Capture the receipt in an invoice.","ui",1],
  ["","Crop a photo to 2:1 before publishing.","photo",2],
  ["","Offer the tower photo collection with a beautiful panoramic city view.","photo",10],
  ["","Our camera feels just as familiar up close.","photo",4],
  ["","Freehand drawings by artists in our collection of prints.","work",4],
  ["","Use a photo of a freehand drawing at the top.","work",1],
  ["","Choose the correct API token to context switch.","ui",5],
  ["","Select a ticket for our annual freehand drawing school summer session.","work",4],
  ["","Switch between records and matching receipts.","ui",3],
  ["","The world is refracted by glass in her lens.","photo",3],
  ["","Spare replacement lenses for our prescription glasses.","photo",3],
  ["","Pick a light for your room. Compare colour swatches.","work",3],
  ["","Use the same variable font weight for all animation headings.","type",0],
  ["","The forecast for next month with prices and suggested flights.","ui",2],
  ["","Build a cross section of a single cable that illustrates four different materials.","work",2],
  ["","Choose between the small and large cropped image sizes.","photo",3],
  ["panorama","Let readers see the three photos in a curved strip.","work",3],
  ["interval","Travel from a crowd shot to a close view of the hand.","photo",3],
  ["forecast","Try a new context and see next token probabilities change.","data",1],
  ["optics","Adjust the dispersion and focus of the lens.","work",1],
  ["section","Drag the cutting plane through the rooms.","work",1],
  ["prism","Adjust framing to zoom in and see a detail.","photo",1],
  ["typeset","Shape a timing curve for the variable type animation.","type",0],
  ["","Add three motion examples in a grid organized by font weight.","ui",1],
  ["","Use a mobile layout for the variable font specimen.","type",0]
]
const catalog=scenes()
const names=catalog.map(row=>row.name)
assert.deepEqual(new Set(table.map(row=>row[0]).filter(Boolean)),new Set(names))
assert.equal(new Set(names).size,names.length)
const source=fileURLToPath(new URL('../skills/taste-skill/assets/workbook/react/',import.meta.url))
const read=(...parts)=>readFileSync(join(...parts),'utf8').replaceAll('\r\n','\n')
for(const {name,action,needs}of catalog){
  assert.match(name,/^[a-z]+$/)
  assert.ok(action&&needs)
  const files=sceneFiles(name)
  assert.equal(files.length,4)
  for(const file of files){
    assert.equal(file,basename(file))
    const text=read(source,name,file)
    assert.ok(text.length>50)
    if(file.endsWith('.tsx')){
      assert.match(text,/^['"]use client['"]/)
      assert.doesNotMatch(text,/\b[A-Z]:[\\/]|file:\/\/|localhost:\d+/)
    }
  }
  const [component,sheet,,example]=files
  assert.match(read(source,name,sheet),/@media|@container/)
  assert.match(read(source,name,component),/\bexport\s+(?:default\s+)?(?:function|const|\{)/)
  assert.doesNotMatch(read(source,name,component),/\bfetch\(|dangerouslySetInnerHTML|\beval\(|\bnew Function\(/)
  assert.match(read(source,name,example),/export default/)
}
for(const bad of ['..','/.','../../.git','bad','constructor','prototype','__proto__','',null,false]){
  assert.throws(()=>sceneFiles(bad))
}
const spec=([,goal,source,views])=>({role:'feature',goal,source,views})
const decide=(parts,motion='normal',kind='site')=>sceneFor({parts,motion,kind})
for(const row of table){
  const one=spec(row),label=row[1]
  assert.equal(decide([one])?.name||'',row[0],label)
  assert.equal(decide([one],'showcase')?.name||'',row[0],label)
  assert.equal(decide([one],'still'),undefined)
  assert.equal(decide([one],'calm'),undefined)
  assert.equal(decide([one],'normal','dashboard'),undefined)
  assert.equal(decide([{...one,role:'end'}]),undefined)
  assert.equal(decide([{...one,role:'pricing'}]),undefined)
  assert.equal(decide([{...one,goal:'Avoid '+one.goal}]),undefined)
}
const pair=table.slice(0,2).map(spec)
assert.equal(decide(pair).index,1)
assert.equal(decide(pair).name,table[1][0])
assert.equal(decide([]),undefined)
const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'book-scenes-'))
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/workbook.mjs',import.meta.url))
const run=(args,success=true)=>{
  const p=spawnSync(process.execPath,[cli,...args],{cwd:temp,windowsHide:true,encoding:'utf8',timeout:120000})
  if(p.error)throw p.error
  assert.equal(p.status,success?0:1,p.stderr||p.stdout?.slice(0,200))
  return p.stdout.trim()
}
try {
  assert.deepEqual(run(['--scenes']).split('\n').map(l=>l.split(' ')[0]),names)
  assert.deepEqual(JSON.parse(run(['--scenes','--json'])),catalog)
  for(const args of [['--scenes','unknown'],['--scene','../ink'],['--scene','constructor'],['--scene','ink','--json'],['--components','--scenes'],['--scene','ink','--scenes'],['--scene','ink','--component','press']])
    run(args,false)
  assert.deepEqual(readdirSync(temp),[])
  const brief={offer:'Draw in a browser',reader:'Illustrators',action:'Edit the line',title:'Draw a loop',proof:'Start with an empty canvas',media:'ui',views:1,motion:'showcase',
    sections:[['demo','Draw a freehand stroke and edit its Bézier curves','ui',2],['feature','Choose the line width','ui',1]]}
  writeFileSync(join(temp,'task.json'),JSON.stringify(brief))
  const preview=JSON.parse(run(['software','task.json','--seed','14','--json']))
  assert.equal(preview.scene?.name,'gesture')
  assert.equal(preview.scene?.index,1)
  assert.match(preview.scene.needs,/path/)
  assert.match(preview.response,/--scene gesture/)
  assert.deepEqual(readdirSync(temp),['task.json'])
  run(['software','task.json','--seed','14'])
  assert.ok(!existsSync(join(temp,'.taste-skill','scene-gesture')))
  for(const name of names){
    const path=run(['--scene',name])
    const folder='.taste-skill/scene-'+name
    assert.equal(path,folder+'/README.md')
    const files=sceneFiles(name)
    if(name==='typeset'){
      files.push('InkPress.woff2','OFL.txt')
      const font=join(source,'../../identity/fonts/mona-sans')
      assert.equal(read(temp,folder,'OFL.txt'),read(font,'OFL.txt'))
      assert(readFileSync(join(temp,folder,'InkPress.woff2')).equals(readFileSync(join(font,'latin.woff2'))))
    }
    assert.deepEqual(readdirSync(join(temp,folder)).sort(),files.sort())
    for(const file of sceneFiles(name))assert.equal(read(temp,folder,file),read(source,name,file))
  }
  const firstFile=join(temp,'.taste-skill','scene-gesture','README.md')
  writeFileSync(firstFile,'Changes in progress')
  assert.equal(run(['--scene','gesture']),'.taste-skill/scene-gesture-2/README.md')
  assert.equal(read(firstFile),'Changes in progress')
} finally {rmSync(temp,{recursive:true,force:true})}
console.log('React scenes',names.length,'sources and examples,',table.length,'matches, eligibility, CLI, project isolation and second exports OK')
