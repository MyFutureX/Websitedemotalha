import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarDays,calendarLegend,calendarRange,monthSpan,shiftMonth} from '../src/calendar.js';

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

test('month navigation handles short months, leap days, and six-row months',()=>{
 assert.equal(shiftMonth('2026-12-31',1),'2027-01-01');
 assert.equal(shiftMonth('2026-01-31',-1),'2025-12-01');
 assert.deepEqual(monthSpan('2027-02-01'),{start:'2027-02-01',count:28});
 assert.deepEqual(monthSpan('2024-02-01'),{start:'2024-01-29',count:35});
 const span=monthSpan('2026-08-01');
 assert.deepEqual(span,{start:'2026-07-27',count:42});
 const days=calendarDays({...config,tasks:[],week:span.start,count:span.count});
 assert.equal(days.at(-1).day,'2026-09-06');
});

test('calendar blocks keep tool identity, with a legend entry for every task tone',()=>{
 const taskTypes=['Diagnostic','Full-length','Exam review','Content','Flashcards','Practice','CARS','Custom'];
 const day='2026-12-30';
 const tasks=taskTypes.map(type=>({id:type,date:day,type,title:type,minutes:10,source:type==='Flashcards'?'MyFutureDoc':'AAMC Question Pack'}));
 const {blocks}=calendarDays({...config,tasks})[2];
 assert.deepEqual(blocks.map(b=>b.type),taskTypes);
 assert.equal(blocks.find(b=>b.type==='Flashcards').source,'MyFutureDoc');
 assert.equal(blocks.find(b=>b.type==='Practice').source,'AAMC Question Pack');
 const [, , , , , , testDay]=calendarDays({...config,tasks});
 const legendTones=new Set(calendarLegend.map(([tone])=>tone));
 assert.deepEqual(new Set([...blocks,...testDay.blocks].map(b=>b.tone)),legendTones);
});
