import {addDays,date,sum} from './model.js';

const weekFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'});
export const calendarRange=week=>weekFormat.formatRange(date(week),date(addDays(week,6)));

const blockTypes={
 Diagnostic:['exam'], 'Full-length':['exam'], 'Exam review':['exam'],
 Content:['learn'], Flashcards:['cards','Flashcards'], Practice:['practice','Practice questions'], CARS:['cars','Timed CARS'],
};
const order=new Map(['Diagnostic','Full-length','Exam review','Content','Flashcards','Practice','CARS'].map((type,index)=>[type,index]));
const priority=t=>order.get(t.type)??order.size;

export function calendarDays({week,tasks,start,exam,ready}){
 const byDay=Object.groupBy(tasks.filter(t=>!t.carriedTo),t=>t.date);
 return Array.from({length:7},(_,i)=>{
  const day=addDays(week,i);
  const scheduled=(byDay[day]??[]).toSorted((a,b)=>priority(a)-priority(b));
  const blocks=scheduled.map(t=>{
   const [tone='other',label=t.title]=blockTypes[t.type]??[];
   return {id:t.id,label,tone,title:t.title,done:t.status==='Done'};
  });
  if(day===exam)blocks.unshift({id:'test-day',label:'MCAT test day',title:'MCAT test day',tone:'test',done:false});
  const empty=blocks.length?'':day<start||day>exam?'Outside plan':ready?'Rest / buffer':'Locked until Exam 0';
  return {day,blocks,minutes:sum(scheduled,t=>t.minutes),empty};
 });
}
