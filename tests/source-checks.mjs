import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { callPage } from '../skills/taste-skill/scripts/lib/page-call.mjs';
import { scriptBlocks, visibleMarkup, withoutComments, textOnly } from '../skills/taste-skill/scripts/lib/source-markup.mjs';
import { scriptTags } from '../skills/taste-skill/scripts/lib/script-tags.mjs';
import { shaderTemplates } from '../skills/taste-skill/scripts/lib/shader-templates.mjs';
import { inlineProgram } from './lib/inline-program.mjs';

const page = '<main>One<!-- notes -->two<style>code</style>three<template>draft</template>four</main>';
assert.equal(visibleMarkup(page), '<main>One two three four</main>');
assert.equal(textOnly(visibleMarkup(page)).trim(), 'One two three four');
assert.equal(withoutComments('a<!-- notes --!>b'), 'a b');
assert.equal(scriptTags('<!--<script src="example.js"></script>-->').length, 0);
const data = '<script type="application/json" title="a > b">{"day":1}</script>';
const body = '\nlet day = 1;\n';
const doc = data + '<script>' + body + '</script >';
const blocks = [...scriptBlocks(doc)];
assert.equal(blocks.length, 2);
assert.equal(blocks[1].index, data.length);
assert.equal(inlineProgram(doc), body);
assert.throws(() => inlineProgram(data), /exactly one/);
assert.throws(() => inlineProgram(doc + doc), /exactly one/);
assert.deepEqual([...shaderTemplates('const vertex = `first ${fn({ note: "}" })} end`;')].map(t => t.text), ['first   end']);

const selector = '[title="Baker’s dozen"]';
const readTitle = sel => document.querySelector(sel)?.title;
for (const fail of [false, true]) {
  const calls = [];
  const send = async (method, opts) => {
    calls.push(method);
    if (method === 'Runtime.evaluate') {
      assert.equal(opts.expression, 'globalThis');
      return { result: { objectId: 'page' } };
    }
    assert.equal(opts.objectId, 'page');
    if (method === 'Runtime.callFunctionOn') {
      assert.equal(opts.functionDeclaration, readTitle.toString());
      assert.deepEqual(opts.arguments, [{ value: selector }]);
      return fail ? { exceptionDetails: { text: 'page navigated' } } : { result: { value: 'sample' } };
    }
    assert.equal(method, 'Runtime.releaseObject');
  };
  if (fail) await assert.rejects(callPage(send, readTitle, selector), /page navigated/);
  else assert.equal(await callPage(send, readTitle, selector), 'sample');
  assert.deepEqual(calls, ['Runtime.evaluate', 'Runtime.callFunctionOn', 'Runtime.releaseObject']);
}

const catalog = readFileSync(new URL('../skills/taste-skill/library/sites.json', import.meta.url), 'utf8');
assert.doesNotMatch(catalog, /https?:\/\//i, 'keep the reference catalog offline');
console.log('ok - source checks preserve boundaries, page values travel separately and references stay offline');
