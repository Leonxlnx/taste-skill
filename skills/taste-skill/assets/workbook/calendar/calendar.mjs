// Timed events only. Give the same occurrence the same globally unique ID
// each time. Render the venue clock and generate the file from one instant.
const validLabel=s=>typeof s==='string'&&s.trim().length>0
function instant(value){
  if(!Number.isSafeInteger(value)||value%1000!==0||value<-62135596800000||value>253402300799000)
    throw Error('Use whole-second UTC timestamps in milliseconds.')
  return value
}
function zoneName(zone){
  if(!validLabel(zone))throw Error('Provide the venue time zone.')
  return zone
}
const pattern=/^(\d{4})-(\d\d)-(\d\d)T([01]\d|2[0-3]):([0-5]\d)$/
export function venueClock(zone){
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zoneName(zone),calendar:'gregory',
    numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
  function local(ms){
    const t=Object.fromEntries(fmt.formatToParts(ms).map(v=>[v.type,v.value]))
    return t.year.padStart(4,'0')+'-'+t.month+'-'+t.day+'T'+t.hour+':'+t.minute+':'+t.second
  }
  return (wall,choice='reject')=>{
    if(typeof wall!=='string'||!pattern.test(wall)||!['reject','earlier','later'].includes(choice))
      throw Error('Supply YYYY-MM-DDTHH:mm and a valid overlap policy.')
    const iso=wall+':00'
    const base=instant(Date.parse(iso+'Z'))
    if(new Date(base).toISOString().slice(0,19)!==iso)throw Error('Invalid calendar date.')
    // Sample the venue clock on both sides of any change in offset, then
    // verify the candidates by reading them back in the requested zone.
    const options=new Set()
    for(const hours of [-36,-12,0,12,36]){
      const sample=base+hours*3600000
      const offset=Date.parse(local(sample)+'Z')-sample
      const ms=base-offset
      if(Number.isFinite(ms)&&local(ms)===iso)options.add(ms)
    }
    if(!options.size)throw Error('This wall time does not exist in the venue time zone.')
    if(options.size>1&&choice==='reject')throw Error('Ambiguous wall time. Supply the earlier or later occurrence.')
    return instant(choice==='later'?Math.max(...options):Math.min(...options))
  }
}

