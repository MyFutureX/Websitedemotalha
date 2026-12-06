import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {examCategoryIds,examAreas,examSlotLinks,dayCompleted,practiceCell,mistakePairs,partialSum,delta,percentTone} from '../src/bremm.js';
import {categories,categoryRows,demo,emptyLogs} from '../src/model.js';

test('original workbook rows, percentage thresholds and M-C-C spill include real zeroes and both CARS rows',()=>{
 assert.deepEqual(examCategoryIds.slice(0,-2),categories.map(c=>c.id));
 const matrix={'Exam 1':{'1A':{pct:80},'1B':{pct:79.99},'1C':{pct:50},'1D':{pct:''},'CARS: HUM':{pct:0},'CARS: SOC':{pct:50.01}}};
 assert.deepEqual(examAreas(matrix,'Exam 1','Mastery'),['1A']);
 assert.deepEqual(examAreas(matrix,'Exam 1','Competency'),['1B','CARS: SOC']);
 assert.deepEqual(examAreas(matrix,'Exam 1','Challenge'),['1C','CARS: HUM']);
 assert.deepEqual([0,60,60.5,61,74,74.5,75,''].map(percentTone),['red','red','','yellow','yellow','','green','']);
 const topics=JSON.parse(readFileSync(new URL('../src/workbook-topics.json',import.meta.url)));
 assert.equal(topics.length,168);assert.equal(new Set(topics.map(r=>r[0])).size,31);
});
test('diagnostic and exam formulas preserve blanks and sum partial scores',()=>{
 assert.equal(partialSum(['',undefined]),null);assert.equal(partialSum(['125','',126]),251);
 assert.equal(delta(57.25,62),4.75);assert.equal(delta('',0),null);
});
test('AAMC practice weeks use weighted results and a manual pair replaces the same logged data only once',()=>{
 const s=demo('2026-12-05');s.config.start='2026-12-01';s.logs=emptyLogs();s.bremm={};
 s.logs.practice=[{source:'AAMC Section Bank',cat:'1A',date:'2026-12-01',attempted:30,correct:24},{source:'AAMC',cat:'1A',date:'2026-12-07',attempted:10,correct:3},{source:'UWorld',cat:'1A',date:'2026-12-07',attempted:10,correct:10},{source:'AAMC',cat:'1A',date:'2026-12-08',attempted:10,correct:6}];
 assert.deepEqual(practiceCell(s,'AAMC Week 1','1A'),{count:40,pct:67.5});
 assert.deepEqual(practiceCell(s,'AAMC Week 2','1A'),{count:10,pct:60});
 s.bremm.matrix={'AAMC Week 1':{'1A':{count:20,pct:50}}};
 assert.equal(categoryRows(s)[0].accuracy,65);
});
test('section mistake helper follows source columns and AAMC misses exclude CARS rows',()=>{
 const s=demo('2026-12-05');s.logs=emptyLogs();s.bremm={mistakes:[{section:'CARS',question:'Q1',passage:'Humanities',cat:'1A',mistake:'QE'},{section:'BioBiochem',question:'Q2',cat:'1A',mistake:'PC'},{section:'BioBiochem',cat:'1B'}]};
 assert.deepEqual(mistakePairs(s.bremm.mistakes,'CARS'),[['Humanities','QE']]);
 assert.deepEqual(mistakePairs(s.bremm.mistakes,'BioBiochem'),[['1A','PC'],['1B',undefined]]);
 assert.equal(categoryRows(s)[0].misses,1);assert.equal(categoryRows(s)[0].unlocked,true);
});
test('weekly completion ignores blank slots and exam links do not steal saved slots',()=>{
 assert.equal(dayCompleted([{title:'',status:'Done'}]),false);
 assert.equal(dayCompleted([{title:'Learn',status:'Done'},{title:'',status:'To do'}]),true);
 assert.equal(dayCompleted([{title:'Learn',status:'Done'},{title:'Practice',status:'To do'}]),false);
 const tasks=['a','b','c'].map((id,i)=>({id,type:'Full-length',date:`2026-12-0${i+1}`}));
 const links=examSlotLinks(tasks,{'Exam 2':'a','Exam 3':'not-there'});
 assert.equal(links['Exam 1'].id,'b');assert.equal(links['Exam 2'].id,'a');assert.equal(links['Exam 3'],null);
});
