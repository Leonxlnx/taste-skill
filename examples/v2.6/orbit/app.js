const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const months = 'January February March April May June July August September October November December'.split(' ');
const lengths = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const day = $('#day');
const month = $('#month');
const preset = $('#preset');
const note = $('#note');
const example = 'For Jo, the day we got the keys. Love, Alec';
const motion = matchMedia('(prefers-reduced-motion: reduce)');

for (const product of $$('.product')) {
  product.append($('#face').content.cloneNode(true));
}
for (const name of ['number', 'name']) {
  const opening = $('#try .' + name);
  const button = document.createElement('button');
  button.className = opening.className;
  const before = document.createElement('i');
  before.setAttribute('aria-hidden', 'true');
  button.append(opening.firstElementChild, before);
  opening.replaceWith(button);
  button.onclick = () => advance(name === 'number', name === 'name', true);
}

function drawWheel(id, labels) {
  const wheel = $(id);
  labels.forEach((value, i) => {
    const label = document.createElement('b');
    label.textContent = value;
    label.style.transform = 'rotate(' + (360 * i / labels.length) + 'deg)';
    wheel.append(label);
  });
}
drawWheel('#days', Array.from({length: 31}, (_, i) => i + 1));
drawWheel('#months', months.map(name => name.slice(0, 3)));
months.forEach((name, i) => month.add(new Option(name, i, i === 8, i === 8)));
for (let d = 1; d <= 31; d++) day.add(new Option(d, d, d === 23, d === 23));

// Turn the printed disc by the angle travelled around its centre.
// Keyboard and pointer edits also update the ordinary date selectors.
const wrap = (value, count) => (value % count + count) % count;
let hand;

function controlWheel(id, isDay) {
  const ring = $(id);
  const control = ring.parentElement;
  const count = ring.children.length;
  const current = () => isDay ? +day.value - 1 : +month.value;
  const limit = () => isDay ? lengths[month.value] : 12;
  const set = (position, initialDay) => {
    if (isDay) day.value = Math.min(position + 1, limit());
    else {
      month.value = position;
      if (initialDay) day.value = initialDay;
    }
    showDate();
  };

  control.onkeydown = event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (hand) {
      if (event.key === 'Escape') hand.cancel();
      return;
    }
    const value = current();
    const keys = {
      ArrowRight: value + 1, ArrowUp: value + 1,
      ArrowLeft: value - 1, ArrowDown: value - 1,
      Home: 0, End: limit() - 1
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    set(wrap(keys[event.key], limit()));
  };

  const angle = event => {
    const rect = control.getBoundingClientRect();
    return Math.atan2(event.clientY - rect.top - rect.height / 2,
      event.clientX - rect.left - rect.width / 2);
  };
  const rotation = el => {
    const m = new DOMMatrix(getComputedStyle(el).transform);
    return Math.atan2(m.b, m.a);
  };
  const step = Math.PI * 2 / count;
  control.onpointerdown = event => {
    if (hand || !event.isPrimary || event.button !== 0) return;
    control.focus({ preventScroll: true });
    const rect = control.getBoundingClientRect();
    const radius = Math.hypot(event.clientX - rect.left - rect.width / 2,
      event.clientY - rect.top - rect.height / 2);
    if (radius < control.clientWidth * .17 || radius > control.clientWidth * .52) return;
    const initialDay = day.value;
    const initialMonth = month.value;
    const raw = -rotation(ring) / step;
    const start = raw + count * Math.round((Number(ring.dataset.position) - raw) / count);
    const origin = angle(event);
    const target = wrap(Math.round(start + (origin + Math.PI / 2 - rotation(control.parentElement)) / step), count);
    control.setPointerCapture(event.pointerId);
    control.classList.add('held');
    const paint = value => {
      ring.style.transform = 'rotate(' + (-value * step) + 'rad)';
    };
    paint(start);
    let last = origin;
    let value = start;
    let moved = false;
    const update = e => {
      if (e.pointerId !== event.pointerId) return;
      const next = angle(e);
      const delta = next - last;
      value -= Math.atan2(Math.sin(delta), Math.cos(delta)) / step;
      last = next;
      moved ||= Math.hypot(e.clientX - event.clientX, e.clientY - event.clientY) > 5;
      if (!moved) return;
      const index = wrap(Math.round(value), count);
      if (index !== current()) set(index, initialDay);
      paint(value);
    };
    const finish = cancelled => {
      control.onpointermove = control.onpointerup = control.onpointercancel = control.onlostpointercapture = null;
      if (control.hasPointerCapture(event.pointerId)) control.releasePointerCapture(event.pointerId);
      hand = null;
      control.classList.remove('held');
      if (cancelled) {
        month.value = initialMonth;
        day.value = initialDay;
        showDate();
      } else if (moved) showDate();
      else if (target < limit()) set(target, initialDay);
      else showDate();
    };
    hand = { cancel: () => finish(true) };
    control.onpointermove = update;
    control.onpointerup = e => {
      if (e.pointerId !== event.pointerId) return;
      update(e);
      finish(false);
    };
    control.onpointercancel = control.onlostpointercapture = e => {
      if (e.pointerId === event.pointerId) finish(true);
    };
  };
}
controlWheel('#days', true);
controlWheel('#months', false);
window.addEventListener('blur', () => hand?.cancel());
window.addEventListener('resize', () => hand?.cancel());

