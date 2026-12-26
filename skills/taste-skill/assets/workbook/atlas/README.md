# Atlas

Use this for adjacent star charts where a reader needs to see how one figure sits in a wider field. It shows a selected catalogue at one epoch. It cannot predict the view from a particular place or date.

Link `atlas.css` and give the viewer an empty element. The chart inherits type and colour. Set `--atlas-paper` and `--atlas-gold` for the sky and star rays.

```js
import { mount } from './atlas.mjs'
const dispose = mount(element, { plates, sky, field, initial: 1, source })
// On unmount
dispose()
```

Fields are [right ascension, declination, angular radius] in degrees. Use overlapping regions within 60° of the equator and keep right ascension continuous across zero. Each plate supplies a title, edition, note, accessible description, close field, stars, lines and a caption position in sky coordinates. Stars use [RA, Dec, visual magnitude] with optional label and x/y offsets in the 936-unit square. Lines join star indices. The optional sky adds unlabelled comparison stars. The controls follow the nearest English or German lang attribute.

Select the map to change scale. Left and right change plates. Escape returns to detail. Cleanup is repeatable.

The demo reinterprets plates [24 and 35](https://www.lindahall.org/about/news/scientist-of-the-day/johann-bayer-2/) and [38](https://digital.archives.caltech.edu/collections/Photographs/RB-JB1603-38/). Positions use the [IAU catalogue](https://www.pas.rochester.edu/~emamajek/WGSN/IAU-CSN.txt) and J2000 tables for [Taurus](https://en.wikipedia.org/wiki/List_of_stars_in_Taurus), [Orion](https://en.wikipedia.org/wiki/List_of_stars_in_Orion) and [Canis Major](https://en.wikipedia.org/wiki/List_of_stars_in_Canis_Major). The joining lines are modern. The rim measures position angle east of north.
