const mounts = new WeakMap()

export function mount(root, options = {}) {
  const { save } = options
  if (typeof save !== 'function') throw new TypeError('Provide a save function.')
  mounts.get(root)?.()

  const controller = new AbortController()
  const { signal } = controller
  const get = name => root.querySelector('[data-' + name + ']')
  const submit = get('save')
  const count = get('count')
  const meter = get('meter')
  const entries = [...root.querySelectorAll('[data-entry]')].map(el => {
    const field = el.querySelector('input')
    const fix = el.querySelector('[data-fix]')
    const note = fix.querySelector('span')
    const action = fix.querySelector('button')
    const mark = meter.appendChild(root.ownerDocument.createElement('i'))
    const original = ['tabindex', 'aria-invalid', 'aria-describedby', 'readonly']
      .map(key => [key, field.getAttribute(key)])
    return { el, field, fix, note, action, mark, original, status: el.querySelector('[data-status]') }
  })
  let busy = false

  const states = {
    open: 'Offen', pending: 'Speichert …', saved: 'Gespeichert',
    failed: 'Korrektur nötig', edited: 'Geändert', error: 'Fehlgeschlagen'
  }

  function paint(row, state) {
    const { el, field, status, mark, fix } = row
    row.state = el.dataset.state = mark.dataset.state = state
    status.textContent = states[state]
    field.readOnly = state === 'pending' || state === 'saved'
    field.tabIndex = state === 'saved' ? -1 : 0
    field.setAttribute('aria-invalid', String(state === 'failed'))
    fix.inert = state !== 'failed' && state !== 'error'
    if (fix.inert) field.removeAttribute('aria-describedby')
    else if (row.note.id) field.setAttribute('aria-describedby', row.note.id)
  }

  function update() {
    const n = entries.filter(row => row.state === 'saved').length
    const left = entries.length - n
    const summary = n + ' von ' + entries.length + ' gespeichert'
    if (count.textContent !== summary) count.textContent = summary
    submit.setAttribute('aria-disabled', String(busy || !left))
    submit.textContent = busy ? 'Speichert …' : !left ? 'Alle gespeichert'
      : entries.some(row => row.state === 'failed') ? 'Seite korrigieren'
      : left === 1 ? '1 Seite speichern' : left === entries.length ? 'Alle speichern'
      : left + ' Seiten speichern'
  }

  function focus(row) {
    row.field.focus()
    row.field.select()
  }

  for (const row of entries) {
    const { field, action } = row
    paint(row, 'open')
    field.addEventListener('input', () => {
      if (field.readOnly) return
      paint(row, row.invalid === field.value ? 'failed' : 'edited')
      update()
    }, { signal })
    action?.addEventListener('click', () => {
      if (row.state !== 'failed' || !row.suggestion) return
      field.value = row.suggestion.value
      field.dispatchEvent(new Event('input', { bubbles: true }))
      focus(row)
    }, { signal })
  }
  update()

  async function commit(row) {
    const value = row.field.value
    paint(row, 'pending')
    let result
    try {
      result = await save({ id: row.el.dataset.entry, value, signal })
    } catch {
      // A transport failure says nothing about the validity of the field.
    }
    if (signal.aborted) return
    if (result?.ok === true) {
      paint(row, 'saved')
    } else {
      row.invalid = result?.invalid ? value : undefined
      row.note.textContent = result?.message || 'Speichern nicht bestätigt. Bitte erneut versuchen.'
      row.suggestion = result?.invalid && result.suggestion
      if (row.action) {
        row.action.hidden = !row.suggestion
        row.action.textContent = row.suggestion?.label || ''
      }
      paint(row, result?.invalid ? 'failed' : 'error')
    }
    update()
  }

  root.addEventListener('submit', async event => {
    event.preventDefault()
    if (busy) return
    const pending = entries.filter(row => row.state !== 'saved')
    if (!pending.length) return
    const invalid = pending.find(row => row.state === 'failed')
    if (invalid) return focus(invalid)
    const origin = root.ownerDocument.activeElement
    busy = true
    update()
    await Promise.all(pending.map(commit))
    if (signal.aborted) return
    busy = false
    update()
    if (root.ownerDocument.activeElement !== origin) return
    const failed = pending.find(row => row.state === 'failed')
    if (failed && (origin === submit || pending.some(row => row.field === origin))) focus(failed)
  }, { signal })

  function dispose() {
    if (signal.aborted) return
    controller.abort()
    mounts.delete(root)
    for (const row of entries) {
      paint(row, 'open')
      row.mark.remove()
      row.note.textContent = ''
      if (row.action) {
        row.action.textContent = ''
        row.action.hidden = true
      }
      for (const [key, value] of row.original) {
        if (value === null) row.field.removeAttribute(key)
        else row.field.setAttribute(key, value)
      }
    }
    busy = false
    update()
  }
  mounts.set(root, dispose)
  return dispose
}
