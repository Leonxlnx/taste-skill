'use client'

import type { CoverChange } from './Coverprint'
import { useState } from 'react'
import Coverprint, { type CoverPhoto, type CoverSelection, type CoverprintProps } from './Coverprint'

export type ExampleProps = {
  /** Directory holding the four unmodified files. Individual URLs win. */
  baseUrl?: string
  urls?: Partial<Record<'lineup' | 'watching' | 'turn' | 'exit', string>>
  onChange?: CoverprintProps['onChange']
}

const commons = 'https://commons.wikimedia.org/wiki/File:'
const by2 = 'https://creativecommons.org/licenses/by/2.0/'
const author = 'Carlos Eduardo Joos'

export function nazarePhotos({ baseUrl = '.', urls = {} }: ExampleProps = {}) {
  const local = (file: string) => baseUrl.replace(/\/$/, '') + '/' + file
  return [
    {
      id: 'lineup', src: urls.lineup ?? local('01-the-lineup.jpg'), width: 1920, height: 1280,
      name: 'The lineup', date: 'October 2016', photographer: 'Dmytro Barylo (dim_onlines)',
      alt: 'Surfers carrying bright boards meet the foam on the sand at Nazaré.',
      title: 'Nazaré shoreline surfers',
      source: commons + 'Nazar%C3%A9_shoreline_surfers_%28Unsplash%29.jpg',
      license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      bright: true, focus: { x: .765, y: .305 }, zoom: 1.46,
    },
    {
      id: 'watching', src: urls.watching ?? local('02-watching.jpg'), width: 1920, height: 1280,
      name: 'The lookout', date: '20 December 2015', photographer: 'Luís Ascenso',
      alt: 'A solitary onlooker faces a breaking wave in black and white.',
      title: 'Nazaré Praia Do Norte Big Wave',
      source: commons + 'Nazar%C3%A9_Praia_Do_Norte_Big_Wave_%28133367589%29.jpeg',
      license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
      bright: true, focus: { x: .254, y: .515 }, zoom: 1.12,
    },
    {
      id: 'turn', src: urls.turn ?? local('05-the-turn.jpg'), width: 1920, height: 1280,
      name: 'The turn', date: '12 March 2023', photographer: author,
      alt: 'A surfer on a yellow board carves a white arc across a vast green wave.',
      title: '10 meters - Nazaré - Portugal',
      source: commons + '10_meters_-_Nazar%C3%A9_-_Portugal_-_Flickr_-_Carlos_Eduardo_Joos.jpg',
      license: 'CC BY 2.0', licenseUrl: by2,
      focus: { x: .609, y: .473 }, zoom: 1.4,
    },
    {
      id: 'exit', src: urls.exit ?? local('06-the-exit.jpg'), width: 1920, height: 1280,
      name: 'The escape', date: '12 March 2023', photographer: author,
      alt: 'A surfer raises both arms amid the spray from a breaking wave.',
      title: 'Escaping from a big one',
      source: commons + 'Escaping_from_a_big_one_%2852763356303%29.jpg',
      license: 'CC BY 2.0', licenseUrl: by2,
      bright: true, focus: { x: .629, y: .447 }, zoom: 1.34,
    },
  ] as const satisfies readonly [CoverPhoto, CoverPhoto, CoverPhoto, CoverPhoto]
}

export function Example(props: ExampleProps = {}) {
  const [cover, setCover] = useState<Partial<CoverSelection>>({ photoId: 'turn' })
  return <main className="cp-example" data-cover={cover.photoId}>
    <Coverprint photos={nazarePhotos(props)} initial={cover}
      onChange={next => {
        setCover({ photoId: next.photoId, format: next.format, focus: next.focus, zoom: next.zoom })
        props.onChange?.(next)
      }} />
  </main>
}

export default Example

/** Preview the crop in the original photograph's pixel coordinates. */
export function WithResult() {
  const [proof, setProof] = useState<CoverChange>()
  const rect = proof?.sourceRect
  return <>
    <Example onChange={setProof} />
    {proof && rect && <section aria-label="Print proof">
      <h2>{proof.photo.title}</h2>
      <p>Crop from {Math.round(rect.x * proof.photo.width)}, {Math.round(rect.y * proof.photo.height)} px.</p>
      <p>Print area {Math.round(rect.width * proof.photo.width)} × {Math.round(rect.height * proof.photo.height)} px.</p>
    </section>}
  </>
}
