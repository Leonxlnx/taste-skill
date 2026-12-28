// Whole-block plans sell the next block at its first unit. The same quote
// drives the drawing and the bill. Call this directly from a custom UI.
export function quote(volume, {included = 0, baseCents = 0, blockSize, blockCents}) {
  if (![volume,included,baseCents,blockSize,blockCents].every(v => Number.isSafeInteger(v) && v >= 0) || !blockSize || !blockCents)
    throw new RangeError('Use nonnegative integer units and cents, with positive block size and price.')
  const blocks = Math.ceil(Math.max(0, volume - included) / blockSize)
  const through = included + blocks * blockSize
  const cents = baseCents + blocks * blockCents
  if (![through, cents].every(Number.isSafeInteger))
    throw new RangeError('Quantity or cost exceeds the supported range.')
  return {blocks, cents, through, remaining:through - volume}
}

// A different presentation for whole blocks. No sample tiers or member
// charges in this view. The extra space in the active bar is paid capacity.
function blockView(root, options) {
  const de = options.lang === 'de'
  const t = (en, german) => de ? german : en
  const locale = de ? 'de-DE' : 'en-US'
  const money = new Intl.NumberFormat(locale, { style:'currency', currency:options.currency ?? 'USD' })
  if (money.resolvedOptions().maximumFractionDigits !== 2)
    throw new RangeError('Use a currency with two minor digits.')
  const price = cents => money.format(cents / 100)
  const counts = new Intl.NumberFormat(locale)
  const n = value => counts.format(value)
  if (['members','memberCents','runCents','runs'].some(k=>k in options))
    throw new TypeError('Configure one price model at a time.')
  const { included=0, baseCents=0, blockSize, blockCents, max, value=included } = options
  const termsInCents = {included,baseCents,blockSize,blockCents}
  const limit = quote(max, termsInCents)
  quote(value, termsInCents)
  if (value > max || !limit.blocks || limit.blocks > 16 || limit.through >= Number.MAX_SAFE_INTEGER)
    throw new RangeError('Use a range covering the value and one to sixteen paid blocks.')

  function add(parent, tag, text) {
    const el = root.ownerDocument.createElement(tag)
    if (text != null) el.textContent = text
    parent.append(el)
    return el
  }
  const main = add(root, 'section')
  main.dataset.wbBlocks = ''
  main.lang = de ? 'de' : 'en'
  if (options.title) add(main, 'h2', options.title)
  const top = add(main,'div')
  const label = add(top,'label', options.label ?? t('Monthly usage','Monatliche Nutzung'))
  const field = add(label,'input')
  Object.assign(field, {type:'number', inputMode:'numeric', min:0, max, step:1})
  const bill = add(top,'div')
  add(bill,'span', t('Per month','Pro Monat'))
  const total = add(bill,'strong')
  bill.setAttribute('role','status')
  bill.setAttribute('aria-atomic','true')
  if (String(max).length > 7 || price(limit.cents).length > 9) main.dataset.compact = ''

  const plot = add(main,'div')
  plot.dataset.meter = ''
  const drawing = add(plot,'div')
  drawing.setAttribute('aria-hidden','true')
  const bars = []
  function band(from, size, height) {
    const bar = add(drawing,'span')
    bar.style.flexGrow = Math.min(max-from, size)
    bar.style.height = height + '%'
    bars.push({bar, from, size:Math.min(max-from,size)})
  }
  if (included) band(0, included, 20)
  for (let i=0; i<limit.blocks; i++) band(included + i*blockSize, blockSize, 20+80*(i+1)/limit.blocks)
  const range = add(plot,'input')
  Object.assign(range, {type:'range', min:0, max, step:1})
  range.setAttribute('aria-label', options.label ?? t('Monthly usage','Monatliche Nutzung'))
  const terms = add(main,'p')
  const allowance = included ? t('Includes ','Inklusive ') + n(included) + '. ' : ''
  const base = baseCents ? price(baseCents) + t(' base. ',' Grundpreis. ') : ''
  terms.textContent = base + allowance + (de
    ? 'Jeder '+(included?'weitere ':'')+'angefangene Block von '+n(blockSize)+' kostet '+price(blockCents)+'.'
    : price(blockCents)+' per '+(included?'additional ':'')+'block of '+n(blockSize)+', including partial blocks.')
  const summary = add(main,'p')
  const steps = add(main,'div')
  steps.dataset.jumps = ''
  const less = add(steps,'button',t('Previous price','Vorige Stufe'))
  const more = add(steps,'button',t('Next price','Nächste Stufe'))
  less.type = more.type = 'button'
  function render(v, typing=false) {
    const {blocks, cents, through, remaining} = quote(v, termsInCents)
    if (!typing) field.value = v
    range.value = v
    range.setAttribute('aria-valuetext', n(v)+', '+price(cents))
    total.textContent = price(cents)
    const threshold = n(through + 1)
    summary.textContent = de
      ? (remaining ? 'Noch '+n(remaining)+' zum selben Preis. ' : '') + 'Ab '+threshold+' steigt der Preis um '+price(blockCents)+'.'
      : (remaining ? n(remaining)+' left at this price. ' : '') + 'At '+threshold+' the price goes up by '+price(blockCents)+'.'
    less.setAttribute('aria-disabled', String(blocks===0))
    more.setAttribute('aria-disabled', String(through>=max))
    less.onclick = () => { if (blocks) render(through - blockSize) }
    more.onclick = () => { if (through < max) render(through + 1) }
    for (const {bar, from, size} of bars) {
      bar.toggleAttribute('data-bought', from < through)
      bar.style.setProperty('--used', Math.max(0,Math.min(1,(v-from)/size)))
    }
  }
  range.oninput = () => render(+range.value)
  field.oninput = () => {
    const v = Math.max(0,Math.min(max,Math.trunc(+field.value)))
    render(v, !field.value || +field.value === v)
  }
  field.onblur = () => { field.value = range.value }
  field.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); field.blur() } }
  field.onfocus = () => field.select()
  render(value)
  return () => main.remove()
}

