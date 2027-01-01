// node tests/workbook-visitors.mjs
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {recommend} from '../skills/taste-skill/assets/workbook/bindings.mjs'

const examples=[
  ["place","event","data",5,"Choose a screening from the programme and save the show to my calendar","calendar"],
  ["site","event","photo",4,"Vorstellung als ICS herunterladen","calendar"],
  ["place","event","data",4,"Open the details of each concert in the lineup","programme"],
  ["place","event","photo",4,"Im Spielplan einen Film auswählen und die Details öffnen","programme"],
  ["site","event","work",4,"Save gigs and choose concerts for my night","procession"],
  ["place","event","data",4,"Konzerte für meinen persönlichen Spielplan vormerken","procession"],
  ["place","booking","ui",1,"Choose concert seats in a theatre and see the total","seating"],
  ["site","booking","data",1,"Sitzplätze für die Vorstellung im Saal auswählen","seating"],
  ["place","visit","data",6,"Check the transfer from each ferry departure to the connecting train","timetable"],
  ["place","visit","data",4,"Abfahrt der Fähre wählen und den Anschluss zum Zug prüfen","timetable"],
  ["place","booking","ui",1,"Select three nights in a cabin and check the price","reserve"],
  ["site","booking","data",2,"Anreise und Abreise für das Zimmer wählen und den Preis für die Nächte berechnen","reserve"],
  ["place","demo","ui",1,"Locate the constellation on the star map","atlas"],
  ["site","demo","data",2,"Wo finde ich dieses Sternbild auf der Sternkarte?","atlas"],
  ["product","configurator","model",4,"Choose fabric and size to see the price and availability","stock"],
  ["product","configurator","photo",4,"Größe und Stoff auswählen und Bestand prüfen","stock"],
  ["portfolio","collection","work",4,"Open project details from the index and return to the same entry","folio"],
  ["portfolio","gallery","photo",5,"Ein Projekt öffnen und zu den anderen Arbeiten zurückkehren","folio"],
  ["site","story","type",0,"Open any chapter from the contents and resume at the previous reading position","route"],
  ["portfolio","collection","type",0,"Zwischen den Kapiteln wechseln und die Lesestelle beibehalten","route"],
  ["place","event","data",4,"Read the festival lineup"],
  ["site","hero","photo",4,"Browse the festival lineup. Read the concert details."],
  ["place","help","data",3,"Choose concert seats in a theatre"],
  ["place","gallery","photo",4,"Check the seats next to the stage"],
  ["place","event","data",4,"Download the concert poster from the event calendar"],
  ["place","event","data",4,"Download the poster. Show the concert calendar."],
  ["site","event","data",4,"See the programme in print and find the nearest ATM"],
  ["place","visit","data",4,"Check train departures and arrival times on the timetable"],
  ["place","visit","data",4,"Ankunft und Abfahrt der Fähre vergleichen"],
  ["site","visit","photo",2,"Watch the boat leave and meet the connecting train"],
  ["place","booking","data",1,"Read the hotel check in time and nightly rate"],
  ["place","booking","data",1,"Choose an evening table in the hotel dining room"],
  ["site","booking","ui",1,"Book one place on a bus to the cabin at night"],
  ["place","booking","photo",3,"Choose which hotel room to photograph at night"],
  ["place","event","data",4,"Find when the night sky viewing starts"],
  ["product","configurator","data",3,"Compare the small and large material samples"],
  ["product","feature","work",4,"See every available fabric size in the price list"],
  ["product","configurator","ui",4,"Pick the right fabric. The size and price do not change."],
  ["portfolio","gallery","work",4,"See the details of this building in a close up"],
  ["portfolio","gallery","work",4,"Open the studio hours beside a finished project"],
  ["portfolio","collection","work",1,"Open project details from the portfolio"],
  ["portfolio","story","type",0,"Read the contents of the essay before opening the article"],
  ["site","resource","data",4,"Read about the return policy for articles in the index"],
  ["place","booking","data",4,"Do not select concert seats from the seat map"],
  ["site","event","data",4,"Die Veranstaltung ohne Kalender speichern"],
  ["place","end","data",4,"Save a concert to the calendar"],
  ["site","hero","data",5,"Select a screening to add to your calendar","calendar"],
  ["place","event","data",4,"Öffne die Konzertdetails im Programm","programme"],
  ["place","event","data",4,"Open the festival programme to choose a show","programme"],
  ["place","event","data",4,"Open the venue doors after the last concert in the lineup"],
  ["place","event","data",4,"Inspect a poster for the film opening in the festival lineup"],
  ["place","event","data",4,"Choose a festival lineup and save a concert to the calendar","calendar"],
  ["place","booking","data",1,"Wähle zwei Sitzplätze für die Vorstellung","seating"],
  ["place","booking","ui",1,"Check the price of a hotel room for my stay by choosing check-in and check-out dates","reserve"],
  ["site","booking","data",2,"Book a night in a cabin","reserve"],
  ["place","booking","data",2,"Ein Zimmer für eine Nacht buchen","reserve"],
  ["place","booking","ui",1,"Book the late dinner in the hotel room for tonight"],
  ["place","demo","data",3,"Explore constellations on the ceiling of a chapel"],
  ["site","resource","type",0,"Return to a chapter from the index","route"],
  ["portfolio","casework","work",4,"Open a project from a portfolio and get back to the same entry","folio"],
  ["portfolio","gallery","work",5,"Open the case study for each project","folio"],
  ["portfolio","gallery","photo",6,"Öffne jedes Projekt aus der Übersicht","folio"],
  ["portfolio","gallery","photo",6,"Projekte aus der Übersicht öffnen","folio"],
  ["portfolio","collection","work",4,"A project about open source typography"],
  ["portfolio","gallery","photo",6,"Open the photo credits under each project"],
  ["portfolio","gallery","work",6,"Show the details of an open air project"],
  ["product","configurator","data",4,"Compare sizes and check price for the work in this material","stock"],
  ["place","booking","data",1,"Book a three night stay in a cottage","reserve"],
  ["place","booking","data",2,"Choose a hotel stay with a late departure","reserve"],
  ["place","visit","data",4,"Choose a train and compare transfer times","timetable"],
  ["place","event","data",3,"See my favorite artist's name beside festival dates"],
  ["site","resource","data",4,"Read the release notes about how to return an article from the index"],
  ["product","configurator","model",1,"Wähle Stoff und Größe für den Preis","stock"],
  ["place","action","ui",1,"Den Besuch mit dem persönlichen Gesamtpreis im eigenen Kalender behalten","calendar"],
  ["site","event","data",4,"Keep this screening in my calendar","calendar"],
  ["site","event","data",4,"Keep a list of the performances on the printed calendar"],
  ["place","action","ui",1,"Den Besuch mit dem Preis im Marktplan behalten"],
  ["product","configurator","model",4,"Choose four flavours to fill the box","spread"],
  ["place","configurator","photo",6,"Eine Schachtel mit sechs Pralinen füllen","spread"],
  ["product","configurator","photo",6,"Choose a gift box with the company logo"],
  ["product","collection","photo",6,"Four pieces in a box with a printed label"],
  ["place","gallery","photo",6,"Six flavours we pack in a gift box"]
]
const input={offer:'Evening programme',reader:'Visitors',action:'View the details',
  proof:'A printed selection',media:'photo',views:4}
