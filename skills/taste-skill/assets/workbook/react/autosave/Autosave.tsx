'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import './autosave.css'

type Revision = 1 | 2
type Mode = 'note' | 'flight' | 'inspect' | 'patch'
type Destination = 'saved' | 'offline'

export type AutosaveOutcome = Readonly<{
  status: 'Saved' | 'Offline'
  copy: string | null
  draft: string
}>

type Pair = Record<Destination, AutosaveOutcome>

export type AutosaveResult = Readonly<Pair & { revision: 2; note: string }>
export type AutosaveProps = { onFix?: (result: AutosaveResult) => void }

// Each flight gets its own storage and draft. A failed write never creates a copy.
async function exercise(text: string, connected: boolean, revision: Revision): Promise<AutosaveOutcome> {
  let draft = text
  let copy: string | null = null

  function save(value: string) {
    if (!connected) return Promise.reject(new Error('Offline'))
    copy = value
    return Promise.resolve()
  }

  function clearDraft() {
    draft = ''
  }

  // The inspector shows these two function bodies without their TypeScript types.
  const run = revision === 1
    ? async function autosave(note: string): Promise<AutosaveOutcome['status']> {
        try {
          await save(note)
        } catch {
          return 'Offline'
        } finally {
          clearDraft()
        }
        return 'Saved'
      }
    : async function autosave(note: string): Promise<AutosaveOutcome['status']> {
        try {
          await save(note)
          clearDraft()
        } catch {
          return 'Offline'
        }
        return 'Saved'
      }

  const status = await run(text)
  return { status, copy, draft }
}

const source = {
  start: ['async function autosave(note) {', 'This names the function. Look for a call that changes the draft.'],
  attempt: ['  try {', 'This starts the save attempt. What happens after an error?'],
  write: ['    await save(note)', 'This tries to save a copy. Find the call that empties the draft.'],
  catch: ['  } catch {', 'This catches the error. Which call still runs afterward?'],
  offline: ["    return 'Offline'", 'This reports the error. The finally block still runs.'],
  always: ['  } finally {', 'This block always runs. Select the call inside it.'],
  clear: ['    clearDraft()', 'This call runs even if the save fails.'],
  close: ['  }', 'This closes the block. Find the call inside it.'],
  saved: ["  return 'Saved'", 'This reports success. Look for a call that changes the draft.'],
  end: ['}', 'This ends the function. Which call empties the draft?'],
} as const

type Step = keyof typeof source
const lines: Record<Revision, Step[]> = {
  1: ['start', 'attempt', 'write', 'catch', 'offline', 'always', 'clear', 'close', 'saved', 'end'],
  2: ['start', 'attempt', 'write', 'clear', 'catch', 'offline', 'close', 'saved', 'end'],
}

const captions = {
  start: ['Does autosave work offline?', 'Write a note and try the same edit with and without a connection.'],
  flight: ['Testing autosave', 'Both versions of the note are saving now.'],
  lost: ['Your draft disappeared', 'The code cleared your note even though the offline save failed.'],
  inspect: ['What cleared the draft?', 'Select the line that deletes your note after a failed save.'],
  patch: ['Fixing autosave', 'The agent is moving one line out of the finally block.'],
  ready: ['Try the fix', 'The code now clears a draft only after it saves. Try the same edit again.'],
  original: ['Original code', 'The finally block clears the draft even when the save fails.'],
  retry: ['Does the fix work?', 'Try the same edit with and without a connection.'],
  kept: ['Your draft is safe', 'The online copy saved. Your offline draft is still here.'],
} as const

const icons = {
  pencil: <path d="m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15l-1 5Z" />,
  play: <path d="M7 5.3c0-1 .9-1.6 1.8-1.1l11 6.7a1.3 1.3 0 0 1 0 2.2l-11 6.7A1.2 1.2 0 0 1 7 18.7Z" fill="currentColor" />,
  code: <path d="m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18" />,
  replay: <path d="M3 11a9 9 0 1 1 2.1 7M3 5v6h6" />,
  back: <path d="m10 5-7 7 7 7M3 12h18" />,
  next: <path d="m14 5 7 7-7 7M21 12H3" />,
  send: <path d="m5 10 7-7 7 7M12 3v18" />,
  saved: <path d="M7.5 18.5H6a4.8 4.8 0 0 1-.5-9.6A6.8 6.8 0 0 1 18.7 8a5.4 5.4 0 0 1 .8 10.1M9 15l3 3 5-6" />,
  offline: <path d="m3 3 18 18M2 8a16 16 0 0 1 3.5-2M10 5a16 16 0 0 1 12 3m-17 4a11 11 0 0 1 4.5-2m5.5.3a11 11 0 0 1 4 1.7M8.2 16a6.1 6.1 0 0 1 7.6 0M12 20h.01" />,
}

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" className="asv-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

