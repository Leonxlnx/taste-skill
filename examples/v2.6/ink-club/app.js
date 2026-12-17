"use strict";

const byId = id => document.getElementById(id);
const inks = [
  { name: "Fluorescent pink", hex: "#ff2984" },
  { name: "Blue", hex: "#315aff" },
  { name: "Sunflower yellow", hex: "#ffc400" }
];
const selections = [0, 1];
const palettes = [...document.querySelectorAll(".choices")];
const layers = [byId("first"), byId("second")];
const names = [byId("topName"), byId("bottomName")];
const slider = byId("offset");
const press = byId("print");
const summary = byId("summary");
const lineUp = byId("align");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const asImage = svg => "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(new XMLSerializer().serializeToString(svg));
const inkName = index => inks[selections[index]].name;
let moveFrame;
let currentShift = 0;
let version = 0;

function refreshNote() {
  const time = document.querySelector('input[name="time"]:checked').value;
  const pair = byId("pair").checked;
  const places = pair ? "Two places together in the same session — £56 total" : "One place — £32 total";
  summary.textContent = [
    "Ink Club — Two-colour poster workshop",
    "Glasgow, Sunday 21 March 2027",
    time,
    places,
    inkName(0) + " and " + inkName(1).toLowerCase(),
    "Paper and ink included.",
    "",
    "No places booked. Check the address and availability."
  ].join("\n");
  byId("copied").textContent = "";
}

function describeMix() {
  // The missing colour identifies the pair, whichever fish is on top.
  const blend = ["green", "red", "purple"][3 - selections[0] - selections[1]];
  byId("mix").textContent = inkName(0) + " and " + inkName(1).toLowerCase() +
    " make " + blend + " where they overlap. Neither fish has that colour on its own.";
}

function updateFiles() {
  version++;
  byId("saved").textContent = "";
  byId("printTitle").textContent = inkName(0) + " fish swimming right and " +
    inkName(1).toLowerCase() + " fish swimming left. Bottom layer " +
    slider.getAttribute("aria-valuetext").toLowerCase() + ".";
  // A file requested during realignment always contains the final position.
  const printable = press.cloneNode(true);
  printable.querySelector("#second").setAttribute("transform", "translate(" + 3 * Number(slider.value) + " 0)");
  const marks = byId("marks").checked;
  if (!marks) printable.querySelector("#guides").remove();
  byId("cover").style.display = marks ? "none" : "";
  byId("fileResult").textContent = "";
  byId("recipe").textContent = inkName(0) + " and " + inkName(1).toLowerCase() +
    " · " + byId("distance").textContent;
  byId("vector").href = asImage(printable);
}
byId("marks").addEventListener("change", updateFiles);

function setColours() {
  byId("inkError").textContent = "";
  selections.forEach((value, row) => {
    const ink = inks[value];
    names[row].textContent = ink.name;
    layers[row].setAttribute("fill", ink.hex);
    layers[row].setAttribute("stroke", ink.hex);
    [...palettes[row].children].forEach((button, index) => {
      button.setAttribute("aria-pressed", index === value);
    });
  });
  describeMix();
  refreshNote();
  updateFiles();
}

palettes.forEach((palette, row) => {
  [...palette.children].forEach((button, index) => {
    button.addEventListener("click", () => {
      if (selections[1 - row] === index) {
        const spare = 3 - selections[0] - selections[1];
        byId("inkError").textContent = inks[index].name + " is on the other fish. Try " +
          inks[spare].name.toLowerCase() + " or swap the inks.";
        byId("inkError").scrollIntoView({ block: "nearest" });
        return;
      }
      selections[row] = index;
      setColours();
    });
  });
});
byId("swap").addEventListener("click", () => {
  selections.reverse();
  setColours();
});

function positionLayer(mm) {
  currentShift = mm;
  // The artwork uses three drawing units per millimetre of A3 paper.
  layers[1].setAttribute("transform", "translate(" + 3 * mm + " 0)");
}

function updateRegistration(animate) {
  cancelAnimationFrame(moveFrame);
  const target = Number(slider.value);
  const side = target < 0 ? "left" : "right";
  const distance = Math.abs(target);
  byId("distance").textContent = distance ? distance + " mm " + side : "In line";
  const spoken = distance === 1 ? " millimetre " : " millimetres ";
  slider.setAttribute("aria-valuetext", distance ? distance + spoken + side : "In line");
  lineUp.textContent = distance ? "Line up the inks" : "Shift by 4 mm";
  byId("measure").textContent = byId("distance").textContent;
  byId("reset").textContent = distance ? "Line up the inks" : "Try a 1 mm shift";
  byId("left").disabled = target === -6;
  byId("right").disabled = target === 6;
  if (animate && !reduce.matches) {
    const start = performance.now();
    const from = currentShift;
    const move = now => {
      const t = Math.min(1, Math.max(0, (now - start) / 185));
      positionLayer(from + (target - from) * t * t * (3 - 2 * t));
      if (t < 1) moveFrame = requestAnimationFrame(move);
      else if (!target) {
        document.querySelectorAll(".register svg, .gauge svg").forEach(mark =>
          mark.animate({ transform: ["scale(1)", "scale(.965)", "scale(1)"] }, 160));
      }
    };
    moveFrame = requestAnimationFrame(move);
  } else {
    positionLayer(target);
  }
  updateFiles();
}

