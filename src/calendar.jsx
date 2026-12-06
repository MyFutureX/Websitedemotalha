import React from 'react';
import {Check} from 'lucide-react';
import {calendarDays,calendarLegend,monthOf,monthSpan} from './calendar.js';
import {date,mins,pretty} from './model.js';
import {ToolMark} from './tool-mark.jsx';
import {toolFor} from './tools.js';

const visibleBlocks=5;
export function CalendarLegend(){
 return <div className="calendar-legend"><span>Colors</span><ul aria-label="Calendar colors">
  {calendarLegend.map(([tone,label])=><li key={tone} className={`calendar-block-${tone}`}><i aria-hidden="true"/>{label}</li>)}
 </ul></div>;
}
function CalendarBlock({block,showDone=false}){
 const {type,source,title,tone,label,done}=block;
 const tool=toolFor(type,source);
 const provider=tool.asset?tool.name:source;
 return <span className={`calendar-block calendar-block-${tone}`} title={provider?`${title} · ${provider}`:title}>
  <ToolMark type={type} source={source}/><span className="calendar-block-label">{label}{provider&&<span className="sr"> · {provider}</span>}</span>
  {showDone&&done&&<Check size={13} aria-label="Done" role="img"/>}
 </span>;
}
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
    {blocks.slice(0,visibleBlocks).map(block=><CalendarBlock key={block.id} block={block} showDone/>)}
    {blocks.length>visibleBlocks&&<span className="calendar-empty">+{blocks.length-visibleBlocks} more</span>}
    {empty&&<span className="calendar-empty">{empty}</span>}
   </span>
  </button>)}
 </div>;
}

export function MonthCalendar({month,tasks,config,ready,today,selected,onSelect}){
 const {start,count}=monthSpan(month);
 const days=calendarDays({week:start,count,tasks,start:config.start,exam:config.exam,ready});
 return <div className="month-grid" role="group" aria-label={`${pretty(month,{month:'long',year:'numeric'})} calendar`}>
  {days.slice(0,7).map(({day})=><span key={day} className="month-weekday" aria-hidden="true">{pretty(day,{weekday:'short'})}</span>)}
  {days.map(({day,blocks,minutes,empty})=>monthOf(day)!==month?<span className="month-blank" key={day} aria-hidden="true"/>:
   <button key={day} type="button" className="month-day" data-calendar-date={day} data-selected={day===selected} aria-current={day===today?'date':undefined} onClick={()=>onSelect(day)}>
    <span className="sr">{pretty(day,{weekday:'long',month:'long',day:'numeric'})}. {day===selected?'Selected date. ':''}</span>
    <span className="calendar-day-meta"><span className="calendar-date" aria-hidden="true">{date(day).getDate()}</span>
     {minutes>0&&<span className="calendar-duration month-duration">{mins(minutes)}<span className="sr"> planned. </span></span>}
    </span>
    <span className="month-blocks">
     {blocks.slice(0,2).map(block=><CalendarBlock key={block.id} block={block}/>)}
     {blocks.length>2&&<span className="calendar-empty month-more">+{blocks.length-2} more</span>}
     {!blocks.length&&empty!=='Outside plan'&&<span className="calendar-empty month-empty">{empty}</span>}
    </span>
    <span className="month-dots" aria-hidden="true">{[...new Set(blocks.map(b=>b.tone))].map(tone=><i key={tone} className={`calendar-block-${tone}`}/>)}</span>
   </button>)}
 </div>;
}
