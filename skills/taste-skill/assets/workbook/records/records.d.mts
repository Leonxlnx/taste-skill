export type Value = string | number | boolean

export interface Rule {
  pattern: RegExp
  /** Read the complete match. Numeric results must be finite. */
  read?: (raw: string) => Value
}

export type Schema = Readonly<Record<string, Rule>>

export interface Hit<V extends Value = Value> {
  raw: string
  /** UTF-16 offsets with an exclusive end. */
  start: number
  end: number
  value: V
  /** Original zero-based regex match index, before overlapping hits are filtered. */
  index: number
}

type Key<S> = Extract<keyof S, string | number>
type Parsed<R extends Rule> = R extends { read: (raw: string) => infer V extends Value }
  ? V : 'read' extends keyof R ? Value : string

export type Field<S extends Schema = Schema> = {
  [K in Key<S>]: { name: `${K}`, hits: Hit<Parsed<S[K]>>[] }
}[Key<S>]

export interface Change<S extends Schema = Schema> {
  values: { -readonly [K in Key<S> as `${K}`]: Parsed<S[K]> | null }
  name: `${Key<S>}`
  hit: Hit<Parsed<S[Key<S>]>> | undefined
  count: number
}

export interface Options<S extends Schema = Schema> {
  text?: string
  schema?: S
  active?: string
  /** Choose an original match index. Undefined selects the first available hit. */
  choices?: Readonly<Record<string, number | undefined>>
    | ((name: `${Key<S>}`, hits: Hit<Parsed<S[Key<S>]>>[]) => number | undefined)
  onChange?: (change: Change<S>) => void
}

export function extract<S extends Schema>(text: string, schema: S): Field<S>[]
/** Cleanup restores the source, result and proof slots. */
export function mount<S extends Schema = Schema>(root: HTMLElement, options?: Options<S>): () => void
