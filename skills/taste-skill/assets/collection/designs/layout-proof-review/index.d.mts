import type { Options as Flow, Proof } from '../proof-flow/index.mjs'

/** One photograph, page crop, editor's note and current review decision. */
export interface Photo extends Omit<Proof, 'heading'> {
  creator: string
}

export interface Options {
  brand: string
  title: string
  lead: string
  body: string
  reviewLabel: string
  nextLabel: string
  returnLabel: string
  cropLabel: string
  sourceLabel: string
  noteLabel: string
  creditLabel: string
  approveLabel: string
  approvedLabel: string
  flagLabel: string
  flaggedLabel: string
  approvedTitle: string
  flaggedTitle: string
  waitingTitle: string
  font: string
  fontWeight: number
  titleScale: number
  tracking: number
  ink: string
  muted: string
  accent: string
  rule: string
  flow: Omit<Flow, 'proofs' | 'interactive' | 'nextLabel' | 'onChange'> & { proofs: Photo[] }
  onChange?: (photo: Photo, index: number) => void
  onReview?: (photo: Photo, index: number) => void
  onCompare?: (photo: Photo, original: boolean) => void
  onDecision?: (photo: Photo, index: number) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
