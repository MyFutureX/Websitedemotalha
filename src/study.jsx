import React,{useState} from 'react';
import {ArrowUpRight,CheckCircle2,Lock} from 'lucide-react';
import {HelpHeading} from './help.jsx';
import {byCat,mins,pretty,sum} from './model.js';
import {cardTopics,catchUpDates,groupOf,proposeCatchUp,stepReady} from './study.js';
import {cardsFor} from './starter-cards.js';

const labels={Content:'1 · Learn',Flashcards:'2 · Review required cards',Practice:'3 · Practice'};
const providers={UWorld:'https://gradschool.uworld.com/mcat/',AAMC:'https://www.aamc.org/students/applying-mcat/mcat-prep'};
export function DayStudy({groups,day,logs,onLearn,onReview,onPractice}){
 return groups.map(group=>{
  const active=group.filter(t=>t.date===day&&!t.carriedTo);
  if(!active.length)return null;
  return <section className="study-flow" aria-label={`Study block for ${pretty(groupOf(group[0]))}`} key={groupOf(group[0])}>
   <div className="study-summary"><span>{groupOf(group[0])!==day&&`Catch-up · ${pretty(groupOf(group[0]))} block`}</span><span>{group.filter(t=>!t.carriedTo&&t.status==='Done').length} / {group.filter(t=>!t.carriedTo).length} steps done</span></div>
   {active.map(t=>{
    const prerequisite=group.find(r=>r.type!==t.type&&!r.carriedTo&&r.status!=='Done'&&labels[r.type]<labels[t.type]);
    const locked=!stepReady(t,group);
    return <article className="study-step" key={t.id}>
     <div className="study-step-title"><span>{labels[t.type]} · {mins(t.minutes)}</span>{t.status==='Done'&&<span><CheckCircle2 size={15}/> Done</span>}</div>
     <HelpHeading as="h4" title={t.type==='Flashcards'?'Topic flashcards':t.title}>{t.type==='Content'?'Open the assigned lesson. If you already covered it, mark learning done and go straight to the cards.':t.type==='Flashcards'?'Reveal and review every assigned card to unlock practice.':'Build the question set in your practice resource using the assigned topic, then enter your results here once.'}</HelpHeading>
     {t.type==='Content'&&<><small>{t.url?<a href={t.url} target="_blank" rel="noreferrer">{t.source} · {t.location} <ArrowUpRight size={13}/></a>:[t.source,t.location].filter(Boolean).join(' · ')}</small>{t.optional?.length>0&&<details><summary>Same-category resources</summary>{t.optional.map(o=><small key={o.source}>{o.url?<a href={o.url} target="_blank" rel="noreferrer">{o.source} · {o.title} <ArrowUpRight size={13}/></a>:[o.source,o.location,o.title].filter(Boolean).join(' · ')}</small>)}</details>}{t.status!=='Done'&&<button className="btn smallbtn" onClick={()=>onLearn(t.id)}>Mark learning done</button>}</>}
     {t.type==='Flashcards'&&<CardReview task={t} deck={cardsFor(cardTopics(group,t))} onReview={onReview} locked={locked} prerequisite={prerequisite}/>}
     {t.type==='Practice'&&<Practice task={t} row={logs.practice.find(r=>r.link===t.id)} onPractice={onPractice} locked={locked} prerequisite={prerequisite}/>}
    </article>;
   })}
  </section>;
 });
}
function Blocked({prerequisite}){return <small className="study-locked"><Lock size={14}/> Finish {prerequisite?.type==='Content'?'learning':'the required cards'} first{prerequisite?` (${pretty(prerequisite.date)})`:''}.</small>;}
function CardReview({task,deck,onReview,locked,prerequisite}){
 const [shown,show]=useState(null);
 const next=deck.find(c=>!task.reviewedCards?.includes(c.id));
 return <><small>{deck.map(c=>`${c.cat} ${byCat[c.cat].label}`).join(' · ')} · {deck.length} starter {deck.length===1?'card':'cards'}</small>
 {task.status==='Done'?<small>Required review complete.</small>:locked?<Blocked prerequisite={prerequisite}/>:next&&<div className="study-card"><small>{deck.length-deck.filter(c=>!task.reviewedCards?.includes(c.id)).length} / {deck.length} reviewed</small><p>{next.question}</p>{shown===next.id?<><p>{next.answer}</p><button className="btn smallbtn primary" onClick={()=>{onReview(task.id,next.id);show(null);}}>Mark card reviewed</button></>:<button className="btn smallbtn" onClick={()=>show(next.id)}>Reveal answer</button>}</div>}</>;
}
function Practice({task,row,onPractice,locked,prerequisite}){
 const [editing,edit]=useState(false),[attempts,A]=useState(row?.attempted??''),[correct,C]=useState(row?.correct??'');
 const url=providers[task.source]||(task.source?.startsWith('AAMC')?providers.AAMC:null);
 return <><small>{task.source} · {task.questions??'—'} planned questions{byCat[task.cat]?` · ${task.cat} ${byCat[task.cat].label}`:''}</small>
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
 return <div className="overlay" onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section className="dialog panel" role="dialog" aria-modal="true" aria-labelledby="catch-up-title"><div className="panel-head"><HelpHeading id="catch-up-title" title="Plan catch-up">Move unfinished learning, cards, practice, or review to an off day or across study days.</HelpHeading></div><div className="dialog-body">
 <p>Nothing moves until you confirm.</p>
 <fieldset className="catch-options"><legend>Catch-up options</legend><label><input type="radio" name="catchup" checked={choice==='off'} disabled={!dates.off.length} onChange={()=>{choose('off');off(dates.off[0]);}}/> Use a scheduled day off{!dates.off.length&&' (none in the next seven days)'}</label>{choice==='off'&&<label>Catch-up day <select value={offDay} onChange={e=>off(e.target.value)}>{dates.off.map(d=><option key={d} value={d}>{pretty(d,{weekday:'long',month:'short',day:'numeric'})}</option>)}</select></label>}
 <label><input type="radio" name="catchup" checked={choice==='spread'} disabled={dates.study.length<2} onChange={()=>choose('spread')}/> Spread it over my next study days{dates.study.length<2&&' (not enough study days this week)'}</label></fieldset>
 {moves.length>0&&<><h3>New schedule</h3>{proposal.days.map(d=><div className="change" key={d.date}><strong>{pretty(d.date)}</strong><span>{mins(d.extra)} moved here</span><small>{mins(d.total)} unfinished total</small></div>)}{proposal.weeks.filter(w=>w.minutes>w.budget).map(w=><p key={w.week} className="error">Week of {pretty(w.week)}: {mins(w.minutes-w.budget)} over your study budget.</p>)}<details><summary>See all {moves.length} proposed moves</summary>{moves.map(m=><div className="change" key={m.id}><span>{m.title}</span><small>{pretty(m.from)} → {pretty(m.date)}</small></div>)}</details></>}
 </div><div className="dialog-actions"><button className="btn" onClick={onClose}>Keep my schedule</button><button className="btn primary" disabled={!moves.length} onClick={()=>onApply(proposal)}>Confirm catch-up plan</button></div></section></div>;
}
