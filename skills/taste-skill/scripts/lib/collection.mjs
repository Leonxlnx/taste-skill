// The same read-only catalogue backs the CLI and the local gallery.
import { readFileSync } from 'node:fs'
import { catalogue } from '../../assets/collection/search.mjs'
export { groups, words } from '../../assets/collection/search.mjs'
export const entries = JSON.parse(readFileSync(new URL('../../assets/collection/parts.json', import.meta.url), 'utf8'))
export const {entry,find,sources}=catalogue(entries)
