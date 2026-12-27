"use client";

import {
  cloneElement, useId, useLayoutEffect, useRef, useState,
  type CSSProperties, type KeyboardEvent, type ReactElement,
} from "react";
import "./inspector.css";

export type InspectorOption = readonly [value: string, suggestion: string];

export interface InspectorTarget {
  readonly id: string;
  /** Human-readable name for selection and announcements. */
  readonly label: string;
  /** Source component name, independent of production minification. */
  readonly name: string;
  /** The editable string prop on this exact element. */
  readonly prop: string;
  readonly element: ReactElement;
  readonly options: readonly [InspectorOption, InspectorOption, ...InspectorOption[]];
  /** One-based line of the prop in the caller's file. */
  readonly line?: number;
  /** Relative width in the final row. Omit for a full-width strip. */
  readonly weight?: number;
}

export interface InspectorEdit {
  readonly action: "edit" | "undo" | "redo";
  readonly id: string;
  readonly file: string;
  readonly line: number;
  readonly name: string;
  readonly prop: string;
  readonly previous: string;
  readonly value: string;
  /** Complete post-edit snapshot keyed by target ID. */
  readonly values: Readonly<Record<string, string>>;
}

export interface InspectorProps {
  file: string;
  targets: readonly InspectorTarget[];
  initialTarget?: string;
  onEdit?: (edit: InspectorEdit) => void;
  label?: string;
  previewLabel?: string;
  suggestionsLabel?: string;
  className?: string;
  style?: CSSProperties;
}

type Step = { id: string; from: string; to: string };
type Action = { type: "pick"; id: string } | { type: "edit"; to: string } | { type: "undo" | "redo" };
type Model = { selected: string; values: Record<string, string>; undo: Step[]; redo: Step[]; message: string };

function initialValue(target: InspectorTarget): string {
  const prop = (target.element.props as Record<string, unknown>)[target.prop];
  return target.options.find(([candidate]) => candidate === prop)?.[0] ?? target.options[0][0];
}

function begin({ targets, initialTarget }: InspectorProps): Model {
  const selected = targets.find(t => t.id === initialTarget) ?? targets[0]!;
  return {
    selected: selected.id, undo: [], redo: [], message: "",
    values: Object.fromEntries(targets.map(t => [t.id, initialValue(t)])),
  };
}

function propertyLine(target: InspectorTarget, index: number) {
  return target.line ?? 2 + 3 * index;
}

function sourceLiteral(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\n", "&#10;");
}

function revise(state: Model, action: Action, targets: readonly InspectorTarget[]): Model {
  const { selected, values, undo, redo } = state;
  if (action.type === "pick") {
    const target = targets.find(t => t.id === action.id)!;
    return { ...state, selected: target.id, message: `${target.label} selected. ${target.name}, ${target.prop}.` };
  }
  const step = action.type === "edit" ? { id: selected, from: values[selected]!, to: action.to }
    : action.type === "undo" ? undo[undo.length - 1] : redo[redo.length - 1];
  if (!step || step.from === step.to) return state;
  const target = targets.find(t => t.id === step.id)!;
  const value = action.type === "undo" ? step.from : step.to;
  const suggestion = target.options.find(([item]) => item === value)![1];
  return {
    selected: step.id,
    values: { ...values, [step.id]: value },
    undo: action.type === "undo" ? undo.slice(0, -1) : [...undo.slice(-99), step],
    redo: action.type === "undo" ? [...redo, step] : action.type === "redo" ? redo.slice(0, -1) : [],
    message: `${action.type === "undo" ? "Undid edit. " : ""}${target.label}. ${suggestion}.`,
  };
}