// The two labels move as one piece of paper around the printed pin.
// Keep only the current value in the text and accessible name.
function changeWindow(span, value, turn) {
  const from = span.textContent;
  if (from === value) return;
  span.textContent = value;
  const slot = span.parentElement;
  if (!slot.matches('button')) return;
  const active = slot.getAnimations({subtree: true});
  if (turn && active.some(a => a.effect.target === span && a.currentTime < 190)) return;
  for (const animation of active) animation.cancel();
  if (!turn || motion.matches) return;
  const previous = slot.lastElementChild;
  previous.dataset.ink = from;
  const paper = {duration: 440, easing: 'cubic-bezier(.36,.03,.16,1)'};
  const angle = n => ({transform: 'rotate(' + n + 'deg)'});
  const travel = 124;
  previous.animate([angle(0), angle(-travel)], paper);
  span.animate([angle(travel), angle(0)], paper);
}

motion.addEventListener('change', () => {
  if (motion.matches) {
    for (const slot of $$('#try .window')) {
      for (const animation of slot.getAnimations({subtree: true})) animation.cancel();
    }
  }
});

function showDate(turnPaper = false) {
  const index = +month.value;
  const max = lengths[index];
  const name = months[index];
  const adjusted = +day.value > max;
  if (adjusted) day.value = max;
  for (const option of day.options) option.disabled = +option.value > max;
  $('.adjustment').textContent = adjusted ? name + ' has fewer days. We’ve moved the day to ' + max + '.' : '';
  const short = name.slice(0, 3);
  const date = day.value + ' ' + name;
  $('.chosen').textContent = $('#readout').textContent = date;
  $('#setting').textContent = preset.checked ? 'Set to ' + date + ' (free)' : 'No date requested';
  $('#try .number').setAttribute('aria-label', day.value + '. Turn to the next day');
  $('#try .name').setAttribute('aria-label', name + '. Turn to the next month');
  $('.num').textContent = day.value;
  $('.mon').textContent = short;

  function turn(selector, value, size, wheel, position) {
    for (const span of $$(selector + ' span')) changeWindow(span, value, turnPaper);
    const ring = $(wheel);
    const control = ring.parentElement;
    if (size === 31) control.setAttribute('aria-valuemax', max);
    control.setAttribute('aria-valuenow', position + 1);
    control.setAttribute('aria-valuetext', size === 31 ? day.value : name);
    const previous = +(ring.dataset.position || 0);
    const rounds = Math.round((previous - position) / size);
    const next = position + rounds * size;
    ring.style.transform = 'rotate(' + (-360 * next / size) + 'deg)';
    ring.dataset.position = next;
    [...ring.children].forEach((label, index) => {
      label.classList.toggle('selected', index === position);
      if (size === 31) label.classList.toggle('missing', index >= max);
    });
  }
  turn('.number', day.value, 31, '#days', day.value - 1);
  turn('.name', short, 12, '#months', index);
}

