import test from 'node:test';
import assert from 'node:assert/strict';
import {addDays,buildPlan,emptyLogs,initialConfig,scheduledTasks,sourcesForEdit,suggestRebalance,weekOf} from '../src/model.js';
import {calendarDays} from '../src/calendar.js';
import {proposeCatchUp,recordPractice,studyGroups} from '../src/study.js';

const today='2027-01-04';
const baseline={...initialConfig(today),hours:24,resources:{Kaplan:'Owned',Khan:'Considering',AAMC:'Owned'},diagnostic:{date:today,name:'AAMC baseline',scores:[124,125,126,127],topics:[]}};
const config=(...selectedSources)=>({...baseline,selectedSources});
const withoutDiagnostic=tasks=>tasks.filter(t=>t.type!=='Diagnostic');

test('explicit selections override legacy ownership; empty and single-source plans do not invent tasks',()=>{
 assert.deepEqual(sourcesForEdit(baseline),['Kaplan','AAMC','MyFutureDoc']);
 assert.deepEqual(sourcesForEdit(config()),[]);
 assert.deepEqual(withoutDiagnostic(buildPlan(config(),[],today)),[]);
 for(const [key,type] of [['Khan','Content'],['UWorld','Practice'],['Jack Westin','CARS'],['MyFutureDoc','Flashcards']]){
  const tasks=withoutDiagnostic(buildPlan(config(key),[],today));
  assert.ok(tasks.length>0,key);
  assert.ok(tasks.every(t=>t.source===key&&t.type===type),key);
 }
 const waiting={...config('Khan'),diagnostic:{...baseline.diagnostic,scores:['','','','']}};
 assert.deepEqual(buildPlan(waiting,[],today).map(t=>t.type),['Diagnostic']);
 assert.deepEqual(buildPlan({...waiting,selectedSources:['MyFutureDoc']},[],today).map(t=>t.type),['Diagnostic','Flashcards']);
});

test('full-length and review sources match, while additional learning sources are optional',()=>{
 const mixed={...config('Kaplan','Khan','Blueprint'),primary:'Khan'};
 const tasks=withoutDiagnostic(buildPlan(mixed,[],today));
 const content=tasks.filter(t=>t.type==='Content');
 assert.ok(content.length>0&&content.every(t=>t.source==='Khan'));
 assert.ok(content.some(t=>t.optional.some(r=>r.source==='Kaplan')));
 const exams=tasks.filter(t=>t.type==='Full-length');
 const reviews=tasks.filter(t=>t.type==='Exam review');
 assert.ok(exams.length>0&&reviews.length>0);
 assert.ok(exams.every(t=>t.source.startsWith('Blueprint')));
 assert.ok(reviews.every(t=>t.source===exams.find(e=>`review-${e.milestone}`===t.id)?.source));
});

test('month, daily checklist, and rescheduling omit disabled providers without deleting records',()=>{
 const planConfig=config('UWorld');
 const old={id:'saved-content',type:'Content',source:'Kaplan',date:today,status:'Done',actual:25,minutes:30};
 const missed={id:'moved',type:'CARS',source:'Jack Westin',date:addDays(today,-1),status:'To do',manual:true,minutes:15};
 const tasks=buildPlan(planConfig,[old,missed],today);
 const selected=scheduledTasks(planConfig,tasks);
 assert.ok(tasks.includes(old)&&tasks.includes(missed));
 assert.ok(!selected.includes(old)&&!selected.includes(missed));
 const calendar=calendarDays({week:weekOf(today),count:35,tasks:selected,start:today,exam:planConfig.exam,ready:true});
 assert.ok(calendar.flatMap(d=>d.blocks).some(b=>b.source==='UWorld'));
 assert.ok(calendar.flatMap(d=>d.blocks).every(b=>['Practice','Diagnostic','Test day'].includes(b.type)));
 const group=studyGroups(selected,today).flat();
 assert.ok(group.length>0&&group.every(t=>t.source==='UWorld'));
 const state={config:planConfig,tasks,logs:emptyLogs()};
 assert.ok(recordPractice(state,group[0].id,10,8).logs.practice.length);
 assert.ok(!proposeCatchUp(state,'off',addDays(today,6),today).changes.some(c=>c.id===missed.id));
 assert.ok(suggestRebalance(state,today).tasks.some(t=>t.id===old.id&&t.actual===25));
});

test('switching practice providers retains in-progress work and schedules the replacement that day',()=>{
 const old=buildPlan(config('AAMC'),[],today).find(t=>t.type==='Practice'&&t.date===today);
 const partial={...old,status:'Partial',actual:12};
 const next=config('UWorld');
 const tasks=buildPlan(next,[partial],today);
 const selected=scheduledTasks(next,tasks);
 assert.ok(tasks.includes(partial));
 const replacement=selected.find(t=>t.type==='Practice'&&t.date===today);
 assert.equal(replacement.source,'UWorld');
 assert.notEqual(replacement.id,old.id);
 assert.ok(!selected.includes(partial));
});
