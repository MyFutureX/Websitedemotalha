import {isStudyStep,lockedInWorkbook} from './study.js';
import React from 'react';
import {Check,Plus,Trash2,ArrowUpRight,CalendarDays,BookOpen,Layers3,ClipboardList,Flag,Grid2X2,ScanText,ListX} from 'lucide-react';
import {historyNames,sections,categories,byCat,total,accuracy,pretty,readiness,milestoneStatus,statusList,skills,carsSkills,missReasons,categoryRows,milestones,iso,mins} from './model.js';

export const icons=[CalendarDays,BookOpen,Layers3,ClipboardList,Flag,Grid2X2,ScanText,ListX];
export const sheetCopy=[['Daily checklist','Check off the plan, record actual minutes, and carry forward what’s unfinished.'],['Content review','Record completed units and confidence. Tagged entries update the category grid.'],['Flashcards / Anki','Log new cards, reviews, retention, and mature cards by AAMC category.'],['Practice / UWorld','Track scored sets and review missed questions. Accuracy is weighted by questions attempted.'],['Full-lengths','Log scaled section scores. Compare each total to its milestone, not a prediction.'],['AAMC categories','31 categories across 10 foundational concepts. Aim for at least 70% practice accuracy per category.'],['CARS log','Track passage type and reasoning skill separately from the science outline.'],['Missed questions','Capture the category, skill, reason, and a concrete fix for each missed or guessed question.']];
export const tabKeys=['daily','content','cards','practice','exams','categories','cars','missed'];
export function Pill({children,tone='neutral'}){return <span className={`pill ${tone}`}>{children}</span>}
const widths={date:122,cat:235,source:138,notes:235,check:84,num:95,small:117};
const f=(key,label,type='text',options,width)=>({key,label,type,options,width});
const d=f('date','Date','date',null,widths.date),cat=f('cat','AAMC category','cat',null,widths.cat),src=f('source','Source','text',null,widths.source),notes=f('notes','Notes','text',null,widths.notes),m=f('mins','Minutes','number',[0,600],widths.num),review=f('reviewed','Reviewed','check',null,widths.check), acc=f('accuracy','Accuracy','accuracy',null,widths.num);
export const columns={
 content:[d,f('unit','Study unit','text',null,250),cat,src,m,f('confidence','Confidence','select',['1','2','3'],112),f('done','Done','check',null,75),notes],
 cards:[d,cat,f('new','New cards','number',[0,9999],100),f('reviews','Reviews','number',[0,9999],90),f('retention','Retention %','number',[0,100],112),f('mature','Mature','number',[0,9999],90),f('pool','Deck size','number',[0,9999],100),m],
 practice:[d,src,f('block','Block / ID','text',null,120),cat,f('attempted','Attempted','number',[0,9999],96),f('correct','Correct','number',[0,9999],85),acc,f('missedIds','Missed IDs','text',null,126),review,notes],
 cars:[d,src,f('passage','Passage type','select',['Humanities','Social sciences'],160),f('skill','CARS skill','select',carsSkills,215),f('attempted','Attempted','number',[0,9999],96),f('correct','Correct','number',[0,9999],85),acc,m,notes],
 missed:[d,src,f('question','Question ID','text',null,106),cat,f('skill','Skill','select',[...skills,...carsSkills],180),f('reason','Reason','select',missReasons,126),f('fix','Fix / next action','text',null,250),review]
};
export function Ledger({cols,rows,render,label='Workbook grid',remove,numbering=true,onKeyDown}){
 return <div className="ledger-scroll"><table className="ledger" aria-label={label} onKeyDown={onKeyDown??gridKeys}><colgroup>{numbering&&<col style={{width:43}}/>}{cols.map(c=><col key={c.key} style={{width:c.width}}/>)}{remove&&<col style={{width:40}}/>}</colgroup><thead><tr className="letters">{numbering&&<th aria-hidden="true">◩</th>}{cols.map((c,i)=><td key={c.key} aria-hidden="true">{String.fromCharCode(65+i)}</td>)}{remove&&<td aria-hidden="true"/>}</tr><tr>{numbering&&<th scope="col">#</th>}{cols.map(c=><th scope="col" data-tour-column={c.key} key={c.key}>{c.label}</th>)}{remove&&<th scope="col"><span className="sr">Delete</span></th>}</tr></thead><tbody>
 {rows.length?rows.map((r,i)=><tr key={r.id}>{numbering&&<th scope="row" className="row-num">{i+1}</th>}{cols.map(c=><td key={c.key}>{render(c,r,i)}</td>)}{remove&&<td className="del"><button className="icon-btn" aria-label={`Delete row ${i+1}`} onClick={()=>remove(r.id)}><Trash2 size={14}/></button></td>}</tr>):<tr><td colSpan={cols.length+Number(numbering)+Number(!!remove)} className="empty-cell">No rows to show.</td></tr>}
 </tbody></table></div>;
}
function gridKeys(e){if(!e.altKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;const cell=e.target.closest('td');if(!cell)return;const row=cell.parentElement;const sibling=e.key==='ArrowUp'?row.previousElementSibling:e.key==='ArrowDown'?row.nextElementSibling:null;const target=sibling?.cells[cell.cellIndex]||(e.key==='ArrowLeft'?cell.previousElementSibling:e.key==='ArrowRight'?cell.nextElementSibling:null);const el=target?.querySelector('input, select, button');if(el){e.preventDefault();el.focus();}}
export function Cell({col,row,onChange,index}){
 const {key,label,type,options}=col;const value=row[key]??'';const name=`${label} row ${index+1}`;
 if(type==='accuracy'){const a=accuracy(row);return <div className="padded"><Pill tone={readiness(a)[1]}>{a==null?'—':`${a}%`}</Pill></div>;}
 if(type==='check')return <div className="center"><input aria-label={name} type="checkbox" checked={!!value} onChange={e=>onChange(e.target.checked)}/></div>;
 if(type==='select'||type==='cat')return <select title={type==='cat'?byCat[value]?.label:''} className="cell" aria-label={name} value={value} onChange={e=>onChange(e.target.value)}><option value="">—</option>{type==='cat'?categories.map(c=><option key={c.id} value={c.id}>{c.id} · {c.label}</option>):options.map(v=><option key={v}>{v}</option>)}</select>;
 if(type==='number')return <input className="cell numeric" aria-label={name} type="number" min={options[0]} max={options[1]} value={value} onChange={e=>onChange(e.target.value)} onBlur={e=>{if(e.target.value!==''&&(e.target.valueAsNumber<options[0]||e.target.valueAsNumber>options[1]))onChange(Math.min(options[1],Math.max(options[0],Math.round(e.target.valueAsNumber))));}}/>;
 return <input className="cell" title={type==='text'?value:undefined} aria-label={name} type={type} value={value} onChange={e=>onChange(e.target.value)}/>;
}
const dailyCols=[f('date','Date','date',null,112),f('task','Study item','text',null,224),f('source','Resource / location','text',null,185),f('tag','Category','text',null,87),f('minutes','Plan','text',null,60),f('actual','Actual (m)','text',null,83),f('status','Status','text',null,111),f('log','Log','text',null,63)];
const typetone={'Content':'sage','Practice':'gold','Flashcards':'lavender','CARS':'blue','Full-length':'lavender','Diagnostic':'gold','Exam review':'sage'};
export function TaskLedger({rows,onUpdate,onLog}){
 return <Ledger cols={dailyCols} rows={rows} label="Daily checklist grid" render={(c,r,i)=>{
   if(c.key==='date')return <div className="padded datecell">{pretty(r.date,{weekday:'short',month:'short',day:'numeric'})}</div>;
   if(c.key==='task')return <div className="taskcell"><span className={`tiny-dot ${typetone[r.type]}`}/><div><strong>{r.title}</strong><small>{r.type}{r.newCards?` · ${r.newCards} new`:(r.questions?` · ${r.questions} questions`:'')}</small></div></div>;
   if(c.key==='source')return <div className="padded wrap">{r.url?<a href={r.url} target="_blank" rel="noreferrer">{r.source} · {r.location} <ArrowUpRight size={12}/></a>:<>{r.source}{r.location?` · ${r.location}`:''}</>}{r.optional?.length>0&&<details><summary>Optional reinforcement</summary>{r.optional.map(o=><small key={o.source}>{o.url?<a href={o.url} target="_blank" rel="noreferrer">{o.source} · {o.title}</a>:`${o.source} · ${o.location} ${o.title}`}</small>)}</details>}</div>;
   if(c.key==='tag')return <div className="padded">{r.cat?<Pill tone={typetone[r.type]}>{r.cat}</Pill>:r.type==='CARS'?<Pill tone="blue">CARS</Pill>:'—'}</div>;
   if(c.key==='minutes')return <div className="padded datecell">{mins(r.minutes)}</div>;
   if(c.key==='actual')return r.type==='Diagnostic'?<div className="padded">—</div>:<Cell col={f('actual','Actual minutes','number',[0,600])} row={r} index={i} onChange={v=>onUpdate(r.id,'actual',v)}/>;
   if(c.key==='status')return <div className="status-cell">{r.type==='Diagnostic'||lockedInWorkbook(r)?<Pill tone={r.status==='Done'?'green':'yellow'}>{r.status}</Pill>:<select aria-label={`Status row ${i+1}`} className={`pill status-select ${{Done:'green',Partial:'yellow',Skipped:'red'}[r.status]||'neutral'}`} value={r.status} onChange={e=>onUpdate(r.id,'status',e.target.value)}>{statusList.filter(s=>s!=='Skipped'||!isStudyStep(r)).map(s=><option key={s}>{s}</option>)}</select>}{r.carriedTo&&<small>Carried forward</small>}</div>;
   return <div className="center"><button className="icon-btn" title={lockedInWorkbook(r)?'Open calendar step':`Log ${r.type}`} aria-label={`${lockedInWorkbook(r)?'Open calendar step for':'Log'} ${r.type} row ${i+1}`} onClick={()=>onLog(r)}><ArrowUpRight size={16}/></button></div>;
 }}/>;
}
const categoryCols=[f('code','Category','text',null,75),f('label','Content area','text',null,216),f('section','Section','text',null,66),f('fc','Foundation','text',null,84),f('weight','FC weight','text',null,78),f('done','Units done','text',null,87),f('mastery','Card mastery','text',null,94),f('accuracy','Practice %','text',null,83),f('misses','Missed','text',null,64),f('status','Status','text',null,99)];
export function CategoryLedger({rows}){return <Ledger cols={categoryCols} rows={rows} label="AAMC category grid" render={(c,r)=>{
 const vals={code:<Pill tone="sage">{r.id}</Pill>,label:<strong>{r.label}</strong>,section:r.section,fc:`FC ${r.fc}`,weight:`${r.weight}%`,done:<span>{r.done} <span className="muted">/ {r.planned||'—'}</span></span>,mastery:r.mastery==null?(r.unlocked?'Unlocked':'—'):`${r.mastery}%`,accuracy:r.accuracy==null?'—':<Pill tone={r.status[1]}>{r.accuracy}%</Pill>,misses:r.misses,status:<Pill tone={r.status[1]}>{r.status[0]}</Pill>};return <div className="padded">{vals[c.key]}</div>;
}}/>}
const examCols=[d,f('label','Exam / source','text',null,212),...sections.map((s,i)=>f(`sec${i}`,s,'text',null,65)),f('total','Total','text',null,74),f('goal','Goal','text',null,70),f('status','Milestone','text',null,96),review,notes];
export function ExamLedger({state,rows,onScore,onLogField,onDiagnostic}){
 return <Ledger cols={examCols} rows={rows} label="Full-length exams grid" render={(c,r,i)=>{
 const k=c.key,ix=Number(k.at(-1)),exam0=r.id==='exam-0',test=r.id==='test';const [word,tone]=milestoneStatus(r.actual,r.goal);
 if(k==='date')return <div className="padded datecell">{pretty(r.date)}</div>;
 if(k==='label')return <div className="padded exam-title"><strong>{r.label}</strong><small>{r.source}</small></div>;
 if(k.startsWith('sec'))return exam0||test?<div className="padded numeric">{r.scores?.[ix]||'—'}{test?<small> / {r.sectionGoals[ix]}</small>:null}</div>:<div className="exam-input"><input className="cell numeric" type="number" min="118" max="132" aria-label={`${sections[ix]} row ${i+1}`} value={r.scores?.[ix]??''} onChange={e=>onScore(r,ix,e.target.value)} onBlur={e=>{if(e.target.value!==''&&(e.target.valueAsNumber<118||e.target.valueAsNumber>132))onScore(r,ix,'')}}/><small title="Section milestone">/ {r.sectionGoals[ix]}</small></div>;
 if(k==='status')return <div className="padded">{exam0?<button className="linklike" onClick={onDiagnostic}>Exam 0</button>:test?'—':<Pill tone={tone}>{word}</Pill>}</div>;
 if(k==='total'||k==='goal')return <div className="padded numeric"><strong>{(k==='total'?r.actual:r.goal)??'—'}</strong></div>;
 const log=state.logs.exams.find(x=>x.link===r.id);return test||exam0?<div className="padded">—</div>:<Cell col={c} row={log||{}} index={i} onChange={v=>onLogField(r,k,v)}/>;
 }}/>;
}
export function ExamChart({data}){
 if(!data.length)return <div className="graph-empty">Log Exam 0 to see your milestone line.</div>;
 const lo=Math.min(...data.flatMap(x=>[x.goal,x.actual??x.goal]));const hi=Math.max(...data.flatMap(x=>[x.goal,x.actual??x.goal]));const min=Math.max(472,Math.floor((lo-2)/5)*5),max=Math.min(528,Math.max(min+5,Math.ceil((hi+2)/5)*5));
 const X=i=>42+i*(536/(data.length-1||1));const Y=n=>139-(n-min)*118/(max-min);
 const goal=data.map((x,i)=>`${X(i)},${Y(x.goal)}`).join(' '), actual=data.flatMap((x,i)=>x.actual==null?[]:[`${X(i)},${Y(x.actual)}`]);
 return <svg className="chart" viewBox="0 0 605 176" role="img" aria-label="Actual full-length scores compared with milestone goals">{[0,1,2,3].map(j=>{const n=Math.round(min+j*(max-min)/3);return <g key={j}><line x1="42" x2="578" y1={Y(n)} y2={Y(n)} stroke="var(--line)"/><text x="8" y={Y(n)+4}>{n}</text></g>;})}<polyline fill="none" stroke="#8a570c" strokeWidth="2.5" strokeDasharray="5 5" points={goal}/><polyline fill="none" stroke="var(--action)" strokeWidth="2.7" points={actual.join(' ')}/>{data.map((x,i)=><g key={x.id}><circle cx={X(i)} cy={Y(x.goal)} r="4" fill="var(--paper)" stroke="#8a570c" strokeWidth="1.7"><title>{x.label}: goal {x.goal}</title></circle>{x.actual!=null&&<circle cx={X(i)} cy={Y(x.actual)} r="5" fill="var(--action)" stroke="#fff" strokeWidth="1.5"><title>{x.label}: actual {x.actual}</title></circle>}<text textAnchor={i===data.length-1?'end':i===0?'start':'middle'} x={X(i)} y="163">{x.label}</text></g>)}</svg>;
}
