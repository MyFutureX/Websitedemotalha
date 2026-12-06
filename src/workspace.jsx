import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,CalendarDays,CalendarRange,ChevronLeft,ChevronRight,Clock3,Grid2X2,LayoutList,Plus,Search,Settings2,Target,Check,CheckCircle2,ChartNoAxesCombined,SlidersHorizontal,X} from 'lucide-react';
import {WeekCalendar,MonthCalendar,CalendarLegend} from './calendar.jsx';
import {calendarRange,monthOf,shiftMonth} from './calendar.js';
import {ToolMark} from './tool-mark.jsx';
import {HelpHeading} from './help.jsx';
import {DayStudy,ScheduledTasks,CatchUpDialog} from './study.jsx';
import {isStudyStep,missedStudy,prepareStudy,recordCard,recordPractice,studyGroups,lockedInWorkbook} from './study.js';
import {WorkbookSheet,originalSheets,workbookKeys,helperSheet,sheetDetails} from './bremm.jsx';
import {ManagePlan} from './manage-plan.jsx';
import {TrackerTutorial} from './tracker-tutorial.jsx';
import {TaskLedger,CategoryLedger,ExamLedger,ExamChart,Ledger,Cell,Pill,columns,sheetCopy,icons,tabKeys} from './sheets.jsx';
import {iso,addDays,weekOf,pretty,daysBetween,mins,total,buildPlan,phaseAt,phaseInfo,emptyLogs,demo,categoryRows,milestones,weekStats,suggestRebalance,paceState,id,avg,sum,accuracy,sections,sorted,scoreOK,scheduledTasks,sourceSelected} from './model.js';

