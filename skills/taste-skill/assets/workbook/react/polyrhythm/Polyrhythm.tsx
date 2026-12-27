"use client"

import { useEffect, useId, useRef, useState } from "react"
import type { PointerEvent as ReactPointerEvent, RefObject } from "react"
import "./polyrhythm.css"

export type PeckPhrase = {
  bpm: number
  shift: 0 | 1 | 2
  three: readonly [boolean, boolean, boolean]
  four: readonly [boolean, boolean, boolean, boolean]
}

export type PolyrhythmProps = {
  value?: PeckPhrase
  defaultValue?: PeckPhrase
  onChange?: (phrase: PeckPhrase) => void
  className?: string
}

export const initialPhrase: PeckPhrase = {
  bpm: 96, shift: 0,
  three: [false, false, false],
  four: [false, false, false, false],
}

type Voice = "three" | "four"
const ink = "#101112"
const ivory = "#f4f2e9"
const green = "#c0ff49"
const leaf = "#749f29"
const lilac = "#c5a0ff"
const iris = "#8054c4"

// Cuts in a single repeating print block. Fixed seed keeps the plate identical on hydration.
function makeGrain() {
  let seed = 41
  const sample = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: 205 }, () => {
    const r = (sample() ** 3 * 1.7 + .28).toFixed(2)
    return `M${(sample() * 153).toFixed(1)} ${(sample() * 149).toFixed(1)}l${r} -${r} .35 ${r} -${r} .55z`
  }).join("")
}
const grain = makeGrain()

function Engraving({ id }: { id: string }) {
  return <defs>
    <path d={grain} id={id + "grain"}/>
    <pattern id={id + "flint"} width="153" height="149" patternUnits="userSpaceOnUse">
      <use href={`#${id}grain`} fill={ivory} opacity=".68"/>
      <use href={`#${id}grain`} fill={ink} opacity=".39" transform="translate(153 149) rotate(180)"/>
    </pattern>
    <pattern id={id + "cut"} patternUnits="userSpaceOnUse" width="4.3" height="4.3" patternTransform="rotate(-28)">
      <path d="M1 0V5" stroke={ink} strokeWidth="1.5"/>
    </pattern>
    <pattern id={id + "vein"} patternUnits="userSpaceOnUse" width="5.6" height="5.6" patternTransform="rotate(32)">
      <path d="M1 0V7" stroke={ink} strokeWidth="1.1"/>
    </pattern>
  </defs>
}

function Mark({ voice, accent }: { voice: Voice; accent: boolean }) {
  return <>
    {voice === "four" ? <path d="M25 7Q42 18 42 25Q42 32 25 43Q8 32 8 25Q8 18 25 7Z"/> : <circle cx="25" cy="25" r="16"/>}
    <circle cx="25" cy="25" r="9" fill={ink}/>
    {accent ? <path d="M25 13Q26 24 37 25Q26 26 25 37Q24 26 13 25Q24 24 25 13Z" fill={ivory}/> : <circle cx="25" cy="25" r="4"/>}
  </>
}

function Jewel({ voice, note, x, y, size, accents }: { voice: Voice; note: number; x: number; y: number; size: number; accents: readonly boolean[] }) {
  const color = voice === "three" ? green : lilac
  const shade = voice === "three" ? leaf : iris
  return <g transform={`translate(${x} ${y}) scale(${size / 50})`} data-pk-spot={note} className={`pk-spot pk-spot-${voice}-${note}`}>
    <circle r="50" fill={ink}/>
    <path d="M-46 5A46 46 0 0 0 46 -1Q42 35 0 38Q-32 37 -46 5" fill={shade}/>
    <path d="M-30 -30Q-3 -58 32 -30Q-1 -46 -30 -30" fill={color}/>
    <g transform="scale(1.86) translate(-25 -25)" fill={color}>
      <Mark voice={voice} accent={!!accents[note]}/>
    </g>
    <g className="pk-bracket" fill="none">
      <circle r="55" vectorEffect="non-scaling-stroke" stroke={ink} strokeWidth="5.5"/>
      <circle r="55" vectorEffect="non-scaling-stroke" stroke={ivory} strokeWidth="2.5"/>
    </g>
    <g className={`pk-facet pk-facet-${voice}-${note}`}>
      <circle r="36" fill={ivory}/>
      <path fill={ink} d="M0 -33Q0 0 32 0Q0 0 0 33Q0 0 -32 0Q0 0 0 -33Z"/>
      <circle r="59" stroke={ivory} strokeWidth="3" fill="none"/>
    </g>
  </g>
}

const halves = [0, 1] as const
const beetleSide = (i: number) => i ? "translate(640 0) scale(-1 1)" : undefined
const wingCase = "M315 324Q263 320 210 310Q162 305 151 351Q122 479 191 568Q234 627 302 639Q316 643 316 631Z"

type InsectProps = { id: string; accents: readonly boolean[] }

