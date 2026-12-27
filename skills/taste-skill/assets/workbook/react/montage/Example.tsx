'use client'

import { useState } from 'react'
import { Montage, type MontageProject, type MontageSelection } from './Montage'

const commons = 'https://commons.wikimedia.org/wiki/File:'
const by2 = { name: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' }
const by4 = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }
const share4 = { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }
const zero = { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' }

export const projects: readonly MontageProject[] = [
  {
    id: 'ice',
    title: 'Greenland',
    images: [
      {
        id: 'nord', src: './ice/nord.jpg', width: 1920, height: 1280,
        caption: 'Northwest Fjord, April 2014',
        alt: 'Rock faces cast long blue shadows across the frozen fjord towards Nord Glacier.',
        photographer: 'NASA / Michael Studinger',
        source: commons + 'Fjord_east_Greenland_(13673908485).jpg', license: by2,
      },
      {
        id: 'north', src: './ice/north.jpg', width: 1224, height: 1632,
        caption: 'Northern Greenland, March 2014',
        alt: 'Rows of rippled ice stretch towards the horizon, seen from the air.',
        photographer: 'NASA / Christy Hansen',
        source: commons + 'North_Greenland_Glacier_(13112464385).jpg', license: by2,
      },
      {
        id: 'iceberg', src: './ice/iceberg.jpg', width: 1920, height: 1440, focus: [0.45, 0.53],
        caption: 'Iceberg in sea ice, April 2014',
        alt: 'A single broken ridge of ice rises from a sheet of blue-grey sea ice.',
        photographer: 'NASA / George Hale',
        source: commons + 'Iceberg_in_sea_ice_(13651149094).jpg', license: by2,
      },
      {
        id: 'east', src: './ice/east.jpg', width: 1920, height: 1080, focus: [0.72, 0.45],
        caption: 'East Greenland, April 2014',
        alt: 'A wing arcs over the cliff above a heavily crevassed glacier.',
        photographer: 'NASA / Jim Yungel',
        source: commons + 'East_Greenland_glacier_(13798525543).jpg', license: by2,
      },
    ],
  },
  {
    id: 'villa',
    title: 'Polignano',
    images: [
      {
        id: 'beach', src: './villa/beach.jpg', width: 1280, height: 1707, focus: [0.44, 0.74],
        caption: 'Lama Monachile, June 2022',
        alt: 'Swimmers in turquoise water beneath the bridge and houses of Polignano a Mare.',
        photographer: 'Photo2023',
        source: commons + 'Lama_Monachile_2022_(2).jpg', license: by4,
      },
      {
        id: 'dawn', src: './villa/dawn.jpg', width: 1920, height: 1281, focus: [0.22, 0.42],
        caption: 'Sunrise over the Adriatic, May 2024',
        alt: 'Morning sun on the Adriatic beside the shadowed cliff of the old town.',
        photographer: 'Gianluca Scardazza',
        source: commons + 'Alba_Di_Polignano.jpg', license: zero,
      },
      {
        id: 'coast', src: './villa/polignano.jpg', width: 1920, height: 1080, focus: [0.5, 0.6],
        caption: 'The waterfront, September 2019',
        alt: 'Two boats float beyond the limestone waterfront of Polignano a Mare.',
        photographer: 'acediscovery',
        source: commons + 'Polignano-a-Mare.jpg', license: by4,
      },
      {
        id: 'cliff', src: './villa/monachile.jpg', width: 1920, height: 1281, focus: [0.33, 0.56],
        caption: 'Beneath the old town, May 2024',
        alt: 'A pebble shore faces the sheer face of the cliff and the houses above it.',
        photographer: 'Gianluca Scardazza',
        source: commons + 'Il_Monachile.jpg', license: zero,
      },
    ],
  },
  {
    id: 'lilt',
    title: 'On stage',
    images: [
      {
        id: 'piano', src: './lilt/piano-silhouette.jpg', width: 900, height: 600, focus: [0.69, 0.41],
        caption: 'Jon Hopkins, Oslo, 2022',
        alt: 'Backlit stage haze silhouettes Jon Hopkins at the keyboard in Sentrum Scene.',
        photographer: 'Stian Schløsser Møller',
        source: commons + 'Hopkins_Sentrum_Scene_2022_210342.jpg', license: share4,
      },
      {
        id: 'hess', src: './lilt/hess-is-more.jpg', width: 667, height: 1000, focus: [0.57, 0.73],
        caption: 'Hess Is More, Copenhagen, 2014',
        alt: 'Blue and red beams cross over the musicians at Sound of Copenhagen.',
        photographer: 'Per Lange',
        source: commons + 'Hess_Is_More,_Live_at_Sound_Of_Copenhagen,_2014.jpg', license: share4,
      },
      {
        id: 'ensemble', src: './lilt/open-air-ensemble.jpg', width: 1500, height: 1000, focus: [0.43, 0.6],
        caption: 'Ólafur Arnalds, Madrid, 2018',
        alt: 'A pianist, strings and percussionists perform under trees at an outdoor auditorium.',
        photographer: '© Ayuntamiento de Madrid',
        source: commons + 'El_island%C3%A9s_%C3%93lafur_Arnalds_hipnotiza_a_Usera_con_su_propuesta_sonora_01.jpg',
        license: by4,
      },
      {
        id: 'bruges', src: './lilt/courtyard-keyboards.jpg', width: 591, height: 347, focus: [0.56, 0.53],
        caption: 'Nils Frahm, Bruges, 2014',
        alt: 'Nils Frahm at a bank of keyboards in the courtyard of the Gruuthuse Museum.',
        photographer: 'Archorta',
        source: commons + 'Nils_Frahm,_concert_%C3%A0_Bruges_du_31_juillet_2014.jpg', license: share4,
      },
    ],
  },
]

// The order on the paper is independent of the order within each series.
const folds = [
  ['coast', 'bruges'], 'north', ['cliff', 'east'], 'hess',
  ['nord', 'piano'], 'beach', ['dawn', 'ensemble'], 'iceberg',
] as const

export default function Example() {
  const [selection, setSelection] = useState<MontageSelection | null>(null)
  return (
    <Montage projects={projects} folds={folds} startAt={4.5}
      onSelectionChange={setSelection}
      action={selection && (
        <a href={selection.image.src} download
          aria-label={'Save image, ' + selection.image.caption}>
          Save image
          <svg aria-hidden="true" width="17" height="19" viewBox="0 0 17 19" fill="none">
            <path d="M8.5 0v13m-5-5 5 5 5-5M1 17.5h15" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        </a>
      )}
    />
  )
}
