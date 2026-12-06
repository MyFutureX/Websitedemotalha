import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resources} from '../src/model.js';
import {toolFor} from '../src/tools.js';

test('every supported study provider resolves to a bundled logo',()=>{
 for(const source of [...resources.map(([name])=>name),'Anki','MyFutureDoc']){
  const tool=toolFor('Practice',source);
  assert.ok(tool.asset,source);
  assert.ok(existsSync(new URL(`../public/tool-marks/${tool.asset}`,import.meta.url)),source);
 }
});

test('tool names survive exam suffixes and custom resources are not misbranded',()=>{
 assert.deepEqual(toolFor('Full-length','AAMC Practice Exam 4'),{name:'AAMC',asset:'aamc.png'});
 assert.equal(toolFor('Diagnostic','Blueprint diagnostic').name,'Blueprint');
 assert.equal(toolFor('Flashcards').name,'MyFutureDoc');
 assert.equal(toolFor('Flashcards','Anki deck').name,'Anki');
 assert.deepEqual(toolFor('CARS','My own passage'),{name:'My own passage'});
});