function Beetle({ id, accents }: InsectProps) {
  const cut = `url(#${id}cut)`
  const flint = `url(#${id}flint)`
  return <svg className="pk-creature" viewBox="0 0 640 660" aria-hidden="true" fill={green}>
    <Engraving id={id}/>
    <g className="pk-beetle">
      {halves.map(i => <g key={i} transform={beetleSide(i)}>
        <g className="pk-legs">
          <path d="M192 260Q126 255 117 199L98 180 81 148 72 112 78 84 89 98 97 82 100 117 111 111 125 163 134 153 148 204 203 227Z"/>
          <path fill={leaf} d="M196 252 130 224 98 157 93 111 117 188 144 208Z"/>
          <path fill={ink} d="M124 209 148 201 138 218ZM112 177 95 120 118 160Z"/>
          <path d="M79 98 69 70 73 43 84 38 78 49 79 66 85 61 85 95ZM73 51 59 44 66 36 65 42 76 42Z"/>
          <path d="M193 319Q147 309 99 338L82 346 69 368 42 380 36 397 22 397 32 404 16 418 34 415 46 429 45 409 57 410 55 398 96 367 169 360Z"/>
          <path fill={leaf} d="M168 347 96 356 44 400 74 357 90 346 182 328Z"/>
          <path fill={ink} d="M125 351 99 351 116 340 177 332ZM93 343 87 365 98 353Z"/>
          <path d="M28 414 26 437 10 443 22 444 15 462 28 455 30 447 41 451Z"/>
          <path d="M184 439Q127 451 116 493L87 509 81 541 68 563 70 588 57 589 65 597 53 626 69 620 79 630 79 609 90 606 86 580 112 563 106 552 132 516Q178 491 201 489Z"/>
          <path fill={leaf} d="M191 465 125 505 91 545 73 601 78 568 99 516 117 503 137 472Z"/>
          <path fill={ink} d="M100 509 131 519 131 508ZM115 522 87 572 109 544Z"/>
          <path d="M62 613 45 632 28 628 40 638 28 648 45 646 56 632 57 639 70 618Z"/>
        </g>
        <path d="M318 329 287 318Q199 353 211 504Q244 606 318 631Z" fill={leaf}/>
        {Array.from({ length: 10 }, (_, j) => <path key={j} d={`M236 ${352 + j * 26}Q268 ${365 + j * 26} 320 ${366 + j * 26}`} fill="none" stroke={ink} strokeWidth="8"/>)}
      </g>)}
      {halves.map(i => <g key={i} transform={beetleSide(i)}>
        <g className="pk-case">
          <path fill={ink} d={wingCase} stroke={ink} strokeWidth="15"/>
          <path d={wingCase}/>
          <path fill={leaf} d="M175 324Q132 439 210 546Q253 600 309 581L314 637Q225 621 178 539Q130 460 156 353Z"/>
          <path fill={cut} d="M171 345Q124 507 304 599L313 634Q245 631 184 547Q120 426 171 345Z"/>
          <path fill={ink} d="M304 329Q268 545 309 622Q292 529 304 329ZM237 319C132 469 208 573 289 613C216 562 155 450 237 319Z"/>
          <path fill={ink} d="M197 325C130 467 199 568 265 601C201 559 140 438 197 325ZM276 329Q224 506 289 604Q232 498 276 329ZM171 461Q177 536 229 580Q170 541 171 461Z"/>
          <path fill={ivory} d="M157 416Q153 330 203 322Q177 336 168 420ZM177 407Q187 337 211 328Q183 356 177 407Z"/>
          <path fill={leaf} d="M254 324Q225 370 267 417Q243 358 254 324ZM286 331 279 375 296 365 296 332Z"/>
          <path fill={ink} d="M286 346 287 383 292 372 292 347ZM165 447 175 461 163 455Z"/>
          {Array.from({ length: 9 }, (_, j) => <path key={j} transform={`translate(${199 + j * 10} ${511 + j * 8}) rotate(${-35 + j * 3})`}
            d="M0 0 2 16 6 -1 4 -8Z" fill={ink}/>)}
          <path d={wingCase} fill={flint}/>
          <Jewel voice="three" note={i + 1} x={237} y={439} size={46} accents={accents}/>
          <path fill={ink} d="M234 375 239 350 245 375 239 384ZM229 496 235 488 240 496 234 511Z"/>
        </g>
      </g>)}
      <g className="pk-crown">
        {halves.map(i => <g key={i} transform={beetleSide(i)}>
          <g className="pk-claw">
            <path d="M223 166Q167 80 239 26Q261 3 293 13L274 31 293 38 256 49 243 70 273 64 297 77 259 90 254 112 285 103 274 137 292 164Z"/>
            <path fill={leaf} d="M228 153Q183 62 266 25Q208 80 266 152Z"/>
            <path fill={ink} d="M242 154Q211 110 226 85Q218 109 257 145ZM235 77 247 50 266 42 247 58ZM266 76 280 76 255 82Z"/>
            <path fill={ivory} d="M205 102Q199 54 242 30Q210 63 205 102Z"/>
            <path fill={cut} d="M244 151Q224 97 242 79Q230 133 274 143Z"/>
          </g>
          <path d="M250 188 216 163 179 110 163 102 146 84 144 57 157 75 153 43 168 66 166 32 185 72 181 94 197 117 240 158Z"/>
          <path fill={ink} d="M147 73 167 88 146 56ZM160 58 174 81 164 49Z"/>
        </g>)}
        <path stroke={ink} strokeWidth="7" d="M197 164Q223 127 280 139L297 151 320 141 345 151 360 139Q418 127 443 164L425 216 215 216Z"/>
        {halves.map(i => <g key={i} transform={beetleSide(i)}>
          <path d="M208 198Q212 153 269 145L310 180 286 192Z" fill={ink}/>
          <path d="M261 156Q285 173 293 193L256 184 223 194Z" fill={leaf}/>
          <ellipse cx="198" cy="176" rx="19" ry="25" fill={ink} stroke={green} strokeWidth="5"/>
          <ellipse cx="194" cy="167" rx="6" ry="9" fill={ivory}/>
          <path d="M300 174 317 187 310 153Z" fill={ink}/>
        </g>)}
        <path fill={flint} d="M193 153H442V210H193Z"/>
      </g>
      <path stroke={ink} strokeWidth="7" d="M184 210Q213 170 320 186Q427 170 456 210L479 278 461 307 348 323 320 345 292 323 179 307 161 278Z"/>
      {halves.map(i => <g key={i} transform={beetleSide(i)}>
        <path fill={ink} d="M184 294 175 277 199 219 223 209 204 242 230 229 243 250 210 265 253 276 278 305Z"/>
        <path fill={leaf} d="M203 288 192 268 200 245 208 269 257 297Z"/>
        <path fill={cut} d="M168 269 186 219 245 186 207 239 186 282 202 301 178 301Z"/>
        <path fill={ink} d="M212 206Q239 185 288 196L248 206 244 221 231 211Z"/>
        <path fill={ivory} d="M207 223 235 197 199 211 183 257Z"/>
        <path fill={ink} d="M283 286 319 316 320 334Z"/>
      </g>)}
      <path fill={flint} d="M184 210Q213 170 320 186Q427 170 456 210L479 278 461 307 348 323 320 345 292 323 179 307 161 278Z"/>
      <Jewel voice="three" note={0} x={320} y={250} size={48} accents={accents}/>
    </g>
    <g className="pk-burst pk-burst-three" fill={ivory}>
      <path d="M320 16 315 -26 326 -24ZM298 7 284 -16 276 -12ZM342 7 356 -16 364 -12Z"/>
      {halves.map(i => <path key={i} transform={beetleSide(i)} d="M180 536 132 580 121 568ZM184 567 170 615 159 608ZM167 531 133 542 127 530Z"/>)}
    </g>
  </svg>
}

