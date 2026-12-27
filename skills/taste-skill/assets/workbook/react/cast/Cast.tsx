'use client'

import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import './cast.css'

const fields = ['image', 'artist', 'venue', 'time', 'date'] as const
export type CastField = typeof fields[number]
export type CastEvent = Record<CastField, string> & {
  id: string
  alt: string
  position?: string
  paper?: string
  ink?: string
}
export type CastResult = {
  sourceUrl: string
  season: string
  fields: CastField[]
  events: Partial<Record<CastField, string>>[]
}
export type CastProps = {
  data?: readonly CastEvent[]
  sourceUrl?: string
  season?: string
  programme?: string
  initialFields?: readonly CastField[]
  onExtract?: (result: CastResult) => void
  credits?: ReactNode
  className?: string
}

export const castEvents: readonly CastEvent[] = [
  {
    id: 'hopkins', artist: 'Jon Hopkins', venue: 'Main Hall', time: '19:30', date: '04 Jun',
    image: './piano-silhouette.jpg', position: '61% 14%',
    alt: 'Jon Hopkins in silhouette at the keys, surrounded by stage smoke',
    paper: '#c4c6ff', ink: '#292089',
  },
  {
    id: 'hess', artist: 'Hess Is More', venue: 'Studio B', time: '21:00', date: '11 Jun',
    image: './hess-is-more.jpg', position: '50% 77%',
    alt: 'Hess Is More under intersecting beams of rose light',
    paper: '#ffc6df', ink: '#8b1249',
  },
  {
    id: 'arnalds', artist: 'Ólafur Arnalds', venue: 'Courtyard', time: '20:00', date: '18 Jun',
    image: './open-air-ensemble.jpg', position: '45% 51%',
    alt: 'Ólafur Arnalds and an ensemble on an outdoor stage under teal lights',
    paper: '#93e4da', ink: '#004b4b',
  },
]

const labels = { image: 'Image', artist: 'Artist', venue: 'Venue', time: 'Time', date: 'Date' }
const widths = { image: 1.05, artist: 2.2, venue: 1.3, time: 0.9, date: 1 }
const paths = {
  select: 'M8 3H4a1 1 0 0 0-1 1v4M16 3h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4M10 9l11 5-5 2-2 5z',
  check: 'm4.5 12 5 5L20 6.5',
  plus: 'M5 12h14M12 5v14',
  close: 'M6 6l12 12M18 6 6 18',
  arrow: 'M3 12h17M13 5l7 7-7 7',
  back: 'M21 12H4M11 5l-7 7 7 7',
  copy: 'M9 8h11v13H9zM15 5V3H4v13h2',
  link: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  table: 'M3 4h18v16H3zM3 10h18M10 10v10M3 15h18',
}

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.85"
    strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" width="18" height="18">
    <path d={paths[name]} />
  </svg>
}

function Iris() {
  return <span className="cast-identity" aria-label="Iris Music Hall" role="img">
    <svg aria-hidden="true" viewBox="-32 -32 64 64" width="54" height="54">
      {Array.from({ length: 14 }, (_, i) =>
        <path key={i} d="M-1 8Q-15 17-11 29Q-3 32 0 23Q2 17 2 8Z"
          fill="currentColor" transform={'rotate(' + i * (360 / 14) + ')'} />)}
    </svg>
    <span className="cast-word">iris</span>
    <span className="cast-hall">Music<br />Hall</span>
  </span>
}

function DefaultCredits() {
  return <>
    <p>Iris Music Hall and its programme are fictional. The photographs show independent concerts. Cropping here uses CSS.</p>
    <ul>
      <li><a href="https://commons.wikimedia.org/wiki/File:Hopkins_Sentrum_Scene_2022_210342.jpg">Jon Hopkins, Oslo</a> by Stian Schløsser Møller (© stiansmollerfoto.no), <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Hess_Is_More,_Live_at_Sound_Of_Copenhagen,_2014.jpg">Hess Is More, Copenhagen</a> by Per Lange, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:El_island%C3%A9s_%C3%93lafur_Arnalds_hipnotiza_a_Usera_con_su_propuesta_sonora_01.jpg">Ólafur Arnalds, Madrid</a> © Ayuntamiento de Madrid, <a href="https://diario.madrid.es/blog/notas-de-prensa/el-islandes-olafur-arnalds-hipnotiza-a-usera-con-su-propuesta-sonora/">Diario de Madrid</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</li>
    </ul>
  </>
}

type Frame = { box: DOMRect; opacity: number; color: string; radius: string }
type Snapshot = Map<HTMLElement, Frame>