function Icon({ name }: { name: "pick" | "undo" | "redo" | "check" | "code" | "suggest" | "angle" }) {
  const paths = {
    pick: "M3 9V4a1 1 0 0 1 1-1h5m5 0h5a1 1 0 0 1 1 1v5M3 14v5a1 1 0 0 0 1 1h5m1-10 11 4.3-5 1.7-1.7 5z",
    undo: "M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2",
    redo: "M15 5l6 6-6 6m5-6H10a6 6 0 0 0-6 6v2",
    check: "m5 12 4.5 4.5L19 7",
    code: "m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16",
    suggest: "M3 18h3c6 0 6-12 12-12h3m-4-4 4 4-4 4M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4",
    angle: "M4 12h15m-6-6 6 6-6 6",
  };
  return <svg className="fi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

// The same geometry drives the moving outline, its handles and the lead.
// Route under adjacent columns so that the lead stays clear of their content.
type Bounds = { x: number; y: number; w: number; h: number; bottom: number };
function Trace({ selected }: { selected: string }) {
  const overlay = useRef<HTMLDivElement>(null);
  const current = useRef<Bounds | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const lead = useRef<SVGPathElement>(null);
  const pin = useRef<SVGCircleElement>(null);
  useLayoutEffect(() => {
    // This child's layout effect runs before React attaches the parent ref.
    const root = overlay.current?.parentElement;
    if (!root) return;
    const target = root.querySelector<HTMLElement>('.fi-hit[aria-pressed="true"]');
    const page = root.querySelector<HTMLElement>(".fi-page");
    const line = root.querySelector<HTMLElement>(".fi-highlight");
    if (!target || !page || !line) return;
    let raf = 0;
    let active = true;
    let previousLayout = "";
    const measure = (animate: boolean) => {
      if (!active) return;
      const base = root.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      const edge = page.getBoundingClientRect();
      const end = line.getBoundingClientRect();
      const compact = end.top > edge.bottom;
      const endX = (compact ? end.right : end.left) - base.left;
      const endY = end.top - base.top + end.height / 2;
      const turnX = compact ? edge.right - base.left + Math.min(13, edge.width * .036)
        : (edge.right - base.left + endX) / 2;
      const below = edge.bottom - base.top + (compact ? 12 : 17);
      const to = { x: rect.left - base.left, y: rect.top - base.top, w: rect.width, h: rect.height,
        bottom: Number(rect.right < edge.right - 1) };
      // The first ResizeObserver delivery is often identical to this measurement.
      // Ignore it without discarding real changes that resize every observed box.
      const layout = [to.x, to.y, to.w, to.h, endX, endY, turnX, below].join(",");
      if (previousLayout === layout) return;
      previousLayout = layout;
      cancelAnimationFrame(raf);
      const from = current.current ?? to;
      const motion = animate && current.current && !root.matches(":focus-visible, :has(:focus-visible)")
        && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const start = performance.now();
      function draw(now: number) {
        if (!active || !frame.current || !lead.current || !pin.current) return;
        const progress = motion ? Math.max(0, Math.min(1, (now - start) / 265)) : 1;
        const t = 1 - (1 - progress) ** 3;
        const mix = (a: number, b: number) => a + (b - a) * t;
        const x = mix(from.x, to.x), y = mix(from.y, to.y);
        const w = mix(from.w, to.w), h = mix(from.h, to.h);
        const bottom = mix(from.bottom, to.bottom);
        current.current = { x, y, w, h, bottom };
        Object.assign(frame.current.style, { transform: `translate(${x}px,${y}px)`, width: `${w}px`, height: `${h}px` });
        const sx = x + w * Math.min(1, 1.5 - bottom);
        const sy = y + h * Math.min(1, .5 + bottom);
        const bend = sy + (below - sy) * bottom;
        const dirY = Math.sign(endY - bend);
        const radius = Math.max(0, Math.min(14, (turnX - sx) / 3, Math.abs(endX - turnX), Math.abs(endY - bend) / 2));
        const entry = Math.min(radius * bottom, Math.max(0, bend - sy));
        const path = `M${sx} ${sy} V${bend - entry} Q${sx} ${bend} ${sx + entry} ${bend} H${turnX - radius} Q${turnX} ${bend} ${turnX} ${bend + dirY * radius} V${endY - dirY * radius} Q${turnX} ${endY} ${turnX + (compact ? -radius : radius)} ${endY} H${endX}`;
        lead.current.setAttribute("d", path);
        pin.current.setAttribute("cx", String(endX));
        pin.current.setAttribute("cy", String(endY));
        if (progress < 1) raf = requestAnimationFrame(draw);
      }
      draw(start);
    };
    measure(true);
    const observer = new ResizeObserver(() => measure(false));
    [root, target, page, line].forEach(node => observer.observe(node));
    return () => { active = false; observer.disconnect(); cancelAnimationFrame(raf); };
  }, [selected]);
  return (
    <div className="fi-trace" ref={overlay} aria-hidden="true">
      <div className="fi-outline" ref={frame}><i/><i/><i/><i/></div>
      <svg width="100%" height="100%" fill="none">
        <path ref={lead} stroke="currentColor" strokeWidth="2"/>
        <circle ref={pin} r="4" fill="currentColor"/>
      </svg>
    </div>
  );
}

/** A changed set of targets starts a fresh document. New content in an
 * existing element can rerender without resetting the visitor's edits. */
export function Inspector(props: InspectorProps) {
  if (props.targets.length === 0) return null;
  const ids = new Set<string>();
  let columns = false;
  const schema = props.targets.map(t => {
    if (ids.has(t.id)) throw new Error("Duplicate Inspector target " + t.id);
    ids.add(t.id);
    if (t.weight !== undefined) {
      if (!Number.isFinite(t.weight) || t.weight <= 0) throw new Error("Expected a positive column weight");
      columns = true;
    } else if (columns) {
      throw new Error("Place full-width Inspector targets before the final row of columns");
    }
    const options = t.options.map(([value]) => value);
    if (options.length < 2 || new Set(options).size !== options.length) {
      throw new Error("Inspector needs at least two unique values for " + t.id);
    }
    return [t.id, t.name, t.prop, options];
  });
  return <Editor key={JSON.stringify([props.file, schema])} {...props} />;
}

function Editor(props: InspectorProps) {
  const { file, targets, onEdit, className = "", style,
    label = "Code inspector", previewLabel = "Page preview", suggestionsLabel = "Suggested edits" } = props;
  const [state, setState] = useState(() => begin(props));
  const { selected, values } = state;
  const stage = useRef<HTMLDivElement>(null);
  const editorId = useId();
  const index = targets.findIndex(target => target.id === selected);
  const spec = targets[index]!;
  const number = propertyLine(spec, index) - 1;
  const value = values[selected]!;
  const weights = targets.flatMap(t => t.weight === undefined ? [] : [t.weight]);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const columns = weights.map(weight => (weight * 100 / total) + "%").join(" ") || "100%";

  // Emit from the user's event, never from a reducer, render or effect.
  function dispatch(action: Action) {
    const next = revise(state, action, targets);
    if (next === state) return;
    setState(next);
    if (action.type === "pick" || !onEdit) return;
    const owner = targets.findIndex(t => t.id === next.selected);
    const target = targets[owner]!;
    onEdit({
      action: action.type, id: target.id, name: target.name, prop: target.prop,
      file, line: propertyLine(target, owner), previous: values[target.id]!,
      value: next.values[target.id]!, values: { ...next.values },
    });
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !event.altKey) {
      event.preventDefault();
      dispatch({ type: event.shiftKey ? "redo" : "undo" });
    } else if (event.key === "Escape") {
      stage.current?.querySelector<HTMLButtonElement>('.fi-hit[aria-pressed="true"]')?.focus();
    }
  }
  return (
    <section className={("fi " + className).trim()} style={style} aria-label={label} onKeyDown={onKeyDown}>
      <div className="fi-canvas">
        <div className="fi-tools">
          <span className="fi-prompt"><Icon name="pick" />Pick an element<span> to edit</span></span>
          <div className="fi-history">
            <button type="button" className="fi-command" aria-label="Undo" title="Undo" aria-disabled={!state.undo.length} onClick={() => dispatch({ type: "undo" })}>
              <Icon name="undo" /><span>Undo</span>
            </button>
            <button type="button" className="fi-command" aria-label="Redo" title="Redo" aria-disabled={!state.redo.length} onClick={() => dispatch({ type: "redo" })}>
              <Icon name="redo" /><span>Redo</span>
            </button>
          </div>
        </div>
        <div className="fi-stage" ref={stage}>
          <div className="fi-page" style={{ gridTemplateColumns: columns }} role="group" aria-label={previewLabel}>
            {targets.map(target => (
              <button type="button" key={target.id} className="fi-hit" data-hit={target.id}
                style={{ gridColumn: target.weight === undefined ? "1 / -1" : "auto" }}
                aria-controls={editorId} aria-pressed={selected === target.id}
                onClick={() => dispatch({ type: "pick", id: target.id })}>
                <span className="fi-visuallyHidden">Inspect {target.label}. </span>
                {cloneElement(target.element, { [target.prop]: values[target.id] })}
              </button>
            ))}
          </div>
          <div className="fi-editor" id={editorId} role="group" aria-label={`Editing ${spec.label}`}>
            <div className="fi-file"><Icon name="code"/>{file}</div>
            <code className="fi-code" style={{ "--fi-number-width": Math.max(2, String(number + 2).length) + "ch" } as CSSProperties}>
              <span className="fi-line"><span aria-hidden="true">{number}</span><span key={selected} className="fi-type">&lt;{spec.name}</span></span>
              <span className="fi-line fi-highlight">
                <span aria-hidden="true">{number + 1}</span>
                <span className="fi-attribute">{spec.prop}=<span key={value} className="fi-value">"{sourceLiteral(value)}"</span></span>
              </span>
              <span className="fi-line"><span aria-hidden="true">{number + 2}</span><span>/&gt;</span></span>
            </code>
            <div className="fi-suggestions" role="group" aria-label={suggestionsLabel}>
              <span className="fi-suggestTitle"><Icon name="suggest" />{suggestionsLabel}</span>
              {spec.options.map(([key, text], index) => {
                const active = value === key;
                return (
                  <button type="button" key={index} aria-pressed={active} className="fi-option"
                    onClick={() => dispatch({ type: "edit", to: key })}>
                    <span key={key}>{text}</span>
                    <Icon name={active ? "check" : "angle"} />
                  </button>
                );
              })}
            </div>
          </div>
          <Trace selected={selected}/>
        </div>
        <span className="fi-visuallyHidden" role="status">{state.message}</span>
      </div>
    </section>
  );
}
