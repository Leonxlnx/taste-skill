---
name: chapter-dial
description: "Build a timed chapter dial with artwork and titles on a circular track. Cue an external player and follow its playback position."
---

# Chapter dial

## Use the working template

A fixed needle marks the current chapter. Stills, titles and start times travel together along a curved scale.

Select a still or drag the dial. Arrow keys step through chapters. Enter cues the current chapter again.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use one still per chapter and enter its duration in seconds. Start times follow from the order of the chapters.
- A chapterchange event carries the selected chapter and its start time. Send chaptertime to the mount element to follow an external player.

## What to preserve

The observed dial holds a pin at the crest of a broad arc. The chapter markers change position around that fixed reading. Preserve the relationship between the pin, the current chapter and the two neighboring positions.

## Implementation

- Mount the dial in a bounded parent. Start near 2.3:1 on desktop and 4:3 on phones.
- Fit a circle through a crest and two measured side positions. Reserve enough space beyond the curve for the longest visible timestamp and title. Give each chapter an equal angle. Use the actual chapter durations for the displayed timecodes.
- Position each still on a concentric path with room for its radius and the scale marks. Enlarge the artwork as it reaches the pin. Keep its title and timecode horizontal. Fade outer entries before their captions run out of room.
- Keep a continuous position while dragging. On release, settle on the nearest chapter and notify the parent. A cancelled gesture returns to the preceding selection. With reduced motion, move directly to the chosen chapter.
- Expose the collection as a single labeled slider with an accessible text value. Arrow keys move one chapter. Page Up and Page Down move five. Home and End go to the ends. Enter and Space cue the selected chapter again. Escape restores the initial choice.

## Brand and content controls

Supply 1 to 36 `chapters` in playback order. Each chapter accepts an image `src`, a `title`, a `credit`, an `alt` description and a positive `duration` in seconds. Use `focusX` and `focusY` from zero to one to position the circular crop. Set `current` to the desired one-based chapter. Set `loop` for repeated navigation.

Choose `paper`, `ink`, `track` and `accent` with enough contrast for small type. Use `font` for titles and `captionFont` for the index and time. Adjust `scale` for the current image and `neighborScale` for the smaller ones. Tune `crest`, `edges` and `spread` for the curve. The layout limits the rise when space is tight. The `divisions` setting controls tick density between chapters.

## Player integration

Listen for `chapterchange` on the mount element. Its detail contains the zero-based `index`, a `chapter` copy, the start time in `seconds`, the chapter `duration` and the total duration in `total`. Send a `chaptertime` event to the mount element to follow an external transport. This update leaves the transport in control.

```js
const unmount = mount(root, options)

const cue = event => {
  player.currentTime = event.detail.seconds
}
const follow = () => {
  root.dispatchEvent(new CustomEvent('chaptertime', {
    detail: { seconds: player.currentTime }
  }))
}
root.addEventListener('chapterchange', cue)
player.addEventListener('timeupdate', follow)
follow()

function cleanup() {
  root.removeEventListener('chapterchange', cue)
  player.removeEventListener('timeupdate', follow)
  unmount()
}
```

Here `unmount` is the function returned by `mount(root, options)`. Wait until the player has loaded its metadata before assigning a playback time.

## Example adaptation

Seven dance photographs form a sample program. Each image stays with its chapter as the scale turns. Supply the actual chapter durations and stills from the linked production before connecting the player.

## Acceptance check

Test one chapter, two chapters, a long sequence and a title that occupies two lines. Try reversing a swipe halfway and cancelling it. Confirm that cueing a chapter uses the sum of all earlier durations. Send playback times on either side of a boundary and verify that the dial follows without sending a second seek.

## Reference

[MyHealthPrac](https://www.myhealthprac.com/) · [Awwwards](https://www.awwwards.com/sites/myhealthprac) · Site of the Day · Jul 11, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
