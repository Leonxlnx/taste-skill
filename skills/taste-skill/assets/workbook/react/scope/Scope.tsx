'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import './scope.css'

type Triple<T> = readonly [T, T, T]
type Position = readonly [x: number, y: number]

export type ScopeSource = {
  label: string
  band: string
  heading: string
  description: string
  url: string
  image: string
  alt: string
  credit: string
  license: string
  licenseUrl: string
  aspect: number
  crop: Position
}

export type ScopeEvidence = {
  finding: string
  note: string
  point: Position
}

export type ScopeQuestion = {
  id: string
  prompt: string
  answer: string
  evidence: Triple<ScopeEvidence>
}

export type ScopeStudy = {
  id: string
  title: string
  // First a contextual source, then two images in precisely the same framing.
  sources: Triple<ScopeSource>
  questions: readonly [ScopeQuestion, ...ScopeQuestion[]]
}

export type ScopeComparison = {
  studyId: string
  questionId: string
  question: string
  answer: string
  split: number
  sources: Array<ScopeSource & ScopeEvidence>
}

export type ScopeProps = {
  study?: ScopeStudy
  className?: string
  storageKey?: string
  onSave?: (comparison: ScopeComparison) => void
}

const license = {
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
}

export const eagleStudy: ScopeStudy = {
  id: 'm16',
  title: 'Pillars of Creation',
  sources: [
    {
      label: 'Hubble',
      band: 'Visible light',
      heading: 'The Eagle Nebula',
      description: 'Hubble’s visible-light filters pick out oxygen, hydrogen and sulphur. The bright rims trace gas lit by nearby hot stars.',
      url: 'https://esahubble.org/images/heic1501a/',
      image: './pillars-hubble-visible.jpg',
      alt: 'Three nearly upright columns of dark gas and dust with gold rims against a blue sky.',
      credit: 'NASA, ESA/Hubble and the Hubble Heritage Team',
      ...license, aspect: 1280 / 1335, crop: [46, 26],
    },
    {
      label: 'NIRCam',
      band: 'Near-infrared',
      heading: 'Pillars of Creation',
      description: 'Webb’s near-infrared camera records a field of stars. The long spikes around the brightest points come from the telescope optics.',
      url: 'https://esawebb.org/images/weic2218d/',
      image: './pillars-webb-nircam.jpg',
      alt: 'Golden pillars point diagonally across a deep blue field filled with hundreds of stars.',
      credit: 'NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI).',
      ...license, aspect: 1931 / 1817, crop: [63, 18],
    },
    {
      label: 'MIRI',
      band: 'Mid-infrared',
      heading: 'A veil of dust',
      description: 'Webb’s mid-infrared instrument maps the same field at 7.7, 11 and 15 micrometres. The colours represent light our eyes cannot see.',
      url: 'https://esawebb.org/images/weic2218c/',
      image: './pillars-webb-miri.jpg',
      alt: 'The same diagonal pillars in cool grey against orange dust, with very few points of light.',
      credit: 'NASA, ESA, CSA, STScI, J. DePasquale (STScI), A. Pagan (STScI)',
      ...license, aspect: 1931 / 1817, crop: [65, 20],
    },
  ],
  questions: [
    {
      id: 'stars',
      prompt: 'Why are there fewer stars in the MIRI image?',
      answer: 'The stars are still there. At MIRI’s longer wavelengths, most look faint and dust stands out. Drag the divider to compare.',
      evidence: [
        {
          finding: 'Dust hides stars',
          note: 'In visible light, the broad dark base of the left pillar blocks much of the starlight from behind it.',
          point: [35, 62],
        },
        {
          finding: 'Starlight fills the gap',
          note: 'Look to the left of the tallest tip. Hundreds of faint points surround a handful of bright stars in this near-infrared view.',
          point: [32, 19],
        },
        {
          finding: 'The same sky looks sparse',
          note: 'In exactly the same patch, most stars are faint in mid-infrared light. A few bright points remain against a veil of orange dust.',
          point: [32, 19],
        },
      ],
    },
    {
      id: 'dust',
      prompt: 'Which view shows the dust most clearly?',
      answer: 'Use MIRI to trace the dust. Its orange glow reveals a diffuse layer above the pillars. Hubble shows where the densest dust blocks visible light.',
      evidence: [
        {
          finding: 'A dark silhouette',
          note: 'The middle pillar looks nearly black where dust blocks the light behind it. The bright rim follows its exposed edge.',
          point: [54, 51],
        },
        {
          finding: 'Stars above the tip',
          note: 'To the upper left of the golden tip, stars dominate the near-infrared view. The diffuse material between them is hard to distinguish.',
          point: [45, 10],
        },
        {
          finding: 'Diffuse dust glows orange',
          note: 'Trace the orange V just above the tallest pillar. MIRI makes this thin layer of dust stand out against the darker sky.',
          point: [45, 10],
        },
      ],
    },
    {
      id: 'angle',
      prompt: 'Did the pillars tilt between photographs?',
      answer: 'The pictures use different viewing angles and crops. Follow the hook at the top of the tallest pillar. It stays in exactly the same place in both Webb views.',
      evidence: [
        {
          finding: 'An upright pillar',
          note: 'In Hubble’s framing the tallest column rises almost vertically. Its hooked tip sits left of the centre of the picture.',
          point: [40, 17],
        },
        {
          finding: 'A diagonal silhouette',
          note: 'The same hooked summit points towards the upper right in Webb’s framing. These pictures alone cannot establish motion.',
          point: [78, 13],
        },
        {
          finding: 'The same outline',
          note: 'The pale curl matches the golden tip in NIRCam. Webb’s two images share their orientation and framing.',
          point: [78, 13],
        },
      ],
    },
  ],
}

