import assert from 'node:assert/strict'
import {calendar,calendarFile,venueClock} from '../skills/taste-skill/assets/workbook/calendar/calendar.mjs'
import {recommend} from '../skills/taste-skill/assets/workbook/bindings.mjs'

const inBerlin=venueClock('Europe/Berlin')
const asUTC=(s,choice)=>new Date(inBerlin(s,choice)).toISOString()
assert.equal(asUTC('2027-01-02T00:15'),'2027-01-01T23:15:00.000Z')
assert.equal(asUTC('2027-07-02T00:15'),'2027-07-01T22:15:00.000Z')
assert.throws(()=>inBerlin('2027-03-28T02:05'),/does not exist/)
assert.throws(()=>inBerlin('2027-10-31T02:30'),/Ambiguous/)
assert.equal(asUTC('2027-10-31T02:30','earlier'),'2027-10-31T00:30:00.000Z')
assert.equal(asUTC('2027-10-31T02:30','later'),'2027-10-31T01:30:00.000Z')
assert.equal(asUTC('2028-02-29T23:59'),'2028-02-29T22:59:00.000Z')
assert.throws(()=>inBerlin('2027-02-29T12:15'))
assert.throws(()=>inBerlin('2027-07-31T12:15','both'))
assert.throws(()=>inBerlin('2027-12-31T24:00'))
assert.throws(()=>venueClock('Not/AnArea'))
assert.throws(()=>venueClock(''))
const fixed=venueClock('Asia/Kathmandu')
assert.equal(fixed('2027-06-17T22:15'),Date.UTC(2027,5,17,16,30))
const half=venueClock('Australia/Lord_Howe')
assert.throws(()=>half('2026-10-04T02:05'),/does not exist/)
assert.equal(half('2026-04-05T01:45','later')-half('2026-04-05T01:45','earlier'),1800000)
assert.throws(()=>venueClock('Pacific/Apia')('2011-12-30T12:00'),/does not exist/)

const start=inBerlin('2027-05-01T23:15')
const event={uid:'one@club.example',title:'Nacht, Leinwand; déjà vu: 20\\21',
  location:'Kino, Saal B',description:'Schön.\r\nBEGIN:VEVENT\n新作 🦆'.repeat(12),start,end:start+105*60000}
const other={...event,uid:'two@club.example',start:start+86400000,end:event.end+86400000}
const text=calendar([event,other],0)
const lines=text.split('\r\n')
assert(lines.every(l=>Buffer.byteLength(l,'utf8')<=75&&!l.includes('\n')&&!l.includes('\r')))
assert.equal(lines.filter(l=>l==='BEGIN:VEVENT').length,2)
assert.equal(lines.filter(l=>l==='DTSTAMP:19700101T000000Z').length,2)
assert(lines.includes('DTSTART:20270501T211500Z'))
assert(lines.includes('DTEND:20270501T230000Z'))
assert(lines.includes('SUMMARY:Nacht\\, Leinwand\\; déjà vu: 20\\\\21'))
assert(lines.includes('LOCATION:Kino\\, Saal B'))
assert(text.endsWith('END:VCALENDAR\r\n'))
assert(text.replace(/\r\n /g,'').includes('DESCRIPTION:'+'Schön.\\nBEGIN:VEVENT\\n新作 🦆'.repeat(12)+'\r\n'))
assert(!text.includes('\uFFFD'))
const file=calendarFile([event,other],0)
assert.match(file.type,/^text\/calendar/)
assert.equal(await file.text(),text)
for(const items of [[],[event,event],[{}],[null],new Array(2)])assert.throws(()=>calendar(items))
for(const part of [{uid:'bad id'},{title:' '},{location:''},{description:'\0'},{end:start},
  {title:'\ud801'},{start:start+15},{start:NaN},{end:Infinity},{end:new Date()}])assert.throws(()=>calendar([{...event,...part}]))

const names=goal=>recommend({motion:'normal',parts:[{role:'event',goal}]}).map(x=>x.name)
for(const text of ['Pick a screening and add it to my calendar','Add this event to the calendar.',
  'Choose a film and save its screening to a calendar',
  'Save a calendar file for a selected show','Download the concert as an .ics file',
  'Die Vorstellung im Kalender speichern','Termin als ICS herunterladen']){
  assert.deepEqual(names(text),['calendar'],text)
}
for(const text of ['Show opening times','Do not add this screening to the calendar','Edit the calendar',
  'Pick a date from the calendar','Buy a film poster for a calendar','Add a link to the calendar page.',
  'Open the calendar. Save this poster.','Save a concert photo. View the calendar.']){
  assert(!names(text).includes('calendar'),text)
}
console.log('PASS timed events, two DST policies, fractional offsets, skipped dates, Unicode folding and calendar requests')