function Paperclip({ id }: { id: string }) {
  const shape = 'M15 31V17C15 1 39 1 39 17V65C39 88 6 88 6 65V29C6 15 26 15 26 29V63C26 70 17 70 17 63V38'
  return (
    <svg className="asv-clip" aria-hidden="true" viewBox="0 0 46 88" fill="none" strokeLinecap="round">
      <defs>
        <linearGradient id={id} x2=".28" y2="1">
          <stop stopColor="#8079ae" /><stop offset=".18" stopColor="#eeedff" />
          <stop offset=".33" stopColor="#8881b7" /><stop offset=".7" stopColor="#c6c3e8" />
          <stop offset=".87" stopColor="#f9f8ff" /><stop offset="1" stopColor="#817fa3" />
        </linearGradient>
      </defs>
      <path d={shape} stroke="#625e91" strokeWidth="5.6" />
      <path d={shape} stroke={`url(#${id})`} strokeWidth="4.3" />
      <path d={shape} stroke="#fff" strokeWidth="1.05" opacity=".8" transform="translate(-1 -1)" />
    </svg>
  )
}

// Each wing has its own direction of light, including the two faces inside the fold.
function Plane({ id, side }: { id: string; side: Destination }) {
  const fill = (face: string) => `url(#${id}-${face})`
  return (
    <div className="asv-vehicle" aria-hidden="true">
      <svg className="asv-plane" viewBox="0 0 252 192" fill="none">
        <defs>
          <linearGradient id={`${id}-top`} x1="0" x2=".82" y1=".1" y2=".8">
            <stop stopColor="var(--wing-light)" /><stop offset=".59" stopColor="var(--wing)" />
            <stop offset="1" stopColor="var(--wing-mid)" />
          </linearGradient>
          <linearGradient id={`${id}-front`} x1=".8" x2=".25" y1="0" y2="1">
            <stop stopColor="var(--wing-light)" /><stop offset=".38" stopColor="var(--wing)" />
            <stop offset="1" stopColor="var(--wing-deep)" />
          </linearGradient>
          <linearGradient id={`${id}-spine`} x1=".6" x2=".03" y1=".3" y2=".77">
            <stop stopColor="var(--wing-deep)" /><stop offset="1" stopColor="var(--wing-dark)" />
          </linearGradient>
          <linearGradient id={`${id}-back`} x1=".45" x2=".2" y1="0" y2="1">
            <stop stopColor="var(--wing-dark)" /><stop offset="1" stopColor="var(--wing-mid)" />
          </linearGradient>
        </defs>
        <g transform={side === 'saved' ? 'translate(252 0) scale(-1 1)' : undefined}>
          <path d="M83 104 245 9 92 170Z" fill={fill('spine')} />
          <path d="M92 170 112 108 245 9 138 133Z" fill={fill('back')} />
          <path d="m92 170 20-62 26 25Z" fill="var(--wing-dark)" opacity=".42" />
          <path d="M7 65 245 9 83 104Z" fill={fill('top')} />
          <path d="M7 65 245 9 29 76Z" fill="white" opacity=".17" />
          <path d="M7 65 245 9 83 104" stroke="white" strokeWidth="1.6" opacity=".71" />
          <path d="M112 108 245 9 177 181Z" fill={fill('front')} />
          <path d="M112 108 245 9 130 128Z" fill="white" opacity=".18" />
          <path d="M177 181 245 9 112 108" stroke="white" strokeWidth="1.3" opacity=".65" />
          <path d="m112 108-20 62M83 104l9 66" stroke="var(--wing-dark)" opacity=".33" />
          <path d="M112 108 177 181" stroke="var(--wing-deep)" opacity=".6" />
        </g>
      </svg>
    </div>
  )
}

const ribbon = 'M620 411C534 449 396 427 336 332C282 247 322 162 382 184C477 218 374 379 187 166'
const shortRibbon = 'M180 0C178 90 104 89 130 125C166 174 200 68 69 114'

