import { words } from '../../assets/collection/search.mjs'
import { intent } from '../direct.mjs'

// Public, normalised words in. Only the name of a local pattern comes out.
// The presence of data, a shop or a studio alone does not imply a work surface.
const wrapper=/\b(?:marketing (?:site|page)|landing ?page|product page|sales page|launch page|promo\w* (?:site|page)|case stud(?:y|ies)|portfolio\w*|public website|blog|article|article about|tutorial|pricing page|produktseite|verkaufsseite|vermarkten|bewerben|vorstellen|vorstellung|werbeseite|webseite fur unsere app|showreel|arbeitsproben|magazin|aufsatz)\b/
const screen=/\b(?:web ?app|internal|dashboard\w*|intern\w*|back ?office|admin\w*|crm|tool|console|workspace|workbench|screen|interface|table|view|queue|inbox|panel|portal|dispatch\w*|production team|oberflache|maske|ansicht|konsole|arbeitsbereich|bearbeitung|prufseite|ubersicht|tabelle\w*|verwaltung\w*|disposition|werkzeug|freigabe\w*|reports?|auswertung\w*|analys\w*|analytics)\b/
const records=/\b(?:orders?|support tickets?|tickets?|issues?|shipments?|deliveries|invoices?|requests?|incidents?|leads?|partners?|accounts?|claims?|rows?|work orders?|bookings?|applicants?|contacts?|customers?|assets?|tasks?|cases?|packages?|inventory|warehouse|auftrage\w*|auftrag|bestellung\w*|pakete\w*|sendung\w*|lieferung\w*|rechnungen|anfragen|einsatze|eintrage|vorgange|kunden\w*|zeilen\w*|lagerbestand\w*|antrage|buchung\w*|aufgaben|falle|kontakte|storungen|retouren|datensatze\w*)\b/
const manage=/\b(?:assig\w*|reassign\w*|bulk|batch|hand ?off|dispatch\w*|triag\w*|redistribute|resolve|reconcile|process|mark (?:as|all|several)|change (?:the |their )?(?:owner|status)|select (?:all|several|multiple)|zustandig\w*|verteilen|ubergeb\w*|ubergab\w*|zuweis\w*|zuordn\w*|zuteil\w*|sammel\w*|stapel\w*|bearbeit\w*|auswahl|abarbeit\w*|abgleich\w*|mehrfach\w*|markier\w*|umplanen)\b/i
const inspect=/\b(?:sort\w*|filter\w*|query|search\w*|durchsuch\w*|suchen|export\w*|verwalten)\b/
const editorial=/\b(?:proof\w*|screenshots?|bildschirmfotos?|images?|photographs?|artworks?|revisions?|mockups?|layouts?|packaging|designs?|assets?|drafts?|edits|versions?|posters?|stills?|prints?|fotos?|bilder\w*|druck\w*|verpackung\w*|\w*entwurf\w*|korrektur\w*|version\w*|fassung\w*)\b/
const approval=/\b(?:annotat\w*|redlin\w*|feedback|approv\w*|sign off|comment\w*|mark ?up|markup|freig\w*|freizugeb\w*|abnehm\w*|anmerk\w*|komment\w*|anheft\w*|druckfreigabe\w*)\b/
const audience=/\b(?:cohorts?|sessions?|listeners?|viewers?|retention|subscribers?|signups?|customers?|audience|conversion\w*|users?|funnels?|episodes?|visitors?|streams?|kohorte\w*|zuhorer\w*|horer\w*|episoden|leser\w*|besucher\w*|anmeldungen|zuschauer\w*|nutzende|nutzer\w*|abschlussquote\w*|wiedergaben)\b/
const compare=/\b(?:retention|keeps?|drop ?off\w*|churn\w*|cohorts?|conversions?|completion|attrition|returning|conversion rate|funnel\w*|drop ?outs?|ausstieg\w*|abspr\w*|abbrech\w*|abbruc\w*|abbruch\w*|erhalt\w*|zuruckkehr\w*|wiederkehr\w*|bindung|bleib\w*|verweil\w*|abspring\w*|haltequote\w*|kohorte\w*|horerbindung)\b/