const mothSide = (i: number) => i ? "translate(860 0) scale(-1 1)" : undefined
const forewing = "M424 205C338 187 268 88 167 68Q66 37 12 75Q78 96 50 161Q93 187 74 226Q108 239 114 282Q152 274 176 326Q221 310 267 342Q303 326 358 341L427 298Z"
const hindwing = "M407 247Q300 207 182 277C95 354 135 464 223 478Q239 547 140 628C214 639 281 563 299 495Q347 495 391 427L420 369Z"

function Moth({ id, accents }: InsectProps) {
  const cut = `url(#${id}cut)`
  const vein = `url(#${id}vein)`
  const flint = `url(#${id}flint)`
  return <svg className="pk-creature" viewBox="0 0 860 650" fill={lilac} aria-hidden="true">
    <Engraving id={id}/>
    <g className="pk-moth">
      {halves.map(i => <g key={i} transform={mothSide(i)}>
        <g className="pk-hind">
          <path d={hindwing} fill={iris} stroke={ink} strokeWidth="8"/>
          <path d="M408 258Q283 190 191 282Q96 425 241 463Q254 547 156 620Q245 596 282 485Q371 439 386 337Z"/>
          <path d="M411 267Q243 235 167 325C151 375 177 430 247 430Q284 519 207 586Q259 560 281 457Q354 436 400 346Z" fill={ink}/>
          <path d="M402 284Q242 169 183 335Q183 397 251 395L274 450 284 422Q337 425 386 347Z"/>
          <path fill={vein} d="M184 325Q144 443 256 437L274 492Q277 433 305 421L291 442Q266 463 246 467C163 453 130 371 184 325Z"/>
          <path fill={ivory} d="M179 343Q166 394 213 415L233 412Q185 399 179 343ZM269 505Q267 547 215 584Q278 548 269 505Z"/>
          <path fill={iris} d="M236 377Q201 368 193 329L219 345 215 313 273 354 268 387 235 386ZM393 338 349 404 357 371 308 403 325 350Z"/>
          <path fill={ink} d="M156 621Q228 570 247 509Q225 598 156 621ZM172 421Q197 451 236 448Q205 461 172 421ZM293 479Q355 451 383 379Q373 443 293 479Z"/>
          <path fill={ink} d="M292 404 279 428 277 407 248 414 258 392 212 383 244 363 207 329 280 351 313 314 344 327 312 349 360 363 313 383 322 409Z"/>
          <path fill={ivory} d="M278 412 266 381 285 391ZM208 353 241 356 229 369Z"/>
          <path d={hindwing} fill={flint}/>
          <Jewel voice="four" note={i ? 2 : 3} x={276} y={374} size={42} accents={accents}/>
        </g>
      </g>)}
      {halves.map(i => <g key={i} transform={mothSide(i)}>
        <g className="pk-fore">
          <path d={forewing} stroke={ink} strokeWidth="8"/>
          <path fill={iris} d="M419 216Q316 170 244 121Q131 51 24 74Q81 101 59 157Q106 177 85 223Q126 232 122 267Q163 274 177 304Q231 293 266 317Q334 310 390 315L418 283Z"/>
          <path fill={ink} d="M427 218C314 160 147 47 37 78Q99 103 83 152Q129 179 107 209Q155 212 155 246Q186 248 194 277Q228 264 265 291Q305 277 348 305Q379 312 412 293Z"/>
          <path d="M416 230C294 151 188 85 87 90C130 109 96 167 171 170Q153 204 206 222L200 249Q247 232 271 265Q302 248 350 280L406 280Z"/>
          <path fill={iris} d="M84 91Q144 87 194 128Q151 106 151 136Q158 160 194 155L179 167Q132 171 129 135Q134 111 84 91ZM213 185 189 208 242 206 228 223 284 213 254 204 262 170Z"/>
          <path fill={ivory} d="M117 84Q219 88 341 189C241 137 164 93 117 84ZM204 257Q230 233 268 266Q237 250 204 257Z"/>
          <path fill={ink} d="M369 213Q339 221 301 184L314 206 279 183 286 214 252 192 254 219 231 225 269 240 284 251 279 280 321 253 347 290 354 262 398 278Z"/>
          <path fill={ink} d="M96 96Q184 136 302 214Q142 118 96 96ZM160 167 261 194 258 199ZM155 217 276 222 256 226ZM189 277 261 235 253 246ZM266 300 283 259 287 261ZM321 277 310 237 315 230Z"/>
          <path fill={cut} d="M14 75Q198 60 292 147Q136 69 14 75ZM59 112Q155 238 218 290Q176 259 114 271L79 214 51 160Z"/>
          <path fill={vein} d="M419 254Q334 256 266 292Q329 294 349 330L413 299Z"/>
          <path fill={ink} d="M50 156Q106 147 106 192Q100 163 50 156ZM74 222Q134 197 141 240Q120 220 74 222ZM113 272Q168 244 180 265Q147 261 113 272ZM176 319Q207 269 239 287Q206 289 176 319ZM272 333Q297 282 329 312Q298 303 272 333Z"/>
          <path fill={ivory} d="M67 128Q81 145 77 161Q67 157 67 128ZM96 179Q117 175 99 209Q96 197 96 179ZM133 224Q149 232 133 250Q126 237 133 224ZM174 256Q200 263 175 276Q168 269 174 256ZM225 284Q234 262 248 283Q237 290 225 284ZM318 297Q333 280 344 306Q330 305 318 297Z"/>
          <path fill={ink} d="M105 102Q138 96 163 146Q129 143 105 102Z"/>
          <path fill={ivory} d="M117 109Q135 117 145 136Q120 132 117 109Z"/>
          <path d={forewing} fill={flint}/>
          <Jewel voice="four" note={i} x={299} y={219} size={54} accents={accents}/>
          <path fill={ink} d="M368 227Q394 247 418 237L410 249 360 235ZM359 250 397 271 353 260Z"/>
        </g>
      </g>)}
      {halves.map(i => <g key={i} transform={mothSide(i)}>
        <g className="pk-feeler">
          <path fill={ivory} d="M415 186Q416 84 312 20Q419 64 426 176Z"/>
          {Array.from({ length: 19 }, (_, j) => {
            const t = (j + 1) / 22
            const x = 312 + 214 * t - 100 * t * t
            const y = 20 + 88 * t + 68 * t * t
            const width = Math.sin(t * Math.PI) * 20
            return <path key={j} d={`M${x} ${y}q5 ${-width} ${-width * .53} ${-width * 1.65}q${width * .75} ${width * .55} ${width * .71} ${width * 1.6}L${x} ${y + 3}q${-width} ${width * .35} ${-width * 1.25} ${-width * .31}Z`}/>
          })}
        </g>
      </g>)}
      <path d="M403 269Q414 411 430 434Q457 367 457 269Z" fill={iris} stroke={ink} strokeWidth="8"/>
      {Array.from({ length: 8 }, (_, j) => <path key={j}
        transform={`translate(430 ${292 + j * 16}) scale(${1 - j * .083} 1)`} fill={j % 2 ? ivory : lilac}
        d="M-25 0Q0 14 25 0L23 10Q0 23 -23 10Z"/>)}
      <path d="M394 177Q416 144 430 157Q449 147 468 177L464 199 477 243 467 242 471 284 459 273 450 298 430 311 409 297 403 274 390 287 393 242 384 252 398 199Z" stroke={ink} strokeWidth="8"/>
      <path fill={ivory} d="M404 202 415 172 423 190 430 168 438 187 446 172 455 202 431 225Z"/>
      {halves.map(i => <g key={i} transform={mothSide(i)}>
        <ellipse fill={ink} stroke={lilac} strokeWidth="4" cx="400" cy="181" rx="14" ry="17"/>
        <circle fill={ivory} cx="399" cy="178" r="4"/>
        <path fill={ink} d="M398 211 429 245 407 232 429 268 401 254 420 288 429 295 429 305 411 295 401 261 394 274 398 238 409 244Z"/>
        <path fill={ivory} d="M407 213 421 231 415 208 429 217 429 236Z"/>
      </g>)}
      <path fill={flint} d="M390 175H467V271H390Z"/>
    </g>
    <g className="pk-burst pk-burst-four" fill={ivory}>
      {halves.map(i => <path key={i} transform={mothSide(i)} d="M60 253 8 301 0 289ZM65 264 50 318 40 315ZM51 240 14 250 10 238ZM111 479 63 531 53 520ZM131 496 117 541 104 538Z"/>)}
    </g>
  </svg>
}