slider.addEventListener("input", () => updateRegistration(false));
function shift(mm) {
  slider.value = mm;
  updateRegistration(true);
}
lineUp.onclick = () => shift(Number(slider.value) ? 0 : 4);
byId("reset").onclick = () => shift(Number(slider.value) ? 0 : 1);
byId("left").onclick = () => shift(Number(slider.value) - 1);
byId("right").onclick = () => shift(Number(slider.value) + 1);

// The lens samples the same coordinates on the print, even as the bottom ink moves.
const scope = document.querySelector(".scope");
const lens = byId("detail");
const view = byId("map").viewBox.baseVal;
let x, y;
function moveLens(a, b) {
  x = Math.max(0, Math.min(1, a));
  y = Math.max(0, Math.min(1, b));
  lens.style.left = Math.max(27, Math.min(73, 100 * x)) + "%";
  lens.style.top = Math.max(42, Math.min(58, 100 * y)) + "%";
  lens.setAttribute("viewBox", [view.x + view.width * x - 102, view.y + view.height * y - 102, 204, 204].join(" "));
}
function point(event) {
  const rect = scope.getBoundingClientRect();
  moveLens((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
}
scope.onpointerdown = event => {
  scope.setPointerCapture(event.pointerId);
  if (event.pointerType === "mouse") point(event);
};
scope.onpointermove = event => {
  if (scope.hasPointerCapture(event.pointerId)) point(event);
};
scope.onpointerup = point;
scope.onkeydown = event => {
  const step = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowDown: [0,1], ArrowUp: [0,-1] }[event.key];
  if (!step) return;
  event.preventDefault();
  moveLens(x + step[0] / 18, y + step[1] / 12);
};
byId("centre").onclick = () => moveLens(.5, .5);
moveLens(.5, .5);

const views = [...document.querySelectorAll(".layers button")];
views.forEach(button => button.onclick = () => {
  views.forEach(item => item.setAttribute("aria-pressed", item === button));
  const mode = button.id;
  byId("detailTop").classList.toggle("lifted", !["showBoth", "showTop"].includes(mode));
  byId("detailBottom").classList.toggle("lifted", !["showBoth", "showBottom"].includes(mode));
  byId("joint").classList.toggle("lifted", mode !== "showMix");
  lens.setAttribute("aria-label", button.textContent + " in the lens");
});

byId("compare").onclick = event => {
  const open = document.querySelector(".sheet").classList.toggle("open");
  event.currentTarget.textContent = open ? "Show the poster" : "Compare with A4";
};
const copies = [...document.querySelectorAll(".stack button")];
copies.forEach(copy => copy.onclick = () => {
  copy.setAttribute("aria-pressed", copy.getAttribute("aria-pressed") !== "true");
  const away = copies.filter(item => item.getAttribute("aria-pressed") === "true").length;
  byId("count").textContent = (5 - away) + " to keep · " + away + " to give away";
});
byId("choosePair").onclick = () => {
  byId("pair").checked = true;
  refreshNote();
};

byId("download").onclick = byId("again").onclick = async event => {
  const button = event.currentTarget;
  const status = byId(button.id === "download" ? "saved" : "fileResult");
  const started = version;
  button.disabled = true;
  status.textContent = "Preparing your PNG…";
  try {
    const source = new Image();
    const file = byId("vector").href.replace("420mm", "2520").replace("297mm", "1782");
    await new Promise((resolve, reject) => {
      source.onload = resolve;
      source.onerror = reject;
      source.src = file;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 2520;
    canvas.height = 1782;
    canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
    const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("PNG export failed");
    const link = document.createElement("a");
    const address = URL.createObjectURL(png);
    link.href = address;
    link.download = "ink-club-fish.png";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(address), 30000);
    if (version === started) status.textContent = "PNG ready. Check your downloads.";
  } catch {
    status.textContent = "The PNG couldn’t be made. Try the A3 SVG instead.";
  } finally {
    button.disabled = false;
  }
};

document.querySelectorAll('input[type="radio"]').forEach(input => {
  input.addEventListener("change", refreshNote);
});
byId("copy").addEventListener("click", async () => {
  const note = summary.textContent;
  const feedback = byId("copied");
  feedback.textContent = "";
  let copied = false;
  try {
    await navigator.clipboard.writeText(note);
    copied = true;
  } catch {
    if (note !== summary.textContent) return;
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(summary);
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    if (copied) selection.removeAllRanges();
  }
  if (note === summary.textContent) {
    feedback.textContent = copied ? "Note copied. No places booked." :
      "Automatic copying didn’t work. Use Copy on the selected text.";
  }
});

updateRegistration(false);
setColours();
