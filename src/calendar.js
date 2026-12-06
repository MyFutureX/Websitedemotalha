import {addDays,date,daysBetween,iso,sum,weekOf} from './model.js';

const weekFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'});
export const calendarRange=week=>weekFormat.formatRange(date(week),date(addDays(week,6)));

export const calendarLegend=[['learn','Learning'],['cards','Flashcards'],['practice','Practice'],['cars','CARS'],['exam','Practice exams & review'],['test','MCAT test day'],['other','Other']];
const blockTypes={
 Diagnostic:['exam'], 'Full-length':['exam'], 'Exam review':['exam'],
 Content:['learn'], Flashcards:['cards','Flashcards'], Practice:['practice','Practice questions'], CARS:['cars','Timed CARS'],
};
export const taskTone=type=>blockTypes[type]?.[0]??(type==='Test day'?'test':'other');
const order=new Map(['Diagnostic','Full-length','Exam review','Content','Flashcards','Practice','CARS'].map((type,index)=>[type,index]));
const priority=t=>order.get(t.type)??order.size;

export const monthOf=day=>`${day.slice(0,7)}-01`;
export function shiftMonth(day,count){
 const first=date(monthOf(day));
 first.setMonth(first.getMonth()+count);
 return iso(first);
}
export function monthSpan(month){
 const start=weekOf(monthOf(month));
 const end=addDays(weekOf(addDays(shiftMonth(month,1),-1)),6);
 return {start,count:daysBetween(start,end)+1};
}

export function calendarDays({week,tasks,start,exam,ready,count=7}){
 const byDay=Object.groupBy(tasks.filter(t=>!t.carriedTo),t=>t.date);
 return Array.from({length:count},(_,i)=>{
  const day=addDays(week,i);
  const scheduled=(byDay[day]??[]).toSorted((a,b)=>priority(a)-priority(b));
  const blocks=scheduled.map(t=>{
   const label=blockTypes[t.type]?.[1]??t.title;
   return {id:t.id,label,tone:taskTone(t.type),title:t.title,done:t.status==='Done',type:t.type,source:t.source};
  });
  if(day===exam)blocks.unshift({id:'test-day',label:'MCAT test day',title:'MCAT test day',tone:taskTone('Test day'),done:false,type:'Test day'});
  const empty=blocks.length?'':day<start||day>exam?'Outside plan':ready?'Rest / buffer':'Locked until Exam 0';
  return {day,blocks,minutes:sum(scheduled,t=>t.minutes),empty};
 });
}
