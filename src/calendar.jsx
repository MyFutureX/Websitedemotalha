import React from 'react';
import {Check} from 'lucide-react';
import {calendarDays} from './calendar.js';
import {date,mins,pretty} from './model.js';

const visibleBlocks=5;
export function WeekCalendar({week,tasks,config,ready,today,selected,onSelect}){
 const days=calendarDays({week,tasks,start:config.start,exam:config.exam,ready});
 return <div className="calendar-grid" role="group" aria-label="Study days">
  {days.map(({day,blocks,minutes,empty})=><button
   key={day} type="button" className="calendar-day" aria-pressed={day===selected}
   aria-current={day===today?'date':undefined} aria-controls="calendar-day-details" onClick={()=>onSelect(day)}>
   <span className="calendar-weekday" aria-hidden="true">{pretty(day,{weekday:'short'})}</span>
   <span className="sr">{pretty(day,{weekday:'long',month:'long',day:'numeric'})}. </span>
   <span className="calendar-day-meta">
    <span className="calendar-date" aria-hidden="true">{date(day).getDate()}</span>
    {minutes>0&&<span className="calendar-duration">{mins(minutes)}<span className="sr"> planned. </span></span>}
   </span>
   <span className="calendar-blocks">
    {blocks.slice(0,visibleBlocks).map(({id,label,title,tone,done})=><span key={id} className={`calendar-block calendar-block-${tone}`} title={title}>
     {done&&<Check size={13} aria-label="Done" role="img"/>}<span>{label}</span>
    </span>)}
    {blocks.length>visibleBlocks&&<span className="calendar-empty">+{blocks.length-visibleBlocks} more</span>}
    {empty&&<span className="calendar-empty">{empty}</span>}
   </span>
  </button>)}
 </div>;
}