const voices: readonly Voice[] = ["three", "four"]
const names = { three: "Drum", four: "Woodblock" }
const startOf = (song: PeckPhrase, voice: Voice, note: number) =>
  voice === "three" ? note * 4 : note * 3 + song.shift

function tidy(song: PeckPhrase): PeckPhrase {
  const bpm = Number.isFinite(song.bpm) ? Math.min(156, Math.max(56, Math.round(song.bpm))) : 96
  const shift = song.shift === 1 || song.shift === 2 ? song.shift : 0
  return { bpm, shift, three: [...song.three], four: [...song.four] }
}

const seconds = () => performance.now() / 1000
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
type Hit = { when: number; voice: Voice; note: number; accent: boolean; guide?: "insect" | "score" }

// Touch adjustment can retarget a small SVG spot to a nearby wing path.
// Prefer the actual ink beneath the finger, scoped to this performer.
function spotAt(event: ReactPointerEvent<HTMLButtonElement>) {
  const { currentTarget, clientX, clientY } = event
  const point = currentTarget.ownerDocument.elementFromPoint(clientX, clientY)
  const hit = point && currentTarget.contains(point) ? point : event.target
  const spot = hit instanceof Element ? hit.closest("[data-pk-spot]") : null
  return spot && currentTarget.contains(spot) ? Number(spot.getAttribute("data-pk-spot")) : undefined
}

// Each strike sums short, inharmonic resonances. Frequencies settle at different
// rates, so a woodblock has a dry tick while the drumhead bends down in pitch.
function synth(ctx: AudioContext, bus: GainNode, at: number, voice: Voice, accent: boolean) {
  const group = ctx.createGain()
  group.gain.value = accent ? 1.32 : .85
  group.connect(bus)
  let remaining = 0
  const partial = (from: number, to: number, volume: number, duration: number) => {
    const oscillator = ctx.createOscillator()
    const envelope = ctx.createGain()
    oscillator.frequency.setValueAtTime(from, at)
    oscillator.frequency.exponentialRampToValueAtTime(to, at + duration * .2)
    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(volume, at + .002)
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration)
    oscillator.connect(envelope)
    envelope.connect(group)
    remaining++
    oscillator.onended = () => {
      oscillator.disconnect()
      envelope.disconnect()
      if (--remaining === 0) group.disconnect()
    }
    oscillator.start(at)
    oscillator.stop(at + duration + .005)
  }
  if (voice === "three") {
    partial(178, 98, .83, .46)
    partial(289, 202, .32, .20)
    partial(950, 540, .19, .035)
    if (accent) partial(1230, 960, .15, .06)
  } else {
    partial(699, 654, .39, .24)
    partial(1001, 983, .21, .11)
    partial(1720, 1658, .12, .042)
    if (accent) partial(2430, 2230, .11, .047)
  }
}

