#!/usr/bin/env node
// node tests/form-radio.mjs: assets/motion/parts/form-states/forms.js with no browser (a few stand-in elements).
// A slot booking offers its times as radios (references/sections.md). The radios of one name are one field: a submit
// without a choice writes one reason and counts one field, and choosing any of them clears it.
import assert from 'node:assert/strict';
import { forms } from '../skills/taste-skill/assets/motion/parts/form-states/forms.js';

function el(tag, attrs = {}, kids = []) {
  const e = {
    tag, attrs, kids: [], parentElement: null, hidden: 'hidden' in attrs, disabled: 'disabled' in attrs, checked: 'checked' in attrs,
    dataset: {}, listeners: {}, textContent: attrs.text || '', value: attrs.value || '', validationMessage: 'browser words',
    get id() { return attrs.id || ''; }, set id(v) { attrs.id = v; },
    get className() { return attrs.class || ''; }, set className(v) { attrs.class = v; },
    get type() { return attrs.type || tag; }, get name() { return attrs.name || ''; },
    get classList() { return { contains: c => e.className.split(' ').includes(c) }; },
    getAttribute: k => attrs[k] ?? null, hasAttribute: k => k in attrs,
    setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: k => { delete attrs[k]; },
    matches: sel => sel.split(',').some(s => s.trim() === tag),
    closest: sel => { for (let p = e; p; p = p.parentElement) if (sel[0] === '.' ? p.classList.contains(sel.slice(1)) : p.tag === sel) return p; return null; },
    append: k => { k.parentElement = e; e.kids.push(k); },
    all: () => e.kids.flatMap(k => [k, ...k.all()]),
    addEventListener: (type, fn) => { (e.listeners[type] ||= []).push(fn); },
    fire: type => { const ev = { prevented: false, preventDefault() { ev.prevented = true; } }; for (const fn of e.listeners[type] || []) fn(ev); return ev; },
    focus: () => { document.activeElement = e; },
    // a radio is missing its value while any radio of its name is required and none is checked; a disabled one is never checked
    checkValidity: () => {
      if (e.disabled) return true;
      const same = e.type === 'radio' ? form.elements.filter(r => r.type === 'radio' && r.name === e.name) : [e];
      return !same.some(r => 'required' in r.attrs) || (e.type === 'radio' ? same.some(r => r.checked) : !!e.value);
    },
  };
  for (const k of kids) e.append(k);
  return e;
}
const radio = (name, value, attrs = {}) => el('input', { type: 'radio', name, value, ...attrs });
const pill = r => el('label', {}, [r]);

let form;
function mount(...kids) {
  const status = el('p');
  form = el('form', {}, [...kids, status]);
  for (const f of [form, ...kids]) f.elements = f.all().filter(e => e.tag === 'input');
  form.querySelector = sel => (sel === '[data-form-status]' ? status : null);
  globalThis.document = {
    activeElement: null, createElement: tag => el(tag), querySelectorAll: () => [form], getElementById: id => form.all().find(e => e.id === id) || null,
  };
  forms();
  return { status, shown: () => form.all().filter(e => e.classList.contains('field__error') && !e.hidden) };
}

// the times as pills in a fieldset, the first one sold out; no reason written in the markup
{
  const times = [radio('time', '18:00', { disabled: '', required: '' }), radio('time', '19:00', { required: '' }), radio('time', '20:00', { required: '' }), radio('time', '21:00', { required: '' })];
  const name = el('input', { type: 'text', name: 'name', required: '', 'aria-describedby': 'name-err' });
  const set = el('fieldset', {}, times.map(pill));
  const { status, shown } = mount(set, el('div', { class: 'field' }, [name, el('p', { class: 'field__error', id: 'name-err', text: 'Write your name.', hidden: '' })]));
  assert(form.fire('submit').prevented, 'an incomplete form is not sent');
  assert.deepEqual(shown().map(e => e.textContent), ['browser words', 'Write your name.'], 'one reason for the time, one for the name');
  assert.equal(shown()[0].parentElement, set, 'the reason stands in the fieldset, not inside a pill');
  assert.equal(status.textContent, '2 fields to fix.');
  assert.equal(document.activeElement, times[1], 'the focus is on the first time that can be chosen');
  assert(times.slice(1).every(t => t.getAttribute('aria-describedby') === shown()[0].id), 'every time names the reason');

  // the sold-out time comes free and is chosen
  times[0].disabled = false; times[0].checked = true; times[0].fire('input');
  assert.deepEqual(shown().map(e => e.textContent), ['Write your name.'], 'choosing a time clears its reason');
  assert(times.every(t => !t.hasAttribute('aria-invalid')), 'no time is left marked invalid');
  form.fire('submit');
  assert.equal(status.textContent, '1 field to fix.');
}

// a reason written once, named by one radio only, is the one shown; a second group keeps its own
{
  const days = [radio('day', 'fri', { required: '' }), radio('day', 'sat', { 'aria-describedby': 'day-err' })];
  const times = [radio('time', '19:00', { required: '', checked: '' }), radio('time', '20:00')];
  const { status, shown } = mount(el('fieldset', {}, [...days.map(pill), el('p', { class: 'field__error', id: 'day-err', text: 'Choose a day.', hidden: '' })]), el('fieldset', {}, times.map(pill)));
  form.fire('submit');
  assert.deepEqual(shown().map(e => e.textContent), ['Choose a day.']);
  assert.equal(status.textContent, '1 field to fix.');
  assert.equal(document.activeElement, days[0]);
  days[1].checked = true; days[1].fire('input');
  assert.deepEqual(shown(), []);
  assert(!form.fire('submit').prevented, 'a complete form is sent');
}
// a day and a time in one fieldset: each reason stays with its own options, not both at the end
{
  const days = [radio('day', 'fri', { required: '' }), radio('day', 'sat')], times = [radio('time', '19:00', { required: '' }), radio('time', '20:00')];
  const { status, shown } = mount(el('fieldset', {}, [...days, ...times].map(pill)));
  form.fire('submit');
  assert.deepEqual(shown().map(e => e.parentElement), [days[0].parentElement, times[0].parentElement]);
  assert.equal(status.textContent, '2 fields to fix.');
}
console.log('ok - a group of radios is one field: one reason, one in the count, cleared by any of its radios');
