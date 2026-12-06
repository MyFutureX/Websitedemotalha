import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarDays,calendarRange} from '../src/calendar.js';

const week='2026-12-28';
const config={week,start:'2026-12-29',exam:'2027-01-03',ready:true};

test('calendar aligns Monday through Sunday across a year boundary and marks test day',()=>{
 const days=calendarDays({...config,tasks:[]});
 assert.equal(days.length,7);
 assert.equal(days[0].day,week);
 assert.equal(days[0].empty,'Outside plan');
 assert.equal(days[1].empty,'Rest / buffer');
 assert.equal(days[6].day,config.exam);
 assert.equal(days[6].blocks[0].label,'MCAT test day');
 assert.match(calendarRange(week),/Dec 28, 2026.*Jan 3, 2027/);
});

test('calendar shows active study blocks in order without counting carried work twice',()=>{
 const day='2026-12-30';
 const tasks=[
  {id:'practice',date:day,type:'Practice',title:'Biology retrieval',minutes:25},
  {id:'old',date:day,type:'Content',title:'Moved lesson',minutes:45,carriedTo:'new'},
  {id:'new',date:'2026-12-31',type:'Content',title:'Moved lesson',minutes:45},
  {id:'learn',date:day,type:'Content',title:'Cell membranes',minutes:40,status:'Done'},
  {id:'cards',date:day,type:'Flashcards',title:'Daily review',minutes:15},
 ];
 const days=calendarDays({...config,tasks});
 assert.deepEqual(days[2].blocks.map(b=>b.label),['Cell membranes','Flashcards','Practice questions']);
 assert.equal(days[2].blocks[0].done,true);
 assert.equal(days[2].minutes,80);
 assert.equal(days[3].minutes,45);
 assert.equal(calendarDays({...config,tasks,ready:false})[1].empty,'Locked until Exam 0');
});