type Channel = { ctx: AudioContext; master: GainNode; sequencer: GainNode }

// No resources are acquired in the constructor. A host may mount many scenes,
// or render the initial artwork on the server, without allocating audio devices.
class NightPlayer {
  private song: PeckPhrase
  private channel?: Channel
  private muted = false
  private epoch = 0
  private offset = 0
  private next = 0
  private frame = 0
  private timer: number | undefined
  private queue: Hit[] = []
  private first = new Set(voices)
  private tapIndex = { three: 0, four: 0 }
  private trigger: (hit: Hit) => void
  private position: (step: number | null) => void
  private unavailable: (failed: boolean) => void

  constructor(song: PeckPhrase, trigger: (hit: Hit) => void, position: (step: number | null) => void, unavailable: (failed: boolean) => void) {
    this.song = song
    this.trigger = trigger
    this.position = position
    this.unavailable = unavailable
  }

  private get duration() { return 20 / this.song.bpm }
  private phase(now: number) { return this.offset + Math.max(0, now - this.epoch) / this.duration }
  get playing() { return this.timer !== undefined }

  private arm() {
    if (this.muted) return
    try {
      if (!this.channel) {
        const ctx = new AudioContext({ latencyHint: "interactive" })
        const master = ctx.createGain()
        const sequencer = ctx.createGain()
        master.gain.value = .145
        sequencer.connect(master)
        master.connect(ctx.destination)
        this.channel = { ctx, master, sequencer }
      }
      const { ctx } = this.channel
      this.unavailable(false)
      if (ctx.state !== "running") {
        void ctx.resume().catch(() => {
          if (this.channel?.ctx === ctx) this.unavailable(true)
        })
      }
    } catch {
      this.unavailable(true)
    }
  }

  // Future notes use a disposable bus. Replacing it removes the old alignment
  // immediately, even when the next strike has already reached the audio thread.
  private clearNotes() {
    this.queue = []
    if (!this.channel) return
    const { ctx, master, sequencer } = this.channel
    sequencer.gain.setTargetAtTime(0, ctx.currentTime, .003)
    const next = ctx.createGain()
    next.connect(master)
    this.channel.sequencer = next
  }

  private schedule = () => {
    const now = seconds()
    const horizon = now + .085
    // Drop missed ticks after a stalled main thread instead of replaying them.
    this.next = Math.max(this.next, Math.ceil(this.phase(now - .035)))
    while (true) {
      const when = this.epoch + (this.next - this.offset) * this.duration
      if (when > horizon) return
      const step = this.next++ % 12
      for (const voice of voices) {
        const note = this.song[voice].findIndex((_, i) => startOf(this.song, voice, i) === step)
        if (note === -1) continue
        const accent = !!this.song[voice][note]
        this.queue.push({ when, voice, note, accent })
        if (this.channel && !this.muted) {
          const { ctx, sequencer } = this.channel
          synth(ctx, sequencer, ctx.currentTime + Math.max(0, when - now), voice, accent)
        }
      }
    }
  }

  private draw = () => {
    const now = seconds()
    const step = this.phase(now) % 12
    this.position(reduced() ? Math.floor(step) : step)
    while (this.queue[0] && this.queue[0].when <= now) {
      const hit = this.queue.shift()
      if (hit && now - hit.when < .13) {
        if (this.first.delete(hit.voice)) hit.guide = "insect"
        this.trigger(hit)
      }
    }
    this.frame = requestAnimationFrame(this.draw)
  }

  edit(song: PeckPhrase) {
    if (song.bpm === this.song.bpm && song.shift === this.song.shift &&
        voices.every(v => song[v].every((accent, i) => accent === this.song[v][i]))) return
    const now = seconds()
    if (this.playing) {
      this.offset = this.phase(now)
      this.epoch = Math.max(now, this.epoch)
      this.next = Math.ceil(this.offset)
      this.clearNotes()
    }
    this.song = song
    if (this.playing) this.schedule()
  }

  mute(muted: boolean) {
    this.muted = muted
    if (!muted && this.playing) this.arm()
    if (this.channel) {
      const { ctx, master } = this.channel
      master.gain.setTargetAtTime(muted ? 0 : .145, ctx.currentTime, .003)
    }
  }

  preview(voice: Voice, spot?: number) {
    const note = spot ?? this.tapIndex[voice]
    this.tapIndex[voice] = (note + 1) % this.song[voice].length
    this.tap(voice, true, note, "insect")
  }

  tap(voice: Voice, accent: boolean, note: number, guide: "insect" | "score") {
    this.first.delete(voice)
    this.arm()
    if (this.channel && !this.muted) {
      const { ctx, master } = this.channel
      synth(ctx, master, ctx.currentTime, voice, accent)
    }
    this.trigger({ when: seconds(), voice, note, accent, guide })
  }

  play() {
    if (this.playing) return
    this.arm()
    this.epoch = seconds() + .04
    this.next = Math.ceil(this.offset)
    this.schedule()
    this.timer = window.setInterval(this.schedule, 20)
    this.draw()
  }

  pause() {
    if (!this.playing) return
    this.offset = this.phase(seconds()) % 12
    cancelAnimationFrame(this.frame)
    window.clearInterval(this.timer)
    this.timer = undefined
    this.clearNotes()
  }