function checked(events){
  if(!Array.isArray(events)||!events.length)throw Error('Supply a nonempty event list.')
  const ids=new Set()
  return Array.from(events,event=>{
    if(!event||!validLabel(event.uid)||event.uid.trim()!==event.uid||/[\p{C}\s]/u.test(event.uid)||ids.has(event.uid))
      throw Error('Supply a distinct, stable occurrence UID without spaces.')
    const {uid,title,location,description='',start,end}=event
    if(!validLabel(title)||!validLabel(location)||typeof description!=='string')
      throw Error('Include the title and venue in each event.')
    for(const field of [title,location,description])text(field)
    if(instant(end)<=instant(start))throw Error('An event must end after it starts.')
    ids.add(uid)
    return {uid,title,location,description,start,end}
  })
}
const text=s=>{
  if(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\p{Cs}]/u.test(s))
    throw Error('Remove invalid calendar text characters.')
  return s.replace(/[\\,;]/g,'\\$&').replace(/\r\n|[\n\r]/g,'\\n')
}
const utc=ms=>new Date(instant(ms)).toISOString().slice(0,19).replace(/[-:]/g,'')+'Z'
// Fold after escaping, counting UTF-8 bytes including the continuation space.
function fold(line){
  let bytes=0,output=''
  for(const char of line){
    const n=char.codePointAt(0)
    const length=n<128?1:n<2048?2:n<65536?3:4
    if(bytes+length>75){output+='\r\n ';bytes=1}
    output+=char
    bytes+=length
  }
  return output
}
export function calendar(events,stamp=Math.floor(Date.now()/1000)*1000){
  const created=utc(stamp)
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Taste//Calendar export 1.0//EN']
  for(const e of checked(events)){
    lines.push('BEGIN:VEVENT','UID:'+text(e.uid),'DTSTAMP:'+created,
      'DTSTART:'+utc(e.start),'DTEND:'+utc(e.end),
      'SUMMARY:'+text(e.title),'LOCATION:'+text(e.location))
    if(e.description)lines.push('DESCRIPTION:'+text(e.description))
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR','')
  return lines.map(fold).join('\r\n')
}
export function calendarFile(events,stamp){
  return new Blob([calendar(events,stamp)],{type:'text/calendar;charset=utf-8'})
}

// Optional picker for a small published schedule. Hold a real .ics link
// so touch, keyboard and context-menu actions all use the same event.
const mounted=new WeakMap()
let sequence=0
export function mount(root,options){
  const {events,timeZone,locale='en',selected,heading,downloadLabel='Download calendar file',onSelect,ready}=options
  if(!validLabel(heading)||!validLabel(downloadLabel))throw Error('Label both the picker and its download.')
  const records=checked(events).sort((a,b)=>a.start-b.start)
  const byId=new Map(records.map(row=>[row.uid,row]))
  const initial=selected===undefined?records[0].uid:selected
  if(!byId.has(initial))throw Error('Unknown occurrence ID.')
  const date=new Intl.DateTimeFormat(locale,{timeZone:zoneName(timeZone),weekday:'short',day:'numeric',month:'short',year:'numeric'})
  const time=new Intl.DateTimeFormat(locale,{timeZone,hour:'2-digit',minute:'2-digit',timeZoneName:'short'})
  const formatRange=e=>date.format(e.start)+' · '+time.format(e.start)+' – '+
    (date.format(e.start)===date.format(e.end)?'':date.format(e.end)+' · ')+time.format(e.end)
  mounted.get(root)?.()
  const doc=root.ownerDocument
  function add(parent,tag,cls,content){
    const el=doc.createElement(tag)
    if(cls)el.className='wb-ics-'+cls
    if(content!==undefined)el.textContent=content
    parent.append(el)
    return el
  }
  const field=add(root,'fieldset','group')
  add(field,'legend','title',heading)
  const list=add(field,'div','list')
  const rows=new Map()
  const name='wb-ics-'+(++sequence)
  for(const item of records){
    const row=add(list,'label','choice')
    const radio=add(row,'input','radio')
    radio.type='radio'
    radio.name=name
    radio.value=item.uid
    const copy=add(row,'span','copy')
    add(copy,'strong','film',item.title)
    add(copy,'span','venue',item.location)
    const span=add(row,'time','time',formatRange(item))
    span.dateTime=new Date(item.start).toISOString()
    radio.addEventListener('change',()=>{if(radio.checked)select(item.uid)})
    rows.set(item.uid,radio)
  }
  const footer=add(field,'div','action')
  const info=add(footer,'div','summary')
  info.setAttribute('role','status')
  const download=add(footer,'a','download',downloadLabel)
  download.download='event.ics'
  let active,url,disposed=false
  function select(uid,notify=true){
    if(disposed)return
    if(!byId.has(uid))throw Error('Unknown occurrence ID.')
    if(active?.uid===uid)return
    const next=byId.get(uid)
    const target=URL.createObjectURL(calendarFile([next]))
    if(url)URL.revokeObjectURL(url)
    active=next
    url=target
    rows.get(uid).checked=true
    info.textContent=active.title+' · '+formatRange(active)+' · '+active.location
    download.href=url
    if(notify)onSelect?.({...active})
  }
  function dispose(){
    if(disposed)return
    disposed=true
    if(url)URL.revokeObjectURL(url)
    field.remove()
    mounted.delete(root)
  }
  mounted.set(root,dispose)
  try {
    select(initial,false)
    ready?.({current:()=>({...active}),select:uid=>select(uid)})
  }catch(error){dispose();throw error}
  return dispose
}