export function mount(root, options = {}) {
  if ('blockSize' in options || 'blockCents' in options) return blockView(root, options)
  const de = options.lang === 'de'
  const t = (en, german) => de ? german : en
  const locale = de ? 'de-DE' : 'en-US'
  const money = new Intl.NumberFormat(locale, { style:'currency', currency:'USD' })
  const usd = cents => money.format(cents / 100)
  const count = n => n.toLocaleString(locale)
  const clamp = (n, max) => Math.min(max, Math.max(0, Math.trunc(Number(n)) || 0))
  const { baseCents = 2400, runCents = 1, memberCents = 600 } = options
  const limit = 25000, included = 10000
  let runs = clamp(options.runs ?? 12750, limit)
  let members = clamp(options.members ?? 2, 20)

  function add(parent, tag, cls, text) {
    const el = root.ownerDocument.createElement(tag)
    if (cls) el.className = 'wb-budget-' + cls
    if (text != null) el.textContent = text
    parent.append(el)
    return el
  }
  const main = add(root, 'section')
  main.dataset.wbBudget = ''
  main.lang = de ? 'de' : 'en'
  const left = add(main, 'div', 'controls')
  add(left, 'h2', '', options.title ?? t('Job monitoring', 'Jobüberwachung'))
  const label = add(left, 'label', 'runs', t('Monthly runs', 'Läufe pro Monat'))
  const field = add(label, 'span', 'field')
  const input = add(field, 'input')
  Object.assign(input, { type:'number', inputMode:'numeric', min:0, max:limit })
  const display = add(field, 'span')
  display.setAttribute('aria-hidden', 'true')

  const rail = add(left, 'div', 'rail')
  add(rail, 'span', 'track')
  const range = add(rail, 'input')
  Object.assign(range, { type:'range', min:0, max:limit })
  range.setAttribute('aria-label', t('Adjust monthly runs', 'Monatliche Läufe anpassen'))
  const marks = add(left, 'div', 'marks')
  add(marks, 'span', '', '0')
  add(marks, 'span', '', count(included) + t(' included', ' inklusive'))
  add(marks, 'span', '', count(limit))
  add(left, 'p', 'hint', t('Each extra run costs ', 'Jeder weitere Lauf kostet ') + usd(runCents) + '.')
  const team = add(left, 'div', 'team')
  const name = add(team, 'div', '', t('Extra members', 'Weitere Mitglieder'))
  add(name, 'small', '', usd(memberCents) + t(' each', ' pro Person'))
  const step = add(team, 'div', 'step')
  function button(sign, title, change) {
    const b = add(step, 'button', '', sign)
    b.type = 'button'
    b.setAttribute('aria-label', title)
    b.onclick = () => { members = clamp(members + change, 20); render() }
    return b
  }
  const less = button('−', t('Remove member', 'Mitglied entfernen'), -1)
  const seats = add(step, 'span')
  const more = button('+', t('Add member', 'Mitglied hinzufügen'), 1)

  const bill = add(main, 'section', 'bill')
  const plan = add(bill, 'h3')
  const totals = add(bill, 'div', 'totals')
  totals.setAttribute('role','status')
  totals.setAttribute('aria-atomic','true')
  const monthly = add(totals, 'strong')
  add(totals, 'span', '', t(' per month', ' pro Monat'))
  const year = add(totals, 'p')
  const list = add(bill, 'dl')
  function row() {
    const box = add(list, 'div')
    const what = add(box, 'dt')
    const price = add(box, 'dd')
    return (title, cents) => {
      what.textContent = title
      price.textContent = usd(cents)
      box.setAttribute('aria-hidden', String(!cents))
    }
  }
  row()(t('Base price', 'Grundpreis'), baseCents)
  const usage = row(), teamCost = row()
  add(bill, 'small', '', t('USD before tax. Annual estimate assumes the same usage every month.', 'USD vor Steuern. Jahrespreis bei gleichbleibender Nutzung.'))

  function render() {
    const over = Math.max(0, runs - included)
    const total = baseCents + runCents * over + memberCents * members
    range.value = runs
    rail.style.setProperty('--used', runs / limit * 100 + '%')
    display.textContent = count(runs)
    seats.textContent = members
    less.setAttribute('aria-disabled', String(!members))
    more.setAttribute('aria-disabled', String(members === 20))
    bill.toggleAttribute('data-flex', over > 0)
    plan.textContent = (over ? 'Flex' : 'Core') + t(' plan', '-Tarif')
    usage(count(over) + (over === 1 ? t(' extra run', ' weiterer Lauf') : t(' extra runs', ' weitere Läufe')), over * runCents)
    teamCost(members + (members === 1 ? t(' extra member', ' weiteres Mitglied') : t(' extra members', ' weitere Mitglieder')), members * memberCents)
    monthly.textContent = usd(total)
    year.textContent = usd(total * 12) + t(' per year', ' pro Jahr')
  }
  range.oninput = () => { runs = +range.value; input.value = runs; render() }
  input.oninput = () => {
    runs = clamp(input.value, limit)
    if (input.value && +input.value !== runs) input.value = runs
    render()
  }
  input.onblur = () => { input.value = runs }
  input.onfocus = () => input.select()
  input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); input.blur() } }
  input.value = runs
  render()
  return () => main.remove()
}