for(const [kind,role,source,views,goal,expected] of examples){
  const opening=role==='hero'
  const brief=readBrief(kind,{...input,...(opening?{proof:goal,media:source,views}:{sections:[[role,goal,source,views]]})})
  const picked=recommend(brief)
  assert.deepEqual(picked.map(t=>[t.name,t.index]),expected?[[expected,opening?0:1]]:[],goal)
  assert.deepEqual(recommend({...brief,motion:'still'}).map(t=>t.name),expected==='calendar'?['calendar']:[],goal)
}

const plans=[
  ['place','Add a screening to the calendar',[
    ['event','Open the screening details in the lineup','data',4],
    ['event','Save a screening to my calendar','data',4]
  ],['programme','calendar']],
  ['place','Choose the next transfer',[
    ['visit','Check the transfer from the ferry departure to the next train','data',5],
    ['booking','Book two nights in the hotel','ui',1]
  ],['timetable','reserve']],
  ['site','Save my lineup',[
    ['event','Pick shows for my personal schedule','work',4],
    ['booking','Choose seats on the concert hall seating plan','ui',1]
  ],['procession','seating']],
  ['portfolio','Open project details',[
    ['gallery','Open the project details and return to the same entry','work',5],
    ['story','Browse chapters and resume at the previous reading position','type',0]
  ],['folio','route']],
  ['product','Choose a cover',[
    ['configurator','Select the fabric and size to check availability','model',3],
    ['configurator','Fill a sampler box with three products','photo',4]
  ],['stock','spread']],
  ['place','Find a constellation',[
    ['demo','Locate a constellation on a star map','ui',1]
  ],['atlas']]
]
const [venue,action,sections]=plans[0]
const chosen=readBrief(venue,{...input,action,sections,motion:'calm'})
assert.deepEqual(recommend(chosen).map(t=>[t.name,t.index]),[['calendar',2]])
assert.deepEqual(recommend(chosen,n=>n!=='calendar').map(t=>t.name),['programme'])
assert.deepEqual(recommend({...chosen,action:'Inspect a programme'}).map(t=>t.name),['programme'])
assert.deepEqual(recommend(readBrief('place',{...input,sections:[...sections,...sections]})).map(t=>t.index),[1,2])
const dir=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'book-visitors-'))
const kit=fileURLToPath(new URL('../skills/taste-skill/',import.meta.url))
const run=(...args)=>execFileSync(process.execPath,[join(kit,'scripts/workbook.mjs'),...args],{cwd:dir,windowsHide:true,encoding:'utf8',timeout:120000})
try{
  for(const [kind,action,sections,expected]of plans){
    writeFileSync(join(dir,'task.json'),JSON.stringify({...input,action,sections}))
    const args=[kind,'task.json','--seed','14']
    const preview=JSON.parse(run(...args,'--json'))
    assert.deepEqual(preview.pieces.map(p=>p.name),expected)
    const result=run(...args).trim().split(/\r?\n/)[0]
    assert.match(result,/^\.taste-skill[\\/]workbook(?:-\d+)?[\\/]plan\.txt$/)
    const folder=join(dir,result,'..')
    const plan=readFileSync(join(folder,'plan.txt'),'utf8')
    for(const name of expected){
      assert(plan.includes(name+'/README.md'))
      const names=[name+'.css',name+'.mjs',name+'.d.mts','README.md']
      assert.deepEqual(readdirSync(join(folder,name)).sort(),names.sort())
      for(const file of names){
        const src=join(kit,'assets/workbook',name,file)
        assert(readFileSync(src).equals(readFileSync(join(folder,name,file))))
      }
    }
  }
}finally{rmSync(dir,{recursive:true,force:true})}
console.log(examples.length+' public-page decisions with and without motion and '+plans.length+' workbook exports OK')
