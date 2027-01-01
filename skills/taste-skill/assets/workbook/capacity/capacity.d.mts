export interface Slot {
  id?: string
  day: string
  start: number
  end: number
  resources: readonly string[]
}
export function conflicts<T extends Slot>(records: readonly T[], candidate: Slot, ignoreId?: string): T[]
export function nextSlot(records: readonly Slot[], candidate: Slot, limit?: number, ignoreId?: string): number | null
export interface Booking extends Slot { id: string; title: string }
export interface Choice { id: string; label: string }
export interface Options {
  title: string
  days: readonly Choice[]
  resources: readonly Choice[]
  bookings?: readonly Booking[]
  open?: number
  close?: number
  initialDay?: string
  labels?: Partial<Record<'day'|'resources'|'title'|'start'|'duration'|'add'|'save'|'cancel'|'undo'|'available'|'unavailable'|'collision'|'invalid'|'use'|'saved'|'undone', string>>
  onChange?: (rows: Booking[], action: 'save' | 'undo') => void
  ready?: (api: {snapshot(): Booking[]}) => void
}
export function mount(root: HTMLElement, options: Options): () => void
