# Editable website studies

Browse the reference sites, test the interaction, then take the smallest piece that fits your project. Each entry identifies a real section, what the visitor can do there and the changes in this implementation. The full kit works locally with Node.js. The gallery requires no login, package install or network connection.

From the skill folder, run `node scripts/studies.mjs --gallery` and open the printed loopback address. Start with **Motion index** to switch between seven arrangements or **Community photo essay** to scroll through four chapters. In `studio-tour`, follow the spiral into a wall of projects and open a detail. In `event-program`, jump from the print collection to the workshop schedule. Open **Index** to search and filter the collection by source. **Notes** links to the observed site and the implementation. Use **Phone** to check the narrower layout.

Use **Customize** to change the example. Expand a photo item to replace it, then use **Get files** to download the project or **Save JSON** to save only your settings. Edits live in this tab until reload. Files stay on the device. Source captures are private review material and are excluded from exports.

## Find and export from the command line

Browse [the complete website list](SOURCES.md) for the pages, recorded interactions and other visual sources behind each entry. The same list is searchable in **Index → Sources**. Use `--sources --json` for a machine-readable list of domains, URLs and study IDs.

```sh
node scripts/studies.mjs --list --json
node scripts/studies.mjs --sources --json
node scripts/studies.mjs --find "photo"
node scripts/studies.mjs --show photo-essay --json
node scripts/studies.mjs --take photo-essay --out ./story
```

Choose a new directory. The CLI refuses to replace an existing folder. Use `--show` to see the observed interaction, adaptations and option names. Add `--json` for the default values, TypeScript definitions, source URLs and child components. The command-line export uses the defaults.

## Use the files

- Open `preview.html` directly for an offline snapshot. It embeds the selected modules, images and fonts.
- Serve the exported folder with your project's local web server to edit `index.html`, `example.json` or the individual modules and styles under `designs/`.
- For React or Next.js, copy the folder into the project and import the client component. Edit `example.ts` or pass your own options. Set a definite height on the host. A stable options object preserves the live scene between renders.
- For a larger composition, use the child modules and the layout’s `index.mjs` as a working example. Chapters accept a `controlled` option. Their cleanup function exposes `seek(progress)` for driving a chapter from an external timeline. Keep keyboard navigation and a reduced-motion version when changing the controls.

```tsx
import PhotoEssay, { example, type Options } from './story/Component'

const options: Options = {
  ...example,
  question: {
    ...example.question,
    before: 'What makes a ',
    emphasis: 'neighborhood',
    after: '\nfeel like home?'
  }
}

export default function Page() {
  return <PhotoEssay options={options} />
}
```

## Source map

| Observed section | Independent components |
| --- | --- |
| [Premotio](https://premotio.com/) gallery and editor | `category-scale`, `cylinder-gallery`, `double-orbit`, `print-grid`, `film-drum`, `depth-field`, `inset-reveal`, `pointer-trail`, `radial-fan`, `angled-index`, `crossing-images`, `distortion-desk`, `chapter-guide` |
| [Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) by Gladeye | `photo-headline`, `photo-passage`, `question-orbit`, `spoke-count` |
| [Chande Bootcamp](https://chandebootcamp.com/) opening and agenda | `corner-curtain`, `postcard-stack`, `agenda-aperture` |
| [Garcy Studio](https://www.garcy.studio/#/moment) moment and [project wall](https://www.garcy.studio/projects/) | `spiral-reel`, `curved-wall` |
| [KISS Branding menu recorded on Awwwards](https://www.awwwards.com/inspiration/menu-infinite-kiss-branding) | `type-wheel` |
| [Apple](https://www.apple.com/iphone-18-pro/) design and camera features | `feature-focus`, `aperture-comparison` |
| [Polestar 5](https://www.polestar.com/global/polestar-5/) and [Polestar 4](https://www.polestar.com/us/polestar-4-models/polestar-4-coupe/) | `glyph-reveal`, `panorama-sequence`, `finish-studio`, `shadow-specifications` |
| [Google Arts & Culture](https://artsandculture.google.com/asset/the-great-wave-off-kanagawa/MgHm0BHMRIT73g) artwork viewer | `art-inspector` |

The four layouts `gallery-index`, `photo-essay`, `studio-tour` and `event-program` import their independent parts. Each source record names what changed. The KISS recording shows the visual states. Keyboard, swipe and click behavior are adaptations. The Polestar finish example uses one photograph. Replacing it requires updating the editable outline, trim and preserved areas.

The demonstration media have individual credits in `media/*/credits.json`. Exports include only the selected credits. Keep the OFL notices with the fonts. Replace sample text, photos, statistics and links with material for the actual project and confirm its usage rights. The originating companies and designers retain their original work.
