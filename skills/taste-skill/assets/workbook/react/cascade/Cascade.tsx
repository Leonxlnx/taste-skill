'use client';

import { memo, useCallback, useId, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import './cascade.css';

export interface CascadeChoice {
  id: string;
  label: string;
}

export interface CascadeContext<Choice extends CascadeChoice> {
  choice: Choice;
  choices: readonly Choice[];
  choose: (id: string) => void;
}

export interface CascadeLayer<Choice extends CascadeChoice> {
  id: string;
  name: string;
  /** Declare the part of the choice this layer uses. Omit for a static layer. */
  select?: (choice: Choice) => unknown;
  render: (context: CascadeContext<Choice>) => ReactNode;
}

export type CascadeMode = 'naive' | 'memoized';

export interface CascadeProps<Choice extends CascadeChoice> {
  choices: readonly Choice[];
  layers: readonly CascadeLayer<Choice>[];
  /** IDs of the previous and current choices in the initial comparison. */
  initialEdit?: readonly [string, string];
  initialMode?: CascadeMode;
  initialExpanded?: boolean;
  instruction?: ReactNode;
  appLabel?: string;
  className?: string;
}

type IconName = 'join' | 'split' | 'render' | 'undo' | 'redo' | 'arrow' | 'skip';

function Icon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      {name === 'join' && <path d="m3 11 9-4 9 4-9 4-9-4Zm0 5 9 4 9-4" />}
      {name === 'split' && <path d="m3 6 9-4 9 4-9 4-9-4Zm0 6 9 4 9-4M3 18l9 4 9-4" />}
      {name === 'render' && <path d="M20 10a8.3 8.3 0 0 0-14-4L3.5 8.5M3.5 4v4.5H8M4 14a8.3 8.3 0 0 0 14 4l2.5-2.5m0 4.5v-4.5H16" />}
      {name === 'undo' && <path d="M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2" />}
      {name === 'redo' && <path d="m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6v2" />}
      {name === 'arrow' && <path d="M3 12h17m-6-6 6 6-6 6" />}
      {name === 'skip' && <path d="M6 12h12" />}
    </svg>
  );
}

type ContentsProps = { paint: () => ReactNode; revision: number; source: unknown; inputs: unknown; selection: unknown };

// Keep interactive descendants mounted. The outer paper can move and change
// its outline without rerendering the contents of an unchanged layer.
const Contents = memo(
  function Contents({ paint }: ContentsProps) { return <>{paint()}</>; },
  (a, b) => a.source === b.source && a.inputs === b.inputs &&
    a.revision === b.revision && Object.is(a.selection, b.selection),
);

interface Edit {
  before: string | undefined;
  after: string | undefined;
  reversed: boolean;
  revision: number;
  fullRevision: number;
  mode: CascadeMode;
}

function resolveEdit<C extends CascadeChoice>(choices: readonly C[], edit: Edit) {
  if (edit.before === undefined && edit.after === undefined) {
    return { before: choices[0], after: choices[1] ?? choices[0] };
  }
  const before = choices.find(item => item.id === edit.before);
  const after = choices.find(item => item.id === edit.after);
  // When either choice disappears, keep the surviving choice. A comparison
  // against an arbitrary replacement would also create a misleading Undo.
  const current = after ?? before ?? choices[0];
  return { before: before ?? current, after: current };
}

function advance(last: Edit, before: string, after: string, reversed: boolean): Edit {
  return {
    ...last, before, after, reversed, revision: last.revision + 1,
    fullRevision: last.fullRevision + (last.mode === 'naive' ? 1 : 0),
  };
}

// Only explicitly marked groups opt in. Ordinary controls in supplied layers
// keep their own keyboard behavior, including native page scrolling.
function moveChoice(event: KeyboardEvent<HTMLElement>) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const group = target.parentElement;
  if (!group?.hasAttribute('data-cascade-options')) return;
  const items = Array.from(group.querySelectorAll<HTMLButtonElement>(':scope > button[aria-pressed]:enabled'));
  const index = items.indexOf(target);
  if (index < 0 || items.length < 2) return;
  const forward = (event.key === 'ArrowRight') !== (getComputedStyle(group).direction === 'rtl');
  const next = items[(index + (forward ? 1 : -1) + items.length) % items.length];
  if (!next) return;
  event.preventDefault();
  next.focus({ preventScroll: true });
  next.click();
}

