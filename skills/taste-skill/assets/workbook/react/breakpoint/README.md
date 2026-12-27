# Breakpoint

`Example.tsx` renders a working poster archive inside an adjustable viewport. Use the ruler, drag either edge, or choose the phone and desktop icons. **Test mobile** takes the wide layout to 390 px. **Fix with agent** changes the live grid rule and **Undo** restores the original. **CSS** shows both declarations. **Guides** outlines the tracks.

```tsx
import { Breakpoint } from './Breakpoint'

<Breakpoint
  artist="Jules Chéret"
  collection="Paris Poster Archive"
  prints={posters}
  initialWidth={1120}
/>
```

Provide a short artist name and a collection of five portrait images as `{ title, src, alt? }[]`. Each source should be unique. The demo resolves the supplied photographs relative to its page. Omit `initialWidth` for responsive startup. The optional `className` targets the outer section. React 19 and modern CSS container queries are required.

The local agent demonstration measures the browser’s resolved grid tracks, gaps and available width. It replaces a fixed repeat count with `auto-fit` while keeping the 166 px minimum. It makes no model calls. The ruler measures logical CSS pixels even when the preview scales down. Repaired rows scroll inside the sheet.

Use the range input's arrow keys for single pixels and Home or End for the limits. Enter opens a print. In the viewer, use the arrow keys to browse and Escape to close. Reduced motion skips the animated resize, rearrangement and automatic scroll.

## Image sources

The source export contains no photographs. Set the example URLs to local files before rendering it. Here are the source pages for the five example prints by Jules Chéret from the [Cleveland Museum of Art](https://www.clevelandart.org/open-access). The files are available under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

- `viviane.jpg` [Viviane, 1886](<https://commons.wikimedia.org/wiki/File:Jules_Ch%C3%A9ret_(French,_1836-1932)_-_Viviane_-_1972.1126_-_Cleveland_Museum_of_Art.jpg>)
- `musee-grevin.jpg` [Musée Grévin, Black Magic, 1887](<https://commons.wikimedia.org/wiki/File:Jules_Ch%C3%A9ret_(French,_1836-1932)_-_Mus%C3%A9e_Gr%C3%A9vin_Magie_Noire_-_1987.1065_-_Cleveland_Museum_of_Art.jpg>)
- `ice-skating-rink.jpg` [Ice Skating Rink, 1893](<https://commons.wikimedia.org/wiki/File:Jules_Ch%C3%A9ret_(French,_1836-1932)_-_Ice_Skating_Rink_-_1978.1054_-_Cleveland_Museum_of_Art.jpg>)
- `saxoleine.jpg` [Saxoléine, plate 13 of Les Maîtres de l’Affiche, 1895](<https://commons.wikimedia.org/wiki/File:Jules_Ch%C3%A9ret_(French,_1836-1932)_-_Les_Maitres_de_L%27Affiche,_Pl._13,_Saxol%C3%A9ine_-_2009.555_-_Cleveland_Museum_of_Art.jpg>)
- `pastilles-poncelet.jpg` [Pastilles Poncelet, 1896](<https://commons.wikimedia.org/wiki/File:Jules_Ch%C3%A9ret_-_Pastilles_Poncelet_-_1987.1064_-_Cleveland_Museum_of_Art.jpg>)
