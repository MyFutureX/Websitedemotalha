import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spotlightRect,tourCardPosition,trackerTutorials,tutorialSheetKeys} from '../src/tracker-tutorials.js';

test('all 17 tracker sheets have three distinct, explained spotlight steps',()=>{
 assert.equal(tutorialSheetKeys.length,17);
 assert.deepEqual(Object.keys(trackerTutorials),tutorialSheetKeys);
 for(const steps of Object.values(trackerTutorials)){
  assert.equal(steps.length,3);
  assert.equal(new Set(steps.map(({target})=>target)).size,3);
  for(const {target,title,caption,fallback} of steps){
   assert.match(target,/^(column:)?[\w-]+$/);
   assert.ok(title&&caption);
   if(fallback)assert.ok(fallback.target&&fallback.target!==target&&fallback.title&&fallback.caption);
  }
 }
 assert.equal(trackerTutorials.matrix[2].fallback.target,trackerTutorials.matrix[0].target);
});

test('the spotlight pads its target without escaping the visible scroll area',()=>{
 const bounds={left:50,top:150,right:320,bottom:420};
 assert.deepEqual(spotlightRect({left:70,top:160,right:125,bottom:200},bounds),{left:65,top:155,right:130,bottom:205});
 assert.deepEqual(spotlightRect({left:30,top:160,right:125,bottom:200},bounds),{left:50,top:155,right:130,bottom:205});
 assert.equal(spotlightRect({left:0,top:0,right:30,bottom:60},bounds),null);
});

test('the tooltip fits beside the target on desktop and above or below on a narrow viewport',()=>{
 const card={width:290,height:140};
 const hole={left:74,top:150,right:200,bottom:245};
 assert.deepEqual(tourCardPosition(hole,card,{width:900,height:600}),{left:212,top:127.5});
 assert.deepEqual(tourCardPosition(hole,card,{width:360,height:600}),{left:10,top:257});
 assert.deepEqual(tourCardPosition({...hole,top:440,bottom:535},card,{width:360,height:600}),{left:10,top:288});
});