function Trails({ id, active }: { id: string; active: Revision | 0 }) {
  const root = active === 0 ? 620 : active === 1 ? 496 : 744
  return (
    <div className="asv-trails" aria-hidden="true">
      <svg className="asv-wide" viewBox="0 0 1240 500" preserveAspectRatio="none">
        <path className="asv-stem" d={`M620 358C620 479 ${root} 407 ${root} 500`} />
        {(['saved', 'offline'] as const).map((side) => {
          const key = `${id}-${side}`
          return (
            <g key={side} className={`asv-${side}`} transform={side === 'saved' ? undefined : 'translate(1240 0) scale(-1 1)'}>
              <defs>
                <linearGradient id={`${key}-a`} gradientUnits="userSpaceOnUse" x1="403" x2="397" y1="150" y2="450">
                  <stop stopColor="var(--wing)" /><stop offset=".38" stopColor="var(--wing-deep)" />
                  <stop offset=".62" stopColor="var(--wing-mid)" /><stop offset="1" stopColor="#b6a8fa" />
                </linearGradient>
                <linearGradient id={`${key}-b`} gradientUnits="userSpaceOnUse" x1="190" x2="412" y1="200" y2="270">
                  <stop stopColor="var(--wing-mid)" /><stop offset=".6" stopColor="var(--wing)" />
                  <stop offset="1" stopColor="var(--wing-mid)" />
                </linearGradient>
                <mask id={`${key}-mask`} maskUnits="userSpaceOnUse" x="125" y="115" width="560" height="370">
                  <path d={ribbon} className="asv-grow" pathLength="1" stroke="white" strokeWidth="66" fill="none" strokeLinecap="round" />
                </mask>
              </defs>
              <g mask={`url(#${key}-mask)`}>
                <path d="M626 428C519 461 392 429 331 335C263 231 327 152 387 177L378 191C336 166 294 248 341 329C403 425 549 437 614 398Z" fill={`url(#${key}-a)`} />
                <path d="M387 177C492 221 370 398 182 172L193 160C377 355 445 232 378 191Z" fill={`url(#${key}-b)`} />
                <path d="M614 398C549 437 403 425 341 329C294 248 336 166 378 191C445 232 377 355 193 160" fill="none" stroke="white" strokeWidth="2" opacity=".74" />
              </g>
              <path className="asv-glint" d={ribbon} pathLength="1" />
            </g>
          )
        })}
      </svg>
      <svg className="asv-small" viewBox="0 0 360 172" preserveAspectRatio="none">
        {(['saved', 'offline'] as const).map((side) => (
          <g key={side} className={`asv-${side}`} transform={side === 'saved' ? undefined : 'translate(360 0) scale(-1 1)'}>
            <path d={shortRibbon} className="asv-grow" pathLength="1" fill="none" stroke="var(--wing)" strokeWidth="11" />
            <path d={shortRibbon} className="asv-glint" pathLength="1" />
          </g>
        ))}
      </svg>
    </div>
  )
}

function Outcome({ side, id, result, inFlight }: {
  side: Destination
  id: string
  result: AutosaveOutcome | undefined
  inFlight: string | null
}) {
  const online = side === 'saved'
  const label = result?.status ?? (online ? 'Saved' : 'Offline')
  const text = inFlight ?? (online ? result?.copy : result?.draft)
  const empty = text === ''
  const caption = inFlight !== null
    ? 'Trying to save…'
    : result
      ? <><span>{result.copy === null ? 'No copy.' : 'Copy saved.'}</span>{' '}<span>{result.draft ? 'Draft kept.' : 'Draft cleared.'}</span></>
      : online ? 'The note goes through.' : 'The connection drops.'
  return (
    <section className={`asv-outcome asv-${side}`} aria-label={label}>
      <Plane id={id} side={side} />
      <h3><Icon name={side} />{label}</h3>
      <p>{caption}</p>
      {text != null && (
        <div className={`asv-receipt${empty ? ' asv-empty' : ''}`} aria-hidden={inFlight !== null}>
          <output aria-label={online ? 'Saved copy' : 'Offline draft'}>{text}</output>
        </div>
      )}
    </section>
  )
}

function CodeText({ step }: { step: Step }) {
  const parts = source[step][0].split(/('Saved'|'Offline'|\b(?:async|function|try|await|catch|return|finally|autosave|save|clearDraft)\b)/g)
  return (
    <code className="asv-source">
      {parts.map((word, i) => {
        if (i % 2 === 0) return word
        const color = word.startsWith("'") ? 'string'
          : ['autosave', 'save', 'clearDraft'].includes(word) ? 'call' : 'keyword'
        return <span className={`asv-${color}`} key={i}>{word}</span>
      })}
    </code>
  )
}

