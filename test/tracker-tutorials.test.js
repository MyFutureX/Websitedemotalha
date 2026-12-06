import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialPlayback,trackerTutorials,tutorialPlayback,tutorialSheetKeys} from '../src/tracker-tutorials.js';

test('every retained workbook sheet and connected log has a concise example tutorial',()=>{
 assert.deepEqual(Object.keys(trackerTutorials),tutorialSheetKeys);
 for(const steps of Object.values(trackerTutorials)){
  assert.equal(steps.length,3);
  for(const {title,caption,cells} of steps){
   assert.ok(title&&caption&&cells.length>=2);
   assert.ok(cells.every(([name,value])=>name&&value));
  }
 }
});

test('autoplay finishes on the last frame and replay starts at the first frame',()=>{
 const apply=(state,action)=>tutorialPlayback(state,action,3);
 const start=apply(initialPlayback,'play');
 const finish=['tick','tick','tick'].reduce(apply,start);
 assert.deepEqual(finish,{mode:'ended',index:2});
 assert.equal(apply(finish,'tick'),finish);
 assert.deepEqual(apply(finish,'play'),start);
});

test('manual navigation, pause and close stop playback and keep frame indexes in bounds',()=>{
 const apply=(state,action)=>tutorialPlayback(state,action,3);
 const paused=['play','tick','pause','tick'].reduce(apply,initialPlayback);
 assert.deepEqual(paused,{mode:'paused',index:1});
 assert.deepEqual(apply(paused,'play'),{mode:'playing',index:1});
 assert.deepEqual(['previous','previous'].reduce(apply,paused),{mode:'paused',index:0});
 assert.deepEqual(['next','next'].reduce(apply,paused),{mode:'paused',index:2});
 assert.equal(apply(paused,'close'),initialPlayback);
});
