// Private offline evidence. No embedded scripts, untrusted links or remote font requests.
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k])
const tags=items=>items.map(code=>'<b>'+esc(code)+'</b>').join(' ')
function section(title,contents,note=''){
 return '<section><h2>'+esc(title)+'</h2>'+(note?'<p>'+esc(note)+'</p>':'')+contents+'</section>'
}
function image(file,caption){
 if(!/^(?:end|arrival)-\d+\.jpg$/.test(file))throw Error('Unexpected image name')
 return '<figure><figcaption>'+esc(caption)+'</figcaption><a href="'+file+'"><img loading="lazy" src="'+file+'" alt="'+esc(caption)+'"></a></figure>'
}
function issueList(lines){
 return lines.length?'<ul>'+lines.map(({section,text,where})=>
  '<li><span>'+esc(section)+'<small>'+esc(where.join(' · '))+'</small></span><span>'+esc(text)+'</span></li>').join('')+'</ul>':''
}
const css=`
*{box-sizing:border-box}html{background:#f5f5f1;color:#202526;font:16px/1.49 system-ui,sans-serif}
body{margin:0 auto;width:min(1140px,91vw);padding:4vw 0 7rem;overflow-wrap:anywhere}
header{margin-bottom:3rem;padding-bottom:1.75rem;border-bottom:3px solid}
h1,h2,h3,p,ul,figure{margin:0}
h1{font-size:clamp(2.4rem,5vw,4.55rem);font-weight:550;letter-spacing:-.05em;line-height:1.1;margin:.4rem 0 1.15rem}
h2{font-size:clamp(1.45rem,3vw,2.1rem);letter-spacing:-.04em;line-height:1.24;font-weight:580}
h3{font-size:1.08rem;font-weight:630;line-height:1.3}
p{max-width:76ch;margin-top:.7em}
header p{font-size:1.08rem;color:inherit}
header>div{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
a{color:inherit;text-underline-offset:.2em}
a:focus-visible,summary:focus-visible{outline:3px solid #006858;outline-offset:3px}
section{margin-top:3rem}
section>p,small,figcaption,.quiet{color:#4d5a5a}
strong{font-weight:660}
b{font-variant-numeric:tabular-nums;font-weight:600;color:#005947}
ul,details,.columns,.photos,.matches{margin-top:1.35rem}
ul{list-style:none;padding:0}
li,.match{display:grid;grid-template-columns:29% 1fr;gap:1rem;border-top:1px solid #c1c8c3;padding:.79rem 0;align-items:baseline}
li span:first-child,.match span:first-child{font-weight:600}
small{display:block;font-size:.88rem;font-weight:400;margin-top:.13rem}
.warn{color:#9e3717}
details{border-block:1px solid #c1c8c3}
details+details{border-top:0;margin-top:0}
summary{cursor:pointer;padding:1rem 0;font-weight:600}
details ul{margin:0}
.match{grid-template-columns:minmax(0,1.3fr) repeat(4,minmax(0,1fr));font-size:.91rem;gap:.45rem}
@media(min-width:851px){.match.paired>span:first-child{grid-row:span 2}}
.match strong,.match small{font-size:.82rem}
.match small{line-height:1.35}
.match .observed strong{color:#005947}
.columns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2rem}
.columns article{border-top:1px solid #aeb8b3;padding-top:.82rem}
.photos{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.15rem}
.photos.end{grid-template-columns:1.85fr .65fr .59fr}
img{display:block;width:100%;height:auto;background:#edece8}
figcaption{font-size:.92rem;margin-bottom:.6em}
figure a{display:block}
footer{margin-top:3rem;padding-top:1rem;border-top:1px solid;max-width:75ch;color:#495552}
@media(max-width:850px){
 .match{grid-template-columns:1fr 1fr}
 .match>span:first-child{grid-column:1/-1}
 .columns{gap:1rem}
 .photos,.photos.end{grid-template-columns:repeat(2,minmax(0,1fr))}
 .photos.end figure:first-child{grid-column:1/-1}
}
@media(max-width:610px){
 body{padding-top:2rem;font-size:.96rem}
 li{grid-template-columns:1fr;gap:.38rem}
 .columns,.photos:first-of-type:not(.end){grid-template-columns:1fr}
 .photos.end{gap:.65rem}
}
@media print{body{width:100%;padding:0}figure,article,.match,li{break-inside:avoid}h2{break-after:avoid}}
`
function studyRow(s){
 const label={visible:'Visible',absent:'Not seen',change:'Change',check:'Inspect'}
 return '<div class="match'+(s.counts.length===8?' paired':'')+'"><span>'+esc(s.code)+' '+esc(s.name)+'<small>'+esc([s.expected?'Kept':'',s.site].filter(Boolean).join(' · '))+'</small></span>'+
 s.counts.map(v=>'<span class="'+(v.visible?'observed':s.expected&&!v.reduced?'warn':'quiet')+'"><strong>'+esc(v.width)+' × '+esc(v.height)+' · '+(v.reduced?'reduced':'motion')+'</strong><br>'+esc(label[v.state])+'<small>'+esc(v.chapters.join(', '))+'</small></span>').join('')+'</div>'
}
function scrollView(v){
 return '<details><summary>'+esc(v.width)+' × '+esc(v.height)+' · '+(v.reduced?'Reduced motion':'Motion')+' · '+v.sections.length+' sections</summary><ul>'+v.sections.map(s=>
 '<li><span>'+esc(s.number)+'&ensp;'+esc(s.name)+'</span><span>'+(tags([...s.parts,...s.texts])||'No visible marker')+
 '<small>'+esc(s.headings.map(h=>h.title+' ('+h.lines+(h.lines===1?' line':' lines')+')').join(' · '))+'</small></span></li>'
 ).join('')+'</ul></details>'
}
export function pageFor(data){
 const {url,problems,notes,arrival,depth,visits,studies,findings,focused}=data
 const title=focused?'Workspace review':'Page review'
 const summary=v=>{
  if(!focused)return esc(v.count)+' sections · '+esc(v.screens)+' screens</p><p>'+(v.ending.present?esc(v.ending.uniqueLinks)+' footer destinations · '+esc(v.ending.actions)+' actions':'No separate page footer detected')
  const panels=v.sections.filter(x=>x.parallelTo).length
  return esc(v.count)+(v.count===1?' area':' areas')+(panels?' · side by side':'')+(v.tables||[]).map((t,i)=>'</p><p>Table '+(i+1)+' · '+esc(t.rows)+' rendered rows · '+esc(t.columns)+' columns'+(t.scroll?' · scrolls horizontally':'')).join('')
 }
 const rows=depth.map(v=>'<article><h3>'+esc(v.width)+' × '+esc(v.height)+'</h3><p>'+summary(v)+'</p></article>').join('')
 const lead='<header><div><strong>Taste V3</strong><span>Private browser review</span></div><h1>'+title+'</h1><p>'+esc(url)+'</p><p>'+problems+' '+(problems===1?'problem':'problems')+' · '+notes+' '+(notes===1?'note':'notes')+' · <a href="report.json">Measurements</a></p></header>'
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src \'self\' data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+title+' · Taste</title><style>'+css+'</style></head><body>'+
 lead+'<main>'+
 (data.outcomes?section('Visitor results','<p>Ranking checks · '+esc(data.outcomes.ranks)+' &nbsp; Destination checks · '+esc(data.outcomes.effects)+' &nbsp; Contradictions · '+esc(data.outcomes.failed)+'</p>','Based on the supplied test observations. The visit itself performs no transaction.'):'')+
 (problems?section('Problems',issueList(findings.filter(v=>v.level==='problem'))):'')+
 (notes?section('Worth a look','<details'+(notes<5?' open':'')+'><summary>Review '+notes+(notes===1?' observation':' observations')+'</summary>'+issueList(findings.filter(v=>v.level==='note'))+'</details>','Check the actual page before changing a deliberate design decision.'):'')+
 section('First paint','<div class="photos">'+arrival.map(v=>image(v.image,v.width+'px · first contentful paint at '+v.fcp+' ms')).join('')+'</div>',focused?'Look for layout shifts as records and controls appear. Check when the first useful action becomes available.':'Open each sheet at full size. Check when the offer and the main action become readable. Timing reflects this machine during this visit.')+
 section(focused?'Workspace structure':'Page structure','<div class="columns">'+rows+'</div>',focused?'Counts describe the rendered view. Check filters, selection scope and the last column beside any open detail pane.':'')+
 (studies.length?section('Visible components and text','<div class="matches">'+studies.map(studyRow).join('')+'</div>','Rows match the page’s markers and any saved study list. Change means that the observer detected a difference on two or more samples. Test interaction-only and static designs directly.'):'')+
 section('Reading order',visits.map(scrollView).join(''),'Inspect the actual headings on each screen. Open a row to compare the sections.')+
 section('Last screen','<div class="photos end">'+depth.map(v=>image(v.lastImage,v.width+'px · reduced motion')).join('')+'</div>',focused?'Check the last visible row or action with the keyboard open. Verify the return path after closing a record.':'Check the next useful action, overlapping controls and how the brand signs off.')+
 '</main><footer>These browser checks do not submit forms or test the visitor’s goal. Verify an actual choice on a phone, the result, the way back and keyboard access. Keep the report and its screenshots private.</footer></body></html>\n'
}
