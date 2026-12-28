export interface ImprintOptions {
  /** Called with the new expanded state when the panel opens or closes. */
  onChange?: (open: boolean) => void
}

/** Cleanup restores the original lettering and panel state. Remounting cleans up first. */
export declare function mount(root: HTMLElement, options?: ImprintOptions): () => void
