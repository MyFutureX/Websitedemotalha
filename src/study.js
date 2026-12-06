import {cardsFor} from './starter-cards.js';
import {addDays,byCat,date,iso,scheduledTasks,sorted,sum,weekOf} from './model.js';

const stages=['Content','Flashcards','Practice'];
const recoverable=t=>isStudyStep(t)||t.type==='CARS'||t.type==='Exam review';
export const isStudyStep=t=>stages.includes(t.type);
export const groupOf=t=>t.studyDay||t.date;
export const stageOrder=(a,b)=>(stages.includes(a.type)?stages.indexOf(a.type):3)-(stages.includes(b.type)?stages.indexOf(b.type):3);
export function studyGroups(tasks,day){
 const groups=Object.groupBy(tasks.filter(isStudyStep),groupOf);
 return Object.values(groups).filter(g=>g.some(t=>t.date===day)).map(g=>g.sort(stageOrder));
}
export function stepReady(task,group){
 const i=stages.indexOf(task.type);
 return !group.some(t=>stages.indexOf(t.type)<i&&t.status!=='Done'&&!t.carriedTo);
}
export const lockedInWorkbook=t=>['Flashcards','Practice'].includes(t.type)||t.type==='Content'&&!!t.carriedTo;

// Normalize older workbooks without rewriting completed work or historical logs.
export function prepareStudy(tasks,config){
 const originals=new Map(tasks.map(t=>[t.id,t]));
 const originalDay=t=>groupOf(originals.get(t.origin)||t);
 const groups=Object.groupBy((config?scheduledTasks(config,tasks):tasks).filter(isStudyStep),originalDay);
 return tasks.map(t=>{
  if(!isStudyStep(t))return t;
  const group=groups[originalDay(t)];
  const lead=group?.find(r=>r.type==='Content'&&!r.carriedTo);
  const cat=t.type==='Practice'&&lead&&t.status!=='Done'&&!t.studyDay?lead.cat:t.cat;
  const carried=originals.get(t.carriedTo);
  return {...t,studyDay:originalDay(t),status:t.status==='Skipped'?'To do':t.status,cat,
   ...(carried?.status==='Done'?{status:'Done'}:{}),
   ...(cat!==t.cat&&byCat[cat]?{title:`Retrieval set · ${byCat[cat].label}`,skill:''}:{})};
 });
}
export function cardTopics(group,card){
 const tags=group.filter(t=>t.type==='Content'&&!t.carriedTo).flatMap(t=>t.tags?.length?t.tags:[t.cat]);
 const topics=[...new Set(tags.filter(x=>byCat[x]))];
 if(topics.length)return topics;
 const practice=group.find(t=>t.type==='Practice')?.cat;
 return [...new Set([card.cat,practice].filter(c=>byCat[c]))].length?[...new Set([card.cat,practice].filter(c=>byCat[c]))]:['1A'];
}
export function missedStudy(tasks,now=iso()){
 return tasks.filter(t=>recoverable(t)&&t.date<now&&t.status!=='Done'&&!t.carriedTo);
}
export function catchUpDates({config,tasks},now=iso()){
 const blackouts=new Set((config.blackouts||'').split(/[,\s]+/));
 const scheduled=scheduledTasks(config,tasks);
 const dates=Array.from({length:7},(_,i)=>addDays(now,i+1)).filter(d=>d>=config.start&&d<config.exam&&!blackouts.has(d)&&!scheduled.some(t=>t.date===d&&['Diagnostic','Full-length'].includes(t.type)));
 return {off:dates.filter(d=>!config.days.includes(date(d).getDay())),study:dates.filter(d=>config.days.includes(date(d).getDay())).slice(0,3)};
}
export function proposeCatchUp(state,choice,offDay,now=iso()){
 const {config,tasks}=state;
 const {off,study}=catchUpDates(state,now);
 const dates=choice==='off'&&off.includes(offDay)?[offDay]:choice==='spread'&&study.length>=2?study:[];
 const eligible=scheduledTasks(config,tasks);
 const missed=missedStudy(eligible,now);
 const groups=new Set(missed.filter(isStudyStep).map(groupOf));
 // Include unfinished downstream work that was already rescheduled, so a second
 // catch-up cannot put practice earlier than its required review.
 const pending=[...missed.filter(t=>!isStudyStep(t)),...eligible.filter(t=>isStudyStep(t)&&groups.has(groupOf(t))&&t.status!=='Done'&&!t.carriedTo)].sort((a,b)=>stageOrder(a,b)||groupOf(a).localeCompare(groupOf(b)));
 const moves=new Map();
 if(dates.length)pending.forEach((t,i)=>{
  const d=dates[pending.length===1?0:Math.round(i*(dates.length-1)/(pending.length-1))];
  if(t.date!==d)moves.set(t.id,d);
 });
 const projected=sorted(tasks.map(t=>moves.has(t.id)?{...t,studyDay:groupOf(t),manual:true,date:moves.get(t.id),status:t.status==='Partial'?'Partial':'To do'}:t));
 const changes=pending.filter(t=>moves.has(t.id)).map(t=>({id:t.id,title:t.title,from:t.date,date:moves.get(t.id),minutes:Math.max(0,t.minutes-(Number(t.actual)||0))}));
 const affected=[...new Set(changes.map(c=>c.date))];
 const projectedSchedule=scheduledTasks(config,projected);
 return {tasks:projected,changes,days:affected.map(d=>({date:d,extra:sum(changes.filter(c=>c.date===d),c=>c.minutes),total:sum(projectedSchedule.filter(t=>t.date===d&&t.status!=='Done'),t=>Math.max(0,t.minutes-(Number(t.actual)||0)))})),weeks:[...new Set(affected.map(weekOf))].map(w=>({week:w,minutes:sum(projectedSchedule.filter(t=>weekOf(t.date)===w&&t.type!=='Diagnostic'),t=>t.minutes),budget:Math.floor(config.hours*60)}))};
}

