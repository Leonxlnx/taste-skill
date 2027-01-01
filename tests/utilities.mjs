// These are calibration cases for an English/German heuristic, not a held-out score.
import assert from 'node:assert/strict'
import { fromRequest } from '../skills/taste-skill/scripts/lib/requests.mjs'
import { studiesFor } from '../skills/taste-skill/scripts/lib/section-studies.mjs'
import { readFileSync } from 'node:fs'

const prompts=[
  ["Mach mir eine Website für ein Tool, das Farben aus Fotos holt.","dashboard","sample-photo"],
  ["Build me a colour palette extractor for photos.","dashboard","sample-photo"],
  ["Ich möchte ein Werkzeug, das Farbtöne aus meinen Bildern ausliest.","dashboard","sample-photo"],
  ["Pick a pixel from an image and copy its HEX value.","dashboard","sample-photo"],
  ["Eine Seite, auf der ich ein Foto hochlade und die Farbpalette kopieren kann.","dashboard","sample-photo"],
  ["Bild hochladen, Hauptfarben erkennen, als CSS speichern.","dashboard","sample-photo"],
  ["Users should be able to drop a photograph and sample the colours.","dashboard","sample-photo"],
  ["Eine Website für einen Farbpipetten-Dienst, der Farben aus Fotos zieht.","dashboard","sample-photo"],
  ["Make an online image color picker.","dashboard","sample-photo"],
  ["Website für einen Bildfarben-Extraktor.","dashboard","sample-photo"],
  ["Ich brauche einen Farbpalettengenerator aus Bildern.","dashboard","sample-photo"],
  ["Color picker for uploaded screenshots.","dashboard","sample-photo"],
  ["A small site to turn images into colour swatches.","dashboard","sample-photo"],
  ["Tool zum Extrahieren der Farbpalette aus einem Foto.","dashboard","sample-photo"],
  ["I need a landing page introducing our image color picker.","software","sample-photo"],
  ["Bau eine Landingpage für unsere App, die Farben aus Fotos extrahiert.","software","sample-photo"],
  ["Build a home page for a photo palette app with pricing.","software","sample-photo"],
  ["I want a public page where I can crop photos and download them.","dashboard","file-tool"],
  ["Mach mir eine Seite, die Bilder kleiner macht.","dashboard","file-tool"],
  ["Eine Webseite, die meine Fotos in WebP umwandelt.","dashboard","file-tool"],
  ["Ein Tool zum Komprimieren von PDFs.","dashboard","file-tool"],
  ["Baue mir einen Bildkonverter für PNG und JPG.","dashboard","file-tool"],
  ["Ich will meine Screenshots komprimieren und direkt herunterladen.","dashboard","file-tool"],
  ["Make me a site for a tool that removes backgrounds from images.","dashboard","file-tool"],
  ["Create a PDF merger.","dashboard","file-tool"],
  ["A little web page to resize an image and save it.","dashboard","file-tool"],
  ["Eine Seite für ein Tool zum Konvertieren von CSV in JSON.","dashboard","file-tool"],
  ["Drop some PNGs and download the compressed images as a ZIP.","dashboard","file-tool"],
  ["Website für einen Einheitenrechner für Zoll und Zentimeter.","dashboard","calculator"],
  ["A simple running pace calculator.","dashboard","calculator"],
  ["Baue einen Papierverbrauchsrechner.","dashboard","calculator"],
  ["Website to calculate how many tiles I need for a floor.","dashboard","calculator"],
  ["I need a unit converter for inches and centimetres.","dashboard","calculator"],
  ["Erstelle eine Website für meinen Blumenladen mit vielen Fotos und echten Farben.","place",null],
  ["A portfolio for a photographer working in strong colours.","portfolio","photography"],
  ["Ich brauche eine Produktseite für einen Rucksack in drei Farben.","product","variant"],
  ["A portfolio of tools I made to sample colors from images.","portfolio",null],
  ["Eine Website für ein Designstudio, das mit Farben aus Fotos arbeitet.","portfolio",null],
  ["Eine Seite für ein Museum mit alten Rechenmaschinen und Taschenrechnern.","place",null],
  ["Eine Landingpage für ein Tool zur Bearbeitung von Fotos.","software",null],
  ["Ein Kalender für unser internes Tool.","dashboard","inside"],
  ["Ein Sortiment aus Schraubenschlüsseln und anderen Werkzeugen online verkaufen.","product","collection"],
  ["Eine Produktseite für eine Kamera mit Bildern in drei Farben.","product",null],
  ["Create a shop for posters with extracted color palettes under each photograph.","product",null],
  ["Make me a site for our studio. No image upload or palette extraction.","site",null],
  ["A gallery of photos arranged by colour and photographer.","portfolio",null],
  ["Ein Tool für mein Team ohne Foto-Upload und ohne Farbauswahl.","dashboard",null],
  ["I want a landing page for a SaaS that converts PDFs to HTML.","software","file-tool"],
  ["Mach eine Website für ein Werkzeug, das anhand von Pixeln die Farbe auf einem Bild misst.","dashboard","sample-photo"],
  ["A browser app showing palettes extracted from the images I drop into it.","dashboard","sample-photo"]
]
const controls=[
  "A website for a photo lab with express colour printing and film drop off.",
  "Eine Website für unsere Druckerei. Beim Hochladen von Fotos Farben und Papier auswählen.",
  "A site for our furniture range with product images and colour swatches.",
  "A workshop where photographers learn how to compress their images for the web.",
  "A software landing page with a colorful wallpaper and a download link to a compressed ZIP file.",
  "Landing page for my agency with a cropped team photo.",
  "A case study about converting a PDF to HTML.",
  "Eine Seite für einen Malerbetrieb. Zeig Fotos und biete eine Farbauswahl.",
  "I want a gallery of monochrome images with their RGB values underneath.",
  "A gallery that lets people select prints and upload files in color.",
  "Create an internal dashboard that shows how many PDFs were compressed.",
  "A store for calculators. Show three products.",
  "Produktseite für einen alten Taschenrechner mit Preisen und Mengenrabatt.",
  "A promotion for our coffee shop. Make typography look compressed over a photo.",
  "Product landing page for a chair with colour swatches and close-up photographs.",
  "Eine Seite für eine Töpferin, die Farben aus Bildern der Natur übernimmt.",
  "An art studio. Copy the colors from the reference image.",
  "Baue eine Website für eine Eisdiele mit den Farben aus dem Foto.",
  "Mach mir ein Portfolio für einen Farbberater mit Fotos von vorher und nachher.",
  "Ein Online-Shop für Kameras. Ein Farbfoto vom Gehäuse, das in mehreren Farben erhältlich ist.",
  "A page to sell our printed colour swatches with photos.",
  "A web page for compressed air systems with photos of the equipment.",
  "I need a photo editor product page with before-and-after images. No upload or color sampling.",
  "Ein Jahresrückblick mit Bildern und zusammengefügten Videos.",
  "A portfolio of cropped film stills."
]
const roles=new Set(['sample-photo','file-tool','calculator'])
for(const [title,kind,role] of prompts){
  const result=fromRequest(title,{noImagegen:true})
  assert.equal(result.kind,kind,title)
  if(role)assert.equal(result.context,role,title)
  if(roles.has(role)){
    assert.equal(result.basis,'action',title)
    assert.deepEqual(result.candidates.map(c=>c.code),role==='sample-photo'?['R020']:[])
    assert.equal(result.direction.kind,kind)
    assert.ok(result.materials)
  }
}
for(const label of controls)assert(!roles.has(fromRequest(label).context),label)
for(const kind of ['place','product','portfolio','site','software','dashboard']){
  const plan=fromRequest(prompts[0][0],{kind})
  assert.equal(plan.kind,kind)
  assert.equal(plan.context==='sample-photo',['software','dashboard'].includes(kind))
}
const src=name=>readFileSync(new URL('./fixtures/briefs/fresh/'+name,import.meta.url),'utf8')
assert.equal(src('request.txt').trim(),prompts[0][0])
const plan=studiesFor('dashboard',JSON.parse(src('brief.json')))
assert.deepEqual(plan.board,['R020'])
assert.equal(plan.sections.filter(s=>s.study).length,1)
console.log('ok - 50 short requests, 25 related briefs that should stay out of tool mode, six explicit kinds, one picker for the working photo brief')