  rewind() {
    this.pause()
    this.offset = 0
    this.first = new Set(voices)
    this.tapIndex = { three: 0, four: 0 }
    this.position(null)
  }

  release() {
    this.pause()
    if (!this.channel) return
    const { ctx, master } = this.channel
    this.channel = undefined
    master.disconnect()
    void ctx.close().catch(() => {})
  }
}

function animatePart(root: Element, selector: string, frames: Keyframe[], duration: number) {
  root.querySelectorAll(selector).forEach(target => {
    if (!target.animate) return
    target.getAnimations().forEach(a => a.cancel())
    target.animate(frames, { duration, easing: "linear" })
  })
}

// A transient line follows the articulated spot as it moves. On narrow screens
// the beetle's line takes the left margin, keeping the moth and score readable.
function tracePair(root: HTMLElement, voice: Voice, note: number, reverse: boolean) {
  const layer = root.querySelector<SVGSVGElement>(".pk-map")
  const line = layer?.querySelector<SVGGElement>(`.pk-wire-${voice}`)
  const source = root.querySelector<SVGGraphicsElement>(`.pk-spot-${voice}-${note}`)
  const target = root.querySelector(`.pk-note-${voice}-${note}`)
  if (!layer || !line?.animate || !source || !target) return
  const paths = line.querySelectorAll("path")
  line.getAnimations().forEach(a => a.cancel())
  const sign = reverse ? -1 : 1
  const animation = line.animate([
    { opacity: 1, strokeDashoffset: String(sign) },
    { opacity: 1, strokeDashoffset: "0", offset: .36 },
    { opacity: .9, strokeDashoffset: "0", offset: .57 },
    { opacity: 0, strokeDashoffset: String(-sign) },
  ], { duration: 570, easing: "ease-in-out" })
  let frame = 0
  const draw = () => {
    if (!layer.isConnected || animation.playState !== "running") return
    const matrix = source.getScreenCTM()
    const inverse = layer.getScreenCTM()?.inverse()
    if (!matrix || !inverse) return
    const rect = target.getBoundingClientRect()
    const { x, y } = new DOMPoint(matrix.e, matrix.f).matrixTransform(inverse)
    const end = new DOMPoint(rect.left + rect.width / 2, rect.top + rect.height / 2).matrixTransform(inverse)
    const run = end.y - y
    const skirt = voice === "three" && layer.clientWidth < run * 1.3
    const route = skirt
      ? `C${x} ${y + 60} 8 ${y + 62} 8 ${y + 108}V${end.y - 90}C8 ${end.y - 18} ${end.x} ${end.y - 75}`
      : `C${x} ${y + run * .5} ${end.x} ${end.y - run * .42}`
    paths.forEach(path => path.setAttribute("d", `M${x} ${y}${route} ${end.x} ${end.y}`))
    frame = requestAnimationFrame(draw)
  }
  animation.onfinish = animation.oncancel = () => cancelAnimationFrame(frame)
  draw()
}

function lightPair(root: HTMLElement, voice: Voice, note: number, guide?: Hit["guide"]) {
  const pulse = [{ opacity: 1 }, { opacity: 1, offset: guide ? .55 : .32 }, { opacity: 0 }]
  const duration = guide ? 580 : 246
  animatePart(root, `.pk-facet-${voice}-${note}, .pk-note-${voice}-${note} .pk-rim`, pulse, duration)
  if (guide && !reduced()) tracePair(root, voice, note, guide === "score")
}

function strike(root: HTMLElement | null, { voice, note, accent, guide }: Hit) {
  if (!root) return
  const insect = root.querySelector(`.pk-${voice}`)
  if (!insect) return
  const still = reduced()
  const rebound = "cubic-bezier(.15,.55,.3,1)"
  const settle = "cubic-bezier(.2,.8,.25,1)"
  const movement = (target: string, at: string, recoil: string, duration: number, peak: number) => {
    animatePart(insect, target, [
      { transform: at, easing: rebound },
      { transform: recoil, offset: peak, easing: settle },
      { transform: "none" },
    ], duration)
  }
  if (!still && voice === "three") {
    // Both jaws rotate about the hinge. The shell opens *after* contact,
    // revealing the articulated abdomen on the long drumhead decay.
    movement(".pk-crown", "translateY(12px)", "translateY(-9px)", 255, .36)
    movement(".pk-claw", "rotate(12deg)", accent ? "rotate(-19deg)" : "rotate(-9deg)", 304, .45)
    movement(".pk-legs", "scale(.92)", "scale(1.05)", 327, .48)
    movement(".pk-case", "rotate(0deg)", accent ? "rotate(15deg)" : "rotate(8deg)", accent ? 410 : 343, .31)
    movement(".pk-beetle", "translateY(13px)", "translateY(-7px)", 315, .34)
  } else if (!still) {
    // The rear wing fans outward as the broad forewing folds in projection.
    // The wing containing this beat's eyespot takes the larger stroke.
    const front = note < 2
    const fold = accent ? .42 : front ? .62 : .77
    movement(".pk-fore", `scaleX(${fold}) rotate(14deg)`, "scaleX(1.03) rotate(-5deg)", accent ? 325 : 274, .52)
    movement(".pk-hind", `scaleX(${accent ? .48 : front ? .84 : .64}) rotate(-14deg)`, "rotate(7deg)", 340, .58)
    movement(".pk-moth", "translateY(-18px)", "translateY(7px)", 345, .52)
    movement(".pk-feeler", "rotate(-15deg)", "rotate(6deg)", 310, .66)
  }
  if (accent && !still) animatePart(insect, ".pk-burst", [{ opacity: 1 }, { opacity: 0 }], 215)
  lightPair(root, voice, note, guide)
}

