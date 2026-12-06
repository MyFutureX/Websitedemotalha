import React,{useState} from 'react';
import {ArrowLeft,ArrowRight,CalendarDays,Check,ClipboardList,Layers3,Sparkles,Target,BookOpen,ExternalLink,LockKeyhole} from 'lucide-react';
import {initialConfig,iso,addDays,pretty,weekdays,sections,resources,validateSchedule,scoreOK,total,buildPlan,phaseInfo,sampleExam,categories,daysBetween,mins} from './model.js';

export function Onboarding({state,mode,onClose,onSave}){
 const editing=mode!=='new';const [cfg,set]=useState(()=>editing?structuredClone(state.config):initialConfig());const [step,S]=useState(mode==='diagnostic'?2:0);const [error,E]=useState('');
 const setCfg=(key,value)=>{set(c=>({...c,[key]:value}));E('')}; const diag=(key,value)=>setCfg('diagnostic',{...cfg.diagnostic,[key]:value});
 const labels=['Schedule','Resources','Diagnostic','Review'];const hasScore=scoreOK(cfg.diagnostic.scores);const plan=step===3?buildPlan(cfg,editing?state.tasks:[],iso()):[];
 const learn=resources.filter(([k,,t])=>t==='Learn'&&cfg.resources[k]==='Owned');const first=plan.filter(t=>t.type!=='Diagnostic'&&t.date>=iso())[0]?.date;
 const next=()=>{
   if(step===0&&!validateSchedule(cfg)){E('Choose study days, 1–80 hours per week, a target of 472–528, and an exam date after your start date (within two years). Use YYYY-MM-DD for days off.');return;}
   if(step===2&&cfg.diagnostic.scores.some(x=>x!=='')&&(!hasScore||!cfg.diagnostic.date||cfg.diagnostic.date>iso()||!cfg.diagnostic.name.trim())){E('Enter a source, a diagnostic date no later than today, and all four scaled section scores (118–132), or clear the scores to start with the diagnostic only.');return;}
   if(step===3){if(!plan.length){E('No eligible study dates. Go back and adjust your study days or blackout dates.');return;}onSave(cfg,plan,editing);return;}
   S(step+1);E('');
 };
 return <div className="setup"><div className="setup-side">
   <span className="eyebrow light"><Sparkles size={15}/> THE MCAT STUDY WORKSPACE</span>
   <h2>Start with a plan.<br/>Build it one<br/>day at a time.</h2>
   <p>Set the pace for your MCAT, then keep your studying and your scores in one workbook.</p>
   <ol>{labels.map((l,i)=><li key={l} className={i===step?'active':''}><span>{i<step?<Check size={14}/>:String(i+1).padStart(2,'0')}</span>{l}</li>)}</ol>
   <div className="setup-note"><Target size={18}/> Goals are checkpoints, not score predictions.</div>
 </div><div className="setup-main">
   <div className="setup-top"><span className="eyebrow">STEP {step+1} OF 4</span><button className="btn text-btn" onClick={onClose}>Close setup</button></div>
   {step===0&&<><h1>Set your study rhythm</h1><p className="lead">Start with your test date, target score, and the time you can actually protect each week.</p>
    <label className="tickline"><input type="checkbox" checked={cfg.booked} onChange={e=>{const booked=e.target.checked;set(c=>({...c,booked,exam:booked?c.exam:addDays(c.start,112)}));}}/> My MCAT date is booked</label>
    <div className="fields"><label>Start date<input type="date" value={cfg.start} onChange={e=>{const start=e.target.value;set(c=>({...c,start,exam:!c.booked&&start?addDays(start,112):c.exam}));}}/></label><label>{cfg.booked?'MCAT test date':'Suggested test date'}<input type="date" value={cfg.exam} onChange={e=>setCfg('exam',e.target.value)}/></label><label>Target score<input type="number" min="472" max="528" value={cfg.target} onChange={e=>setCfg('target',e.target.value)}/></label><label>Hours per week<input type="number" min="1" max="80" value={cfg.hours} onChange={e=>setCfg('hours',e.target.value)}/></label></div>
    <label className="field-title">Study days</label><div className="day-picks">{weekdays.map((d,i)=><button key={d} className={cfg.days.includes(i)?'chosen':''} aria-pressed={cfg.days.includes(i)} onClick={()=>setCfg('days',cfg.days.includes(i)?cfg.days.filter(x=>x!==i):[...cfg.days,i])}>{d}</button>)}</div>
    <label className="blocklabel">Additional days off <small>Optional · YYYY-MM-DD, separated by commas</small><input placeholder="2027-02-15, 2027-02-16" value={cfg.blackouts} onChange={e=>setCfg('blackouts',e.target.value)}/></label>
   </>}
   {step===1&&<><h1>Choose your resources</h1><p className="lead">We’ll schedule what you own. A second content resource is optional reinforcement, not another required assignment.</p>
   <div className="resource-list">{resources.map(([k,cap,kind])=><div className="resource" key={k}><span className="resource-icon">{kind==='Learn'?<BookOpen size={16}/>:<Layers3 size={16}/>}</span><div><strong>{k==='Khan'?'Khan Academy':k}</strong><small>{cap}</small></div><select aria-label={`${k} ownership`} value={cfg.resources[k]||''} onChange={e=>setCfg('resources',{...cfg.resources,[k]:e.target.value})}><option value="">Not using</option><option>Owned</option><option>Considering</option></select></div>)}</div>
   <div className="fields">{learn.length>1&&<label>Primary content resource<select value={cfg.primary||learn[0][0]} onChange={e=>setCfg('primary',e.target.value)}>{learn.map(([k])=><option key={k}>{k}</option>)}</select></label>}<label>Anki experience<select value={cfg.anki} onChange={e=>setCfg('anki',e.target.value)}><option value="None">New to flashcards</option><option value="Some">Used occasionally</option><option value="Daily">Daily user</option></select></label><label>Other resource <small>Saved as a note</small><input value={cfg.other} onChange={e=>setCfg('other',e.target.value)} placeholder="e.g. a local prep course"/></label></div>
   </>}
   {step===2&&<><h1>Log your starting point</h1><p className="lead">Exam 0 tells the planner where you need more practice. You can set up now and return when your scores are ready.</p>
   <div className="callout"><ClipboardList size={20}/><div><strong>Recommended: AAMC Sample Test</strong><p>The free unscored test reports raw results. You can use an unofficial scaled estimate here, or enter scores from another full-length.</p><a href="https://students-residents.aamc.org/prepare-mcat-exam/official-mcat-prep-products" target="_blank" rel="noreferrer">Open AAMC prep options <ExternalLink size={13}/></a></div></div>
   <div className="fields"><label>Diagnostic source<input value={cfg.diagnostic.name} onChange={e=>diag('name',e.target.value)}/></label><label>Date taken<input type="date" max={iso()} value={cfg.diagnostic.date} onChange={e=>diag('date',e.target.value)}/></label></div>
   <div className="fields four">{sections.map((s,i)=><label key={s}>{s}<input type="number" min="118" max="132" placeholder="118–132" value={cfg.diagnostic.scores[i]} onChange={e=>diag('scores',cfg.diagnostic.scores.map((x,j)=>i===j?e.target.value:x))}/></label>)}</div>
   <p className="diagnostic-total">{hasScore?`Exam 0 total: ${total(cfg.diagnostic.scores)} / 528`:'No score yet? Leave all four scores blank to schedule Exam 0 first.'}</p>
   <label className="blocklabel">Hard topics <small>Optional · choose an AAMC category to prioritize</small><select value="" onChange={e=>diag('topics',[...new Set([...cfg.diagnostic.topics,e.target.value])])}><option value="">Add a category…</option>{categories.map(c=><option key={c.id} value={c.id}>{c.id} · {c.label}</option>)}</select></label>
   <div className="chips">{cfg.diagnostic.topics.map(t=><button key={t} className="pill lavender" onClick={()=>diag('topics',cfg.diagnostic.topics.filter(x=>x!==t))}>{t} ×</button>)}</div>
   </>}
   {step===3&&<><h1>{hasScore?'Review your plan':'Start with Exam 0'}</h1><p className="lead">{pretty(cfg.start)} → {pretty(cfg.exam)} · {cfg.hours} hours/week · Target {cfg.target}</p>
   {hasScore?<><div className="confirm-phases">{phaseInfo.map(([title,,m,p],i)=><div key={title}><span className={`pill ${m}`}>Phase 0{i+1}</span><strong>{title}</strong><small>{(daysBetween(cfg.start,cfg.exam)<56?[35,33,32][i]:p)}% of timeline</small></div>)}</div>{daysBetween(cfg.start,cfg.exam)<56&&<div className="callout">Short timeline: content review is compressed. Check that you have enough time for review and full-lengths.</div>}
   <div className="confirm-list"><strong>First scheduled study day{first?` · ${pretty(first)}`:''}</strong>{plan.filter(t=>t.date===first&&t.type!=='Diagnostic').map(t=><div key={t.id}><span>{t.title}</span><small>{mins(t.minutes)}</small></div>)}</div>
   <div className="confirm-list"><strong>Full-length checkpoints</strong>{plan.filter(t=>t.type==='Full-length').map((t,i,a)=><div key={t.id}><span>{pretty(t.date)} · {t.source}</span><small>{Math.round(total(cfg.diagnostic.scores)+(cfg.target-total(cfg.diagnostic.scores))*(i+1)/(a.length+1))} goal</small></div>)}{!plan.some(t=>t.type==='Full-length')&&<p>No full-length fits your current dates and hours. Reserve at least 7½ hours in an eligible week.</p>}</div></>:<div className="callout"><LockKeyhole size={20}/><div><strong>Your full plan stays locked</strong><p>Only Exam 0 and a short starter flashcard session will appear. Add four scaled section scores to unlock the calendar.</p></div></div>}
   </>}
   {error&&<p role="alert" className="error">{error}</p>}
   <div className="setup-actions"><button className="btn" onClick={()=>step?S(step-1):onClose()}><ArrowLeft size={16}/> {step?'Back':'Cancel'}</button><button className="btn primary" onClick={next}>{step===3?(hasScore?'Generate plan':'Save diagnostic starter'):'Continue'} <ArrowRight size={16}/></button></div>
 </div></div>;
}
