import test from 'node:test';
import assert from 'node:assert/strict';
import {initialConfig,buildPlan,categories,categoryRows,emptyLogs,weekOf,addDays,daysBetween,milestones,scoreOK,total,suggestRebalance,sum,resourceUnits} from '../src/model.js';
const today='2027-01-04';
const base={...initialConfig(today),hours:24,resources:{Kaplan:'Owned',Khan:'Considering',AAMC:'Owned',UWorld:'Owned'},blackouts:'2027-01-15',diagnostic:{name:'Practice baseline',date:today,scores:[122,126,122,127],topics:['4C']}};
const state=(config=base)=>({config,tasks:buildPlan(config,[],today),logs:emptyLogs()});
test('diagnostic gate only allows Exam 0 and starter cards; completed score unlocks plan',()=>{
 const waiting={...base,diagnostic:{...base.diagnostic,scores:['','','','']}};
 assert.deepEqual(buildPlan(waiting,[],today).map(t=>t.type),['Diagnostic','Flashcards']);
 assert.equal(total(base.diagnostic.scores),497);assert.equal(scoreOK([123,124,125,133]),false);
 assert.equal(buildPlan(base,buildPlan(waiting,[],today),today).find(t=>t.id==='diagnostic').status,'Done');
});
test('calendar honors weekly minutes, days off, booked exam and minimum spacing for last FL',()=>{
 const ts=state().tasks.filter(t=>t.type!=='Diagnostic');assert.ok(ts.length>100);assert.ok(ts.some(t=>t.type==='Content'));assert.ok(ts.some(t=>t.type==='CARS'));
 assert.ok(ts.some(t=>t.source==='Kaplan'));assert.ok(ts.every(t=>t.source!=='Khan'));
 assert.ok(ts.every(t=>t.date!==base.blackouts&&t.date<base.exam));
 for(const group of Object.values(Object.groupBy(ts,t=>weekOf(t.date))))assert.ok(sum(group,t=>t.minutes)<=1440);
 const exams=ts.filter(t=>t.type==='Full-length');assert.ok(exams.length>1);assert.ok(exams.every(t=>daysBetween(t.date,base.exam)>=5));assert.ok(ts.some(t=>t.type==='Exam review'));
});
test('keeping completed content and using alternate resources only for reinforcement',()=>{
 const s=state();const c=s.tasks.find(t=>t.type==='Content');const both={...base,resources:{...base.resources,Khan:'Owned'}};
 const regenerated=buildPlan(both,[{...c,status:'Done',actual:33}],today);
 assert.equal(regenerated.filter(t=>t.id===c.id).length,1);assert.equal(regenerated.find(t=>t.id===c.id).actual,33);
 assert.equal(resourceUnits(both).length,resourceUnits(base).length);assert.ok(resourceUnits(both).some(u=>u.optional.length));
});
test('31 categories, weighted accuracy, maturity and miss counts are derived',()=>{
 const s=state();s.logs.practice.push({cat:'1A',correct:4,attempted:5},{cat:'1A',correct:35,attempted:55},{cat:'1A',correct:90,attempted:1});s.logs.cards.push({cat:'1A',date:today,mature:45,pool:60});s.logs.missed.push({cat:'1A',reason:'Content gap'});
 const row=categoryRows(s).find(r=>r.id==='1A');assert.equal(categories.length,31);assert.equal(row.weight,55);assert.equal(row.accuracy,65);assert.equal(row.mastery,75);assert.equal(row.status[1],'yellow');assert.equal(row.misses,1);assert.equal(row.unlocked,true);
});
test('linear milestone goals and recorded actual scores are distinct',()=>{
 const s=state();const first=s.tasks.find(t=>t.type==='Full-length');s.logs.exams.push({link:first.id,scores:[124,126,125,128]});
 const m=milestones(s);assert.equal(m[0].goal,497);assert.equal(m.at(-1).goal,515);assert.equal(m[1].actual,503);assert.equal(m[1].goal,Math.round(497+18/(m.length-1)));assert.equal(sum(m.at(-1).sectionGoals,x=>x),515);
});
test('rebalance proposes data-driven changes without mutating completed work',()=>{
 const s=state();s.logs.practice.push({cat:'4C',attempted:25,correct:10});s.tasks.find(t=>t.type==='Content').status='Done';const snapshot=JSON.stringify(s);
 const p=suggestRebalance(s,addDays(today,70));assert.equal(JSON.stringify(s),snapshot);assert.equal(p.weak[0].id,'4C');assert.ok(p.changes.some(c=>c.kind==='Refocus'));assert.ok(p.tasks.find(t=>t.type==='Content'&&t.status==='Done'));
});
test('long Khan lessons split into parts without counting partial units as covered',()=>{
 const cfg={...base,hours:8,resources:{Khan:'Owned',UWorld:'Owned'}};const s=state(cfg);
 const t=s.tasks.find(x=>x.type==='Content'&&x.partCount>1);assert.ok(t);assert.equal(t.source,'Khan');assert.match(t.url,/^https:\/\/www.khanacademy.org\//);t.status='Done';assert.equal(categoryRows(s).find(r=>r.id===t.cat).done,0);
});