const slots = [0, 1, 2] as const
type Slot = typeof slots[number]
type View = 'tabs' | 'compare' | 'read'
type Snapshot = { questionId: string, split: number }

function loadSnapshots(study: ScopeStudy, key?: string): Snapshot[] {
  if (!key || typeof window === 'undefined') return []
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(data)) return []
    const result = new Map<string, Snapshot>()
    for (const item of data) {
      if (!item || !study.questions.some(q => q.id === item.questionId)) continue
      if (!Number.isInteger(item.split) || item.split < 0 || item.split > 100) continue
      result.set(item.questionId, { questionId: item.questionId, split: item.split })
    }
    return [...result.values()]
  } catch {
    return []
  }
}

const drawings = {
  bookmark: 'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
  back: 'M20 12H4m7-7-7 7 7 7',
  external: 'M6 18 18 6M6 6h12v12',
  close: 'M5 5l14 14M5 19 19 5',
  open: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  tick: 'm4 12 5 5L20 6',
  drag: 'M8 7l-5 5 5 5m8-10 5 5-5 5',
  enter: 'M20 5v8a2 2 0 0 1-2 2H4m5-5-5 5 5 5',
  info: 'M12 11v6M12 7v.3M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  forward: 'M4 12h16m-7-7 7 7-7 7',
}

function Icon({ name }: { name: keyof typeof drawings }) {
  return <svg className="lscope-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={drawings[name]} />
  </svg>
}

function Logo() {
  return <svg className="lscope-logo" viewBox="0 0 36 36" fill="none"
    stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
    {[0, 60, 120].map(angle =>
      <ellipse key={angle} cx="18" cy="18" rx="7.5" ry="15.3" transform={'rotate(' + angle + ' 18 18)'} />)}
  </svg>
}

function Seal({ index }: { index: Slot }) {
  return <svg className="lscope-seal" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    {index === 0 ? <>
      <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M16 0 18 14 32 16 18 18 16 32 14 18 0 16 14 14Z" fill="currentColor" />
    </> : index === 1 ? <g stroke="currentColor" strokeWidth="1.2">
      {Array.from({ length: 10 }, (_, n) =>
        <path key={n} d={n % 2 ? 'M16 5V27' : 'M16 0V32'} transform={'rotate(' + n * 18 + ' 16 16)'} />)}
    </g> : <g stroke="currentColor" strokeWidth="2.4">
      {[4, 10, 16, 22, 28].map(x => <path key={x} d={'M' + x + ' 4v24'} />)}
    </g>}
  </svg>
}

function Credit({ source }: { source: ScopeSource }) {
  return <p className="lscope-credit">
    {source.credit}{' '}
    <a href={source.licenseUrl} target="_blank" rel="noopener noreferrer">{source.license}</a>
  </p>
}

function annotationStyle(source: ScopeSource, point: Position, crop: Position): CSSProperties {
  return {
    '--lscope-ratio': source.aspect, '--lscope-x': point[0] + '%', '--lscope-y': point[1] + '%',
    '--lscope-cx': crop[0] + '%', '--lscope-cy': crop[1] + '%',
  } as CSSProperties
}

type PageProps = {
  source: ScopeSource
  index: Slot
  view: View
  active: Slot
  evidence: ScopeEvidence
  onPick: () => void
}