function Editor({ revision, fixed, patching, onBack, onRequest, onReplay, onCompare }: {
  revision: Revision
  fixed: boolean
  patching: boolean
  onBack: () => void
  onRequest: () => void
  onReplay: () => void
  onCompare: () => void
}) {
  const [picked, setPicked] = useState<Step | null>(null)
  const choices = useRef<(HTMLButtonElement | null)[]>([])
  const action = useRef<HTMLButtonElement>(null)
  const selectable = !fixed && !patching
  const changed = revision === 2
  const rows = lines[revision]

  useEffect(() => {
    if (!patching) (selectable ? choices.current[0] : action.current)?.focus({ preventScroll: true })
  }, [revision, patching, selectable])

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destinations: Record<string, number> = {
      ArrowDown: (index + 1) % rows.length,
      ArrowRight: (index + 1) % rows.length,
      ArrowUp: (index + rows.length - 1) % rows.length,
      ArrowLeft: (index + rows.length - 1) % rows.length,
      Home: 0,
      End: rows.length - 1,
    }
    const next = destinations[event.key]
    if (typeof next !== 'number') return
    event.preventDefault()
    setPicked(rows[next]!)
    choices.current[next]?.focus()
  }

  const hint = patching ? 'Moving the reset after the save…'
    : changed ? 'Now a failed save skips the reset.'
    : fixed ? 'This call runs even if the save fails.'
    : picked ? source[picked][1] : 'Pick a line to see what it does.'

  return (
    <div className={`asv-editor${patching ? ' asv-patching' : ''}`}>
      <div className="asv-editor-head">
        <button type="button" className="asv-back" onClick={onBack} disabled={patching}>
          <Icon name="back" />Back to note
        </button>
        <code>autosave()</code>
      </div>
      <div className="asv-lines" role={selectable ? 'radiogroup' : 'group'}
        aria-label={selectable ? 'Select a line of code' : `Revision ${revision} code`}>
        {rows.map((step, index) => {
          const content = <><span className="asv-number" aria-hidden="true">{index + 1}</span><CodeText step={step} /></>
          if (!selectable) {
            return (
              <div key={step} data-step={step} className={`asv-row${step === 'clear' ? changed || patching ? ' asv-added' : ' asv-removed' : ''}`}>
                {content}
              </div>
            )
          }
          return (
            <button type="button" role="radio" key={step} className="asv-row" data-step={step}
              ref={(node) => { choices.current[index] = node }}
              aria-checked={picked === step} aria-label={`Line ${index + 1}, ${source[step][0].trim()}`}
              tabIndex={picked === step || (!picked && index === 0) ? 0 : -1}
              onClick={() => setPicked(step)} onKeyDown={(event) => navigate(event, index)}>
              {content}
            </button>
          )
        })}
      </div>
      <p className="asv-hint" role="status">{hint}</p>
      <button ref={action} type="button" className="asv-primary" disabled={patching || (selectable && picked !== 'clear')}
        onClick={changed ? onReplay : fixed ? onCompare : onRequest}>
        {changed ? 'Replay both paths' : fixed ? 'See revised code' : patching ? 'Making the edit…' : 'Keep the draft on error'}
        <Icon name={changed ? 'replay' : fixed ? 'next' : 'send'} />
      </button>
    </div>
  )
}

const LIMIT = 48
const commits = ['Add autosave', 'Keep the draft on error'] as const