function measure(root: HTMLElement): Snapshot {
  const snapshot: Snapshot = new Map()
  const origin = root.getBoundingClientRect()
  root.querySelectorAll<HTMLElement>('[data-cast-move]').forEach(node => {
    const box = node.getBoundingClientRect()
    if (!box.width || !box.height) return
    box.x -= origin.x
    box.y -= origin.y
    const style = getComputedStyle(node)
    snapshot.set(node, { box, opacity: Number(style.opacity), color: style.color, radius: style.borderRadius })
  })
  return snapshot
}

// Read the *visible* pose before React commits. Reversals can start anywhere in the score.
function useLayoutScore(fingerprint: string) {
  const stage = useRef<HTMLDivElement>(null)
  const pose = useRef<{ frames: Snapshot; long: boolean } | null>(null)
  const playing = useRef<Animation[]>([])

  function prepare(long: boolean) {
    const root = stage.current
    if (!root || !root.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    pose.current = { frames: measure(root), long }
  }

  useLayoutEffect(() => {
    const root = stage.current
    const previous = pose.current
    pose.current = null
    if (!root || !previous) return
    const stop = () => {
      for (const animation of playing.current) animation.cancel()
      playing.current = []
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return
    const next = measure(root)
    const width = root.clientWidth
    const result = root.dataset.result === 'true'
    const long = previous.long
    for (const [node, frame] of next) {
      const was = previous.frames.get(node)
      const kind = node.dataset.castMove
      const end = frame.box
      const start = was?.box ?? end
      const dx = start.x - end.x
      const dy = start.y - end.y
      const fadeFrom = was?.opacity ?? 0
      if (was && !dx && !dy && start.width === end.width && start.height === end.height &&
        fadeFrom === frame.opacity && was.color === frame.color && was.radius === frame.radius) continue
      const row = Number(node.closest<HTMLElement>('[data-cast-index]')?.dataset.castIndex ?? 0)
      const order = Math.max(0, fields.indexOf(node.closest<HTMLElement>('[data-field]')?.dataset.field as CastField))
      const cue = Math.min(row, 5) * 52
      const offset = kind === 'plate' ? 0 : kind === 'photo' ? 36 : 74 + order * 28
      const label = kind === 'label'
      const header = kind === 'heading' || label
      const delay = !long ? 0 : header
        ? (frame.opacity ? (result ? 410 : 320) + order * 22 : 0)
        : cue + (result ? offset : 135 - Math.min(135, offset))
      const duration = !long ? 290 : header ? 235 : kind === 'plate' ? 585 : 540
      const from: Keyframe = { opacity: fadeFrom }
      const to: Keyframe = { opacity: frame.opacity }
      const arc: Keyframe[] = []
      if (header) {
        from.transform = was && was.opacity > 0 ? 'translate(' + dx + 'px,' + dy + 'px)' : 'translateY(7px)'
        to.transform = frame.opacity ? 'none' : 'translateY(-7px)'
      } else {
        const scale = kind === 'plate'
          ? ' scale(' + start.width / end.width + ',' + start.height / end.height + ')'
          : kind === 'photo' ? '' : ' scale(' + start.height / end.height + ')'
        from.transform = 'translate(' + dx + 'px,' + dy + 'px)' + scale
        to.transform = 'none'
        if (kind === 'photo') {
          // Animate the crop window locally so the performer never stretches.
          from.width = start.width + 'px'
          from.height = start.height + 'px'
          to.width = end.width + 'px'
          to.height = end.height + 'px'
          from.borderRadius = was?.radius ?? frame.radius
          to.borderRadius = frame.radius
        } else if (kind === 'text') {
          from.color = was?.color ?? frame.color
          to.color = frame.color
          // Give the artist room to shrink above the venue before sharing its baseline.
          if (long && width > 570 && order === 1 && Math.abs(dy) > 15) {
            const x = dx * (result ? .43 : .57)
            const y = dy * (result ? .8 : .2)
            const s = 1 + (start.height / end.height - 1) * (result ? .28 : .72)
            arc.push({ transform: 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')' })
          }
        }
      }
      playing.current.push(node.animate([from, ...arc, to], {
        duration, delay, easing: 'cubic-bezier(.22,.74,.18,1)', fill: 'backwards',
      }))
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
      if (root.clientWidth !== width) stop()
    })
    observer?.observe(root)
    media.addEventListener('change', stop)
    return () => {
      observer?.disconnect()
      media.removeEventListener('change', stop)
      stop()
    }
  }, [fingerprint])

  return { stage, prepare }
}

type Selection = { field: CastField; id: string }

export function Cast({
  data = castEvents,
  sourceUrl = 'https://iris.example/programme',
  programme = 'Visiting artists',
  season = 'Summer 2027',
  initialFields = fields,
  onExtract,
  credits = data === castEvents ? <DefaultCredits /> : null,
  className = '',
}: CastProps) {
  const [selected, setSelected] = useState(() => fields.filter(field => initialFields.includes(field)))
  const [view, setView] = useState(false)
  const [inspection, setInspection] = useState<Selection | null>(null)
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState('')
  const [fallback, setFallback] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const source = useRef<HTMLButtonElement>(null)
  const origin = useRef<HTMLButtonElement | null>(null)
  const remove = useRef<HTMLButtonElement>(null)
  const id = useId()
  const result = view && data.length > 0
  const activeIndex = inspection ? data.findIndex(row => row.id === inspection.id) : -1
  const active = result && inspection && activeIndex >= 0 && selected.includes(inspection.field) ? inspection : null
  const last = result && selected.length === 1
  const fingerprint = [result, ...selected, data.length].join('/')
  const { stage, prepare } = useLayoutScore(fingerprint)
  const details = selected.filter(key => key !== 'image' && key !== 'artist')

  useLayoutEffect(() => {
    if (active) remove.current?.focus()
  }, [active])

  function extract(keys: readonly CastField[]): CastResult {
    return {
      sourceUrl, season, fields: [...keys],
      events: data.map(row => Object.fromEntries(keys.map(key => [key, row[key]]))),
    }
  }

  function changeView(next: boolean) {
    if (next && (!selected.length || !data.length)) return
    prepare(true)
    setInspection(null)
    setView(next)
    setCopied('')
    setNotice(next ? data.length + ' records with ' + selected.length + ' fields.' : 'Back to the programme.')
    if (next) onExtract?.(extract(selected))
  }

  function toggle(field: CastField) {
    const included = selected.includes(field)
    if (last && included) {
      setNotice('Keep one field in the result. Add another field first.')
      return
    }
    prepare(false)
    const next = fields.filter(f => f === field ? !included : selected.includes(f))
    if (active?.field === field) setInspection(null)
    setSelected(next)
    setCopied('')
    setNotice(labels[field] + (included ? ' removed. ' : ' added. ') + next.length + ' fields selected.')
    if (result) onExtract?.(extract(next))
  }

  function closeInspection() {
    setInspection(null)
    if (origin.current?.isConnected) origin.current.focus({ preventScroll: true })
    else source.current?.focus({ preventScroll: true })
  }

  function inspect(button: HTMLButtonElement, entry: CastEvent, field: CastField) {
    if (!result) {
      toggle(field)
      return
    }
    if (active?.id === entry.id && active.field === field) {
      closeInspection()
      return
    }
    origin.current = button
    setInspection({ id: entry.id, field })
    setNotice('Inspecting ' + labels[field] + ' for ' + entry.artist + '.')
  }

  const json = result ? JSON.stringify(extract(selected).events, null, 2) : ''
  async function copy() {
    try {
      await navigator.clipboard.writeText(json)
      setCopied(json)
      setNotice('Copied the selected event data as JSON.')
    } catch {
      setFallback(json)
      dialog.current?.showModal()
    }
  }

  const variables = {
    '--cast-columns': selected.map(field => 'minmax(0,' + widths[field] + 'fr)').join(' '),
    '--cast-total': Math.max(1, data.length),
    '--cast-meta': Math.max(1, details.length),
  } as CSSProperties

  return <section className={'cast-scene ' + className} aria-label="Extract events from a programme"
    onKeyDown={event => {
      if (event.key !== 'Escape' || dialog.current?.open) return
      if (active) closeInspection()
      else if (result) {
        changeView(false)
        source.current?.focus({ preventScroll: true })
      } else return
      event.stopPropagation()
    }}>
    <div className="cast-shell" style={variables}>
      <div className="cast-toolbar">
        {active ? <>
          <div className="cast-inspection" id={id + '-value'}>
            <code>events[{activeIndex}].{active.field}</code>
            <span>{data[activeIndex]?.[active.field]}</span>
          </div>
          <button type="button" className="cast-remove" ref={remove} aria-describedby={id + '-value'}
            aria-disabled={last} onClick={() => {
              if (last) {
                setNotice('Add another field before removing the last field.')
                return
              }
              toggle(active.field)
              source.current?.focus({ preventScroll: true })
            }}>Remove field</button>
          <button type="button" className="cast-close" onClick={closeInspection} aria-label="Close field inspector"><Icon name="close" /></button>
        </> : <>
          <span className="cast-hint">
            <Icon name={result ? 'table' : 'select'} />
            <span>{result ? 'Select a value to inspect its field' : 'Select a detail to add or remove its field'}</span>
          </span>
          <span className="cast-url" title={sourceUrl}><Icon name="link" />{sourceUrl.replace(/^https?:\/\//i, '')}</span>
          {credits && <button className="cast-credit" type="button" onClick={() => {
            setFallback('')
            dialog.current?.showModal()
          }}>Photo credits</button>}
        </>}
      </div>
      <div ref={stage} className="cast-page" data-result={result}
        data-photo={selected.includes('image')} data-artist={selected.includes('artist')}
        data-details={details.length > 0} role="group" aria-label={result ? 'Extracted events' : programme}>
        <div className="cast-mast">
          <div className="cast-mast-site" data-cast-move="heading" aria-hidden={result}>
            <Iris />
            <strong>{programme}</strong>
            <span>{season}</span>
          </div>
          <div className="cast-mast-table" data-cast-move="heading" aria-hidden={!result} inert={!result}>
            <span className="cast-total"><strong>{data.length} {data.length === 1 ? 'event' : 'events'}</strong>
              <span>{selected.length} {selected.length === 1 ? 'field' : 'fields'}</span></span>
            <button type="button" className="cast-copy" onClick={copy}>
              <Icon name={copied && copied === json ? 'check' : 'copy'} />{copied && copied === json ? 'Copied' : 'Copy JSON'}
            </button>
          </div>
        </div>
        <div className="cast-events" role={result ? 'table' : 'list'} aria-label={result ? 'Event records' : programme}>
          <div className="cast-head" role="row" aria-hidden={!result}>
            {selected.map(field => <span key={field} data-field={field} role="columnheader" data-cast-move="label">{labels[field]}</span>)}
          </div>
          {data.map((entry, index) => <div className="cast-row" role={result ? 'row' : 'listitem'}
            key={entry.id} data-cast-index={index} style={{
              '--cast-paper': entry.paper ?? '#c4c6ff',
              '--cast-ink': entry.ink ?? '#292089',
            } as CSSProperties}>
            <span className="cast-plate" data-cast-move="plate" aria-hidden="true" />
            {fields.map(field => {
              const included = selected.includes(field)
              const focused = active?.field === field && active.id === entry.id
              const value = entry[field]
              const date = field === 'date' ? value.split(' ') : []
              return <div key={field} role={result ? 'cell' : undefined}
                className={'cast-field cast-' + field} data-field={field}
                data-included={included} data-focused={focused} hidden={result && !included}>
                <button type="button" onClick={event => inspect(event.currentTarget, entry, field)}
                  aria-pressed={result ? undefined : included}
                  aria-expanded={result ? focused : undefined}
                  aria-controls={focused ? id + '-value' : undefined}
                  aria-label={(result ? 'Inspect ' : '') + labels[field] + ', ' + (field === 'image' ? entry.alt : value) + ', event ' + (index + 1)}>
                  <span className="cast-mobilelabel" data-cast-move="label" aria-hidden="true">{labels[field]}</span>
                  {field === 'image'
                    ? <span className="cast-crop" data-cast-move="photo">
                        <img src={value} alt={entry.alt} style={{ objectPosition: entry.position }} draggable={false} />
                      </span>
                    : field === 'date'
                      ? <span className="cast-dateparts">
                          <span data-cast-move="text">{date[0]}</span>{' '}
                          {date.length > 1 && <span data-cast-move="text">{date.slice(1).join(' ')}</span>}
                        </span>
                      : <span className="cast-text" data-cast-move="text">{value}</span>}
                </button>
              </div>
            })}
          </div>)}
        </div>
        {!data.length && <p className="cast-empty">No events in this programme.</p>}
      </div>
      <div className="cast-editor">
        <div className="cast-fields" role="group" aria-label="Fields to extract">
          <span className="cast-fields-label">Fields</span>
          {fields.map(field => <button key={field} type="button" data-field={field}
            aria-pressed={selected.includes(field)} aria-disabled={last && selected.includes(field)}
            onClick={() => toggle(field)}>
            <Icon name={selected.includes(field) ? 'check' : 'plus'} />
            {labels[field]}
          </button>)}
        </div>
        <button ref={source} type="button" className="cast-action" disabled={!selected.length || !data.length}
          onClick={() => changeView(!result)}>
          {result && <Icon name="back" />}
          {result ? 'Back to page' : !selected.length ? 'Select a field' : 'Extract data'}
          {!result && <Icon name="arrow" />}
        </button>
      </div>
      <span className="cast-sr" role="status">{notice}</span>
      <dialog ref={dialog} className="cast-dialog" aria-labelledby={id}>
        <div className="cast-dialog-title">
          <strong id={id}>{fallback ? 'Copy the JSON' : 'Photo credits'}</strong>
          <button type="button" className="cast-close" aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
        </div>
        {fallback ? <textarea readOnly aria-label="Event JSON" value={fallback} onFocus={event => event.currentTarget.select()} /> : credits}
      </dialog>
    </div>
  </section>
}

export default Cast
