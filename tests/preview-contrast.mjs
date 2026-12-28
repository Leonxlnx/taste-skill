// Run the actual browser inspector on a local document, including text
// far below the initial viewport. No external pages or assets are loaded.
import assert from 'node:assert/strict';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { inspectPage } from '../skills/taste-skill/scripts/lib/look-page.mjs';

const b = startChrome({ args: ['--disable-background-networking'], startMs: 30000 });
try {
  await b.ready;
  const tab = await openTab(b);
  const { frameTree } = await tab.call('Page.getFrameTree');
  const check = async (width, css, dark = false, full = true) => {
    await tab.call('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }]
    });
    const html = `<!doctype html><html lang="en"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Local preview</title>
      <style>
        html { background: #fbfcfd; color: #13191e }
        body { margin: 0 }
        #cover { min-height: 1800px; background: white; color: black }
        #film { color: white; background: #111 }
        @media (prefers-color-scheme: dark) { body { background: #111 !important } }
        ${css}
      </style>
      <main>
        <div id="cover"><p>Product overview</p></div>
        <section id="split"><h3>Bring in a sub-agent</h3><p>Measure the sidebar.</p></section>
        <div id="film"><p>Play</p></div>
        <section id="questions"><details><summary>What does it cost?</summary>
          <p>Use your plan.</p></details></section>
      </main>`;
    await tab.call('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
    return tab.evaluate(inspectPage, { width, kind: 'software', full });
  };
  const exposed = v => v.findings.filter(f => f.code === 'preview-contrast').map(f => f.where);
  for (const width of [1188, 390]) {
    await tab.call('Emulation.setDeviceMetricsOverride', {
      width, height: 844, deviceScaleFactor: 1, mobile: width === 390
    });
    const light = await check(width, '');
    assert.deepEqual(exposed(light), ['#split', '#questions']);
    assert(!light.counts.contrast && !JSON.stringify(light).includes('Measure the sidebar'));
    assert.deepEqual(exposed(await check(width, 'body{background:#111;color:#fff}')), ['#split', '#questions']);
    const dark = await check(width, '', true);
    assert(dark.counts.contrast >= 3, 'a dark host actually hides both sections');
    for (const css of ['main{background:#fbfcfd;color:#13191e}', '#split,#questions{background:white;color:black}']) {
      const protectedView = await check(width, css, true);
      assert(!protectedView.counts.contrast && !exposed(protectedView).length);
    }
    assert.deepEqual(exposed(await check(width, 'main{background:linear-gradient(white,#eee)}')), []);
    assert.deepEqual(exposed(await check(width, 'body{background:transparent}html{background:transparent}')), ['#split', '#questions']);
    assert.deepEqual(exposed(await check(width, '', false, false)), []);
  }
  await tab.close();
  console.log('ok - flag preview contrast once per exposed area and preserve protected or image surfaces');
} finally {
  await b.close();
}