function useNightPlayer(song: PeckPhrase, root: RefObject<HTMLElement | null>, head: RefObject<HTMLDivElement | null>) {
  const [unavailable, setUnavailable] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [player] = useState(() => new NightPlayer(song, hit => strike(root.current, hit), step => {
    const element = head.current
    if (!element) return
    element.hidden = step === null
    if (step === null) return
    const x = ((step + .5) % 12) * 100 / 12
    element.style.transform = `translateX(${x}%)`
  }, setUnavailable))

  useEffect(() => { player.edit(song) }, [player, song])
  useEffect(() => {
    const map = root.current?.querySelector(".pk-map")
    function onVisibilityChange() {
      if (document.hidden) {
        player.pause()
        map?.getAnimations({ subtree: true }).forEach(a => a.cancel())
        setPlaying(false)
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange)
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange)
      map?.getAnimations({ subtree: true }).forEach(a => a.cancel())
      player.release()
    }
  }, [player, root])
  const toggle = () => {
    if (player.playing) player.pause()
    else player.play()
    setPlaying(player.playing)
  }
  const reset = () => {
    player.rewind()
    root.current?.querySelectorAll(".pk-wire, .pk-facet, .pk-rim").forEach(element =>
      element.getAnimations().forEach(a => a.cancel()))
    setPlaying(false)
  }
  return { player, playing, unavailable, toggle, reset }
}