// A website can be the document under review. Require location-specific
// feedback before interpreting an otherwise public page request as a tool.
const pageCapture=/\b(?:screenshots?|web ?sites?|web ?pages?|bildschirmfotos?|webseit\w*|\w*oberflach\w*|seitenentwurfe?|seitenansicht\w*)\b/
const pinpoint=/\b(?:annotat\w*|pins?|pinned|mark up|mark (?:an? |the )?(?:area|spot|section)s?|draw (?:a )?(?:box|rectangle)|stellen? markieren|bereiche? markieren|markierungen? (?:setzen|hinzufugen)|anheften|annotier\w*)\b/
export function workspaceTask(text,known=false){
  if(!known&&wrapper.test(text))return
  if(pageCapture.test(text)&&pinpoint.test(text)&&approval.test(text)&&
     !/\b(?:code review|source code|tourist\w*|map|karte|feedback from customers|kundenbewertungen)\b/.test(text))return 'proofing'
  if(!known&&/\b(?:marketing|marketingseite|webseite|website|home ?page)\b/.test(text)&&!screen.test(text))return
  const working=known||screen.test(text)
  if(!/\b(?:source code|code review|the code|git commit|diffs?|pull request)\b/.test(text)&&editorial.test(text)&&approval.test(text)&&(working||/\b(?:compare|review|mark up|vergleich\w*|pruf\w*|druckfreigabe)\b/.test(text)))return 'proofing'
  if(working&&audience.test(text)&&compare.test(text))return 'cohort'
  if(records.test(text)&&(manage.test(text)&&(working||/\b(?:team|assign\w*|bulk|reassign\w*|hand ?off|zuweis\w*|ubergeb\w*|mehre\w*|zustandig\w*)\b/.test(text))||working&&inspect.test(text)))return 'queue'
}

export function operationalRequest(clean,kind) {
  if(kind&&kind!=='dashboard')return
  const route=workspaceTask(clean,kind==='dashboard')
  if(!route)return
  return {kind:'dashboard',basis:'action',topic:{kind:'dashboard',route,focus:workspaces[route].focus}}
}

export const workspaces={
  queue:{
    focus:'scope',
    subject:'A working list with scoped selection',
    instructions:'Start with the rows people must inspect. Align comparable fields on a fixed grid. Keep the identifier and the exception visible together. Place search and filters above the rows. Replace the toolbar in place only when there is a relevant batch action.',
    test:'Filter twice, sort, select across pages and change the filter. Verify every affected ID, the visible count, the downloaded rows and focus after undo. Test a read-only record and a repeated name.'
  },
  cohort:{
    focus:'investigate',
    subject:'A measured trend linked to its records',
    instructions:'Lead with the question the chart answers. Label the unit, observation window and eligible population together. A selected time or row must explain its contribution. Keep a second period or group directly comparable at the same scale.',
    test:'Recompute a point from the linked rows. Check a large group against a small one, a measured zero, a missing sample and an incomplete period. Try the same selection by keyboard.'
  },
  proofing:{
    focus:'review',
    subject:'A versioned canvas and review thread',
    instructions:'Give the work the largest continuous surface. Register revisions at a common scale. Link a numbered point to the matching comment and version. Keep the current decision and the next valid action in view.',
    test:'Switch version, resize, open a comment from each side and return focus. Check that the mark still indicates the same source point. Confirm that approving one version leaves every other version untouched.'
  }
}

export function workspaceFor(brief) {
  if(brief.kind!=='dashboard')return
  const head=[brief.offer,brief.proof,brief.action].map(s=>words(intent(s||''))).join(' ')
  const name=workspaceTask(head,true)||workspaceTask([head,...brief.parts
    .filter(t=>t.role!=='help'&&t.role!=='end').map(t=>words(intent(t.goal)))].join(' '),true)
  if(!name)return
  const index=brief.parts.findIndex(t=>['work','data','ui','photo'].includes(t.source)&&!['help','end'].includes(t.role))
  if(index<0)return
  return {name,index,...workspaces[name]}
}