const storageKey='myfuturedoc-workbook-v1';
function load(){try{const d=JSON.parse(localStorage.getItem(storageKey));if(d?.config&&Array.isArray(d?.tasks)&&d?.logs)return {...d,bremm:d.bremm??(d.demo?demo().bremm:{}),tasks:prepareStudy(d.tasks,d.config)};}catch{}const d=demo();return {...d,tasks:prepareStudy(d.tasks,d.config)};}
const fmtWeek=w=>`${pretty(w)} – ${pretty(addDays(w,6))}`;
const viewNames={plan:'Study plan',month:'Calendar',tracker:'Tracker',progress:'Score milestones',manage:'Manage Plan'};
const match=(r,q)=>Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase());
const blank=(ex={})=>({id:id(),date:iso(),...ex});
const event=(s,key,info={})=>[...(s.events??[]).slice(-99),{type:key,time:new Date().toISOString(),...info}];
const mapType={'Content':'content','Flashcards':'cards','Practice':'practice','CARS':'cars','Exam review':'missed','Full-length':'exams'};
export default function StudyWorkspace(){
 const [{compareMode,initialSheet}]=useState(()=>{
   const params=new URLSearchParams(window.location.search);
   const sheet=params.get('sheet');
   return {compareMode:params.has('compare'),initialSheet:workbookKeys.includes(sheet)?sheet:'matrix'};
 });
 const [state,S]=useState(load),[view,V]=useState(compareMode?'tracker':'plan'),[tab,T]=useState(initialSheet),[week,W]=useState(weekOf(iso())),[selected,D]=useState(iso()),[calendar,C]=useState('week'),[setup,U]=useState(null),[q,Q]=useState(''),[filter,F]=useState('All'),[modal,M]=useState(null),[toast,N]=useState(null),[storeError,SE]=useState(false);
 const [month,setMonth]=useState(()=>monthOf(iso()));
 const trackerPanel=useRef(null);
 const dayDetails=useRef(null);
 const dayTitle=useRef(null);
 const monthPanel=useRef(null);
 const restoreDateFocus=useRef(false);
 const [pickedDate,setPickedDate]=useState(null);
 const now=iso();const cfg=state.config;const scheduled=useMemo(()=>scheduledTasks(cfg,state.tasks),[cfg,state.tasks]);const missed=useMemo(()=>missedStudy(scheduled,now),[scheduled,now]);const baseline=total(cfg.diagnostic.scores);const ready=baseline!=null;const daysLeft=daysBetween(now,cfg.exam);const pace=useMemo(()=>paceState(state),[state]);
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));SE(false);}catch{SE(true);}},[state]);
 useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>N(null),6500);return()=>clearTimeout(timer);},[toast]);
 useEffect(()=>{const close=e=>{if(e.key==='Escape'){if(modal)M(null);}};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close);},[modal]);
 useEffect(()=>{
  if(view==='day')dayTitle.current?.focus({preventScroll:true});
  if(view==='month'&&restoreDateFocus.current){
   restoreDateFocus.current=false;
   monthPanel.current?.querySelector(`[data-calendar-date="${pickedDate}"]`)?.focus();
  }
 },[view,pickedDate]);
 const go=(v,t='matrix')=>{V(v);if(v!=='manage')U(null);if(v==='tracker'){T(t);Q('');F('All');}window.scrollTo(0,0);};
 const openManage=(mode='edit')=>{go('manage');U(mode);};
 const goWeek=(w)=>{W(w);const d=now>=w&&now<=addDays(w,6)?now:w;D(d);};
 const changeTab=t=>{T(t);Q('');F('All');};
 const notify=(text,undo)=>N({text,undo});
 const stats=weekStats(scheduled,week);const p=phaseAt(cfg,now<cfg.start?cfg.start:now);
 const ms=useMemo(()=>milestones(state),[state]);const scored=ms.filter(m=>m.actual!=null);const latest=scored.at(-1);
 const cardsWeek=state.logs.cards.filter(r=>weekOf(r.date)===week);const practiceWeek=state.logs.practice.filter(r=>weekOf(r.date)===week&&accuracy(r)!=null);const todayRows=scheduled.filter(t=>t.date===selected&&!t.carriedTo);const cats=useMemo(()=>categoryRows(state),[state]);
 const updateTask=(task,key,val)=>S(s=>{
 const item=s.tasks.find(t=>t.id===task);
 if(!item||key==='status'&&(lockedInWorkbook(item)||isStudyStep(item)&&val==='Skipped'))return s;
 return {...s,tasks:s.tasks.map(t=>t.id===task?{...t,[key]:val,...(key==='status'&&val==='Done'&&(t.actual==null||t.actual===''||t.actual===0)?{actual:t.minutes}:{}),...(key==='status'&&val==='Skipped'?{actual:0}:{})}:t),events:key==='status'?event(s,'item_checked',{task,status:val}):s.events};});
 const setLog=(kind,rid,k,v)=>S(s=>({...s,logs:{...s.logs,[kind]:s.logs[kind].map(r=>r.id===rid?{...r,[k]:v}:r)},events:kind==='practice'?event(s,'practice_logged',{row:rid,field:k,...(k==='missedIds'?{missed_ids:v}:{})}):s.events}));
 const addLog=(kind,row=blank())=>{S(s=>({...s,logs:{...s.logs,[kind]:[row,...s.logs[kind]]}}));return row;};
 const remove=(kind,rid)=>{const row=state.logs[kind].find(r=>r.id===rid);S(s=>({...s,logs:{...s.logs,[kind]:s.logs[kind].filter(r=>r.id!==rid)}}));notify('Row removed',()=>addLog(kind,row));};
 const focusFirst=(kind)=>{requestAnimationFrame(()=>document.querySelector(`.ledger [aria-label="${columns[kind]?.[1]?.label} row 1"]`)?.focus());};
 const logTask=t=>{
   if(lockedInWorkbook(t)){const day=state.tasks.find(r=>r.id===t.carriedTo)?.date||t.date;W(weekOf(day));D(day);C('week');go('plan');return;}
   if(t.type==='Diagnostic'){openManage('diagnostic');return;}
   const kind=mapType[t.type];if(!kind)return;go('tracker',kind);if(kind==='exams')return;
   const r=state.logs[kind].find(r=>r.link===t.id);if(r){notify('Linked row already exists in this sheet');return;}
   const row=blank({link:t.id,date:t.date,cat:t.cat,source:t.source,mins:t.actual??'',unit:kind==='content'?t.title:undefined,block:kind==='practice'?t.title:undefined,done:kind==='content'&&t.status==='Done'});
   addLog(kind,row);focusFirst(kind);
 };
 const updateExam=(r,key,val,index)=>S(s=>{
   const old=s.logs.exams.find(x=>x.link===r.id)||blank({link:r.id,date:r.date,source:r.source,scores:['','','','']});const next=index==null?{...old,[key]:val}:{...old,scores:old.scores.map((x,i)=>i===index?val:x)};const valid=scoreOK(next.scores);
   return {...s,tasks:valid?s.tasks.map(t=>t.id===r.id?{...t,status:'Done',actual:t.actual||t.minutes}:t):s.tasks,logs:{...s.logs,exams:[...s.logs.exams.filter(x=>x.link!==r.id),next]},events:valid&&index!=null?event(s,'fl_score_entered',{exam:r.id,score:total(next.scores)}):s.events};
 });
 const savePlan=(config,tasks,editing)=>{S(s=>({...s,config,tasks:prepareStudy(tasks,config),logs:editing?s.logs:emptyLogs(),bremm:editing?s.bremm:{},events:event(editing?s:{},'plan_generated',{exam:config.exam}),demo:editing&&s.demo,rebalance:null}));U('edit');goWeek(weekOf(config.start>now?config.start:now));setMonth(monthOf(config.start>now?config.start:now));notify('Plan saved');};
 const addExam=(date,source)=>{S(s=>({...s,tasks:sorted([...s.tasks,{id:id(),date,source,title:'Additional full-length',status:'To do',type:'Full-length',phase:phaseAt(cfg,date),manual:true,minutes:450}])}));M(null);notify('Full-length added');};
 const openRebalance=()=>{if(!ready){openManage('diagnostic');return;}M({kind:'rebalance',proposal:suggestRebalance(state)});};
 const nextExam=ms.find(m=>m.label.startsWith('FL')&&m.date>=now&&m.actual==null);
 const sidebar=<aside className="sidebar">
 <button className="brand" onClick={()=>go('plan')}><ToolMark source="MyFutureDoc"/><strong>MyFutureDoc</strong></button>
 <nav className="side-section" aria-label="Workspace">{[['plan',CalendarDays],['month',CalendarRange],['tracker',Grid2X2],['progress',ChartNoAxesCombined],['manage',Settings2]].map(([key,Icon])=><button key={key} onClick={()=>go(key)} className={`nav ${(view===key||view==='day'&&key==='month')?'active':''}`} aria-current={view===key?'page':view==='day'&&key==='month'?'location':undefined}><Icon size={16}/>{viewNames[key]}</button>)}</nav>
 </aside>;
 function metric(label,value,detail){return <div className="metric"><dt>{label}</dt><dd>{value}<small>{detail}</small></dd></div>}
 const weekToolbar=<div className="week-controls" data-tour-target="daily-week"><button className="btn square" aria-label="Previous week" onClick={()=>goWeek(addDays(week,-7))}><ChevronLeft size={17}/></button><span>{fmtWeek(week)}</span><button className="btn square" aria-label="Next week" onClick={()=>goWeek(addDays(week,7))}><ChevronRight size={17}/></button><button className="btn smallbtn" onClick={()=>goWeek(weekOf(now))}>Today</button></div>;
 const phaseStrip=<nav className="phases" aria-label="Study phases">{phaseInfo.map(([title,,tone],i)=><button key={title} className={`phase ${tone} ${p===i?'current':''}`} aria-current={p===i?'step':undefined} onClick={()=>{const len=daysBetween(cfg.start,cfg.exam);goWeek(weekOf(addDays(cfg.start,Math.ceil(len*([0,len<56?.35:.5,len<56?.68:.8][i])))));C('week');}}>{title}</button>)}</nav>;
 const dayDate=pretty(selected,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
 const dayMinutes=sum(todayRows,t=>t.minutes);
 const dayProgress=todayRows.filter(t=>t.status==='Done').length;
 const dayNote=selected===cfg.exam?'MCAT test day':selected<cfg.start||selected>cfg.exam?'Outside your planned dates.':!ready?'Save a diagnostic to unlock more study days.':'Rest / buffer day';
 function showDayTasks(){
  return <><DayStudy groups={studyGroups(scheduled,selected)} day={selected} logs={state.logs} onLearn={id=>updateTask(id,'status','Done')} onReview={(...args)=>S(s=>recordCard(s,...args))} onPractice={(...args)=>S(s=>recordPractice(s,...args))}/><ScheduledTasks tasks={todayRows.filter(t=>!isStudyStep(t))} onUpdate={updateTask} onLog={logTask}/></>;
 }
 function renderDay(){
  const switchDate=delta=>{const next=addDays(selected,delta);D(next);W(weekOf(next));};
  const back=()=>{restoreDateFocus.current=true;setMonth(monthOf(selected));setPickedDate(selected);go('month');};
  return <section className="day-view" aria-labelledby="selected-day-title">
   <button type="button" className="btn text-btn back-calendar" onClick={back}><ArrowLeft size={16}/> Back to month</button>
   <div className="day-view-header">
    <button type="button" className="btn square" aria-label="Previous day" onClick={()=>switchDate(-1)}><ChevronLeft size={20}/></button>
    <div className="day-view-date" aria-live="polite"><span>{selected===now?'Today’s study plan':'Daily study plan'}</span><h1 id="selected-day-title" ref={dayTitle} tabIndex={-1}>{dayDate}</h1>
     <p>{todayRows.length?`${dayProgress} of ${todayRows.length} complete · ${mins(dayMinutes)} planned`:dayNote}</p></div>
    <button type="button" className="btn square" aria-label="Next day" onClick={()=>switchDate(1)}><ChevronRight size={20}/></button>
   </div>
   {showDayTasks()}
  </section>;
 }
 function renderPlan(){
  const weeks=Math.max(1,Math.ceil((daysBetween(weekOf(cfg.start),cfg.exam)+1)/7));
  const selectDay=d=>{
   D(d);
   if(window.matchMedia('(max-width: 850px)').matches){
    requestAnimationFrame(()=>{
     dayDetails.current?.focus({preventScroll:true});
     dayDetails.current?.scrollIntoView({block:'start'});
    });
   }
  };
  return <><div className="titleline plan-title"><div><HelpHeading as="h1" title="Study plan">Work toward your target of {cfg.target}: finish the assigned learning, review the required cards, then log your practice.</HelpHeading><p>MCAT {pretty(cfg.exam)} · {daysLeft>=0?`${daysLeft} days left`:'Date passed'}{state.demo?' · Sample plan':''}</p></div><div className="hero-actions"><button className="btn primary" onClick={()=>go('tracker')}>Open tracker <ArrowRight size={15}/></button></div></div>
  <details className="summary-disclosure"><summary>Plan overview</summary><dl className="metrics">{metric('Pace',pace[0],`${pretty(cfg.exam,{year:'numeric'})} · ${cfg.booked?'Booked':'Tentative'}`)}{metric('Target score',cfg.target,ready?`Exam 0 · ${baseline}`:'Diagnostic required')}{metric('This week',`${stats.done} / ${stats.count}`,`${mins(stats.logged)} logged · ${mins(stats.planned)} planned`)}{metric('Next checkpoint',nextExam?pretty(nextExam.date):'—',nextExam?`${nextExam.label} · ${nextExam.goal} goal`:ready?'No upcoming full-length':'Log Exam 0 first')}</dl></details>
  {!ready&&<div className="callout"><Target size={20}/><div><HelpHeading as="h3" title="Exam 0 unlocks the full plan">Take a diagnostic, then log all four section scores.</HelpHeading></div><button className="btn smallbtn" onClick={()=>openManage('diagnostic')}>Log Exam 0</button></div>}
  {ready&&missed.length>0&&<div className="callout"><Clock3 size={20}/><div><HelpHeading as="h3" title={`${missed.length} unfinished ${missed.length===1?'step':'steps'}`}>Use a scheduled day off or spread the work across upcoming study days. Nothing moves until you confirm.</HelpHeading></div><button className="btn smallbtn" onClick={()=>M({kind:'catchup'})}>Plan catch-up</button></div>}
  {ready&&phaseStrip}
  <section className="panel plan-panel"><div className="panel-head"><HelpHeading title="Calendar">Select a date or study block to see that day’s full checklist below. Use Journey to jump to another week.</HelpHeading><div className="panel-actions"><div className="segmented"><button className={calendar==='week'?'selected':''} aria-pressed={calendar==='week'} onClick={()=>C('week')}><CalendarDays size={15}/> Week</button><button className={calendar==='journey'?'selected':''} aria-pressed={calendar==='journey'} onClick={()=>C('journey')}><LayoutList size={15}/> Journey</button></div></div></div>
   {calendar==='week'?<>
    <div className="calendar-toolbar"><h3 aria-live="polite">{calendarRange(week)}</h3><div className="week-controls">
     <button className="btn square" aria-label="Previous week" onClick={()=>goWeek(addDays(week,-7))}><ChevronLeft size={17}/></button>
     <button className="btn smallbtn" onClick={()=>goWeek(weekOf(now))}>Today</button>
     <button className="btn square" aria-label="Next week" onClick={()=>goWeek(addDays(week,7))}><ChevronRight size={17}/></button>
    </div></div>
    <CalendarLegend/>
    <WeekCalendar week={week} tasks={scheduled} config={cfg} ready={ready} today={now} selected={selected} onSelect={selectDay}/>
    <section id="calendar-day-details" ref={dayDetails} tabIndex={-1} aria-labelledby="calendar-day-title"><div className="day-heading"><div><HelpHeading as="h3" id="calendar-day-title" title={dayDate}>Complete learning first, then cards and practice. Use Daily checklist to view and log the week’s assignments.</HelpHeading><small>{todayRows.length?`${mins(dayMinutes)} planned`:dayNote}</small></div><button className="btn smallbtn" onClick={()=>go('tracker','daily')}>Daily checklist <ArrowRight size={14}/></button></div>{showDayTasks()}</section></>:<div className="timeline">{Array.from({length:weeks},(_,i)=>{const w=addDays(weekOf(cfg.start),i*7);const rs=weekStats(scheduled,w);return <button className="timeline-row" key={w} onClick={()=>{goWeek(w);C('week')}}><span className="w-index">W{i+1}</span><strong>{fmtWeek(w)}</strong><Pill tone={phaseInfo[phaseAt(cfg,addDays(w,3))][2]}>{ready?phaseInfo[phaseAt(cfg,addDays(w,3))][0]:'Diagnostic gate'}</Pill><span>{rs.count} items · {mins(rs.planned)}</span><ChevronRight size={17}/></button>})}</div>}
  </section></>;
 }
 function renderMonth(){
  const openDate=d=>{W(weekOf(d));D(d);C('week');go('day');};
  return <>
   <div className="titleline"><HelpHeading as="h1" title="Calendar">See the whole month at a glance. Select any date to open that day’s study plan.</HelpHeading></div>
   <section className="panel month-panel" ref={monthPanel} aria-labelledby="month-title">
    <div className="calendar-toolbar"><h2 id="month-title" aria-live="polite">{pretty(month,{month:'long',year:'numeric'})}</h2><div className="week-controls">
     <button className="btn square" aria-label="Previous month" onClick={()=>setMonth(m=>shiftMonth(m,-1))}><ChevronLeft size={17}/></button>
     <button className="btn smallbtn" onClick={()=>setMonth(monthOf(now))}>Today</button>
     <button className="btn square" aria-label="Next month" onClick={()=>setMonth(m=>shiftMonth(m,1))}><ChevronRight size={17}/></button>
    </div></div>
    <CalendarLegend/>
    <MonthCalendar selected={pickedDate} month={month} tasks={scheduled} config={cfg} ready={ready} today={now} onSelect={openDate}/>
   </section>
  </>;
 }
 function renderTracker(){
  const isBook=workbookKeys.includes(tab);const supplements=tabKeys.map((key,i)=>[key,sheetCopy[i][0],icons[i]]);
  const tabs=[...originalSheets,supplements.find(([key])=>key==='categories')];
  if(tab==='mistakeTypes')tabs.push(helperSheet);
  const secondary=!tabs.some(([key])=>key===tab);
  if(secondary)tabs.push(supplements.find(([key])=>key===tab));
  const [,label]=tabs.find(([key])=>key===tab);
  const setBook=fn=>S(s=>({...s,bremm:fn(s.bremm??{})}));
  const saveDiagnostic=scores=>{S(s=>{const config={...s.config,diagnostic:{...s.config.diagnostic,scores}};return {...s,config,tasks:prepareStudy(buildPlan(config,s.tasks),config),events:event(s,'diagnostic_updated')};});notify('Exam 0 saved to your plan');};
  let rows=[];if(tab==='daily')rows=scheduled.filter(t=>weekOf(t.date)===week&&(filter==='All'||filter===t.status));else if(tab==='categories')rows=cats.filter(c=>filter==='All'||c.section===filter);else if(tab==='exams')rows=ms;else if(!isBook)rows=state.logs[tab];rows=rows.filter(r=>!q.trim()||match(r,q.trim())||(r.cat&&match(cats.find(c=>c.id===r.cat)??{},q.trim())));
  const ix=tabKeys.indexOf(tab);const activeFilter=tab==='daily'?['All','To do','Done','Partial','Skipped']:tab==='categories'?['All','B/B','C/P','P/S']:null;
  const add=()=>{if(tab==='exams'){M({kind:'exam'});return;}Q('');addLog(tab);focusFirst(tab);};
  return <><div className="titleline"><HelpHeading as="h1" title="Tracker">Choose a workbook sheet or a connected log. Edits save in this browser; use Tab to move between editable cells.</HelpHeading></div>
   <details className="summary-disclosure tracker-overview"><summary>Weekly summary <span>{fmtWeek(week)}</span></summary><dl className="metrics">{metric('Week completion',stats.rate==null?'—':`${stats.rate}%`,`${stats.done} of ${stats.count} items done`)}{metric('Hours logged',mins(stats.logged),`${mins(stats.planned)} planned`)}{metric('Card reviews',sum(cardsWeek,r=>r.reviews),`${sum(cardsWeek,r=>r.new)} new this week`)}{metric('Practice accuracy',practiceWeek.length?`${avg(sum(practiceWeek,r=>r.correct),sum(practiceWeek,r=>r.attempted))}%`:'—','Goal ≥ 70% per category')}</dl></details>
   <section className="panel workbook bremm-workbook"><div className="sheet-tabs" role="tablist" aria-label="Workbook sheets" onKeyDown={e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const i=tabs.findIndex(([key])=>key===tab);const idx=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length;changeTab(tabs[idx][0]);requestAnimationFrame(()=>document.getElementById(`tab-${tabs[idx][0]}`)?.focus());}}}>{tabs.map(([k,label])=><button key={k} id={`tab-${k}`} role="tab" aria-controls="active-sheet" tabIndex={k===tab?0:-1} aria-selected={k===tab} onClick={e=>{changeTab(k);e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest'});}}>{label}</button>)}</div>
   <div className="workbook-extras"><label>More sheets <select aria-label="More sheets" value={secondary||tab==='mistakeTypes'?tab:''} onChange={e=>changeTab(e.target.value||'matrix')}><option value="">Choose a sheet</option>{supplements.filter(([k])=>k!=='categories').map(([k,l])=><option key={k} value={k}>{l}</option>)}<option value="mistakeTypes">MistakeTypes helper</option></select></label></div>
   <div ref={trackerPanel} id="active-sheet" role="tabpanel" aria-labelledby={`tab-${tab}`}><div className="panel-head sheet-head"><HelpHeading title={label}>{isBook?(sheetDetails[tab]??'Log each missed question, choose its mistake type, and write down the correct steps.'):sheetCopy[ix][1]}{tab==='categories'?' FC weight is the share of its science section. Accuracy: green ≥70%, yellow 55–69%, red below 55%.':!isBook?' Use Tab or Alt + arrow keys to navigate editable cells.':''}</HelpHeading>{isBook?null:tab==='daily'?weekToolbar:tab==='categories'?null:<button className="btn primary smallbtn" data-tour-target="add-row" onClick={add} disabled={tab==='exams'&&!ready}><Plus size={16}/> {tab==='exams'?'Add full-length':'Add row'}</button>}</div>
   <TrackerTutorial key={tab} sheet={tab} label={label} panel={trackerPanel}/>
   {isBook?<div className={compareMode?'comparison-layout':''}>{compareMode&&<figure className="reference-pane"><figcaption>Original XLSX · redacted excerpt</figcaption><img src={`/workbook-reference/${tab}.png`} alt={`Original ${label} workbook layout`}/></figure>}<div className="rebuilt-pane">{compareMode&&<div className="comparison-label">MyFutureDoc · live tracker</div>}<WorkbookSheet key={tab} tab={tab} state={state} set={setBook} updateExam={updateExam} saveDiagnostic={saveDiagnostic}/></div></div>:<>
   <div className="sheet-toolbar"><label className="search"><Search size={16}/><input aria-label="Search sheet" placeholder="Search this sheet…" value={q} onChange={e=>Q(e.target.value)}/>{q&&<button className="icon-btn" aria-label="Clear search" onClick={()=>Q('')}><X size={14}/></button>}</label>{activeFilter&&<label className="filter"><SlidersHorizontal size={14}/><select data-tour-target="filter-rows" aria-label="Filter rows" value={filter} onChange={e=>F(e.target.value)}>{activeFilter.map(k=><option key={k} value={k}>{k==='All'?'All '+(tab==='daily'?'statuses':'sections'):k}</option>)}</select></label>}<small>{rows.length} {rows.length===1?'row':'rows'}</small></div>
   {tab==='daily'?<TaskLedger rows={rows} onUpdate={updateTask} onLog={logTask}/>:tab==='categories'?<CategoryLedger rows={rows}/>:tab==='exams'?<>{!ready&&<div className="inline-note"><button className="btn" onClick={()=>openManage('diagnostic')}>Log Exam 0</button></div>}<ExamLedger state={state} rows={rows} onScore={(r,i,v)=>updateExam(r,'scores',v,i)} onLogField={updateExam} onDiagnostic={()=>openManage('diagnostic')}/></>:<Ledger cols={columns[tab]} rows={rows} remove={rid=>remove(tab,rid)} label={`${sheetCopy[ix][0]} grid`} render={(col,row,i)=><Cell col={col} row={row} index={i} onChange={val=>setLog(tab,row.id,col.key,val)}/>}/>}
   </>}</div></section>
  </>;
 }
 function renderProgress(){
   const n=ms.filter(m=>m.label.startsWith('FL')&&m.actual!=null);const consecutive=n.length>=2&&n.slice(-2).every(m=>m.actual<m.goal);
   return <><div className="titleline"><HelpHeading as="h1" title="Score milestones">Compare actual scores with the path from Exam 0 to your target.</HelpHeading><button className="btn" onClick={()=>ready?go('tracker','exams'):openManage('diagnostic')}> {ready?'Log a score':'Log Exam 0'} <ArrowUpRight size={16}/></button></div><dl className="metrics">{metric('Exam 0 baseline',baseline??'—','Starting point')}{metric('Latest actual',latest?.actual??'—',latest?.label??'No scores yet')}{metric('Next checkpoint',nextExam?.goal??'—',nextExam?pretty(nextExam.date):'No upcoming full-length')}{metric('Test-day target',cfg.target,pretty(cfg.exam))}</dl>
   {consecutive&&<div className="callout"><Target size={19}/> Two scored checkpoints behind the line. Review weak sections, add study time, or consider moving test day.<button className="btn smallbtn" onClick={openRebalance}>Review week</button></div>}
   <section className="panel chart-panel"><div className="panel-head"><HelpHeading title="Milestone line">This line shows checkpoint goals, not a predicted exam score.</HelpHeading><div className="chart-legend"><span><i/>Actual</span><span><i/>Goal</span></div></div><ExamChart data={ms}/></section>
   <section className="panel"><div className="panel-head"><HelpHeading title="Checkpoint detail">Section inputs show actual / goal. Totals use the four scaled scores.</HelpHeading><button className="btn smallbtn" onClick={()=>go('tracker','exams')}>Full-length sheet <ArrowRight size={15}/></button></div><ExamLedger state={state} rows={ms} onScore={(r,i,v)=>updateExam(r,'scores',v,i)} onLogField={updateExam} onDiagnostic={()=>openManage('diagnostic')}/></section></>;
 }
 return <div className={`shell ${compareMode?'comparison-shell':''}`}>{sidebar}<div className="workspace"><main>{storeError&&<p className="error" role="alert">Local save unavailable. Changes may be lost if you reload.</p>}{view==='manage'?<ManagePlan key={setup??'edit'} state={state} mode={setup??'edit'} onMode={U} onSave={savePlan} onCalendar={()=>go('month')} onRebalance={openRebalance}/>:view==='plan'?renderPlan():view==='month'?renderMonth():view==='day'?renderDay():view==='tracker'?renderTracker():renderProgress()}</main></div>
 {modal?.kind==='catchup'&&<CatchUpDialog state={state} now={now} onClose={()=>M(null)} onApply={p=>{S(s=>({...s,tasks:p.tasks,events:event(s,'catchup_confirmed',{changes:p.changes.length})}));const first=p.days[0].date;W(weekOf(first));D(first);C('week');M(null);notify('Catch-up plan confirmed');}}/>}
 {modal&&modal.kind!=='catchup'&&<Dialog modal={modal} onClose={()=>M(null)} onApply={(p)=>{S(s=>({...s,tasks:p.tasks,rebalance:{date:now,count:p.changes.length},events:event(s,'week_rebalanced',{changes:p.changes.length})}));M(null);notify('Weekly changes applied');}} onAddExam={addExam} cfg={cfg}/>}
 {toast&&<div className="toast" role="status"><CheckCircle2 size={17}/>{toast.text}{toast.undo&&<button className="linklike" onClick={()=>{toast.undo();N(null)}}>Undo</button>}<button className="icon-btn" aria-label="Dismiss message" onClick={()=>N(null)}><X size={15}/></button></div>}</div>;
}
function Dialog({modal,onClose,onApply,onAddExam,cfg}){
 const [day,D]=useState(iso()),[source,S]=useState(''),[error,E]=useState('');const proposal=modal.proposal;
 return <div className="overlay" onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section className="dialog panel" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div className="panel-head"><div><span className="eyebrow kicker">{proposal?'WEEKLY CHECK-IN':'SCORE HISTORY'}</span><HelpHeading id="dialog-title" title={proposal?'Rebalance your week':'Add a full-length'}>{proposal?'Review the changes before applying. Completed work stays where it is. Use Plan catch-up to move missed work.':'Record an extra practice exam in addition to the ones scheduled by the plan.'}</HelpHeading></div><button className="icon-btn" aria-label="Close dialog" onClick={onClose}><X size={20}/></button></div><div className="dialog-body">{proposal?<><div className="compare">{[['Last week',proposal.last],['This week',proposal.current]].map(([l,s])=><div key={l}><small>{l}</small><strong>{s.rate==null?'—':`${s.rate}%`} complete</strong><span>{mins(s.logged)} logged / {mins(s.planned)} planned</span></div>)}</div>
 <h3>Weak areas</h3><div className="chips">{proposal.weak.map(c=><Pill tone={c.status[1]} key={c.id}>{c.id} · {c.accuracy}%</Pill>)}{!proposal.weak.length&&<small>No scored categories below 70% yet.</small>}</div><h3>Proposed changes</h3>{proposal.changes.map((c,i)=><div key={i} className="change"><Pill tone={c.kind==='Refocus'?'sage':'gold'}>{c.kind}</Pill><span>{c.title}</span><small>{pretty(c.date)} · {mins(c.minutes)}</small></div>)}{!proposal.changes.length&&<p>No changes fit within your study days and weekly hours right now.</p>}</>:<><div className="fields"><label>Exam date<input type="date" value={day} onChange={e=>D(e.target.value)}/></label><label>Source or exam name<input value={source} placeholder="e.g. Blueprint FL 2" onChange={e=>S(e.target.value)}/></label></div>{error&&<p role="alert" className="error">{error}</p>}</>}</div><div className="dialog-actions"><button className="btn" onClick={onClose}>Cancel</button>{proposal?<button className="btn primary" disabled={!proposal.changes.length} onClick={()=>onApply(proposal)}>Apply changes <Check size={15}/></button>:<button className="btn primary" onClick={()=>{if(!source.trim()||!day||day<cfg.diagnostic.date||day>=cfg.exam){E('Enter the exam name and a date from Exam 0 through the day before test day.');return;}if(!sourceSelected(cfg,source)){E('Use an exam source selected in Manage Plan (for example, Blueprint FL 2).');return;}onAddExam(day,source.trim());}}>Add full-length <Plus size={15}/></button>}</div></section></div>;
}
