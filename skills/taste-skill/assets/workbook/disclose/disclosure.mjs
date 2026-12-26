// Native activation owns open, keyboard, touch, search and name groups.
// The only event we observe is the browser's final (possibly coalesced) toggle.
export function disclosures(root, options = {}) {
  const { recipe, timeline } = options
  const cleanups = []
  const items = [...root.querySelectorAll('details')]
  if (root.matches?.('details')) items.unshift(root)

  for (const item of items) {
    const summary = item.querySelector(':scope > summary')
    if (!summary || item.hasAttribute('data-disclosure-ui')) continue

    const mark = item.ownerDocument.createElement('span')
    mark.setAttribute('aria-hidden', 'true')
    mark.dataset.disclosureSign = 'css'
    const bars = {}
    for (const key of ['stem', 'crossbar', 'margin']) {
      const bar = mark.appendChild(item.ownerDocument.createElement('span'))
      bar.dataset.bar = key
      bars[key] = bar
    }

    // The grid fallback needs exactly one answer box. Never reparent live nodes.
    const single = item.children.length === 2 && ![...item.childNodes].some(
      node => node.nodeType === 3 && node.textContent.trim()
    )
    item.dataset.disclosureUi = single ? 'single' : 'native'
    summary.append(mark)
    let player
    const sync = () => player.play(item.open)
    if (recipe?.event === 'toggle' && typeof timeline === 'function') {
      const actors = Object.create(null)
      for (const el of item.querySelectorAll('[data-actor]')) {
        if (el.closest('details') === item) actors[el.dataset.actor] = el
      }
      const faq = recipe.id === 'show-faq-minus'
      const customSign = faq && actors.stem && actors.crossbar && actors.margin
      if (faq && !customSign) Object.assign(actors, bars)
      if (Object.keys(recipe.actors ?? {}).every(key => actors[key])) {
        try {
          player = timeline(recipe, actors, { initial: Number(item.open) })
          if (player.ready) {
            if (customSign) mark.remove()
            else if (faq) mark.dataset.disclosureSign = 'timeline'
            item.addEventListener('toggle', sync)
          }
        } catch {
          // A mismatched optional recipe must leave the CSS sign usable.
        }
      }
    }

    cleanups.push(() => {
      item.removeEventListener('toggle', sync)
      player?.destroy()
      mark.remove()
      delete item.dataset.disclosureUi
    })
  }
  return () => { for (const dispose of cleanups.splice(0)) dispose() }
}