function advance(changeDay, changeMonth, turnPaper) {
  if (changeDay) day.value = +day.value % lengths[month.value] + 1;
  if (changeMonth) month.value = (+month.value + 1) % 12;
  showDate(turnPaper);
}
$('#turn').onclick = () => advance(true, true);
day.onchange = month.onchange = preset.onchange = () => showDate();
function ink() {
  document.body.classList.toggle('cobalt', $('#blue').checked);
  $('#tone').textContent = $('input[name=colour]:checked').value;
}
$('#red').onchange = $('#blue').onchange = ink;

const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter('en-GB');
function showNote() {
  const chars = [];
  for (const item of segmenter ? segmenter.segment(note.value) : note.value) {
    chars.push(segmenter ? item.segment : item);
    if (chars.length > 100) break;
  }
  const tooLong = chars.length > 100;
  if (tooLong) note.value = chars.slice(0, 100).join('');
  $('#truncate').textContent = tooLong ? 'Only the first 100 characters fit. Check your note before ordering.' : '';
  $('#count').textContent = Math.min(chars.length, 100) + ' / 100';
  const text = note.value.trim();
  const preview = $('#preview');
  preview.textContent = text || example;
  preview.tabIndex = preview.scrollHeight > preview.clientHeight ? 0 : -1;
  $('figcaption').textContent = text ? 'Your note on the back' : 'Example gift note';
  $('#writing').textContent = text ? 'Gift note (free)\n' + text : 'No gift note';
}
note.oninput = event => { if (!event.isComposing) showNote(); };
note.oncompositionend = showNote;
addEventListener('pageshow', () => { ink(); showDate(); showNote(); });

const dialog = $('dialog');
$('#prepare').onclick = () => {
  const dateLine = preset.checked ? 'Please set it to ' + $('.chosen').textContent + ' before posting (free).' : 'No need to set a date.';
  const giftLine = note.value.trim() ? 'Please write this note on the back (free)\n' + note.value.trim() : 'No gift note, thank you.';
  const body = [
    'Hello Leaf Press,',
    'I’d like to order one Orbit perpetual desk calendar in ' + $('#tone').textContent.toLowerCase() + ' (£24).',
    dateLine, giftLine, 'UK post is £3 for one envelope. Total with UK post is £27.',
    'Please confirm my order by email. Thank you.'
  ].join('\n\n');
  $('#draft').value = body;
  $('#copied').textContent = '';
  dialog.showModal();
};
$('.close').onclick = () => dialog.close();
dialog.onclose = () => $('#prepare').focus({preventScroll: true});
$('#copy').onclick = async () => {
  const draft = $('#draft');
  try {
    await navigator.clipboard.writeText(draft.value);
    $('#copied').textContent = 'Draft copied.';
  } catch {
    draft.focus();
    draft.select();
    $('#copied').textContent = 'The draft is selected. Use Copy on your device.';
  }
};

// Scroll from the windows to the complete folded calendar.
const compact = matchMedia('(max-aspect-ratio: 6/5), (max-width: 770px), (max-height: 605px)');
const title = $('.title');
const start = $('.start');
function positionLabels() {
  // Keep the labels attached to the moving paper. On a phone, make room above and below it.
  if (compact.matches) {
    $('#try').before(title);
    $('#try').after(start);
  } else {
    $('#try .board').prepend(title);
    $('#try .board').append(start);
  }
}
compact.addEventListener('change', positionLabels);
positionLabels();

const intro = $('.intro');
const stage = $('.stage');
const envelope = $('.envelope');
const clamp = t => Math.max(0, Math.min(1, t));
function zoom() {
  const distance = compact.matches ? 0 : intro.offsetHeight - stage.offsetHeight;
  const amount = motion.matches || distance <= 0 ? 0 : clamp(-intro.getBoundingClientRect().top / distance);
  const post = envelope.getBoundingClientRect();
  const centre = (post.top + post.bottom) / 2;
  const travel = motion.matches ? 0 : clamp((.78 - centre / innerHeight) / .56);

  stage.style.setProperty('--t', amount);
  stage.classList.toggle('pulled-back', amount > .3);
  envelope.style.setProperty('--inside', clamp(travel / .6));
  envelope.style.setProperty('--fold', clamp((travel - .6) / .4));
}
addEventListener('scroll', zoom, {passive: true});
addEventListener('resize', zoom);
motion.addEventListener('change', zoom);
zoom();
