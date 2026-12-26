export function mount(root, options = {}) {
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