export function recordCard(state,taskId,cardId){
 const task=state.tasks.find(t=>t.id===taskId&&t.type==='Flashcards');
 if(!task||task.status==='Done'||task.carriedTo)return state;
 const group=scheduledTasks(state.config,state.tasks).filter(t=>isStudyStep(t)&&groupOf(t)===groupOf(task));
 const deck=cardsFor(cardTopics(group,task)),card=deck.find(c=>c.id===cardId);
 if(!group.some(t=>t.id===task.id)||!card||!stepReady(task,group))return state;
 const reviewed=[...new Set([...(task.reviewedCards||[]),card.id])];
 if(reviewed.length===task.reviewedCards?.length)return state;
 const done=deck.every(c=>reviewed.includes(c.id));
 const link=`${task.id}:${card.cat}`;
 const row=state.logs.cards.find(r=>r.link===link);
 const next={...row,id:row?.id||`log:${link}`,link,date:row?.date||iso(),cat:card.cat,reviews:(Number(row?.reviews)||0)+1};
 return {...state,tasks:state.tasks.map(t=>t===task?{...t,reviewedCards:reviewed,status:done?'Done':'Partial',...(done?{actual:t.actual||t.minutes}:{})}:t),logs:{...state.logs,cards:[next,...state.logs.cards.filter(r=>r.link!==link)]}};
}
export function recordPractice(state,taskId,attempted,correct){
 const task=state.tasks.find(t=>t.id===taskId&&t.type==='Practice');
 const group=task?scheduledTasks(state.config,state.tasks).filter(t=>isStudyStep(t)&&groupOf(t)===groupOf(task)):[];
 if(!task||task.carriedTo||!group.some(t=>t.id===task.id)||!stepReady(task,group)||!Number.isInteger(attempted)||attempted<1||!Number.isInteger(correct)||correct<0||correct>attempted)return state;
 const row=state.logs.practice.find(r=>r.link===task.id);
 const next={...row,id:row?.id||`log:${task.id}`,link:task.id,date:row?.date||iso(),cat:task.cat,source:task.source,block:task.title,attempted,correct};
 return {...state,tasks:state.tasks.map(t=>t===task?{...t,status:'Done',actual:t.actual||t.minutes}:t),logs:{...state.logs,practice:[next,...state.logs.practice.filter(r=>r.link!==task.id)]}};
}
