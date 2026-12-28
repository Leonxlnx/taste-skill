// Run node tests/strip.mjs with Chrome or Edge. CI checks the local files with --no-browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { startChrome,openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

const read = name => readFileSync(new URL('../skills/taste-skill/assets/strip/'+name,import.meta.url),'utf8');
const js = read('strip.js'), css = read('strip.css'), doc = read('README.md');
new Script(js);
assert.doesNotMatch(js+css,/innerHTML|eval\(|https?:|@import|setInterval|localStorage|fetch\(/);
assert.match(css,/taste-strip\[data-ready\]/);
assert.match(js,/customElements\.define\('taste-strip'/);
assert.match(js,/prefers-reduced-motion/);
assert.match(doc,/data-controls hidden/);
assert.match(doc,/type="range".*aria-label="Frame"/);
console.log('ok - self-contained contact sheet, hidden controls and a native range');

async function browserChecks() {
  const browser = startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking','--mute-audio']});
  try {
    await browser.ready;
    const errors = [];
    browser.on(({method,params}) => {
      if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.text);
      if (method === 'Network.requestWillBeSent' && /^https?:/.test(params.request.url)) errors.push(params.request.url);
    });
    const {call,evaluate} = await openTab(browser);
    await call('Runtime.enable');
    await call('Network.enable');
    await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await call('Emulation.setDeviceMetricsOverride',{width:400,height:800,mobile:false,deviceScaleFactor:1});
    const {frameTree} = await call('Page.getFrameTree');
    const src = 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><path fill="red" d="M0 0h400v150H0z"/><path fill="navy" d="M0 150h400v150H0z"/></svg>');
    const sample = opts => '<taste-strip '+opts+'><div data-gate><img width="400" height="300" src="'+src+'" alt="A burst"></div>'+
      '<div data-controls hidden><input type="range" min="1" value="1" aria-label="Frame"><span data-current></span>'+
      '<button data-play aria-pressed="false">Play</button></div></taste-strip>';
    const html = '<!doctype html><meta charset="utf-8"><style>'+css+'taste-strip{width:200px}</style><body>'+
      sample('data-grid="2 2" data-count="3" data-fps="1"')+
      sample('data-size="180 125" data-points="11 20, 200 156"')+
      sample('data-size="200 150" data-points="0 0, 201 150"')+
      sample('data-grid="2 2" data-count="5"')+
      sample('data-grid="401 1" data-count="2"')+
      '<script>'+js+'</script><script>'+js+'</script>';
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
    const result = await evaluate(async() => {
      const bad = [], expect = (test,name) => {if(!test)bad.push(name)};
      await Promise.all([...document.images].map(image => image.decode()));
      const [grid,pair,...invalid] = document.querySelectorAll('taste-strip');
      const gate = el => el.querySelector('[data-gate]');
      const box = el => el.getBoundingClientRect();
      const position = (el,x,y) => {
        const image = box(el.querySelector('img')), edge = box(gate(el));
        return Math.abs(image.left-edge.left+x)<.1 && Math.abs(image.top-edge.top+y)<.1;
      };
      const slider = grid.querySelector('input'), button = grid.querySelector('button');
      expect(grid.frame===1 && !grid.playing && slider.max==='3','ready and paused');
      expect(box(gate(grid)).height===150 && position(grid,0,0),'initial crop');
      expect(invalid.every(el => !el.frame && el.querySelector('[data-controls]').hidden &&
        !el.hasAttribute('data-ready') && box(gate(el)).height===150),'invalid maps leave an ordinary sheet');
      const events = [];
      grid.addEventListener('stripchange',event=>events.push(event.detail));
      button.click();
      expect(grid.playing && button.getAttribute('aria-pressed')==='true','start');
      slider.dispatchEvent(new KeyboardEvent('keydown',{key:'Home'}));
      expect(!grid.playing && grid.frame===1 && button.getAttribute('aria-pressed')==='false','Home on frame 1 pauses');
      grid.seek(3);
      grid.seek(4);
      grid.seek(1.5);
      expect(grid.frame===3 && position(grid,0,150) && grid.querySelector('[data-current]').textContent==='3','count limits, 1-based position');
      expect(events.at(-1)?.frame===3 && events.at(-1)?.total===3 && !events.at(-1)?.playing,'manual change');
      grid.play();
      expect(grid.frame===1 && grid.playing,'restart after final frame');
      slider.value = 2;
      slider.dispatchEvent(new Event('input'));
      expect(!grid.playing && grid.frame===2 && position(grid,200,0),'seek during playback');
      grid.play();
      window.dispatchEvent(new Event('beforeprint'));
      expect(!grid.playing,'printing');
      pair.seek(2);
      expect(pair.frame===2 && position(pair,200*200/180,156*200/180),'uneven crop positions');
      grid.play();
      grid.remove();
      expect(!grid.playing && !grid.frame && !grid.hasAttribute('data-ready'),'disconnected');
      document.body.prepend(grid);
      button.click();
      expect(grid.playing,'one click handler after reconnect');
      grid.pause();
      return bad;
    });
    assert.deepEqual(errors,[]);
    assert.deepEqual(result,[]);
    console.log('ok - both maps, crop boundaries, excluded frames, manual seeks, Home at start, printing and reconnect');
  } finally { await browser.close(); }
}

if (!process.argv.includes('--no-browser')) await browserChecks();
