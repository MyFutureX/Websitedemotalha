import React,{useState} from 'react';
import {ArrowLeft,ArrowRight,Check,ClipboardList,ExternalLink,LockKeyhole} from 'lucide-react';
import {initialConfig,iso,addDays,pretty,weekdays,sections,sourceOptions,sourcesForEdit,scheduledTasks,date,validateSchedule,scoreOK,total,buildPlan,phaseInfo,sampleExam,categories,daysBetween,mins} from './model.js';

import {ToolMark} from './tool-mark.jsx';
import {toolFor} from './tools.js';
import {HelpHeading} from './help.jsx';

export function ManagePlan({state,mode,onMode,onSave,onCalendar,onRebalance}){
 const editing=mode!=='new';const [cfg,set]=useState(()=>{const config=editing?structuredClone(state.config):initialConfig();return {...config,selectedSources:sourcesForEdit(config)};});const [step,S]=useState(mode==='diagnostic'?2:0);const [error,E]=useState('');
 const setCfg=(key,value)=>{set(c=>({...c,[key]:value}));E('')}; const diag=(key,value)=>setCfg('diagnostic',{...cfg.diagnostic,[key]:value});
 const labels=['Schedule','Content sources','Exam 0','Review'];const hasScore=scoreOK(cfg.diagnostic.scores);
 const scheduleError=()=>{
   if(!validateSchedule(cfg))return 'Choose study days, 1–80 hours per week, a target of 472–528, and an exam date after your start date (within two years). Use YYYY-MM-DD for days off.';
   const blackouts=new Set(cfg.blackouts.split(/[,\s]+/));
   if(!Array.from({length:daysBetween(cfg.start,cfg.exam)},(_,i)=>addDays(cfg.start,i)).some(d=>cfg.days.includes(date(d).getDay())&&!blackouts.has(d)))return 'No eligible study dates. Adjust your study days or days off.';
   return '';
 };
 const diagnosticError=()=>cfg.diagnostic.scores.some(x=>x!=='')&&(!hasScore||!cfg.diagnostic.date||cfg.diagnostic.date>iso()||!cfg.diagnostic.name.trim())?'Enter a source, a diagnostic date no later than today, and all four scaled section scores (118–132), or clear the scores to start with the diagnostic only.':'';
 const jump=next=>{if(next===3){const invalid=scheduleError()||diagnosticError();if(invalid){S(scheduleError()?0:2);E(invalid);return;}}S(next);E('');};
 const plan=step===3?buildPlan(cfg,editing?state.tasks:[],iso()):[];
 const visible=step===3?scheduledTasks(cfg,plan):[];
 const first=visible.find(t=>t.type!=='Diagnostic'&&t.date>=iso())?.date;
 const learn=sourceOptions.filter(([key,,kind])=>kind==='Learn'&&cfg.selectedSources.includes(key));
 const primary=learn.some(([key])=>key===cfg.primary)?cfg.primary:cfg.selectedSources.find(key=>learn.some(([choice])=>choice===key));
 const toggle=key=>setCfg('selectedSources',cfg.selectedSources.includes(key)?cfg.selectedSources.filter(k=>k!==key):[...cfg.selectedSources,key]);
 const next=()=>{if(step===0&&scheduleError()){E(scheduleError());return;}if(step===3){onSave(cfg,plan,editing);return;}jump(step+1);};
 return <>
 <div className="titleline"><HelpHeading as="h1" title="Manage Plan">Update your schedule, content sources, and diagnostic here. Save from Review to update your calendar and daily checklist.</HelpHeading><div className="hero-actions"><button className="btn" onClick={onCalendar}>View calendar</button>{hasScore&&editing&&<button className="btn" onClick={onRebalance}>Weekly rebalance</button>}</div></div>
 <section className="setup panel"><nav className="manage-sections" aria-label="Plan settings sections">{labels.map((label,i)=><button type="button" key={label} className="nav" aria-current={step===i?'step':undefined} onClick={()=>jump(i)}>{label}</button>)}</nav><div className="setup-main">
   {step===0&&<><h2>Set your study rhythm</h2><p className="lead">Start with your test date, target score, and the time you can actually protect each week.</p>
    <label className="tickline"><input type="checkbox" checked={cfg.booked} onChange={e=>{const booked=e.target.checked;set(c=>({...c,booked,exam:booked?c.exam:addDays(c.start,112)}));}}/> My MCAT date is booked</label>
    <div className="fields"><label>Start date<input type="date" value={cfg.start} onChange={e=>{const start=e.target.value;set(c=>({...c,start,exam:!c.booked&&start?addDays(start,112):c.exam}));}}/></label><label>{cfg.booked?'MCAT test date':'Suggested test date'}<input type="date" value={cfg.exam} onChange={e=>setCfg('exam',e.target.value)}/></label><label>Target score<input type="number" min="472" max="528" value={cfg.target} onChange={e=>setCfg('target',e.target.value)}/></label><label>Hours per week<input type="number" min="1" max="80" value={cfg.hours} onChange={e=>setCfg('hours',e.target.value)}/></label></div>
    <label className="field-title">Study days</label><div className="day-picks">{weekdays.map((d,i)=><button key={d} className={cfg.days.includes(i)?'chosen':''} aria-pressed={cfg.days.includes(i)} onClick={()=>setCfg('days',cfg.days.includes(i)?cfg.days.filter(x=>x!==i):[...cfg.days,i])}>{d}</button>)}</div>
    <label className="blocklabel">Additional days off <small>Optional · YYYY-MM-DD, separated by commas</small><input placeholder="2027-02-15, 2027-02-16" value={cfg.blackouts} onChange={e=>setCfg('blackouts',e.target.value)}/></label>
   </>}
   {step===1&&<><HelpHeading title="Content sources">Only checked tools can supply scheduled study tasks. If you select more than one learning source, the primary one supplies assignments and the others appear as optional reinforcement.</HelpHeading><p className="lead">Choose the tools you want on your calendar and daily checklist.</p>
   <fieldset className="source-grid"><legend className="sr">Schedule these tools</legend>{sourceOptions.map(([key,description])=><label className="source-choice" key={key}>
    <ToolMark source={key}/><span className="source-copy"><strong>{toolFor('',key).name}{key==='MyFutureDoc'?' flashcards':''}</strong><small>{description}</small></span><input type="checkbox" checked={cfg.selectedSources.includes(key)} onChange={()=>toggle(key)}/>
   </label>)}</fieldset>
   <div className="fields">{learn.length>1&&<label>Primary content source<select value={primary} onChange={e=>setCfg('primary',e.target.value)}>{learn.map(([key])=><option key={key} value={key}>{toolFor('',key).name}</option>)}</select></label>}<label>Anki experience<select value={cfg.anki} onChange={e=>setCfg('anki',e.target.value)}><option value="None">New to flashcards</option><option value="Some">Used occasionally</option><option value="Daily">Daily user</option></select></label><label>Other resource <small>Saved as a note, not scheduled</small><input value={cfg.other} onChange={e=>setCfg('other',e.target.value)} placeholder="e.g. a local prep course"/></label></div>
   </>}
   {step===2&&<><h2>Log your starting point</h2><p className="lead">Exam 0 tells the planner where you need more practice. You can set up now and return when your scores are ready.</p>
   <div className="callout"><ClipboardList size={20}/><div><strong>Recommended: AAMC Sample Test</strong><p>The free unscored test reports raw results. You can use an unofficial scaled estimate here, or enter scores from another full-length.</p><a href="https://students-residents.aamc.org/prepare-mcat-exam/official-mcat-prep-products" target="_blank" rel="noreferrer">Open AAMC prep options <ExternalLink size={13}/></a></div></div>
   <div className="fields"><label>Diagnostic source<input value={cfg.diagnostic.name} onChange={e=>diag('name',e.target.value)}/></label><label>Date taken<input type="date" max={iso()} value={cfg.diagnostic.date} onChange={e=>diag('date',e.target.value)}/></label></div>
   <div className="fields four">{sections.map((s,i)=><label key={s}>{s}<input type="number" min="118" max="132" placeholder="118–132" value={cfg.diagnostic.scores[i]} onChange={e=>diag('scores',cfg.diagnostic.scores.map((x,j)=>i===j?e.target.value:x))}/></label>)}</div>
   <p className="diagnostic-total">{hasScore?`Exam 0 total: ${total(cfg.diagnostic.scores)} / 528`:'No score yet? Leave all four scores blank to schedule Exam 0 first.'}</p>
   <label className="blocklabel">Hard topics <small>Optional · choose an AAMC category to prioritize</small><select value="" onChange={e=>diag('topics',[...new Set([...cfg.diagnostic.topics,e.target.value])])}><option value="">Add a category…</option>{categories.map(c=><option key={c.id} value={c.id}>{c.id} · {c.label}</option>)}</select></label>
   <div className="chips">{cfg.diagnostic.topics.map(t=><button key={t} className="pill lavender" onClick={()=>diag('topics',cfg.diagnostic.topics.filter(x=>x!==t))}>{t} ×</button>)}</div>
   </>}
   {step===3&&<><h2>Review your plan</h2><p className="lead">{pretty(cfg.start)} → {pretty(cfg.exam)} · {cfg.hours} hours/week · Target {cfg.target}</p>
   {hasScore?<><div className="confirm-phases">{phaseInfo.map(([title,,m,p],i)=><div key={title}><span className={`pill ${m}`}>Phase 0{i+1}</span><strong>{title}</strong><small>{(daysBetween(cfg.start,cfg.exam)<56?[35,33,32][i]:p)}% of timeline</small></div>)}</div>{daysBetween(cfg.start,cfg.exam)<56&&<div className="callout">Short timeline: content review is compressed. Check that you have enough time for review and full-lengths.</div>}
   <div className="confirm-list"><strong>First scheduled study day{first?` · ${pretty(first)}`:''}</strong>{!first&&<p>No upcoming study tasks. Choose content sources to fill your schedule.</p>}{visible.filter(t=>t.date===first&&t.type!=='Diagnostic').map(t=><div key={t.id}><span>{t.title}</span><small>{mins(t.minutes)}</small></div>)}</div>
   <div className="confirm-list"><strong>Full-length checkpoints</strong>{visible.filter(t=>t.type==='Full-length'&&t.date>=iso()).map((t,i,a)=><div key={t.id}><span>{pretty(t.date)} · {t.source}</span><small>{Math.round(total(cfg.diagnostic.scores)+(cfg.target-total(cfg.diagnostic.scores))*(i+1)/(a.length+1))} goal</small></div>)}{!visible.some(t=>t.type==='Full-length'&&t.date>=iso())&&<p>No upcoming full-lengths. Check your exam sources and weekly hours.</p>}</div></>:<div className="callout"><LockKeyhole size={20}/><div><strong>Your full plan stays locked</strong><p>Exam 0 and any selected starter flashcards can appear now. Add four scaled section scores to unlock the full schedule.</p></div></div>}
   </>}
   {step===3&&<p className="manage-save-note">{editing?'Saving updates your schedule. Your workbook and completed work are kept.':'Starting fresh replaces the sample plan and workbook.'}</p>}
   {error&&<p role="alert" className="error">{error}</p>}
   <div className="setup-actions"><div>{step>0&&<button className="btn" onClick={()=>jump(step-1)}><ArrowLeft size={16}/> Back</button>}{step===0&&state.demo&&<button className="btn text-btn" onClick={()=>onMode(editing?'new':'edit')}>{editing?'Start fresh instead':'Return to sample plan'}</button>}</div><button className="btn primary" onClick={next}>{step===3?'Save plan':'Continue'} <ArrowRight size={16}/></button></div>
 </div></section></>;
}
