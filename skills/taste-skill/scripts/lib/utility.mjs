// Input and output have to belong to the same visitor task. A photo and
// an adjective about colour do not by themselves imply a picker. Receive
// normalized, negation-filtered words; never return any part of the text.
const photo=/\b(?:photos?|photographs?|images?|pictures?|screenshots?|pixels?|fotos?|fotografien?|bildern?|bild|bilddatei\w*|abbildung\w*|bildfarben\w*)\b/
const colour=/\b(?:colou?rs?|swatches|palettes?|hex|rgb|(?:haupt|bild|pixel)?farben?|farbton\w*|farbwert\w*|farbpalett\w*|farbpipett\w*|farbmesser)\b/
const pick=/\b(?:extract(?:or|s|ed|ing|ion)?|sampl(?:e|ing|er)|picks?|picker|pipette|eyedropper|auslesen|ausliest|extrahier\w*|extraktor|farbmesser|farbpalettengenerator|farbpipette\w*)\b/
const direct=/\b(?:from|aus) (?:\w+ ){0,3}(?:photographs?|photos?|fotos?|images?|pictures?|bildern?)\b/
const read=/\b(?:mess\w*|misst|entnehm\w*|bestimm\w*|zieh\w*|holt|holen|generier\w*|erkenn\w*|detect\w*|identify|ausgeb\w*|kopier\w*|berechn\w*)\b/
const file=/\b(?:files?|datei\w*|dokument\w*|documents?|pdfs?|csv|pngs?|jpe?gs?|json|html|xml|svg|tiff|gifs?|webp|videos?|mp[34]|wav|audio|pictures?)\b/
const edit=/\b(?:compress(?:es|ion|or|ing)?|crop(?:s|per|ping)?|resiz(?:e|er|es|ing)|merg(?:e|er|es|ing)|convert(?:s|er|ing)?|transcod(?:e|er|es|ing)|remov\w* backgrounds?|komprimier\w*|verkleiner\w*|kleiner (?:mach\w*|rechn\w*)|zuschneid\w*|umwande\w*|umwandl\w*|zusammenfug\w*|konvertier\w*|hintergrund entfern\w*|freistellen)\b/
const tool=/\b(?:online tool|web ?tool|utility|tool|werkzeug|anwendung|web ?app|applikation|dienst)\b/
const formula=/\b(?:calculator|unit converter|einheiten(?:um)?rechner|\w+(?:rechner|kalkulator))\b/
const promo=/\b(?:landing ?page|product page|sales page|promote|introduce|showcase|marketing|pricing|saas|launch page|app store|download our app|bewerben|vermarkten|vorstellen|produktseite|preisseite|verkaufsseite)\b/

export const samplesPhoto=s=>photo.test(s)&&colour.test(s)&&(
  pick.test(s)||
  /\b(?:turn|convert|make)\b.*\binto (?:a )?(?:colou?r )?(?:swatches|palette)\b/.test(s)||
  /\b(?:photo|image|picture) (?:colou?r )?palette (?:app|tool)\b/.test(s)||
  read.test(s)&&(direct.test(s)||tool.test(s)||/\b(?:hochlad\w*|uploads?|messpunkt\w*|farbwert\w*|hauptfarben?)\b/.test(s))||
  direct.test(s)&&tool.test(s)
)
function task(s){
  if(samplesPhoto(s))return 'sample-photo'
  if(((file.test(s)||photo.test(s))&&edit.test(s))||
    /\b(?:drop|upload)\b.*\bcompressed (?:images|files|photos)\b/.test(s)||
    /\b(?:bild|foto|datei|video|audio|pdf|daten)(?:umwandler|konverter|kompressor|verkleinerer)\b/.test(s))return 'file-tool'
  if(formula.test(s)||/\b(?:calculate how (?:many|much|long)|berechne\w* wie (?:viele?|lange?))\b/.test(s))return 'calculator'
}

export function toolWorkflow(s,requested){
  if(requested&&!['software','dashboard'].includes(requested))return
  // Other sites can describe the same tool. Preserve the outer task when
  // somebody teaches, sells or reports on an operation.
  if(/\b(?:portfolios?|showreel|arbeitsproben|werkauswahl|fotomappe|designstudio|case stud(?:y|ies)|shop|onlineshop|webshop|storefront|magazin|magazine|blog|tutorial|essay|article|artikel|museum|courses?|kurse?|workshops?|seminar\w*|learn how|how many \w+ were|how many \w+ have been|preisen|mengenrabatt)\b/.test(s))return
  if(/\b(?:online )?store for\b/.test(s))return
  const route=task(s)
  if(!route)return
  const kind=requested||(promo.test(s)?'software':'dashboard')
  const focus=kind==='dashboard'?'repeat':route==='sample-photo'?'canvas':route==='file-tool'?'before-after':'first-result'
  return {kind,basis:'action',topic:{kind,route,focus}}
}