function AudioIcon({ muted }: { muted: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 25 24" fill="none">
    <path fill="currentColor" d="M2 8H7L13 3V21L7 16H2Z"/>
    <path stroke="currentColor" strokeWidth="2.1" d={muted ? "M16 9 23 16M16 16 23 9" : "M16 7Q21 12 16 17M19 3Q28 12 19 21"}/>
  </svg>
}

function Note({ voice, accent }: { voice: Voice; accent: boolean }) {
  return <svg className="pk-glyph" viewBox="0 0 50 50" fill="currentColor" aria-hidden="true">
    <g className="pk-mark"><Mark voice={voice} accent={accent}/></g>
    <g className="pk-rim">
      <circle cx="25" cy="25" r="23" stroke="currentColor" fill="none" strokeWidth="1.8"/>
      <circle cx="25" cy="25" r="13" fill={ivory}/>
      <path d="M25 13Q26 24 37 25Q26 26 25 37Q24 26 13 25Q24 24 25 13Z" fill={ink}/>
    </g>
  </svg>
}

// Upright inscription. The bowl of the O repeats a single shell spot.
const capitalN = "M0 79 8 74V11L1 6H29L57 49V11L49 6H72L64 11V80H54L15 21V74L23 79Z"
function Wordmark() {
  return <h1 className="pk-word">
    <span className="pk-hidden">Nocturne, three against four</span>
    <svg viewBox="-2 0 581 86" fill="currentColor" fillRule="evenodd" aria-hidden="true">
      <path d={capitalN}/>
      <path transform="translate(75)" d="M37 4C86 4 87 81 37 81C-12 81 -13 4 37 4ZM37 9C19 9 19 76 37 76C55 76 55 9 37 9Z"/>
      <path d="M112 27Q113 41 121 42Q113 43 112 58Q111 43 103 42Q111 41 112 27Z"/>
      <path transform="translate(154)" d="M62 7V33L45 11C24 -1 18 27 21 50C24 76 45 85 60 59L64 61Q54 86 28 80C-10 73 -10 15 25 6Q43 1 54 9Z"/>
      <path transform="translate(223)" d="M0 6H64V31L48 11H42V74L51 79H13L22 74V11H16L0 31Z"/>
      <path transform="translate(291)" d="M0 6H36L28 11V54Q28 78 46 72Q57 69 57 53V11L49 6H72L64 11V53Q64 81 36 81Q8 81 8 54V11Z"/>
      <path transform="translate(369)" d="M0 6H36C76 6 72 42 48 45L65 74L72 79H46L30 47H28V74L35 79H0L8 74V11ZM28 11V42H31Q44 42 44 26Q44 11 31 11Z"/>
      <path d={capitalN} transform="translate(446)"/>
      <path transform="translate(523)" d="M0 6H52V29L38 11H26V38H33L42 25V55L33 43H26V74H39L53 54V79H0L7 74V11Z"/>
    </svg>
  </h1>
}

function Count({ voice }: { voice: Voice }) {
  return <svg viewBox="0 0 42 58" aria-hidden="true" fill="currentColor" fillRule="evenodd" className="pk-count">
    <path d={voice === "three" ?
      "M4 13Q9 2 22 2C42 2 43 22 28 27C48 32 41 56 19 56Q7 56 2 45L6 42Q14 55 22 51Q29 48 26 36Q24 29 13 29V25Q24 24 24 13Q24 1 12 9L7 15Z"
      : "M22 3H33V37H40V42H33V51L39 55H15L21 51V42H1V36ZM6 37H21V13Z"}/>
  </svg>
}

export function Polyrhythm({ value, defaultValue = initialPhrase, onChange, className }: PolyrhythmProps) {
  const [internal, setInternal] = useState(() => tidy(defaultValue))
  const [muted, setMuted] = useState(false)
  const song = tidy(value ?? internal)
  const root = useRef<HTMLElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const touches = useRef(new Map<number, { voice: Voice; note: number | undefined }>())
  const { player, playing, toggle, unavailable, reset } = useNightPlayer(song, root, head)
  const hint = useId()
  const id = "night" + useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const update = (next: PeckPhrase) => {
    const change = tidy(next)
    if (value === undefined) setInternal(change)
    onChange?.(tidy(change))
  }
  const accent = (voice: Voice, note: number) => {
    const next = tidy(song)
    const hits = [...next[voice]]
    hits[note] = !hits[note]
    update({ ...next, [voice]: hits })
    if (!player.playing) player.tap(voice, !!hits[note], note, "score")
    else if (root.current) lightPair(root.current, voice, note, "score")
  }
  const shift = (direction: 1 | -1) =>
    update({ ...song, shift: ((song.shift + direction + 3) % 3) as PeckPhrase["shift"] })
  const meeting = 1 + song.shift * 4
  const sound = unavailable ? "No audio" : muted ? "Sound off" : "Sound on"

  return <section ref={root} aria-label="Nocturne, a three against four polyrhythm" className={`pk-night ${className ?? ""}`}>
    <div className="pk-night-layout">
      <div className="pk-night-top">
        <Wordmark/>
        <p id={hint} className="pk-hint">Tap an insect to play it. <span>Tap a note to add an accent.</span></p>
        <div className="pk-options">
          <button type="button" className="pk-action pk-sound" aria-label={muted ? "Unmute" : "Mute"}
            title={unavailable ? "Audio is unavailable in this browser" : sound} onClick={() => {
              player.mute(!muted)
              setMuted(!muted)
            }}>
            <AudioIcon muted={muted || unavailable}/><span>{sound}</span>
          </button>
          <button type="button" className="pk-action pk-reset" aria-label="Reset rhythm" onClick={() => {
            reset()
            update(defaultValue)
          }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M4 4V10H10M4 10A8.4 8.4 0 1 1 6 18"/>
            </svg>
            <span>Reset</span>
          </button>
        </div>
      </div>
      <div className="pk-night-stage">
        {voices.map(voice => <button key={voice} className={`pk-performer pk-${voice}`} type="button"
          aria-label={`Play the ${names[voice].toLowerCase()} once`}
          onPointerDown={event => {
            if (event.button !== 0) return
            const note = spotAt(event)
            if (event.pointerType === "mouse") player.preview(voice, note)
            else touches.current.set(event.pointerId, { voice, note })
          }}
          onPointerUp={event => {
            const down = touches.current.get(event.pointerId)
            touches.current.delete(event.pointerId)
            // The wing may already be moving under this finger on release.
            if (event.button === 0 && down?.voice === voice) player.preview(voice, down.note)
          }}
          onPointerCancel={event => { touches.current.delete(event.pointerId) }}
          onLostPointerCapture={event => { touches.current.delete(event.pointerId) }}
          onClick={event => { if (!event.detail) player.preview(voice) }}>
          {voice === "three" ? <Beetle id={id + "b"} accents={song.three}/> : <Moth id={id + "m"} accents={song.four}/>}
        </button>)}
      </div>

      <svg className="pk-map" aria-hidden="true" fill="none" strokeDasharray="1 1">
        {voices.map(voice => <g key={voice} className={`pk-wire pk-wire-${voice}`}>
          <path pathLength="1" stroke={ink} strokeWidth="4"/>
          <path pathLength="1" stroke={voice === "three" ? green : lilac} strokeWidth="1.6"/>
        </g>)}
      </svg>

      <div className="pk-night-foot">
        <button className="pk-transport" type="button" onClick={toggle}
          aria-label={playing ? "Pause rhythm" : "Play rhythm"} aria-describedby={hint}>
          <svg className="pk-disc" aria-hidden="true" viewBox="0 0 22 22">
            <path fill="currentColor" d={playing ? "M3 2H9V20H3ZM13 2H19V20H13Z" : "M4 1 20 11 4 21Z"}/>
          </svg>
          {playing ? "Pause" : "Play"}
        </button>
        <div className="pk-tempo" role="group" aria-label="Tempo">
          <button className="pk-action" type="button" aria-label="Decrease tempo" disabled={song.bpm <= 56}
            onClick={() => update({ ...song, bpm: song.bpm - 4 })}>
            <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 10H18" stroke="currentColor" strokeWidth="2.4"/></svg>
          </button>
          <output aria-label="Tempo in beats per minute">{song.bpm} <span>BPM</span></output>
          <button className="pk-action" type="button" aria-label="Increase tempo" disabled={song.bpm >= 156}
            onClick={() => update({ ...song, bpm: song.bpm + 4 })}>
            <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 10H18M10 2V18" stroke="currentColor" strokeWidth="2.4"/></svg>
          </button>
        </div>
        <div className="pk-score" role="group" aria-label="One cycle of twelve steps">
          <div className="pk-track" aria-hidden="true"><div hidden className="pk-head" ref={head}/></div>
          {voices.map(voice => <div key={voice} className={`pk-part pk-part-${voice}`}
            role="group" aria-label={`${names[voice]} accents`}>
            <Count voice={voice}/>
            <div className="pk-line" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => <i key={i}/>)}
            </div>
            {song[voice].map((on, i) => {
              const step = startOf(song, voice, i)
              return <button key={i} type="button" className={`pk-note pk-note-${voice}-${i}`}
                style={{ left: `${(step + .5) * 100 / 12}%` }}
                aria-pressed={on}
                aria-label={`${names[voice]} accent ${i + 1}, step ${step + 1} of 12`}
                onFocus={() => root.current?.querySelector(`.pk-spot-${voice}-${i}`)?.setAttribute("data-cued", "")}
                onBlur={() => root.current?.querySelector(`.pk-spot-${voice}-${i}`)?.removeAttribute("data-cued")}
                onClick={() => accent(voice, i)}>
                <Note voice={voice} accent={on}/>
              </button>
            })}
          </div>)}
        </div>
        <button type="button" className="pk-action pk-shift" aria-label="Shift the four woodblock notes one step"
          title="Shift the moth by one step"
          onClick={() => shift(1)} onKeyDown={event => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault()
              shift(event.key === "ArrowLeft" ? -1 : 1)
            }
          }}>
          Shift moth
          <svg aria-hidden="true" viewBox="0 0 30 22" fill="none">
            <path d="M0 11 6 5 12 11 6 17Z" fill="currentColor"/>
            <path d="M7 11H28M20 3 28 11 20 19" stroke="currentColor" strokeWidth="2.4"/>
          </svg>
        </button>
        <span className="pk-hidden" role="status">{unavailable ? "Audio unavailable. " : ""}Both insects meet on step {meeting} of 12.</span>
      </div>
    </div>
  </section>
}