export function Autosave({ onFix }: AutosaveProps) {
  const id = 'asv' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [note, setNote] = useState('Meet me by the clock at six.')
  const [revision, setRevision] = useState<Revision>(1)
  const [fixed, setFixed] = useState(false)
  const [mode, setMode] = useState<Mode>('note')
  const [history, setHistory] = useState<Partial<Record<Revision, Pair>>>({})
  const [flight, setFlight] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const primary = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef<'note' | 'action' | null>(null)
  const flying = mode === 'flight'
  const editor = mode === 'inspect' || mode === 'patch'
  const busy = flying || mode === 'patch'
  const trial = flying ? undefined : history[revision]
  const failed = trial?.offline.draft === ''
  const scene = flying ? 'flight' : mode === 'patch' ? 'patch'
    : editor ? !fixed ? 'inspect' : revision === 1 ? 'original' : 'ready'
    : trial ? failed ? 'lost' : 'kept' : revision === 1 ? 'start' : 'retry'
  const [heading, subhead] = captions[scene]
  const inspectFirst = Boolean(trial && revision === 1)

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (!returnFocus.current || editor) return
    const target = returnFocus.current === 'note' ? textarea : primary
    target.current?.focus({ preventScroll: true })
    returnFocus.current = null
  }, [mode, editor, revision, fixed])

  function afterMotion(ms: number, done: () => void) {
    window.clearTimeout(timer.current)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(done, reduced ? 0 : ms)
  }

  function replay() {
    if (busy || !note.trim()) return
    const pending = Promise.all([exercise(note, true, revision), exercise(note, false, revision)])
    if (document.activeElement !== textarea.current) returnFocus.current = 'action'
    setFlight((n) => n + 1)
    setMode('flight')
    afterMotion(1740, async () => {
      const [saved, offline] = await pending
      setHistory((previous) => ({ ...previous, [revision]: { saved, offline } }))
      setMode('note')
      if (revision === 2) onFix?.({ revision, note, saved: { ...saved }, offline: { ...offline } })
    })
  }

  function requestFix() {
    if (busy || fixed) return
    setMode('patch')
    afterMotion(900, () => {
      setFixed(true)
      setRevision(2)
      setMode('inspect')
    })
  }

  function backToNote() {
    returnFocus.current = 'action'
    setMode('note')
  }

  function restart() {
    returnFocus.current = 'note'
    setFixed(false)
    setRevision(1)
    setMode('note')
    setHistory({})
    setFlight(0)
  }

  return (
    <section className="asv26" aria-labelledby={`${id}-title`}>
      <div className={`asv-shell${editor ? ' asv-coding' : ''}${flying ? ' asv-flying' : ''}`}>
        <header className="asv-intro" aria-live="polite" aria-atomic="true">
          <h2 id={`${id}-title`} key={heading}>{heading}</h2>
          <p>{subhead}</p>
        </header>
        <div className="asv-stage">
          <Trails key={flight} id={id} active={fixed ? revision : 0} />
          <div className="asv-center">
            {editor ? (
              <Editor revision={revision} fixed={fixed} patching={mode === 'patch'} onBack={backToNote}
                onRequest={requestFix} onReplay={replay} onCompare={() => setRevision(2)} />
            ) : (
              <div className="asv-stack">
                <div className="asv-sheet">
                  <Paperclip id={`${id}-clip`} />
                  <div className="asv-note-head">
                    <label htmlFor={`${id}-note`}><Icon name="pencil" />Your test note</label>
                    <span id={`${id}-limit`}>{note.trim() ? `${note.length} / ${LIMIT}` : 'Write a note'}</span>
                  </div>
                  <textarea id={`${id}-note`} ref={textarea} aria-describedby={`${id}-limit`} rows={3}
                    autoComplete="off" spellCheck={false} readOnly={flying} placeholder="Write a short note…"
                    maxLength={LIMIT} value={note} onChange={(event) => {
                      setNote(event.currentTarget.value)
                      setHistory({})
                    }}
                    onKeyDown={(event) => {
                      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !event.nativeEvent.isComposing) {
                        event.preventDefault()
                        replay()
                      }
                    }} />
                  <div className="asv-controls">
                    <button className="asv-primary" type="button" ref={primary} disabled={!note.trim()} aria-disabled={flying}
                      onClick={inspectFirst ? () => setMode('inspect') : replay}>
                      {flying ? 'Testing both paths…' : inspectFirst ? 'Inspect code'
                        : revision === 1 ? 'Run offline edit' : 'Replay both paths'}
                      <Icon name={inspectFirst ? 'code' : revision === 1 ? 'play' : 'replay'} />
                    </button>
                    {trial && (
                      <button className="asv-secondary" type="button" onClick={inspectFirst ? replay : () => setMode('inspect')}
                        aria-label={inspectFirst ? 'Run again' : 'View code'} title={inspectFirst ? 'Run again' : 'View code'}>
                        <Icon name={inspectFirst ? 'replay' : 'code'} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          {(['saved', 'offline'] as const).map((side) => (
            <Outcome key={side} side={side} id={`${id}-plane-${side}`} result={trial?.[side]} inFlight={flying ? note : null} />
          ))}
        </div>
        <footer className="asv-history" role="group" aria-label="Commit history">
          <div className={`asv-track${fixed ? ' asv-two' : ''}`}>
            {fixed ? ([1, 2] as const).map((version) => (
              <button type="button" className="asv-commit" key={version} disabled={busy}
                aria-pressed={version === revision} onClick={() => setRevision(version)}>
                <span>{version}</span>{commits[version - 1]}
              </button>
            )) : (
              <div className="asv-commit" aria-current="true"><span>1</span>{commits[0]}</div>
            )}
          </div>
          {fixed && !editor && (
            <button type="button" className="asv-restart" onClick={restart} disabled={busy}>
              <Icon name="replay" />Restart with this note
            </button>
          )}
        </footer>
      </div>
    </section>
  )
}
