// Fixed local libraries. This is also the allowlist for layout filenames.
// keep = evidenced by the role, even when the goal uses a different verb.
// pieces = at least one of these areas must survive fitting to the materials.
export const sections = {
  testimonial:{"title":"Customer reviews","material":"type","keep":"l","pieces":"ilmd","tip":"Keep an attributed observation beside the work it describes. Leave out endorsements you cannot verify.","terms":"Kundenstimmen Bewertungen testimonials"},
  integration:{"title":"Integrations","material":"type","keep":"l","pieces":"ildm","tip":"Show what a connected tool sends and where it appears. Only show products the service supports.","terms":"Schnittstellen connectors services apps"},
  compare:{"title":"Comparison","material":"type","keep":"lt","pieces":"tldmi","tip":"Use one scale and the same example on both sides. Let people compare the deciding difference on a phone.","terms":"Vergleich alternatives before after versus"},
  demo:{"title":"Product demo","material":"main","keep":"cfl","pieces":"mdltif","tip":"Start with a working example. Let the visitor act on it, see the result and reset the example.","terms":"Produktdemo API sandbox playground interactive"},
  usecase:{"title":"Use cases","material":"main","keep":"l","pieces":"ildm","tip":"Show the task before asking for a role. Keep a shared input when a different task changes the result.","terms":"Anwendungsfälle Branchen solutions by role"},
  story:{"title":"About and origin","material":"main","keep":"","pieces":"mil","tip":"Use a real decision or a piece of archive material to explain what the brand does today.","terms":"Über uns brand company founding Geschichte"},
  casework:{"title":"Case studies","material":"all","keep":"l","pieces":"mldit","tip":"Show the work at reading size and follow one important decision to its outcome.","terms":"Fallstudien client projects portfolio"},
  metrics:{"title":"Results and metrics","material":"type","keep":"trl","pieces":"trdl","tip":"Keep the unit, reference and time period with the number. Preserve the same scale between readings.","terms":"Kennzahlen Zahlen statistics benchmarks impact"},
  customers:{"title":"Clients and recognition","material":"type","keep":"l","pieces":"lmi","tip":"Use verified marks or text credits. Distinguish paying clients from integrations or press coverage.","terms":"Referenzen Presse logos awards partners"},
  contact:{"title":"Contact","material":"type","keep":"al","pieces":"fail","tip":"Show who receives the inquiry and any alternatives. Keep a direct route for simple questions.","terms":"Kontakt Anfrage form inquiry channels"},
  resource:{"title":"Articles and docs","material":"type","keep":"la","pieces":"litm","tip":"Make the titles useful to scan and keep the path back to the same entry.","terms":"Artikel Anleitung blog resources documentation news guides"},
  service:{"title":"Services","material":"main","keep":"l","pieces":"lmit","tip":"Help people judge scope and fit. Show what they receive before asking them to inquire.","terms":"Leistungen capabilities offerings scope"},
  collection:{"title":"Product catalog","material":"all","keep":"l","pieces":"mldti","tip":"Use a consistent scale so buyers can spot real differences. Preserve the selection and browsing position.","terms":"Katalog Produktübersicht ecommerce shopping listing"},
  configurator:{"title":"Product options","material":"main","keep":"c","pieces":"mdlif","tip":"Keep the changed product, availability and total in view when an option changes.","terms":"Konfiguration variants product detail personalization"},
  event:{"title":"Program and tickets","material":"type","keep":"ltar","pieces":"tlidr","tip":"Show date, place and price before selection. Keep the chosen event visible through the next action.","terms":"Veranstaltungen Programm tickets concerts lineup schedule"},
  trust:{"title":"Trust and controls","material":"type","keep":"l","pieces":"ildmt","tip":"Make each assurance specific. Link to evidence for its exact scope and make available controls easy to reach.","terms":"Sicherheit Datenschutz security privacy compliance"},
  newsletter:{"title":"Newsletter","material":"type","keep":"af","pieces":"fi","tip":"Show the actual publication, cadence and sign-up terms together. Preserve the address on error.","terms":"Abonnement email subscribe mailing list"},
  careers:{"title":"Open roles","material":"type","keep":"la","pieces":"litm","tip":"Keep location, commitment and the work itself comparable before opening a specific role.","terms":"Karriere Stellen jobs hiring internships vacancies"},
  roadmap:{"title":"Updates and roadmap","material":"type","keep":"l","pieces":"ltdmi","tip":"Separate available changes from planned work. Keep dates and version requirements with the affected item.","terms":"Änderungen releases changelog updates milestones"},
  booking:{"title":"Availability and booking","material":"type","keep":"crt","pieces":"ftldri","tip":"Show availability and constraints before confirmation. Keep date, party and total together.","terms":"Verfügbarkeit Buchung dates appointments reservations"},
}
export const sectionNames = Object.keys(sections)
export const section = name => Object.hasOwn(sections,name) ? sections[name] : null