function Page({ source, index, active, view, evidence, onPick }: PageProps) {
  const centre = active === index
  const side = centre ? 'front' : index < active ? 'left' : 'right'
  const tabs = view === 'tabs'
  const reading = view === 'read' && centre
  const hidden = view === 'read' ? !centre : view === 'compare' && index === 0
  // Shared crop and aspect in the comparison keep both views in register.
  const crop: Position = reading ? evidence.point : tabs ? source.crop : [56, 20]
  const [unavailable, setUnavailable] = useState(false)
  const label = (centre ? 'Read ' : 'Show ') + source.label + ' · ' + source.band
  return <article className="lscope-page" data-index={index} data-position={side}
    data-hidden={hidden || undefined} aria-hidden={hidden || undefined}
    style={annotationStyle(source, evidence.point, crop)}>
    <div className="lscope-photo">
      <div className="lscope-image-box">
        <img src={source.image} alt={source.alt} draggable={false}
          onError={() => setUnavailable(true)} onLoad={() => setUnavailable(false)} />
        {reading && !unavailable && <span className="lscope-target" aria-hidden="true">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M1 22V1h21m56 0h21v21m0 56v21H78m-56 0H1V78" />
            <circle cx="50" cy="50" r="3" />
          </svg>
        </span>}
      </div>
      {unavailable && <span className="lscope-missing">Image unavailable</span>}
    </div>
    <div className="lscope-publication" aria-hidden="true">
      <div className="lscope-mast"><Seal index={index} />{source.label}</div>
      <div className="lscope-cover">
        <h2>{source.heading}</h2>
      </div>
      <span className="lscope-read">Read notes <Icon name="forward" /></span>
    </div>
    {tabs && <button className="lscope-page-action" type="button" aria-label={label} onClick={onPick} />}
  </article>
}

type DividerProps = {
  sources: Triple<ScopeSource>
  split: number
  setSplit: (split: number) => void
}

function Divider({ sources, split, setSplit }: DividerProps) {
  return <div className="lscope-divider">
    <div className="lscope-compare-labels" aria-hidden="true">
      <span data-concealed={split < 30 || undefined}>
        <Seal index={1} />{sources[1].label}<span> · {sources[1].band}</span>
      </span>
      <span data-concealed={split > 70 || undefined}>
        <Seal index={2} />{sources[2].label}<span> · {sources[2].band}</span>
      </span>
    </div>
    <div className="lscope-line" aria-hidden="true" />
    <div className="lscope-grip" aria-hidden="true"><Icon name="drag" /></div>
    <input type="range" min="0" max="100" step="1" value={split}
      aria-label={'Compare ' + sources[1].label + ' and ' + sources[2].label}
      aria-valuetext={split + '% ' + sources[1].label + ', ' + (100 - split) + '% ' + sources[2].label}
      onChange={event => setSplit(event.currentTarget.valueAsNumber)} />
  </div>
}

