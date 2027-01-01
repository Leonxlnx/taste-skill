const lang=new URL(location.href).searchParams.get('lang')||navigator.language
const de=/^de(?:-|$)/i.test(lang)
export const language=de?'de':'en'
const pack={
  collection:['Collection','Sammlung'],selection:['Selection','Auswahl'],showAll:['Full collection','Alle Vorlagen'],sources:['Sources','Quellen'],saved:['Saved','Gemerkt'],save:['Save','Merken'],remove:['Unsave','Entfernen'],
  results:['Templates','Vorlagen'],matches:['matches','Treffer'],one:['match','Treffer'],list:['Save list','Liste laden'],restart:['Replay','Neustart'],
  search:['Search by name, brand or code','Name, Marke oder Kürzel suchen'],searchref:['Website or code','Website oder Kürzel'],
  componentOne:['component','Komponente'],textOne:['text effect','Texteffekt'],layoutOne:['layout','Layout'],all:['All','Alle'],picks:['Highlights','Favoriten'],component:['Components','Komponenten'],layout:['Layouts','Layouts'],text:['Text effects','Texteffekte'],
  clear:['Clear filters','Zurücksetzen'],allgroups:['All categories','Alle Kategorien'],providers:['All sources','Alle Quellen'],official:['Official site','Website'],
  browse:['Browse all','Alle anzeigen'],more:['Show more','Mehr anzeigen'],top:['Back to top','Zum Anfang'],copy:['Copy link','Link kopieren'],
  download:['Download ZIP','ZIP laden'],fit:['Fit','Passend'],from:['Reference','Original'],files:['Use this template','Vorlage nutzen'],
  format:['React, TypeScript, HTML and a guide.','React, TypeScript, HTML und Anleitung.'],command:['Copy CLI command','CLI-Befehl kopieren'],
  phone:['Phone','Mobil'],wide:['Desktop','Desktop'],prev:['Previous','Zurück'],next:['Next','Weiter'],close:['Close','Schließen'],
  preview:['Preview','Vorschau'],loading:['Loading…','Lädt …'],error:['Could not open this preview. Try again.','Vorschau nicht verfügbar. Versuch es erneut.'],
  failure:['Start the local server with node scripts/browse.mjs.','Starte den lokalen Server mit node scripts/browse.mjs.'],
  empty:['No matches','Keine Treffer'],tip:['Try a shorter query or clear the filters.','Kürze die Suche oder lösche die Filter.'],
  nosaved:['Nothing saved yet','Noch nichts gemerkt'],bookmark:['Use the bookmark next to a name to save a template here.','Mit dem Lesezeichen am Namen kannst du hier Vorlagen sammeln.'],
  copied:['Copied','Kopiert'],failed:['Copy failed','Kopieren fehlgeschlagen'],added:['Saved','Gemerkt'],removed:['Removed','Entfernt'],temporary:['This tab only','Nur in diesem Tab'],
  record:['Recording','Aufzeichnung'],websites:['websites','Websites'],studies:['templates','Vorlagen'],count:['of','von'],source:['Source','Quelle'],
  groups:['Categories','Kategorien'],scripts:['Run from the skill folder','Im Skill-Ordner ausführen'],
  identity:['Logos & icons','Logos & Icons'],gallery:['Galleries','Galerien'],field:['Backgrounds','Hintergründe'],flow:['Diagrams','Diagramme'],
  figures:['Data','Zahlen'],product:['Products','Produkte'],screen:['Interfaces','Interfaces'],map:['Maps','Karten'],photo:['Photography','Fotografie'],
  objects:['Objects','Objekte'],pointer:['Pointer','Mausbewegung'],reveal:['Transitions','Übergänge'],words:['Typography','Typografie'],social:['People & quotes','Zitate & Personen'],sound:['Audio','Audio'],
  Entry:['On entry','Einstieg'],Scroll:['Scroll','Scrollen'],Pointer:['Pointer','Mausbewegung'],Change:['On change','Wechsel'],Loop:['Loop','Schleife'],Sequence:['Sequence','Sequenz'],
}
export const t=key=>pack[key]?.[de?1:0]||key
export function translate(){
  document.documentElement.lang=language
  document.title=t('collection')+' · Taste Skill'
  for(const el of document.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t)
  for(const [id,key] of Object.entries({prev:'prev',next:'next','close-ref':'close',download:'download',copy:'copy',exit:'collection',replay:'restart',group:'groups',filter:'source',results:'results'})){
    const el=document.getElementById(id)
    el.setAttribute('aria-label',t(key))
    if(el.tagName==='BUTTON')el.title=t(key)
  }
  for(const [id,key] of [['query','search'],['ref-query','searchref']]){
    const el=document.getElementById(id)
    el.placeholder=t(key)
    el.setAttribute('aria-label',t(key))
  }
  for(const el of document.querySelectorAll('[data-view]'))el.title=t(el.dataset.view)
}
