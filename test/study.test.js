import test from 'node:test';
import assert from 'node:assert/strict';
import {addDays,buildPlan,categories,categoryRows,emptyLogs,initialConfig,suggestRebalance} from '../src/model.js';
import {cardTopics,catchUpDates,groupOf,missedStudy,prepareStudy,proposeCatchUp,recordCard,recordPractice,stepReady,studyGroups} from '../src/study.js';
import {cardsFor} from '../src/starter-cards.js';

const monday='2027-01-04';
const config={...initialConfig(monday),diagnostic:{name:'Baseline',date:monday,scores:[124,125,124,125]},hours:24,resources:{Kaplan:'Owned',Khan:'Owned',UWorld:'Owned'},primary:'Kaplan'};
const state=()=>({config,tasks:prepareStudy(buildPlan(config,[],monday)),logs:emptyLogs()});
test('Khan and Kaplan align to category cards and UWorld; learning and cards are prerequisites',()=>{
 let s=state();const group=studyGroups(s.tasks,monday)[0];const learning=group.filter(t=>t.type==='Content');const flash=group.find(t=>t.type==='Flashcards');const practice=group.find(t=>t.type==='Practice');
 assert.ok(learning[0].location);assert.ok(learning[0].optional.some(r=>r.source==='Khan'&&r.cat===learning[0].cat&&r.url));
 assert.equal(practice.source,'UWorld');assert.equal(practice.cat,learning[0].cat);
 const deck=cardsFor(cardTopics(group,flash));assert.ok(deck.some(c=>c.cat===practice.cat));assert.equal(cardsFor(categories.map(c=>c.id)).length,31);
 assert.equal(recordCard(s,flash.id,deck[0].id),s);assert.equal(recordPractice(s,practice.id,10,7),s);
 learning.forEach(t=>{t.status='Done'});assert.ok(stepReady(flash,group));assert.equal(recordPractice(s,practice.id,10,7),s);
 assert.equal(recordCard(s,flash.id,'not-assigned'),s);
 for(const card of deck)s=recordCard(s,flash.id,card.id);
 assert.equal(s.tasks.find(t=>t.id===flash.id).status,'Done');assert.equal(s.logs.cards.length,deck.length);assert.equal(recordCard(s,flash.id,deck[0].id),s);
 assert.equal(recordPractice(s,practice.id,10,12),s);
 s=recordPractice(s,practice.id,10,7);s=recordPractice(s,practice.id,10,8);
 assert.equal(s.logs.practice.length,1);assert.equal(categoryRows(s).find(c=>c.id===practice.cat).accuracy,80);assert.equal(s.tasks.find(t=>t.id===practice.id).status,'Done');
});
test('off-day and spread previews preserve links/progress and exclude blackouts, exams and test day',()=>{
 const now=addDays(monday,1);const s=state();s.config={...s.config,blackouts:addDays(now,2)};
 const group=studyGroups(s.tasks,monday)[0];const content=group.find(t=>t.type==='Content');content.status='Partial';content.actual=20;const untouched=group.find(t=>t.type==='Practice');
 s.tasks.push({id:'extra-exam',type:'Full-length',date:addDays(now,1),status:'To do',minutes:450});
 const {off,study}=catchUpDates(s,now);assert.ok(off.length&&study.length>=2);assert.ok(![...off,...study].includes(s.config.blackouts));assert.ok(!study.includes(addDays(now,1)));
 const snapshot=JSON.stringify(s);const preview=proposeCatchUp(s,'off',off[0],now);const spread=proposeCatchUp(s,'spread','',now);
 assert.equal(JSON.stringify(s),snapshot);assert.equal(proposeCatchUp(s,'','',now).changes.length,0);assert.equal(proposeCatchUp(s,'off',s.config.blackouts,now).changes.length,0);
 assert.equal(preview.days.length,1);assert.equal(preview.days[0].date,off[0]);assert.ok(spread.days.length>=2);
 const moved=spread.tasks.find(t=>t.id===content.id);assert.equal(moved.studyDay,monday);assert.equal(moved.actual,20);assert.equal(moved.status,'Partial');
 const next=spread.tasks.find(t=>t.id===untouched.id);const movedGroup=spread.tasks.filter(t=>groupOf(t)===monday);const card=movedGroup.find(t=>t.type==='Flashcards');assert.ok(moved.date<=card.date&&card.date<=next.date);assert.ok(!stepReady(next,movedGroup));assert.equal(missedStudy(spread.tasks,now).length,0);
 const weekly=suggestRebalance(s,now);assert.deepEqual(weekly.tasks.map(t=>[t.id,t.date]),s.tasks.toSorted((a,b)=>a.date.localeCompare(b.date)).map(t=>[t.id,t.date]));
 assert.equal(catchUpDates({...s,config:{...s.config,exam:addDays(now,1)}},now).off.length,0);
});
