#!/usr/bin/env node
// korean-wrap: a Korean headline or paragraph on a phone ends its lines at spaces, never inside a word, on a page with
// system.css and in every opening style.mjs writes, and the page stays as wide as the screen. A word longer than the
// line still breaks, so no letter leaves the screen. The same words without lang="ko" do break inside a word: that
// keeps the measurement honest.
//   TASTE_SKILL_TMP=<dir> node tests/korean-wrap.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { frame } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { styles } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';

const system = fs.readFileSync(new URL('../skills/taste-skill/assets/system.css', import.meta.url), 'utf8');
const title = '상담원이 더 중요한 일에 집중하도록 고객 문의를 먼저 정리합니다';
const text = '아침마다 갓 구운 빵이 동네 식탁에 올라갑니다. 돈이 어디로 새는지 이제 한눈에 보입니다.';
const words = (cls) => `<h1 class="${cls}">${title}</h1><p class="context">${text}</p>`;
const page = (lang, css, body) => `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>${css}</style><body>${body}</body></html>`;

// the words a line ends inside, how far the page is wider than the screen, and how far a letter stands outside it
function measure() {
  const cut = [];
  let right = 0;
  for (const el of document.querySelectorAll('h1, p')) {
    const node = el.firstChild, range = document.createRange();
    let last = null;
    for (let i = 0; i < node.length; i++) {
      if (node.data[i] === ' ') { last = null; continue; }
      range.setStart(node, i); range.setEnd(node, i + 1);
      const { top, right: edge } = range.getBoundingClientRect();
      right = Math.max(right, edge);
      if (last !== null && top > last + 4) cut.push(node.data.slice(i - 1, i + 1));
      last = top;
    }
  }
  return { cut, wider: document.documentElement.scrollWidth - innerWidth, outside: Math.max(0, Math.round(right - innerWidth)) };
}

const browser = startChrome();
try {
  await browser.ready;
  const tab = await openTab(browser);
  await tab.call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  const { frameTree } = await tab.call('Page.getFrameTree');
  const look = async (html) => {
    await tab.call('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
    return tab.evaluate(measure);
  };

  assert.notEqual((await look(page('en', system, words('')))).cut.length, 0, 'without lang="ko" a line ends inside a word');
  assert.deepEqual(await look(page('ko', system, words(''))), { cut: [], wider: 0, outside: 0 }, 'system.css, a Korean page');
  assert.deepEqual((await look(page('en', system, `<section lang="ko">${words('')}</section>`))).cut, [], 'system.css, a Korean section');
  const long = await look(page('ko', system + 'h1 { font-size: 56px; }', '<div style="display: flex"><h1>스마트팩토리솔루션으로 불량률을 줄입니다</h1></div>'));
  assert.deepEqual([long.cut.length, long.outside], [1, 0], 'system.css, a word longer than the line');
  const figure = await look(page('ko', system, '<div style="display: flex; inline-size: 30px"><p>31,906</p></div>'));
  assert.deepEqual(figure.cut, [], 'system.css, a figure in a narrow cell stays whole');
  console.log('ok - system.css ends Korean lines at spaces, and breaks only a word longer than the line');

  for (const { id } of styles) {
    const { css } = frame(id);
    const opening = `<section class="ts-${id}">${words('title')}</section>`;
    assert.deepEqual((await look(page('ko', css, opening))).cut, [], id);
  }
  console.log(`ok - ${styles.length} openings end Korean lines at spaces`);
} finally {
  browser.close();
}
