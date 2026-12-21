// Run with Node 22 or newer. CHROME_PATH may point to a Chromium installation.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const parts = new URL('../skills/taste-skill/assets/motion/parts/', import.meta.url);
const demos = readdirSync(parts, { withFileTypes: true })
  .filter((item) => item.isDirectory())
  .map((item) => item.name + '/demo.html');
demos.push('demo-loop/phone.html', 'index.html');
assert(findBrowser(), 'Set CHROME_PATH to a Chromium executable');
// the skill's own launcher: the DevTools protocol over a pipe (no debugging port), a fresh profile removed at close
const browser = startChrome({
  base: process.env.MOTION_PARTS_PROFILE_ROOT || process.env.TASTE_SKILL_CHROME_PROFILE || process.env.TASTE_SKILL_TMP || tmpdir(),
  args: [...CPU_GL, '--disable-background-networking'],
});
function readableInReducedMode(){
  const visible=el=>el.getBoundingClientRect().height>0 && getComputedStyle(el).visibility!=='hidden' && Number(getComputedStyle(el).opacity)>0 && !el.closest('[inert]');
  for(const section of document.querySelectorAll('section[data-part]')){
    if(!visible(section))return false;
    switch(section.dataset.part){
      case 'feature-tabs':
        for(const tab of section.querySelectorAll('[role=tab]')){
          tab.click();if(!visible(document.getElementById(tab.getAttribute('aria-controls'))))return false;
        }
        break;
      case 'accordion':
        for(const fold of section.querySelectorAll('.fold')){
          const button=fold.querySelector('button');
          if(button.getAttribute('aria-expanded')==='false')button.click();
          if(!visible(fold.querySelector('.fold-body p')))return false;
        }
        break;
      case 'price-toggle':
        for(let i=0;i<2;i++){
          const checkbox=section.querySelector('input'),price=section.querySelectorAll('.rates p')[i];
          if(checkbox.checked!==Boolean(i))checkbox.click();
          if(!visible(price))return false;
        }
        break;
      case 'step-rail':
        if(![...section.querySelectorAll('article img')].every(visible))return false;
        break;
      case 'count-once': {
        const value=section.querySelector('[data-figure]');if(value.textContent!==value.dataset.figure)return false;
        break;
      }
      case 'video-inview':
        if(!section.querySelector('video').paused || !section.querySelector('video').poster)return false;
        break;
    }
  }
  return true;
}

