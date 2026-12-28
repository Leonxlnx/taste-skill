import type {Options as Search, Entry} from '../collection-search/index.mjs'
import type {Options as Wall} from '../work-actions/index.mjs'
import type {Options as Rail} from '../collection-rail/index.mjs'

type Shared = 'font'|'headFont'|'ink'|'paper'|'accent'
export interface Options extends Pick<Search, Shared|'title'|'onPhoto'|'cover'> {
  items:Entry[]
  /** Indices of the large and small featured prints. */
  featured:[number, number]
  search:Omit<Search, Shared|'title'|'cover'|'items'|'onPhoto'|'overlay'|'onSelect'|'renderCollection'|'scrollParent'>
  archive:Omit<Wall, Shared|'items'|'typeColor'|'onSave'|'onCompare'>
  rail:Omit<Rail,'font'|'ink'|'paper'|'captionFont'|'text'|'chapters'|'onSelect'|'onChange'>
  onSave?:Wall['onSave']
  onCompare?:Wall['onCompare']
  onChange?:(chapter:number)=>void
}
export declare function mount(root: HTMLElement,options: Options):()=>void