export function Cascade<Choice extends CascadeChoice>({
  choices,
  layers,
  initialEdit,
  initialMode = 'memoized',
  initialExpanded = true,
  instruction = 'Make a selection to simulate a React update.',
  appLabel = 'Application preview',
  className = '',
}: CascadeProps<Choice>) {
  const heading = useId();
  const preview = useId();
  const [expanded, setExpanded] = useState(initialExpanded);
  const [edit, setEdit] = useState<Edit>(() => ({
    before: initialEdit?.[0] ?? choices[0]?.id,
    after: initialEdit?.[1] ?? choices[1]?.id ?? choices[0]?.id,
    revision: 0,
    fullRevision: 0,
    reversed: false,
    mode: initialMode,
  }));
  const { mode } = edit;
  const { before, after } = resolveEdit(choices, edit);
  const choose = useCallback((id: string) => {
    if (!choices.some(item => item.id === id)) return;
    setEdit(last => {
      const current = resolveEdit(choices, last).after;
      if (!current || current.id === id) return last;
      return advance(last, current.id, id, false);
    });
  }, [choices]);
  if (!before || !after || !layers.length) return null;

  const hasEdit = before.id !== after.id;
  const reverse = () => setEdit(last => advance(last, after.id, before.id, !last.reversed));
  const context = { choices, choice: after, choose };
  const comparison = layers.map(layer => {
    const selection = layer.select?.(after);
    const affected = hasEdit &&
      (mode === 'naive' || !Object.is(layer.select?.(before), selection));
    return { layer, selection, affected };
  });
  const total = comparison.filter(row => row.affected).length;
  const pulse = mode + '-' + edit.revision;
  const spacing = Math.min(1, 3 / Math.max(1, layers.length - 1));

  return (
    <section className={('cascade ' + className).trim()} aria-labelledby={heading}
      data-expanded={expanded} data-mode={mode} onKeyDown={moveChoice}>
      <div className="cascade__shell">
        <div className="cascade__intro">
          <h2 className="cascade__heading" id={heading} aria-label={total + ' of ' + layers.length + ' components rendered'}>
            <span className="cascade__count">
              <span key={total} className="cascade__number">{total}</span>
              <span className="cascade__slash" aria-hidden="true">/</span>
              <span className="cascade__sr"> of </span>
              <span>{layers.length}</span>
            </span>
            <span className="cascade__metric">components<br />rendered</span>
          </h2>
          <p>{instruction}</p>
        </div>

        <div className="cascade__modes" role="group" aria-label="Render strategy" data-cascade-options="">
          {(['naive', 'memoized'] as const).map(value => (
            <button type="button" className="cascade__mode" key={value}
              onClick={() => setEdit(last => last.mode === value ? last : { ...last, mode: value })}
              aria-pressed={mode === value}>
              {value === 'naive' ? 'Naive' : 'Memoized'}
            </button>
          ))}
        </div>

        <button type="button" className="cascade__toggle" aria-controls={preview}
          onClick={() => setExpanded(open => !open)}>
          <Icon name={expanded ? 'join' : 'split'} />
          {expanded ? 'Assemble' : 'Separate'}
          <span className="cascade__sr"> the application layers</span>
        </button>

        <div className="cascade__scene" role="group" id={preview} aria-label={appLabel}>
          <div className="cascade__lens">
            <div className="cascade__stack">
              {comparison.map(({ layer, selection, affected }, index) => (
                <div className="cascade__layer" key={layer.id} data-layer={layer.id}
                  data-rendered={affected}
                  style={{ '--cascade-level': ((layers.length - 1) / 2 - index) * spacing } as CSSProperties}>
                  <div className="cascade__surface">
                    <Contents
                      source={layer}
                      inputs={choices}
                      selection={selection}
                      revision={edit.fullRevision}
                      paint={() => layer.render(context)}
                    />
                  </div>
                  <div className="cascade__ink" aria-hidden="true">
                    {affected && <span className="cascade__pulse" key={pulse} />}
                    <span className="cascade__stamp"><Icon name="render" /></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="cascade__report">
          <div className="cascade__trace">
            {hasEdit && <><span>{before.label}</span><Icon name="arrow" /></>}
            <strong>{after.label}</strong>
            <button type="button" className="cascade__undo" onClick={reverse} disabled={!hasEdit}>
              <Icon name={hasEdit && edit.reversed ? 'redo' : 'undo'} />
              {hasEdit && edit.reversed ? 'Redo' : 'Undo'}
            </button>
          </div>
          <ul className="cascade__list" aria-label="Components in page order">
            {comparison.map(({ layer, affected }) => (
              <li key={layer.id} data-rendered={affected}>
                <span className="cascade__symbol"><Icon name={affected ? 'render' : 'skip'} /></span>
                <span>{layer.name}</span>
                <span className="cascade__result">{affected ? 'Rendered' : 'Skipped'}</span>
              </li>
            ))}
          </ul>
        </div>
        <span className="cascade__sr" role="status" aria-atomic="true">
          {after.label}. {mode === 'naive' ? 'Naive' : 'Memoized'} update. {total} of {layers.length} rendered.
        </span>
      </div>
    </section>
  );
}