function ScopeSession({ study = eagleStudy, storageKey, className = '', onSave }: ScopeProps) {
  const { sources, questions } = study
  const [view, setView] = useState<View>('tabs')
  const [active, setActive] = useState<Slot>(1)
  const [questionId, setQuestionId] = useState(questions[0].id)
  const [split, setSplit] = useState(49)
  const [direct, setDirect] = useState(false)
  const [snapshots, setSnapshots] = useState<Snapshot[]>([])
  const [memoryOnly, setMemoryOnly] = useState(false)
  const [popup, setPopup] = useState<'saved' | 'credits'>('saved')
  const tabs = view === 'tabs'
  const question = questions.find(q => q.id === questionId) ?? questions[0]
  const saved = snapshots.find(item => item.questionId === question.id)
  const stored = saved?.split === split
  const selected = sources[active]
  const evidence = question.evidence[active]
  const returnTo = useRef<'tabs' | 'compare'>('tabs')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const intro = useRef<HTMLHeadingElement>(null)
  const moving = useRef<{ id: number, x: number, y: number } | null>(null)
  const swiped = useRef(false)
  const panelId = useId()
  const modalId = useId()
  const localKey = storageKey ? storageKey + '.' + study.id : undefined

  const initialStudy = useRef(study)
  useEffect(() => {
    setSnapshots(loadSnapshots(initialStudy.current, localKey))
  }, [localKey])

  useEffect(() => {
    if (view !== 'tabs' && !tabRefs.current.some(element => element === document.activeElement)) {
      intro.current?.focus({ preventScroll: true })
    }
  }, [view])

  function showPopup(which: typeof popup) {
    setPopup(which)
    dialog.current?.showModal()
  }

  function showTabs() {
    setView('tabs')
    tabRefs.current[active]?.focus({ preventScroll: true })
  }

  function showSource(index: Slot) {
    if (view !== 'read') returnTo.current = view
    setActive(index)
    setView('read')
  }

  function compare(item?: Snapshot) {
    if (item) setQuestionId(item.questionId)
    setDirect(false)
    setSplit(item?.split ?? 49)
    setView('compare')
    dialog.current?.close()
  }

  function back() {
    if (view === 'read' && returnTo.current === 'compare') {
      setDirect(false)
      setView('compare')
    } else {
      showTabs()
    }
  }

  function save() {
    if (stored) return
    const records = [
      { questionId: question.id, split },
      ...snapshots.filter(item => item.questionId !== question.id),
    ]
    setSnapshots(records)
    if (localKey) {
      try {
        window.localStorage.setItem(localKey, JSON.stringify(records))
        setMemoryOnly(false)
      } catch {
        setMemoryOnly(true)
      }
    }
    onSave?.({
      studyId: study.id, questionId: question.id, question: question.prompt, answer: question.answer, split,
      sources: slots.map(i => ({
        ...sources[i], ...question.evidence[i],
        crop: [...sources[i].crop] as Position, point: [...question.evidence[i].point] as Position,
      })),
    })
  }

  function pickTab(index: Slot) {
    if (tabs) setActive(index)
    else showSource(index)
  }

  function onTabsKey(event: KeyboardEvent<HTMLButtonElement>, index: Slot) {
    let next: Slot
    switch (event.key) {
      case 'ArrowLeft': next = index === 0 ? 2 : index === 1 ? 0 : 1; break
      case 'ArrowRight': next = index === 2 ? 0 : index === 1 ? 2 : 1; break
      case 'Home': next = 0; break
      case 'End': next = 2; break
      default: return
    }
    event.preventDefault()
    pickTab(next)
    tabRefs.current[next]?.focus({ preventScroll: true })
  }

  function onKey(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || dialog.current?.open) return
    if (event.key === 'Escape' && !tabs) {
      event.preventDefault()
      back()
    }
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!tabs || !event.isPrimary || event.button !== 0) return
    swiped.current = false
    moving.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = moving.current
    if (!start || !tabs || start.id !== event.pointerId) return
    moving.current = null
    const dx = event.clientX - start.x
    if (Math.abs(dx) < 38 || Math.abs(dx) < 1.5 * Math.abs(event.clientY - start.y)) return
    swiped.current = true
    setActive(((active + (dx > 0 ? 2 : 1)) % 3) as Slot)
  }

  return <section className={'lscope ' + className} data-view={view} data-direct={direct || undefined}
    aria-label={'Scope research browser, ' + study.title} onKeyDown={onKey}
    style={{ '--lscope-split': split + '%' } as CSSProperties}>
    <div className="lscope-shell">
      <header className="lscope-header">
        <button type="button" className="lscope-brand" aria-label="Scope, back to all tabs" onClick={showTabs}>
          <Logo />Scope
        </button>
        <div className="lscope-tab-row" role="group" aria-label="Open research tabs">
          {slots.map(index => <button type="button" key={index} className="lscope-tab"
            data-index={index} aria-pressed={active === index && view !== 'compare'}
            aria-label={sources[index].label + ', ' + sources[index].band}
            ref={element => { tabRefs.current[index] = element }}
            onClick={() => pickTab(index)} onKeyDown={event => onTabsKey(event, index)}>
            <Seal index={index} />{sources[index].label}
          </button>)}
        </div>
        <div className="lscope-tools">
          <button type="button" className="lscope-info" onClick={() => showPopup('credits')}
            aria-label="Image credits and sources" title="Image credits and sources">
            <Icon name="info" />
          </button>
          <button type="button" className="lscope-saved" onClick={() => showPopup('saved')}>
            <Icon name="bookmark" />Saved
            {snapshots.length > 0 && <span>{snapshots.length}</span>}
          </button>
        </div>
      </header>

      <div className="lscope-workspace">
        <div className="lscope-stage" onPointerDown={startSwipe} onPointerUp={endSwipe}
          onPointerCancel={() => { moving.current = null }}
          onClickCapture={event => {
            if (swiped.current && event.detail !== 0) {
              swiped.current = false
              event.stopPropagation()
            }
          }}>
          {slots.map(index => <Page key={index} source={sources[index]} index={index}
            active={active} view={view} evidence={question.evidence[index]}
            onPick={() => index === active ? showSource(index) : setActive(index)} />)}
          {view === 'compare' && <Divider sources={sources} split={split}
            setSplit={position => { setDirect(true); setSplit(position) }} />}
        </div>

        {!tabs && <aside className="lscope-panel" aria-labelledby={panelId}>
          <button className="lscope-back" type="button" onClick={back}>
            <Icon name="back" />{view === 'read' && returnTo.current === 'compare' ? 'Back to comparison' : 'All tabs'}
          </button>
          {view === 'compare' ? <div className="lscope-copy" key="answer">
            <h2 ref={intro} id={panelId} tabIndex={-1}>{question.prompt}</h2>
            <p>{question.answer}</p>
            <div className="lscope-citations" role="group" aria-label="Inspect the evidence">
              {slots.map(index => <button type="button" key={index} data-index={index}
                onClick={() => showSource(index)}>
                <Seal index={index} />
                <span><small>{sources[index].label}</small>{question.evidence[index].finding}</span>
                <Icon name="open" />
              </button>)}
            </div>
            <button type="button" className="lscope-action lscope-save" onClick={save} aria-disabled={stored}>
              <Icon name={stored ? 'tick' : 'bookmark'} />
              {stored ? 'Comparison saved' : saved ? 'Update comparison' : 'Save comparison'}
            </button>
            <span className="lscope-live" role="status">{stored && 'Saved. Open Saved to return to this view.'}</span>
            {stored && memoryOnly && <small className="lscope-warning">Saved for this visit only.</small>}
          </div> : <div className="lscope-copy lscope-article" key={active} data-index={active}>
            <h2 ref={intro} id={panelId} tabIndex={-1}>{selected.heading}</h2>
            <p>{selected.description}</p>
            <p className="lscope-note"><mark>{evidence.note}</mark></p>
            <a className="lscope-release" href={selected.url} target="_blank" rel="noopener noreferrer">
              Open original release <Icon name="external" />
            </a>
            <Credit source={selected} />
            <small className="lscope-format">Scope notes · Cropped image</small>
            {returnTo.current === 'tabs' && <button type="button" className="lscope-action lscope-reader-ask"
              onClick={() => compare()}>Ask all 3 tabs <Icon name="enter" /></button>}
          </div>}
        </aside>}
      </div>

      {tabs && <div className="lscope-dock">
        <div className="lscope-command">
          <label className="lscope-question">
            <span>{question.prompt}</span>
            {questions.length > 1 && <Icon name="down" />}
            <select aria-label="Question for the three tabs" value={question.id}
              onChange={event => setQuestionId(event.target.value)}>
              {questions.map(q => <option value={q.id} key={q.id}>{q.prompt}</option>)}
            </select>
          </label>
          <button type="button" className="lscope-action lscope-ask"
            onClick={() => compare()}>Ask 3 tabs <Icon name="enter" /></button>
        </div>
      </div>}
    </div>

    <dialog className="lscope-popup" ref={dialog} aria-labelledby={modalId}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="lscope-popup-body">
        <div className="lscope-popup-head">
          <h2 id={modalId}>{popup === 'credits' ? 'Image credits' : 'Saved comparisons'}</h2>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
        </div>
        {popup === 'credits' ? <>
          <p>Scope uses cropped images and original reading notes. Follow each link to the full release.</p>
          {slots.map(i => <div key={i} className="lscope-credit-row">
            <a href={sources[i].url} target="_blank" rel="noopener noreferrer">
              {sources[i].label} · {sources[i].band} <Icon name="external" />
            </a>
            <Credit source={sources[i]} />
          </div>)}
        </> : snapshots.length ? snapshots.map(item => <button type="button"
          className="lscope-restore" key={item.questionId} onClick={() => compare(item)}>
          <span>
            {questions.find(q => q.id === item.questionId)?.prompt}
            <small>{sources[1].label} {item.split}% · {sources[2].label} {100 - item.split}%</small>
          </span>
          <Icon name="open" />
        </button>) : <p>Ask a question, move the divider and choose “Save comparison” to keep your view here.</p>}
      </div>
    </dialog>
  </section>
}

export function Scope(props: ScopeProps) {
  const id = (props.study ?? eagleStudy).id
  return <ScopeSession key={id + ':' + (props.storageKey ?? '')} {...props} />
}

export default Scope
