import React,{useState} from 'react';
import {CalendarDays,ClipboardList,FileBarChart,Grid2X2,ListChecks,ScanText,Target} from 'lucide-react';
import {HelpHeading} from './help.jsx';
import {Cell,Ledger,Pill} from './sheets.jsx';
import {byCat,resourceUnits,scheduledTasks,iso,addDays,date,pretty,scoreOK,id} from './model.js';
import {lockedInWorkbook} from './study.js';
import topics from './workbook-topics.json';
import {examSlots,weekSlots,sectionNames,reviews,levels,mistakeTypes,plannerTypes,has,partialSum,delta,examTier,percentTone,examCategoryIds,examAreas,practiceCell,mistakePairs,dayCompleted,boardType,examSlotLinks} from './bremm.js';

export const originalSheets=[['matrix','Exam & Practice Problem Tracker',Grid2X2],['diagnostics','Diagnostic Exams',Target],['areas','M-C-C By Exam',FileBarChart],['topics','M-C-C Tracker',ListChecks],...reviews.map(k=>[k,k,ScanText]),['board','Study Planner',CalendarDays]];
export const helperSheet=['mistakeTypes','MistakeTypes',ClipboardList];
export const workbookKeys=[...originalSheets,helperSheet].map(([key])=>key);
export const sheetDetails={matrix:'Compare category performance across exams and six weeks of AAMC sets. Enter question counts and percentages side by side. Weeks start on your plan start date. Leave the two cells empty to use the matching AAMC log, or enter both to override it.',diagnostics:'Compare your pre-course and post-course scaled scores and percentages. Save a full pre-course result to use it as Exam 0. All four scaled scores are required to unlock the planner.',areas:'Category results spill into Mastery (≥80%), Competency (>50% and <80%), and Challenge (≤50%). Add a note beside any result. Enter percentages on the Exam & Practice Problem Tracker first. Notes follow the category if its tier changes.',topics:'Use the 168 original subtopics to record what needs review and what you’ve done about it.',board:'Check the generated plan in a Sunday-first sheet. Add personal items and keep a separate weekly to-do list. Open a day in the calendar for required cards and practice. Manual items and weekly to-dos stay on this sheet.',mistakeTypes:'Read-only workbook helper. The section pairs and combined list update when you edit a mistake sheet.'};
const col=(key,label,type='text',options=undefined,width=140)=>({key,label,type,options,width});
const result=(value,suffix='')=>has(value)?`${value}${suffix}`:'—';
const line=(className,content)=><span className={className}>{content}</span>;
function Num({label,value,onChange,min=0,max=100,step='0.01',tone=''}){
 const [draft,D]=useState(null);
 return <input aria-label={label} type="number" className={`cell numeric pct-${tone}`} min={min} max={max} step={step} value={draft??value??''} onChange={e=>{const v=e.target.value;D(v);if(v===''||(Number(v)>=min&&Number(v)<=max&&(step!==1||Number.isInteger(Number(v)))))onChange(v);}} onBlur={()=>D(null)}/>;
}
function Grid({name,groups,children}){return <div className="ledger-scroll bremm-scroll"><table aria-label={name} className="ledger bremm-grid"><thead><tr><th scope="col" className="stub">{groups[0]}</th>{groups.slice(1).map(([label,span])=><th key={label} scope={span>1?'colgroup':'col'} colSpan={span} className="group-start">{label}</th>)}</tr></thead><tbody>{children}</tbody></table></div>}
function Matrix({state,b,set,updateExam}){
 const [view,V]=useState('All columns');const links=examSlotLinks(state.tasks,b.links);const cols=view==='AAMC weeks'?weekSlots:view==='Exams'?examSlots:[...examSlots,...weekSlots]; const exams=cols.filter(s=>examSlots.includes(s));
 const local=(field,slot,row,key,v)=>set(old=>({...old,[field]:{...old[field],[slot]:{...old[field]?.[slot],[row]:{...old[field]?.[slot]?.[row],[key]:v===''?undefined:v}}},...(links[slot]&&examSlots.includes(slot)?{links:{...old.links,[slot]:links[slot].id}}:{})}));
 const score=(s,i)=>links[s]?state.logs.exams.find(r=>r.link===links[s].id)?.scores?.[i]:b.section?.[s]?.[i]?.score;
 return <><div className="bremm-tools"><label>Columns <select value={view} onChange={e=>V(e.target.value)}>{['All columns','Exams','AAMC weeks'].map(v=><option key={v}>{v}</option>)}</select></label></div>
 <Grid name="Exam and Practice Problem Tracker" groups={['Content Category',...cols.map(s=>[s,2])]}>
 <tr className="sheet-subhead"><th scope="row">Content Category</th>{cols.flatMap(s=>[<td className="group-start" key={s+'n'}>{s.endsWith(' 1')?'Total # of Qs':'# of Qs'}</td>,<td key={s+'p'}>% Correct</td>])}</tr>
 {examCategoryIds.map(k=><tr key={k}><th scope="row" title={byCat[k]?.label}>{k}</th>{cols.flatMap(s=>{const r=practiceCell(state,s,k);return [<td className="group-start" key={s+'n'}><Num label={`${s} ${k} questions`} value={r.count} min={0} max={99999} step={1} onChange={v=>local('matrix',s,k,'count',v)}/></td>,<td key={s+'p'}><Num label={`${s} ${k} % correct`} value={r.pct} tone={percentTone(r.pct)} onChange={v=>local('matrix',s,k,'pct',v)}/></td>];})}</tr>)}
 {!!exams.length&&<><tr className="sheet-subhead"><th scope="row">Section Scores</th>{exams.flatMap(s=>[<td className="group-start" key={s+'score'}>Scaled Score</td>,<td key={s+'pct'}>% Correct</td>])}<td colSpan={2*(cols.length-exams.length)||undefined} hidden={cols.length===exams.length}/></tr>
 {sectionNames.map((name,i)=><tr key={name}><th scope="row">{name}</th>{exams.flatMap(s=>{const p=b.section?.[s]?.[i]?.pct;return [<td key={s+'scaled'} className="group-start"><Num label={`${s} ${name} scaled score`} min={118} max={132} step={1} value={score(s,i)} onChange={v=>{local('section',s,i,'score',v);if(links[s])updateExam(links[s],'scores',v,i);}}/></td>,<td key={s+'pct'}><Num label={`${s} ${name} % correct`} value={p} tone={percentTone(p)} onChange={v=>local('section',s,i,'pct',v)}/></td>];})}</tr>)}
 <tr className="sheet-subhead"><th scope="row">Total Scaled Score</th>{exams.map(s=><td className="group-start" colSpan="2" key={s}><strong>{result(partialSum(sectionNames.map((_,i)=>score(s,i))))}</strong></td>)}</tr>
 <tr><th scope="row">Notes</th>{exams.map(s=><td className="group-start" colSpan="2" key={s}><input className="cell" aria-label={`${s} notes`} value={links[s]?(state.logs.exams.find(r=>r.link===links[s].id)?.notes??''):(b.section?.[s]?.notes?.text??'')} onChange={e=>{local('section',s,'notes','text',e.target.value);if(links[s])updateExam(links[s],'notes',e.target.value);}}/></td>)}</tr></>}
 </Grid></>;
}
function Diagnostics({state,b,set,saveDiagnostic}){
 const diag=b.diagnostic??{}, baseline=state.config.diagnostic.scores;
 const names=['Pre-Course AAMC Practice Exam','Post-Course AAMC Practice Exam','Change'];
 const scores=sectionNames.map((_,i)=>diag.pre?.[i]?.score??baseline[i]), post=sectionNames.map((_,i)=>diag.post?.[i]?.score);
 const total=partialSum(scores),end=partialSum(post);
 const change=(s,i,k,v)=>set(o=>({...o,diagnostic:{...o.diagnostic,[s]:{...o.diagnostic?.[s],[i]:{...o.diagnostic?.[s]?.[i],[k]:v}}}}));
 return <><div className="bremm-tools"><button className="btn smallbtn primary" disabled={!scoreOK(scores)||scores.every((n,i)=>String(n)===String(baseline[i]))} onClick={()=>saveDiagnostic(scores)}>Use pre-course scores as Exam 0</button></div>
 <Grid name="Diagnostic Exams" groups={['Section Scores',...names.map(s=>[s,2])]}><tr className="sheet-subhead"><th scope="row"/>{names.flatMap(s=>[<td className="group-start" key={s+'s'}>Scaled Score</td>,<td key={s+'p'}>% Correct</td>])}</tr>
 {sectionNames.map((name,i)=>{const pre=diag.pre?.[i]?.pct,after=diag.post?.[i]?.pct;return <tr key={name}><th scope="row">{name}</th>{['pre','post'].flatMap((s,j)=>[<td className="group-start" key={s+'s'}><Num label={`${names[j]} ${name} scaled score`} min={118} max={132} step={1} value={j?post[i]:scores[i]} onChange={v=>change(s,i,'score',v)}/></td>,<td key={s+'p'}><Num label={`${names[j]} ${name} % correct`} value={j?after:pre} tone={percentTone(j?after:pre)} onChange={v=>change(s,i,'pct',v)}/></td>])}<td className="group-start">{result(delta(scores[i],post[i]))}</td><td className={`pct-${percentTone(delta(pre,after))}`}>{result(delta(pre,after),' pp')}</td></tr>;})}
 <tr className="sheet-subhead"><th scope="row">Total Scaled Score</th><td className="group-start" colSpan="2">{result(total)}</td><td className="group-start" colSpan="2">{result(end)}</td><td className="group-start" colSpan="2">{result(delta(total,end))}</td></tr></Grid>
 <figure className="diagnostic-chart"><figcaption>Pre-course and post-course scaled scores <small>Scale: 0–132 · <span className="chart-pre">Pre-course</span> / <span className="chart-post">Post-course</span></small></figcaption>{sectionNames.map((s,i)=><div key={s} className="diagnostic-bar"><span>{s}</span>{[[scores[i],'pre'],[post[i],'post']].map(([n,k])=><div className={`bar-track ${k}`} key={k}><span title={`${s} ${k}: ${result(n)}`} style={{width:`${has(n)?Number(n)/132*100:0}%`}}/>{result(n)}</div>)}</div>)}</figure></>;
}
function Areas({b,set}){
 const [n,N]=useState('All exams'); const slots=examSlots.filter(s=>s!=='Unscored'&&(n==='All exams'||s===n));
 const cells=slots.flatMap(slot=>levels.map(level=>({slot,level,areas:examAreas(b.matrix,slot,level)}))); const count=Math.max(1,...cells.map(c=>c.areas.length));
 return <><div className="bremm-tools"><label>Exam <select value={n} onChange={e=>N(e.target.value)}>{['All exams',...examSlots.filter(s=>s!=='Unscored')].map(x=><option key={x}>{x}</option>)}</select></label></div><Grid name="M-C-C By Exam" groups={['',...slots.map(s=>[s,6])]}><tr className="sheet-subhead"><th scope="row">#</th>{cells.flatMap(({slot,level})=>[<td className="group-start" key={`${slot}-${level}`}>{level} Areas</td>,<td key={`${slot}-${level}-notes`}>Notes</td>])}</tr>{Array.from({length:count},(_,i)=><tr key={i}><th scope="row">{i+1}</th>{cells.flatMap(({slot,level,areas})=>{const cat=areas[i],key=`${slot}-${level}`;return [<td className="group-start" key={key}>{cat??'—'}</td>,<td key={key+'notes'}>{cat&&<input className="cell" aria-label={`${slot} ${cat} notes`} value={b.areaNotes?.[slot]?.[cat]??''} onChange={e=>{const v=e.target.value;set(x=>({...x,areaNotes:{...x.areaNotes,[slot]:{...x.areaNotes?.[slot],[cat]:v}}}));}}/>}</td>];})}</tr>)}</Grid></>;
}
const topicCols=[col('cat','Content Category','text',null,85),col('topic','Subtopic','text',null,250),col('where','Where to find','text',null,210),col('level','M-C-C','select',levels,125),col('actions','Reviewed +Notes + Anki','text',null,260)];
function Topics({b,state,set}){
 const [q,Q]=useState(''),[level,L]=useState(''),[cat,C]=useState('');const resources=resourceUnits(state.config);
 const rows=topics.map(([cat,topic],i)=>({id:i,cat,topic,...b.topic?.[i]})).filter(r=>(!level||r.level===level)&&(!cat||r.cat===cat)&&`${r.cat} ${r.topic}`.toLowerCase().includes(q.trim().toLowerCase()));
 const edit=(idx,k,v)=>set(o=>({...o,topic:{...o.topic,[idx]:{...o.topic?.[idx],[k]:v}}}));
 return <><div className="bremm-tools"><input aria-label="Search subtopics" placeholder="Search subtopics…" value={q} onChange={e=>Q(e.target.value)}/><select aria-label="Filter content category" value={cat} onChange={e=>C(e.target.value)}><option value="">All categories</option>{examCategoryIds.filter(k=>byCat[k]).map(k=><option key={k}>{k}</option>)}</select><select aria-label="Filter M-C-C" value={level} onChange={e=>L(e.target.value)}><option value="">All M-C-C levels</option>{levels.map(k=><option key={k}>{k}</option>)}</select><small>{rows.length} of {topics.length} subtopics</small></div><Ledger cols={topicCols} rows={rows} label="M-C-C Tracker" render={(c,r,i)=>{
 if(c.key==='cat'||c.key==='topic')return <div className="padded">{r[c.key]}</div>;
 if(c.key==='where'){const unit=resources.find(x=>x.cat===r.cat);return <div className="topic-source"><Cell col={c} row={r} index={i} onChange={v=>edit(r.id,'where',v)}/>{unit&&(unit.url?<a href={unit.url} target="_blank" rel="noreferrer">{unit.source} · {unit.location}</a>:<small>{unit.source} · {unit.location}</small>)}</div>;}
 if(c.key==='actions')return <div className="topic-actions">{[['review','Reviewed content'],['notes','Made notes'],['anki','Added to Anki'],['uw','Did UWorld problems']].map(([k,label])=><label key={k}><input type="checkbox" checked={!!r[k]} onChange={e=>edit(r.id,k,e.target.checked)}/>{label}</label>)}<input className="cell" aria-label={`${r.topic} review notes`} placeholder="Review notes…" value={r.reviewNotes??''} onChange={e=>edit(r.id,'reviewNotes',e.target.value)}/></div>;
 return <Cell col={c} row={r} index={i} onChange={v=>edit(r.id,c.key,v)}/>;
 }}/></>;
}
const reasons=['PC','PMI','PIE','QM','QE','SM'];
const opts={ChemPhys:['1A','1B','1C','1D','4A','4B','4C','4D','4E','5A','5B','5C','5D','5E'],CARS:['1A','1B','1C','1D','4A','4B','4C','4D','5A','5B','5C','5D','5E'],BioBiochem:examCategoryIds.filter(k=>/^[1-3][A-D]$/.test(k)),PsychSoc:examCategoryIds.filter(k=>/^(?:[6-9]|10)[A-C]$/.test(k))};
function Mistakes({section,b,set}){
 const cars=section==='CARS';const codes=cars?reasons.slice(1):reasons;const rows=(b.mistakes??[]).filter(x=>x.section===section);
 const cols=[col('question','Question # / Type'),col('cat','Content Category','select',opts[section],95),cars?col('passage','Passage Type'):col('subject','Subject'),...(cars?[col('questionType','Question Type')]:[]),col('difficulty','Difficulty Level','text',null,100),col('mistake','Mistake Type','select',codes,90),col('fix','Correct Steps','text',null,190),...(!cars?[col('studyPlan','Study Plan (optional)','text',null,180)]:[]),col('lesson',section==='ChemPhys'?'Lessons Learned (optional)':'Lessons Learned','text',null,180),col('time','Time','text',null,85)];
 const add=()=>set(o=>({...o,mistakes:[...(o.mistakes??[]),{id:id(),section}]}));
 return <><div className="bremm-tools mistake-tools"><button className="btn primary smallbtn" onClick={add}>Add mistake</button><HelpHeading as="span" title="Mistake codes">{codes.map(c=><span className="mistake-code" key={c}>{c} — {mistakeTypes[c]}</span>)}</HelpHeading></div><Ledger label={`${section} mistakes`} cols={cols} rows={rows} remove={rid=>set(o=>({...o,mistakes:o.mistakes.filter(x=>x.id!==rid)}))} render={(c,r,i)=>{const change=v=>set(o=>({...o,mistakes:o.mistakes.map(x=>x.id===r.id?{...x,[c.key]:v}:x)}));return c.key==='mistake'?<div className={`mistake-cell ${r.mistake?'mistake-set':''}`}><Cell col={c} row={r} index={i} onChange={change}/></div>:<Cell col={c} row={r} index={i} onChange={change}/>;}}/></>;
}
function MistakeHelper({b}){
 const data=reviews.map(s=>mistakePairs(b.mistakes??[],s)),all=data.flat();const groups=[...sectionNames,...sectionNames.map(n=>`${n} · normalized`),'Combined'];
 return <Grid name="MistakeTypes" groups={['#',...groups.map(k=>[k,2])]}><tr className="sheet-subhead"><th scope="row"/>{groups.flatMap(g=>[<td key={g+'cat'} className="group-start">Content Category</td>,<td key={g+'m'}>Mistake Type</td>])}</tr>{Array.from({length:Math.max(1,all.length)},(_,i)=><tr key={i}><th scope="row">{i+1}</th>{[...data.map(r=>r[i]),...data.map(r=>r[i]?.map(v=>v||'--')),all[i]?.map(v=>v||'--')].flatMap((pair,j)=>[<td className="group-start" key={j+'cat'}>{pair?.[0]}</td>,<td key={j+'m'}>{pair?.[1]}</td>])}</tr>)}</Grid>;
}
const sunday=d=>addDays(d,-date(d).getDay());
function Board({b,state,set,onTask,onOpenDay}){
 const [week,W]=useState(()=>sunday(iso()));const days=Array.from({length:7},(_,i)=>addDays(week,i));
 const weekTodos=b.todos?.[week]??{};const edit=(slot,k,v)=>set(o=>({...o,todos:{...o.todos,[week]:{...o.todos?.[week],[slot]:{...o.todos?.[week]?.[slot],[k]:v}}}}));
 const schedule=scheduledTasks(state.config,state.tasks);
 const rows=days.map(d=>[...schedule.filter(t=>t.date===d&&!t.carriedTo),...Object.entries(b.board?.[d]??{}).map(([slot,v])=>({...v,manualBoard:true,slot:Number(slot),id:`${d}:${slot}`}))]);
 const manual=(d,slot,k,v)=>set(o=>({...o,board:{...o.board,[d]:{...o.board?.[d],[slot]:{...o.board?.[d]?.[slot],[k]:v}}}}));
 return <><div className="bremm-tools"><button className="btn smallbtn" onClick={()=>W(addDays(week,-7))}>Previous week</button><strong>{pretty(week)} – {pretty(addDays(week,6))}</strong><button className="btn smallbtn" onClick={()=>W(addDays(week,7))}>Next week</button><button className="btn smallbtn" onClick={()=>W(sunday(iso()))}>Today</button></div>
 <Grid name="Study Planner weekly grid" groups={['#',...days.map(d=>[pretty(d,{weekday:'long'}),2])]}><tr className="sheet-subhead"><th scope="row">Date</th>{days.flatMap((d,i)=>[<td className="group-start" key={d}><button className="linklike" onClick={()=>onOpenDay(d)}>{pretty(d)}</button></td>,<td key={d+'c'}>{dayCompleted(rows[i])&&<Pill tone="green">Completed</Pill>}</td>])}</tr>
 {Array.from({length:Math.max(5,...rows.map(rs=>rs.filter(t=>!t.manualBoard).length+Math.max(1,...rs.filter(t=>t.manualBoard).map(t=>t.slot+2))))},(_,j)=><tr key={j}><th scope="row">{j+1}</th>{days.flatMap((d,i)=>{const generated=rows[i].filter(t=>!t.manualBoard);const t=generated[j],slot=j-generated.length;const m=b.board?.[d]?.[slot]??{};const name=`${pretty(d,{weekday:'long'})} item ${j+1}`;return [<td key={d} className="group-start planner-slot">{t?<><small>{boardType[t.type]??t.type}</small><button className="linklike" onClick={()=>onOpenDay(d)}>{t.title}</button></>:<><select className="cell" aria-label={`${name} type`} value={m.type??''} onChange={e=>manual(d,slot,'type',e.target.value)}><option value="">—</option>{plannerTypes.map(k=><option key={k}>{k}</option>)}</select><input className="cell" aria-label={`${name} title`} placeholder="Add item" value={m.title??''} onChange={e=>manual(d,slot,'title',e.target.value)}/></>}</td>,<td key={d+'c'} className="planner-check"><input type="checkbox" aria-label={`${name} completed`} checked={(t??m).status==='Done'} disabled={t?(lockedInWorkbook(t)||t.type==='Diagnostic'||t.type==='Full-length'):!m.title} onChange={e=>t?onTask(t.id,'status',e.target.checked?'Done':'To do'):manual(d,slot,'status',e.target.checked?'Done':'To do')}/></td>];})}</tr>)}
 </Grid><div className="panel-head"><HelpHeading as="h3" title="Weekly To Do List">Capture work that doesn’t have a day yet.</HelpHeading></div><Ledger label="Weekly To Do List" cols={[col('type','Task type','select',plannerTypes,185),col('title','To do','text',null,300),col('done','Complete','check',null,75)]} rows={Array.from({length:Math.max(5,...Object.keys(weekTodos).map(k=>+k+2))},(_,i)=>({id:i,...weekTodos[i]}))} render={(c,r,i)=><Cell col={c} row={r} index={i} onChange={v=>edit(i,c.key,v)}/>}/></>;
}
export function WorkbookSheet({tab,state,set,...actions}){
 const b=state.bremm??{};
 const props={state,b,set,...actions};
 if(tab==='matrix')return <Matrix {...props}/>;
 if(tab==='diagnostics')return <Diagnostics {...props}/>;
 if(tab==='areas')return <Areas {...props}/>;
 if(tab==='topics')return <Topics {...props}/>;
 if(tab==='board')return <Board {...props}/>;
 if(tab==='mistakeTypes')return <MistakeHelper {...props}/>;
 return <Mistakes key={tab} {...props} section={tab}/>;
}