try {
  await browser.ready;
  const { targetId } = await browser.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  let loads = 0;
  browser.on((msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === 'Page.loadEventFired') loads++;
    if (
      msg.method === 'Runtime.exceptionThrown' ||
      (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error')
    )
      errors.push(msg.params);
  });
  async function send(method, params = {}) {
    try {
      return await browser.call(method, params, sessionId, 30000);
    } catch (error) {
      throw /timeout/i.test(error.message) ? Error(method + ' timed out') : error;
    }
  }
  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    assert(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
    return result.result.value;
  }
  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');
  for (const file of process.argv.includes('--keyboard') ? [] : demos) {
    const url = new URL(file, parts).href;
    for (const width of [1440, 390]) {
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height: width === 390 ? 844 : 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      for (const mode of ['normal', 'reduced', 'static']) {
        await send('Emulation.setEmulatedMedia', {
          features: [
            { name: 'prefers-reduced-motion', value: mode === 'reduced' ? 'reduce' : 'no-preference' },
          ],
        });
        await send('Emulation.setScriptExecutionDisabled', { value: mode === 'static' });
        const target = url + '?' + mode + width;
        const previousLoads = loads;
        await send('Page.navigate', { url: target });
        for (let i = 0; i < 600 && previousLoads === loads; i++) await sleep(50);
        assert(loads > previousLoads, 'Load timed out: ' + target);
        // Running an inspector expression after load does not execute scripts skipped during parsing.
        await send('Emulation.setScriptExecutionDisabled', { value: false });
        await evaluate('document.fonts.ready');
        await sleep(100);
        assert(
          await evaluate('document.documentElement.scrollWidth<=innerWidth'),
          file + ' overflow ' + width + ' ' + mode,
        );
        assert(
          await evaluate('[...document.images].every(i=>i.complete&&i.naturalWidth>0)'),
          file + ' image',
        );
        assert.equal(await evaluate('location.href'), target);
        if (file === 'index.html') {
          const state = await evaluate(`(() => {
            const book = document.querySelector('taste-spread');
            return {
              parts: new Set([...document.querySelectorAll('[data-part]')].map(e => e.dataset.part)).size,
              links: [...document.querySelectorAll('.mast .wordmark, .bottom a')].map(a => a.offsetHeight),
              books: book.querySelectorAll('img').length,
              active: book.hasAttribute('data-turn'),
              staticSpread: !!book.querySelector('[data-pages] img'),
              nav: [...document.querySelectorAll('header nav')].filter(n => n.getBoundingClientRect().height > 0).length,
            };
          })()`);
          assert.equal(state.links.length, 5, 'home and footer links');
          assert(state.links.every(h => h >= 44), 'link heights at '+width+' in '+mode+': '+state.links);
          assert.equal(state.parts, 16, 'all interactions are present');
          assert.equal(state.books, 2, 'one cover, one spread');
          assert.equal(state.active, mode === 'normal', 'a moving cover only with room and motion enabled');
          assert.equal(state.staticSpread, mode !== 'normal', 'plain image fallback');
          if (mode === 'static') assert.equal(state.nav, 1, 'one visible no-script navigation');
          if (mode === 'normal') {
            await evaluate('document.querySelector("[data-book-intro] a").click()');
            const turned = `document.querySelector('.ts-lid').style.transform === 'rotateY(-180deg)' &&
              Math.abs(document.querySelector('[data-pages]').getBoundingClientRect().top) < 1.5`;
            for (let i=0; i<70 && !await evaluate(turned); i++) await sleep(50);
            assert(await evaluate(turned), 'the native link opens the printed spread at '+width);
            await evaluate('window.scrollTo({top:0,behavior:"instant"})');
            await sleep(120);
            assert.equal(await evaluate('document.querySelector(".ts-lid").style.transform'), 'rotateY(0deg)');
          }
        }
        if (mode === 'static')
          assert(
            await evaluate(
              '!document.querySelector("[data-running],[data-ready],[role=tab],.fold button")',
            ),
            'script executed on static page',
          );
        if (mode === 'static')
          assert(
            await evaluate(
              '[...document.querySelectorAll("section figure,section article,.fold-body,.rates p,section .desk-panel,section nav")].every(el=>el.getBoundingClientRect().height>0)',
            ),
            file + ' static content',
          );
        if(mode==='reduced')assert(await evaluate('('+readableInReducedMode.toString()+')()'),file+' reduced content');
        if (mode === 'reduced' && file.startsWith('demo-loop/')) {
          assert(
            await evaluate(
              "document.querySelector('[data-status]').textContent===document.querySelector('template').content.querySelector('[data-action=status]').textContent && getComputedStyle(document.querySelector('[data-toast]')).opacity==='1'",
            ),
            file + ' finished proof',
          );
        }
        if (mode === 'reduced' && file === 'logo-row/demo.html') {
          assert(
            await evaluate(
              "!document.querySelector('[data-drift]') && !document.querySelector('.stock-track ul').hidden",
            ),
            'still stockist list',
          );
        }
        if (mode === 'reduced')
          assert(
            await evaluate('!document.querySelector(\'[data-running="true"]\')'),
            file + ' reduced loop',
          );
      }
    }
    assert.equal(errors.length, 0, JSON.stringify(errors));
    console.log(file + ' · desktop, mobile, reduced, static');
  }
  async function open(id) {
    await send('Page.navigate', { url: new URL(id + '/demo.html', parts).href });
    for (let i = 0; i < 100; i++) {
      if (
        await evaluate(
          'document.readyState==="complete" && !!document.querySelector(' +
            JSON.stringify('[data-part="' + id + '"]') +
            ')',
        )
      )
        break;
      await sleep(50);
    }
    await sleep(120);
  }
  async function key(name, code, virtual) {
    for (const type of ['keyDown', 'keyUp'])
      await send('Input.dispatchKeyEvent', {
        type,
        key: name,
        code,
        windowsVirtualKeyCode: virtual,
        text: type === 'keyDown' ? { Enter: '\r', Space: ' ' }[code] || '' : '',
      });
    await sleep(220);
  }
  await open('feature-tabs');
  await evaluate('document.querySelector("[role=tab]").focus()');
  await key('ArrowRight', 'ArrowRight', 39);
  assert.equal(
    await evaluate('document.querySelector("[aria-selected=true]").textContent'),
    'Drivetrain',
  );
  for (const id of ['logo-row', 'feature-tabs']) {
    await open(id);
    await evaluate('document.querySelector(".pause").focus()');
    await key('Enter', 'Enter', 13);
    assert(await evaluate('document.querySelector(".part-frame").dataset.running==="false"'), id + ' pauses');
    await key('Enter', 'Enter', 13);
    assert(await evaluate('document.querySelector(".part-frame").dataset.running==="true"'),
      id + ' resumes while its own play button keeps focus');
  }
  await open('lightbox');
  const crops = await evaluate(`(async () => {
    const link = document.querySelector('.plate-detail a'), thumb = link.querySelector('img');
    await thumb.decode();
    thumb.style.cssText = 'object-fit: cover; width: 140px; height: 140px; object-position: 70% 50%';
    link.focus();
    link.click();
    const large = document.querySelector('dialog img'), flight = large.getAnimations()[0];
    flight.pause();
    flight.currentTime = 0;
    const css = getComputedStyle(large), transform = new DOMMatrixReadOnly(css.transform);
    const start = [transform.a, transform.d, css.clipPath];
    flight.currentTime = 70;
    document.querySelector('dialog button').click();
    return start;
  })()`);
  assert.equal(crops[0], crops[1], 'A square detail expands without stretching');
  assert.match(crops[2], /^inset\(/, 'Only the cropped part starts visible');
  await sleep(450);
  assert(await evaluate('!document.querySelector("dialog").open && document.activeElement===document.querySelector(".plate-detail a")'),
    'Early close reverses the opening and returns focus');
  await open('accordion');
  await evaluate('document.querySelector(".fold button").focus()');
  await key('Enter', 'Enter', 13);
  assert(await evaluate('document.querySelector(".fold-body").inert'));
  await open('snap-gallery');
  await evaluate('document.querySelector(".gallery-track").focus()');
  await key('ArrowRight', 'ArrowRight', 39);
  assert(await evaluate('document.querySelector(".gallery-track").scrollLeft>0'));
  await open('compare');
  await evaluate('document.querySelector("input").focus()');
  await key('ArrowRight', 'ArrowRight', 39);
  assert.equal(await evaluate('document.querySelector("input").value'), '51');
  assert.equal(await evaluate('document.querySelector("input").getAttribute("aria-valuetext")'), '51% monochrome');
  const box = await evaluate(`(() => {
    const stage = document.querySelector('.tonal-stack');
    stage.scrollIntoView({ block: 'center' });
    const {x,y,width,height} = stage.getBoundingClientRect();
    return { x, y, width, height, images: stage.querySelectorAll('img').length };
  })()`);
  assert.equal(box.images, 1, 'a tonal proof uses one photograph');
  const pointer = (type, x, y) => send('Input.dispatchMouseEvent', {
    type, x: box.x + box.width * x, y: box.y + box.height * y,
    button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1,
  });
  await pointer('mousePressed', .25, .6);
  await pointer('mouseMoved', .25, .25);
  await pointer('mouseReleased', .25, .25);
  assert.equal(await evaluate('document.querySelector("input").value'), '51', 'vertical movement keeps the proof');
  await pointer('mousePressed', .25, .6);
  await pointer('mouseMoved', .72, .6);
  await pointer('mouseReleased', .72, .6);
  assert.equal(await evaluate('document.querySelector("input").value'), '72', 'horizontal movement compares the proof');
  await open('price-toggle');
  await evaluate('document.querySelector("input").focus()');
  await key(' ', 'Space', 32);
  assert(
    await evaluate(
      'document.querySelector("input").checked && !document.querySelector(".rates p:last-child").inert',
    ),
  );
  await open('nav-highlight');
  // Simulate engines that dispatch a click without moving focus first.
  assert(await evaluate(`(() => {
    const trigger = document.querySelector('.desk-nav > button');
    trigger.click();
    return trigger === document.activeElement && !document.querySelector('.desk-panel').inert;
  })()`));
  await key('Escape', 'Escape', 27);
  assert(await evaluate('document.querySelector(".desk-panel").inert'), 'Escape closes a pointer-opened tool menu');
  await open('menu-sheet');
  await evaluate('document.querySelector("button").focus()');
  await key('Enter', 'Enter', 13);
  assert(await evaluate('document.querySelector("dialog").open'));
  for (let i = 0; i < 4; i++) {
    await key('Tab', 'Tab', 9);
    assert(
      await evaluate('document.querySelector("dialog").contains(document.activeElement)'),
      'modal focus',
    );
  }
  await key('Escape', 'Escape', 27);
  assert(
    await evaluate(
      '!document.querySelector("dialog").open && document.activeElement===document.querySelector("button")',
    ),
  );
  // A phone sheet hidden by desktop CSS must not leave the page inert.
  await evaluate(`(() => {
    const trigger = document.querySelector('[data-part=menu-sheet] button');
    trigger.click();
    trigger.parentElement.style.display = 'none';
  })()`);
  await sleep(250);
  assert(await evaluate('!document.querySelector("dialog").open && document.querySelector("[data-part=menu-sheet] button").getAttribute("aria-expanded")==="false"'),
    'Losing the trigger releases the modal');
  await open('demo-loop');
  assert(await evaluate('document.querySelector(".proof").dataset.running==="true"'));
  await evaluate('document.body.style.paddingBottom="220vh";scrollTo(0,document.body.scrollHeight)');
  await sleep(200);
  assert(await evaluate('document.querySelector(".proof").dataset.running==="false"'));
  console.log('Keyboard actions and off-screen pause passed.');
  assert.equal(errors.length, 0, JSON.stringify(errors));
} finally {
  await browser.close();
}
