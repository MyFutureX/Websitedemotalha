import React,{useState} from 'react';
import {ArrowUpRight,CheckCircle2,Lock} from 'lucide-react';
import {HelpHeading} from './help.jsx';
import {byCat,mins,pretty,statusList} from './model.js';
import {taskTone} from './calendar.js';
import {ToolMark} from './tool-mark.jsx';
import {toolFor} from './tools.js';
import {cardTopics,catchUpDates,groupOf,proposeCatchUp,stepReady} from './study.js';
import {cardsFor} from './starter-cards.js';

const labels={Content:'Learn',Flashcards:'Review flashcards',Practice:'Practice'};
const providers={UWorld:'https://gradschool.uworld.com/mcat/',AAMC:'https://www.aamc.org/students/applying-mcat/mcat-prep'};
export function DayStudy({groups,day,logs,onLearn,onReview,onPractice}){
 return groups.map(group=>{
  const stages=[...new Set(group.filter(t=>!t.carriedTo).map(t=>t.type))];
  const active=group.filter(t=>t.date===day&&!t.carriedTo);
  if(!active.length)return null;
  return <section className="study-flow" aria-label={`Study block for ${pretty(groupOf(group[0]))}`} key={groupOf(group[0])}>
   {groupOf(group[0])!==day&&<div className="study-summary"><span>Catch-up · {pretty(groupOf(group[0]))} block</span></div>}
   {active.map(t=>{
    const prerequisite=group.find(r=>r.type!==t.type&&!r.carriedTo&&r.status!=='Done'&&stages.indexOf(r.type)<stages.indexOf(t.type));
    const locked=!stepReady(t,group);
    return <TaskCard task={t} key={t.id} label={`${stages.indexOf(t.type)+1} · ${labels[t.type]}`} title={t.type==='Flashcards'?'Topic flashcards':t.title}
     help={t.type==='Content'?'Open the assigned lesson. If you already covered it, mark learning done and go straight to the cards.':t.type==='Flashcards'?'Reveal and review every assigned card to unlock practice.':'Build the question set in your practice resource using the assigned topic, then enter your results here once.'}>
     {t.type==='Content'&&<>{t.url&&<a href={t.url} target="_blank" rel="noreferrer">{t.location?`Open ${t.location}`:'Open lesson'} <ArrowUpRight size={13}/></a>}{!t.url&&t.location&&<small>{t.location}</small>}<OptionalResources resources={t.optional}/>{t.status!=='Done'&&<button className="btn smallbtn" onClick={()=>onLearn(t.id)}>Mark learning done</button>}</>}
     {t.type==='Flashcards'&&<CardReview task={t} deck={cardsFor(cardTopics(group,t))} onReview={onReview} locked={locked} prerequisite={prerequisite}/>}
     {t.type==='Practice'&&<Practice task={t} row={logs.practice.find(r=>r.link===t.id)} onPractice={onPractice} locked={locked} prerequisite={prerequisite}/>}
    </TaskCard>;
   })}
  </section>;
 });
}
function TaskCard({task,label,title=task.title,help,children}){
 const done=task.status==='Done';
 const tool=toolFor(task.type,task.source);
 return <article className={`study-step task-card calendar-block-${taskTone(task.type)}`}>
  <div className="task-card-head">
   <ToolMark type={task.type} source={task.source}/>
   <div className="task-card-copy"><small>{label} · {tool.name}{task.minutes>0&&` · ${mins(task.minutes)}`}</small>
    {help?<HelpHeading as="h3" title={title}>{help}</HelpHeading>:<h3>{title}</h3>}</div>
   {done&&<span className="task-done"><CheckCircle2 size={15}/> Done</span>}
  </div>
  {children&&<div className="task-card-body">{children}</div>}
 </article>;
}
function OptionalResources({resources}){
 return resources?.length>0?<details><summary>Same-category resources</summary>{resources.map(o=><small key={o.source} className="optional-tool"><ToolMark type="Content" source={o.source}/>{o.url?<a href={o.url} target="_blank" rel="noreferrer">{o.source} · {o.title} <ArrowUpRight size={13}/></a>:[o.source,o.location,o.title].filter(Boolean).join(' · ')}</small>)}</details>:null;
}
const logLabels={'Diagnostic':'Log Exam 0','Full-length':'Open full-length log','Exam review':'Open missed questions',CARS:'Open CARS log'};
export function ScheduledTasks({tasks,onUpdate,onLog}){
 if(!tasks.length)return null;
 return <div className="study-flow">{tasks.map(t=><TaskCard key={t.id} task={t} label={t.type}>
  {t.url?<a href={t.url} target="_blank" rel="noreferrer">{t.location||'Open resource'} <ArrowUpRight size={13}/></a>:t.location&&<small>{t.location}</small>}
  {t.cat&&<small>{t.cat}{byCat[t.cat]&&` · ${byCat[t.cat].label}`}</small>}
  <OptionalResources resources={t.optional}/>
  <div className="task-card-actions">
   {logLabels[t.type]&&<button type="button" className="btn smallbtn" onClick={()=>onLog(t)}>{logLabels[t.type]} <ArrowUpRight size={13}/></button>}
   {t.type!=='Diagnostic'&&<details><summary>Update status or time</summary><div className="study-results">
    <label>Status<select value={t.status} onChange={e=>onUpdate(t.id,'status',e.target.value)}>{statusList.map(status=><option key={status}>{status}</option>)}</select></label>
    <label>Actual minutes<input type="number" min="0" max="600" value={t.actual??''}
      onChange={e=>onUpdate(t.id,'actual',e.target.value)} onBlur={e=>{const n=e.target.valueAsNumber;if(n<0||n>600)onUpdate(t.id,'actual',Math.min(600,Math.max(0,n)));}}/></label>
   </div></details>}
  </div>
 </TaskCard>)}</div>;
}
function Blocked({prerequisite}){return <small className="study-locked"><Lock size={14}/> Finish {prerequisite?.type==='Content'?'learning':'the required cards'} first{prerequisite?` (${pretty(prerequisite.date)})`:''}.</small>;}
function CardReview({task,deck,onReview,locked,prerequisite}){
 const [shown,show]=useState(null);
 const next=deck.find(c=>!task.reviewedCards?.includes(c.id));
 return task.status==='Done'?null:locked?<Blocked prerequisite={prerequisite}/>:next&&<div className="study-card"><small>{deck.length-deck.filter(c=>!task.reviewedCards?.includes(c.id)).length} / {deck.length} reviewed</small><p>{next.question}</p>{shown===next.id?<><p>{next.answer}</p><button className="btn smallbtn primary" onClick={()=>{onReview(task.id,next.id);show(null);}}>Mark card reviewed</button></>:<button className="btn smallbtn" onClick={()=>show(next.id)}>Reveal answer</button>}</div>;
}
function Practice({task,row,onPractice,locked,prerequisite}){
 const [editing,edit]=useState(false),[attempts,A]=useState(row?.attempted??''),[correct,C]=useState(row?.correct??'');
 const url=providers[task.source]||(task.source?.startsWith('AAMC')?providers.AAMC:null);
 return <><small>{task.questions??'—'} planned questions{byCat[task.cat]?` · ${task.cat} ${byCat[task.cat].label}`:''}</small>
 {locked&&task.status!=='Done'?<Blocked prerequisite={prerequisite}/>:<>
 {url&&task.status!=='Done'&&<a href={url} target="_blank" rel="noreferrer">Open {task.source==='UWorld'?'UWorld':'AAMC'} <ArrowUpRight size={13}/></a>}

 {task.status==='Done'&&!editing?<small>{row?`${row.correct}/${row.attempted} correct · Saved in Practice / UWorld`:'Previously marked done'} {row&&<button className="linklike" onClick={()=>{A(row.attempted);C(row.correct);edit(true);}}>Edit results</button>}</small>:<form className="study-results" onSubmit={e=>{e.preventDefault();onPractice(task.id,+attempts,+correct);edit(false);}}><label>Attempted<input required type="number" min="1" step="1" value={attempts} onChange={e=>A(e.target.value)}/></label><label>Correct<input required type="number" min="0" max={attempts||0} step="1" value={correct} onChange={e=>C(e.target.value)}/></label><button className="btn smallbtn primary">Save practice results</button></form>}
 </>}</>;
}
export function CatchUpDialog({state,now,onClose,onApply}){
 const [choice,choose]=useState(''),[offDay,off]=useState('');
 const dates=catchUpDates(state,now);
 const proposal=proposeCatchUp(state,choice,offDay,now);
 const moves=proposal.changes;
 return <div className="overlay" onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section className="dialog panel" role="dialog" aria-modal="true" aria-labelledby="catch-up-title"><div className="panel-head"><HelpHeading id="catch-up-title" title="Plan catch-up">Move unfinished work to an off day or across study days. Nothing moves until you confirm.</HelpHeading></div><div className="dialog-body">
 <fieldset className="catch-options"><legend>Catch-up options</legend><label><input type="radio" name="catchup" checked={choice==='off'} disabled={!dates.off.length} onChange={()=>{choose('off');off(dates.off[0]);}}/> Use a scheduled day off{!dates.off.length&&' (none in the next seven days)'}</label>{choice==='off'&&<label>Catch-up day <select value={offDay} onChange={e=>off(e.target.value)}>{dates.off.map(d=><option key={d} value={d}>{pretty(d,{weekday:'long',month:'short',day:'numeric'})}</option>)}</select></label>}
 <label><input type="radio" name="catchup" checked={choice==='spread'} disabled={dates.study.length<2} onChange={()=>choose('spread')}/> Spread it over my next study days{dates.study.length<2&&' (not enough study days this week)'}</label></fieldset>
 {moves.length>0&&<><h3>New schedule</h3>{proposal.days.map(d=><div className="change" key={d.date}><strong>{pretty(d.date)}</strong><span>{mins(d.extra)} moved here</span><small>{mins(d.total)} unfinished total</small></div>)}{proposal.weeks.filter(w=>w.minutes>w.budget).map(w=><p key={w.week} className="error">Week of {pretty(w.week)}: {mins(w.minutes-w.budget)} over your study budget.</p>)}<details><summary>See all {moves.length} proposed moves</summary>{moves.map(m=><div className="change" key={m.id}><span>{m.title}</span><small>{pretty(m.from)} → {pretty(m.date)}</small></div>)}</details></>}
 </div><div className="dialog-actions"><button className="btn" onClick={onClose}>Keep my schedule</button><button className="btn primary" disabled={!moves.length} onClick={()=>onApply(proposal)}>Confirm catch-up plan</button></div></section></div>;
}
