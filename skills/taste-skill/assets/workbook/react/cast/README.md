# Cast

Cast turns an illustrated concert programme into an editable set of event records. Click a date on one poster to remove the date from all three records. Click it again to restore the field. **Extract data** moves the selected values into columns. Select a value in the result to see its path and remove that field, or choose **Back to page** to return to the programme.

This is a local React 19 demonstration. Iris Music Hall, its calendar and the example domain are fictional. The component projects the data supplied to it. It makes no API requests, follows no programme links and requires no API key. The only resources displayed by the example are the three local photographs listed below.

## Embed

WithResult in Example.tsx prints a second view of the selected rows. Remove a column and verify that the export loses that property for every concert.

Use an automatic JSX transform and support CSS imports. Copy Cast.tsx and cast.css together. Example.tsx exports a named and default Example that centres the scene in a page. Cast itself fills its containing element. The example uses paths relative to the document URL.

~~~tsx
import Cast, { castEvents, type CastResult } from './Cast'

export function Demo({ onResult }: { onResult: (event: CastResult) => void }) {
  return (
    <Cast
      data={castEvents}
      sourceUrl="https://iris.example/programme"
      programme="Visiting artists"
      season="Summer 2027"
      initialFields={['image', 'artist', 'venue', 'time', 'date']}
      onExtract={onResult}
    />
  )
}
~~~

All props are optional. Pass a new React key to restart a session with different initial selections.

| Prop | Use |
| --- | --- |
| data | A readonly array of CastEvent values. Give each event a stable unique id, artist, venue, time, date, image URL and alt text. Optional position sets object-position. Optional ink and paper are CSS colours for that row. |
| sourceUrl | Source label and callback metadata. The widget never visits this address. |
| programme, season | Text in the programme masthead. The season also accompanies the result. |
| initialFields | The fields selected at mount. Duplicates are ignored. The editor always uses programme order. |
| onExtract | Receives a fresh CastResult on **Extract data** and whenever the selection changes in the result. Returning to the programme or inspecting a value does not emit a result. |
| credits | React content for the photo credits dialog. Built-in credits accompany the built-in array. Supply credits with custom photos. |
| className | Additional class on the component section. All built-in styles use the cast prefix. |

Use short concert listings and day-first dates such as **04 Jun**. The first date token is set in large type. The event data retains its original strings, including relative image paths. Long cells can be inspected for their full value. The design is composed for three events and grows vertically for additional rows.

**Copy JSON** copies the selected event array. If the browser denies clipboard access, the same JSON is available as selectable text. An extraction with just Artist and Time selected yields the following callback value.

~~~json
{
  "sourceUrl": "https://iris.example/programme",
  "season": "Summer 2027",
  "fields": ["artist", "time"],
  "events": [
    { "artist": "Jon Hopkins", "time": "19:30" },
    { "artist": "Hess Is More", "time": "21:00" },
    { "artist": "Ólafur Arnalds", "time": "20:00" }
  ]
}
~~~

## Interaction checks

1. Hover over an artist to see all matching artist values. Tap, click or press Space on one of them to change every row. The same selection is available in the bottom bar.
2. Deselect every field on the page. Extraction stays unavailable until you select a field. In the result, the last remaining field is protected.
3. Choose **Extract data**. Choose **Back to page** before the images finish moving. Reverse again. The same mounted elements travel from their current positions. There is no delayed commit.
4. Inspect the second event’s time. The path is **events[1].time** and its value is **21:00**. Choose **Remove field**. The field disappears from all rows and the callback. Restore Time in the editor and copy the result.
5. Tab to a value and press Enter. Escape closes the inspector and returns focus to the value. Escape again returns to the programme. The photo credits and clipboard fallback are native dialogs.
6. Verify 320, 390 and 1440 px viewports. Narrow containers use labelled records in place of a separate header row. A resize ends in-flight motion at the current destination. The reduced-motion preference bypasses the choreography.

## Photography

Photographs are separate from the source code. Obtain the files from the linked collections, name them as below or provide your own data and credits. The performers and photographers have no affiliation with this fictional programme. The component uses CSS cropping and leaves the JPEGs unchanged. Keep attribution, source and license links with the images and mark edits. Share adaptations of the two ShareAlike images under the applicable license.

| Document-relative URL | Attribution |
| --- | --- |
| ./piano-silhouette.jpg | Stian Schløsser Møller (© stiansmollerfoto.no), [Hopkins Sentrum Scene 2022 210342](https://commons.wikimedia.org/wiki/File:Hopkins_Sentrum_Scene_2022_210342.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| ./hess-is-more.jpg | Per Lange, [Hess Is More, Live at Sound Of Copenhagen, 2014](https://commons.wikimedia.org/wiki/File:Hess_Is_More,_Live_at_Sound_Of_Copenhagen,_2014.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| ./open-air-ensemble.jpg | © Ayuntamiento de Madrid, [Diario de Madrid](https://diario.madrid.es/blog/notas-de-prensa/el-islandes-olafur-arnalds-hipnotiza-a-usera-con-su-propuesta-sonora/), [El islandés Ólafur Arnalds hipnotiza a Usera con su propuesta sonora 01](https://commons.wikimedia.org/wiki/File:El_island%C3%A9s_%C3%93lafur_Arnalds_hipnotiza_a_Usera_con_su_propuesta_sonora_01.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
