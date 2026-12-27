// Both scenes stay in layout. Only the object travels between their slots.
export function mount(root, options = {}) {
  const stage = root.querySelector("[data-stage]")
  if (!stage) throw new Error("Handoff needs a [data-stage] container.")
  const scenes = [...stage.querySelectorAll(":scope > [data-scene]")]
  const slots = scenes.map(scene => scene.querySelector("[data-slot]"))
  const item = stage.querySelector(":scope > [data-object]")
  const trigger = root.querySelector("[data-switch]")
  if (slots.length !== 2 || !slots.every(Boolean) || !item || !trigger)
    throw new Error("Handoff needs two scenes with slots, one object and a switch.")

  const win = root.ownerDocument.defaultView
  const motion = win.matchMedia("(prefers-reduced-motion: reduce)")
  const events = new win.AbortController()
  const listener = { signal: events.signal }
  const duration = Math.max(0, Number(options.duration ?? 760) || 0)
  const initial = root.hasAttribute("data-second")
  const oldInert = scenes.map(scene => scene.inert)
  const oldStyle = item.getAttribute("style")
  const oldTime = stage.style.getPropertyValue("--handoff-time")
  const hidden = item.hidden
  let side = Number(initial), frames, flight

  function setScene() {
    root.toggleAttribute("data-second", !!side)
    scenes.forEach((scene, i) => { scene.inert = i !== side })
  }

  function settle() {
    flight?.cancel()
    flight = null
  }

  function measure() {
    if (events.signal.aborted) return
    const origin = stage.getBoundingClientRect()
    const boxes = slots.map(slot => slot.getBoundingClientRect())
    if (!origin.width || !origin.height || boxes.some(box => !box.width || !box.height)) {
      settle()
      frames = null
      item.hidden = true
      return
    }

    // Work in the stage's local pixels, even in a scaled preview.
    const x = stage.offsetWidth / origin.width
    const y = stage.offsetHeight / origin.height
    const w = Math.max(...boxes.map(box => box.width))
    const h = Math.max(...boxes.map(box => box.height))
    frames = boxes.map((box, i) => {
      const dx = (box.left - origin.left + (box.width - w) / 2) * x - stage.clientLeft
      const dy = (box.top - origin.top + (box.height - h) / 2) * y - stage.clientTop
      const angle = win.getComputedStyle(slots[i]).getPropertyValue("--handoff-angle").trim() || "0deg"
      const transform = `translate(${dx}px,${dy}px) rotate(${angle}) scale(${box.width/w},${box.height/h})`
      return { transform }
    })
    Object.assign(item.style, {
      width: w * x + "px", height: h * y + "px", ...frames[side]
    })
    item.hidden = false
    // Replacing both poses preserves the in-flight playhead through a reflow.
    flight?.effect.setKeyframes(frames)
  }

  function switchScene() {
    if (scenes[side].contains(root.ownerDocument.activeElement)) trigger.focus({ preventScroll: true })
    side = 1 - side
    setScene()
    measure()
    if (!duration || motion.matches || !frames || !item.animate) settle()
    else {
      if (!flight) {
        const animation = flight = item.animate(frames, {
          duration, fill: "both", easing: "cubic-bezier(.58,.035,.16,1)"
        })
        animation.pause()
        animation.currentTime = (1 - side) * duration
        animation.onfinish = () => {
          if (flight === animation && animation.playState === "finished") settle()
        }
      }
      // play() from the end of a timeline would implicitly rewind it.
      if (Math.abs(flight.currentTime - side * duration) < 0.1) settle()
      else {
        flight.playbackRate = side ? 1 : -1
        flight.play()
      }
    }
    options.onChange?.(side)
  }

  stage.style.setProperty("--handoff-time", duration + "ms")
  setScene()
  measure()
  const observer = win.ResizeObserver && new win.ResizeObserver(measure)
  for (const node of [stage, ...scenes, ...slots]) observer?.observe(node)
  win.addEventListener("resize", measure, listener)
  win.visualViewport?.addEventListener("resize", measure, listener)
  root.ownerDocument.fonts?.addEventListener("loadingdone", measure, listener)
  motion.addEventListener("change", settle, listener)
  trigger.addEventListener("click", switchScene, listener)

  return () => {
    if (events.signal.aborted) return
    events.abort()
    observer?.disconnect()
    settle()
    root.toggleAttribute("data-second", initial)
    scenes.forEach((scene, i) => { scene.inert = oldInert[i] })
    stage.style.setProperty("--handoff-time", oldTime)
    if (oldStyle === null) item.removeAttribute("style")
    else item.setAttribute("style", oldStyle)
    item.hidden = hidden
  }
}
