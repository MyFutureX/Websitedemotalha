import {missedByCategory, weekSlots, aamcWeek, has} from './bremm.js';
import {catalog} from './catalog.js';
import {toolFor} from './tools.js';
export const sections=['C/P','CARS','B/B','P/S'];
export const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
export const weights=[0,55,20,25,40,60,25,35,20,15,5];
const outline={1:['Proteins & amino acids','Gene expression','Heredity & evolution','Bioenergetics & metabolism'],2:['Cells & membranes','Prokaryotes & viruses','Cell division & differentiation'],3:['Nervous & endocrine systems','Organ systems & homeostasis'],4:['Motion, forces & energy','Fluids & gases','Electrostatics & circuits','Waves, sound & optics','Atoms & nuclear chemistry'],5:['Water, solutions & acid–base','Bonding & molecular structure','Separations & purification','Biomolecule structure & reactions','Kinetics, equilibrium & thermodynamics'],6:['Sensation & perception','Cognition, memory & language','Emotion & stress'],7:['Individual influences on behavior','Social processes & behavior','Learning & attitude change'],8:['Self-identity','Social thinking','Social interactions'],9:['Social structure & culture','Demographics'],10:['Social inequality']};
export const categories=Object.entries(outline).flatMap(([fc,names])=>names.map((label,i)=>({id:fc+'ABCDE'[i],label,fc:+fc,weight:weights[fc],section:fc<=3?'B/B':fc<=5?'C/P':'P/S'})));
export const byCat=Object.fromEntries(categories.map(c=>[c.id,c]));
export const resources=[['Kaplan','Chapter-based review','Learn'],['Khan','Khan Academy video lessons','Learn'],['Princeton Review','Subject review chapters','Learn'],['UWorld','Question bank and explanations','Practice'],['AAMC','Official practice and full-lengths','Practice'],['Jack Westin','Daily CARS passages','Practice'],['Blueprint','Alternative full-lengths','Practice'],['Altius','Alternative full-lengths','Practice']];
export const sourceOptions=[...resources,['MyFutureDoc','Built-in spaced repetition','Flashcards']];
export const phaseInfo=[['Content review','Learn the outline','sage',50],['Targeted practice','Turn gaps into reps','gold',30],['Full-lengths','Rehearse test day','lavender',20]];
export const sampleExam='AAMC Sample Test (Unscored)';
export const id=()=>globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2);
export const iso=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const date=(s)=>new Date(`${s}T12:00:00`);
export const addDays=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return iso(d)};
export const daysBetween=(a,b)=>Math.round((date(b)-date(a))/86400000);
export const weekOf=(s)=>addDays(s,-((date(s).getDay()+6)%7));
export const pretty=(s,opts={month:'short',day:'numeric'})=>s&&date(s).toLocaleDateString('en-US',opts);
export const mins=(n)=>`${Math.floor(n/60)?Math.floor(n/60)+'h ':''}${n%60?n%60+'m':!n?'0m':''}`.trim();
export const scoreOK=(xs)=>Array.isArray(xs)&&xs.length===4&&xs.every(x=>Number.isInteger(+x)&&+x>=118&&+x<=132);
export const total=(xs)=>scoreOK(xs)?xs.reduce((a,x)=>a+Number(x),0):null;
export const avg=(n,d)=>d>0?Math.round(n*100/d):null;
export const sum=(a,f)=>a.reduce((s,x)=>s+(Number(f(x))||0),0);
export const phaseAt=(cfg,d)=>{const len=Math.max(1,daysBetween(cfg.start,cfg.exam));const x=daysBetween(cfg.start,d)/len;return x<(len<56?.35:.5)?0:x<(len<56?.68:.8)?1:2};
export const hasSourceSelection=c=>Array.isArray(c.selectedSources);
const sourceName=key=>toolFor('',key).name;
export const owned=(c,k)=>hasSourceSelection(c)?c.selectedSources.includes(k):c.resources[k]==='Owned';
export const sourcesForEdit=c=>hasSourceSelection(c)?c.selectedSources:sourceOptions.map(([key])=>key).filter(key=>key==='MyFutureDoc'||owned(c,key));
export function sourceSelected(config,source){
  return !hasSourceSelection(config)||config.selectedSources.some(key=>sourceName(key)===sourceName(source));
}
export function scheduledTasks(config,tasks){
  if(!hasSourceSelection(config))return tasks;
  const exams=new Map(tasks.filter(t=>t.type==='Full-length').map(t=>[t.milestone??Number(t.id.match(/^fl-(\d+)$/)?.[1]),t.source]));
  return tasks.filter(t=>{
    if(t.type==='Diagnostic')return true; // Exam 0 is configured separately in Manage Plan.
    if(t.type==='Exam review'&&t.source==='Missed questions')return sourceSelected(config,exams.get(Number(t.id.match(/^review-(\d+)$/)?.[1])));
    return sourceSelected(config,t.source);
  }).map(t=>t.optional?.some(r=>!sourceSelected(config,r.source))?{...t,optional:t.optional.filter(r=>sourceSelected(config,r.source))}:t);
}
const canScheduleCards=c=>!hasSourceSelection(c)||owned(c,'MyFutureDoc');
export function validateSchedule(cfg){return !!(cfg.start&&cfg.exam&&daysBetween(cfg.start,cfg.exam)>0&&daysBetween(cfg.start,cfg.exam)<=730&&Number.isInteger(+cfg.target)&&cfg.target>=472&&cfg.target<=528&&cfg.hours>=1&&cfg.hours<=80&&cfg.days.length&&String(cfg.blackouts||'').split(/[,\s]+/).filter(Boolean).every(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(date(d))&&iso(date(d))===d));}
export function sectionGoal(goal){let rem=goal-472;return sections.map((_,i)=>118+Math.floor(rem/4)+(i<rem%4?1:0));}
function examSource(cfg,index,last){if(owned(cfg,'AAMC')&&(index>=last-1||!owned(cfg,'Blueprint')&&!owned(cfg,'Altius')))return `AAMC Practice Exam ${Math.min(5,index)}`;if(owned(cfg,'Blueprint'))return `Blueprint FL ${index}`;if(owned(cfg,'Altius'))return `Altius FL ${index}`;return `Full-length ${index} · source TBD`;}
export function resourceUnits(cfg){const all=(cfg.selectedSources??Object.keys(cfg.resources)).filter(k=>owned(cfg,k)&&Object.hasOwn(catalog,k));const primary=cfg.primary&&all.includes(cfg.primary)?cfg.primary:all[0];return primary?catalog[primary].map((u,i)=>({...u,key:`${primary}-${i}`,source:primary,tags:u.tags??[u.cat],optional:all.flatMap(k=>k!==primary?[catalog[k].find(r=>r.cat===u.cat)].filter(Boolean).map(r=>({...r,source:k})):[])})):[];}
export function buildPlan(cfg,prior=[],now=iso()){
  if(!validateSchedule(cfg))return [];
  const time=daysBetween(cfg.start,cfg.exam), dayList=Array.from({length:time},(_,i)=>addDays(cfg.start,i));
  const blackouts=new Set((cfg.blackouts||'').split(/[,\s]+/).filter(Boolean));
  const isStudy=d=>cfg.days.includes(date(d).getDay())&&!blackouts.has(d);
  const schedule=dayList.filter(isStudy); if(!schedule.length)return [];
  const active=schedule.filter(d=>d>=now||now<=cfg.start);
  const effective=active.length?active:schedule;
  const preserved=prior.filter(t=>t.manual||t.status==='Done'||(hasSourceSelection(cfg)&&t.status==='Partial')||(t.type!=='Diagnostic'&&active.length&&t.date<effective[0]));
  const seen=new Set(preserved.map(t=>t.id));
  const tasks=[...preserved];
  const scheduledPrior=scheduledTasks(cfg,preserved);
  const scheduledIds=new Set(scheduledPrior.map(t=>t.id));
  const put=(d,key,title,type,minutes,extra={})=>{const id=`${key}`;if(!seen.has(id)){seen.add(id);tasks.push({id,date:d,title,type,minutes,phase:phaseAt(cfg,d),source:'',cat:'',status:'To do',note:'',...extra});}};
  if(!scoreOK(cfg.diagnostic?.scores)){
    const d=effective[0]; put(d,'diagnostic','Take Exam 0 · diagnostic','Diagnostic',450,{source:cfg.diagnostic?.name||sampleExam});if(canScheduleCards(cfg))put(d,`${d}-cards`,'Starter flashcard review','Flashcards',15,{source:'MyFutureDoc',newCards:10});return tasks;
  }
  const diagDate=cfg.diagnostic.date||cfg.start;
  put(diagDate,'diagnostic','Exam 0 · diagnostic','Diagnostic',450,{source:cfg.diagnostic.name,status:'Done',actual:450});
  const weak=Object.fromEntries(sections.map((s,i)=>[s,132-Number(cfg.diagnostic.scores[i])]));
  const priorities=c=>weak[c.section]*1.3+c.weight/10+(cfg.diagnostic.topics?.includes(c.id)?11:0);
  const catPools=Object.fromEntries(['B/B','C/P','P/S'].map(s=>[s,categories.filter(c=>c.section===s).sort((a,b)=>priorities(b)-priorities(a))]));
  const interleave=['B/B','C/P','P/S'].sort((a,b)=>weak[b]-weak[a]);interleave.splice(1,0,interleave[0]);
  const budget=Math.floor(cfg.hours*60);const base=Math.floor(budget/cfg.days.length);
  const priorParts=Object.groupBy(preserved.filter(t=>t.unitKey),t=>t.unitKey);
  const units=resourceUnits(cfg).filter(u=>!seen.has(u.key)).flatMap(u=>{
    const target=Math.max(15,base-Math.min(25,Math.max(5,Math.floor(base*.24)))-25);
    const parts=priorParts[u.key]?.[0]?.partCount??Math.ceil(u.minutes/target);
    const block=Math.floor(u.minutes/parts);
    return Array.from({length:parts},(_,i)=>({...u,unitKey:u.key,key:parts===1?u.key:`${u.key}-part-${i+1}`,title:parts===1?u.title:`${u.title} · ${i+1}/${parts}`,partCount:parts,minutes:block+(i<u.minutes%parts?1:0),optional:i===0?u.optional:[]})).filter(piece=>!seen.has(piece.key));
  });
  const pools=Object.fromEntries([...new Set(interleave)].map(s=>[s,units.filter(u=>byCat[u.cat]?.section===s).sort((a,b)=>priorities(byCat[b.cat])-priorities(byCat[a.cat]))]));
  const byWeek=Object.groupBy(effective,weekOf);
  const fls=new Map(); const flWeeks=Object.entries(byWeek).map(([w,ds])=>[w,ds.filter(d=>phaseAt(cfg,d)===2&&daysBetween(d,cfg.exam)>=5)]).filter(([,ds])=>ds.length);
  if(time<56&&flWeeks.length===0){const day=effective.findLast(d=>daysBetween(d,cfg.exam)>=5);if(day)flWeeks.push([weekOf(day),[day]]);}
  const usedExams=scheduledPrior.filter(t=>t.type==='Full-length');
  const examOffset=Math.max(0,...preserved.filter(t=>t.type==='Full-length').map(t=>t.milestone??(Number(t.id.match(/^fl-(\d+)$/)?.[1])||0)));
  const canScheduleExams=!hasSourceSelection(cfg)||['AAMC','Blueprint','Altius'].some(k=>owned(cfg,k));
  for(const [w,ds] of canScheduleExams?flWeeks.slice(-5):[]){
    if(budget-sum(scheduledPrior.filter(t=>weekOf(t.date)===w&&t.type!=='Diagnostic'),t=>t.minutes)<450||usedExams.some(t=>weekOf(t.date)===w))continue;
    const weekDays=byWeek[w];const chosen=ds.findLast(d=>weekDays.some(next=>next>d))??ds.at(-1);fls.set(chosen,0);
  }
  [...fls.keys()].forEach((d,i)=>fls.set(d,i+1+examOffset));
  const reviews=new Map();for(const [d,i] of fls){const next=effective.find(x=>x>d&&!fls.has(x)&&!reviews.has(x));if(next)reviews.set(next,i);}
  const caps=new Map();for(const [w,ds] of Object.entries(byWeek)){
    const committed=sum(scheduledPrior.filter(t=>weekOf(t.date)===w&&t.type!=='Diagnostic'),t=>t.minutes);
    const fl=ds.some(d=>fls.has(d));const available=Math.max(0,budget-committed-(fl?450:0));
    const ordinary=ds.filter(d=>!fls.has(d));const load=ordinary.length?Math.floor(available/ordinary.length):0;
    for(const d of ds)caps.set(d,fls.has(d)?450:Math.min(base,load));
  }
  let cursor=0;const topicOffset={};
  for(const d of effective){
    let remain=caps.get(d);const p=phaseAt(cfg,d);const section=interleave[cursor++%interleave.length];const pool=catPools[section];const c=pool[(topicOffset[section]=(topicOffset[section]??-1)+1)%pool.length];
    if(fls.has(d)){const i=fls.get(d);put(d,`fl-${i}`,`Full-length ${i}`,'Full-length',450,{source:examSource(cfg,i,fls.size+examOffset),milestone:i});continue;}
    const block=(key,title,type,n,extra)=>{
      // Keep the link to hidden saved work without blocking its replacement.
      const taskKey=seen.has(key)&&!scheduledIds.has(key)?`${key}:${sourceName(extra.source)}`:key;
      if(n<5||remain<n||seen.has(taskKey))return false;put(d,taskKey,title,type,n,extra);remain-=n;return true;};
    const cardCap={None:20,Some:40,Daily:80}[cfg.anki]||20;
    const newCards=Math.min(cardCap,Math.max(5,Math.ceil(1400/Math.max(1,Math.ceil(time*(time<56?.35:.5)*cfg.days.length/7))*(1+(weak[section]-6)/35))));
    const cardTime=Math.min(25,Math.max(5,Math.floor(remain*.24)));if(canScheduleCards(cfg))block(`${d}-cards`,'Spaced repetition · daily review','Flashcards',cardTime,{source:'MyFutureDoc',cat:c.id,newCards:p===2?Math.min(10,newCards):newCards});
    if(reviews.has(d))block(`review-${reviews.get(d)}`,`Review Full-length ${reviews.get(d)}`,'Exam review',Math.min(90,Math.floor(remain*.65)),{source:examSource(cfg,reviews.get(d),fls.size+examOffset)});
    const carsTime=weak.CARS>=Math.max(...Object.values(weak))?25:15;
    if(remain>=carsTime+10&&(!hasSourceSelection(cfg)||owned(cfg,'Jack Westin')||owned(cfg,'AAMC')))block(`${d}-cars`,'Timed CARS passage','CARS',carsTime,{source:owned(cfg,'Jack Westin')?'Jack Westin':owned(cfg,'AAMC')?'AAMC CARS':'CARS passage · own source'});
    let count=0;
    if(p===0){
      while(remain>=15&&count<2){
        const match=[section,...interleave.filter(x=>x!==section)].flatMap(s=>pools[s].slice(0,1)).find(u=>u.minutes<=remain);
        if(!match)break;
        pools[byCat[match.cat].section].shift();
        block(match.key,match.title,'Content',match.minutes,{cat:match.cat,tags:match.tags,source:match.source,location:match.location,url:match.url,optional:match.optional,unitKey:match.unitKey,partCount:match.partCount});count++;
      }
      // Leave long units intact. Allocate short gaps to related retrieval instead of falsely marking coverage.
      if(!count&&remain>=15&&!units.length&&(!hasSourceSelection(cfg)||owned(cfg,'AAMC')))block(`${d}-outline`,`Outline review · ${c.label}`,'Content',Math.min(55,Math.floor(remain*.65)),{source:'AAMC outline',cat:c.id});
    }
    if(remain>=10&&(!hasSourceSelection(cfg)||owned(cfg,'UWorld')||owned(cfg,'AAMC'))){const source=p===2&&owned(cfg,'AAMC')?'AAMC Section Bank':owned(cfg,'UWorld')?'UWorld':owned(cfg,'AAMC')?'AAMC Question Pack':'Practice set · own source';const skill=cursor%7===0;const duration=p===0?Math.min(remain,45):remain;block(`${d}-practice`,skill?'Research design & data practice':`${p===0?'Retrieval set':'Timed practice'} · ${c.label}`,'Practice',duration,{source,cat:c.id,questions:Math.max(4,Math.round(duration/3)),skill:skill?'3 · Research design':''});}
  }
  return sorted(tasks);
}
export const sorted=(ts)=>[...ts].sort((a,b)=>a.date.localeCompare(b.date));
export const historyNames=['Daily checklist','Content review','Flashcards / Anki','Practice / UWorld','Full-lengths','AAMC categories','CARS log','Missed questions'];
export const statusList=['To do','Done','Partial','Skipped'];
export const skills=['1 · Knowledge','2 · Scientific reasoning','3 · Research design','4 · Data & statistics'];
export const carsSkills=['Comprehension','Reasoning within the text','Reasoning beyond the text'];
export const missReasons=['Content gap','Misread','Reasoning','Timing','Guessed right'];
export const accuracy=(r)=>Number(r.attempted)>0&&r.correct!==''&&r.correct!=null&&Number(r.correct)>=0&&Number(r.correct)<=Number(r.attempted)?avg(r.correct,r.attempted):null;
export const readiness=(a)=>a==null?['Unmeasured','neutral']:a>=70?['At goal','green']:a>=55?['Building','yellow']:['Needs focus','red'];
export const milestoneStatus=(score,goal)=>score==null||goal==null?['Pending','neutral']:score>goal?['Ahead','green']:score===goal?['On track','blue']:['Behind','red'];
export function milestones(state){
  const {config:c,tasks,logs}=state;const baseline=total(c.diagnostic.scores);if(baseline==null)return [];
  const scheduled=new Set(scheduledTasks(c,tasks).map(t=>t.id));
  const scores=new Map(logs.exams.map(r=>[r.link,r]));
  const exams=tasks.filter(t=>t.type==='Full-length'&&(scheduled.has(t.id)||t.status==='Done'||scores.has(t.id))).sort((a,b)=>a.date.localeCompare(b.date));const max=exams.length+1;const goals=sectionGoal(+c.target);
  const output=[{id:'exam-0',date:c.diagnostic.date||c.start,label:'Exam 0',source:c.diagnostic.name,actual:baseline,goal:baseline,scores:c.diagnostic.scores,sectionGoals:c.diagnostic.scores}];
  exams.forEach((t,i)=>{const ratio=(i+1)/max;const row=scores.get(t.id);output.push({id:t.id,date:t.date,label:`FL ${i+1}`,source:t.source,actual:total(row?.scores),goal:Math.round(baseline+(c.target-baseline)*ratio),scores:row?.scores,sectionGoals:goals.map((g,j)=>Math.round(+c.diagnostic.scores[j]+(g-c.diagnostic.scores[j])*ratio))});});
  output.push({id:'test',date:c.exam,label:'Test day',actual:null,goal:+c.target,sectionGoals:goals});return output;
}
export function categoryRows(state){
  const {config,tasks,logs}=state;const units=resourceUnits(config);return categories.map(c=>{
    const scheduled=tasks.filter(t=>t.type==='Content'&&t.cat===c.id&&!t.carry);
    const planned=units.length?units.filter(u=>u.cat===c.id).length:scheduled.length;
    const covered=t=>t.status==='Done'||tasks.some(r=>r.origin===t.id&&r.status==='Done')||logs.content.some(r=>r.link===t.id&&r.done);
    const grouped=Object.values(Object.groupBy(scheduled,t=>t.unitKey||t.id));
    const done=grouped.filter(ts=>ts.length===(ts[0].partCount||1)&&ts.every(covered)).length+logs.content.filter(r=>r.cat===c.id&&r.done&&!tasks.some(t=>t.id===r.link)).length;
    const manual=weekSlots.flatMap(slot=>{const r=state.bremm?.matrix?.[slot]?.[c.id];return r&&has(r.pct)&&Number(r.count)>0?[{slot,...r}]:[]});
    const practice=logs.practice.filter(r=>r.cat===c.id&&accuracy(r)!=null&&!(/^AAMC\b/i.test(r.source??'')&&manual.some(m=>m.slot===aamcWeek(config.start,r.date))));
    const a=avg(sum(practice,r=>r.correct)+sum(manual,r=>Number(r.count)*Number(r.pct)/100),sum(practice,r=>r.attempted)+sum(manual,r=>r.count));
    const card=logs.cards.filter(r=>r.cat===c.id&&+r.pool>0&&r.mature!==''&&+r.mature>=0&&+r.mature<=+r.pool).sort((a,b)=>b.date.localeCompare(a.date))[0];
    const sectionMisses=missedByCategory(state.bremm?.mistakes??[],c.id);
    const unlocked=!!(done||sectionMisses.some(r=>r.mistake==='PC')||logs.missed.some(r=>r.cat===c.id&&r.reason==='Content gap'&&(!r.skill||r.skill===skills[0])));
    return {...c,done,planned,mastery:card?avg(card.mature,card.pool):null,unlocked,accuracy:a,misses:logs.missed.filter(r=>r.cat===c.id).length+sectionMisses.length,status:readiness(a)};
  });
}
export const logKeys=['content','cards','practice','exams','cars','missed'];
export const emptyLogs=()=>Object.fromEntries(logKeys.map(k=>[k,[]]));
export function initialConfig(now=iso()){return {start:now,exam:addDays(now,112),booked:false,target:515,hours:18,days:[1,2,3,4,5,6],blackouts:'',resources:{},primary:'',other:'',anki:'Some',diagnostic:{name:sampleExam,date:now,scores:['','','',''],topics:[]}};}
export function demo(now=iso()){
  const config={...initialConfig(now),start:addDays(weekOf(now),-21),exam:addDays(now,75),booked:true,hours:21,resources:{Kaplan:'Owned',Khan:'Owned',UWorld:'Owned',AAMC:'Owned','Jack Westin':'Owned'},primary:'Kaplan',diagnostic:{name:'Blueprint diagnostic',date:addDays(weekOf(now),-21),scores:[123,125,124,127],topics:['4C','1D']}};
  config.days=[0,1,2,3,4,5,6].filter(d=>d!==((date(now).getDay()+5)%7));
  let tasks=buildPlan(config,[],now===config.start?now:config.start).map(t=>{if(t.date<now&&t.type!=='Diagnostic'){const n=daysBetween(t.date,now);return {...t,status:n===1&&t.type==='Practice'?'Skipped':n===1&&t.type==='Content'?'Partial':'Done',actual:n===1&&t.type==='Practice'?0:n===1&&t.type==='Content'?25:t.minutes};}return t;});
  tasks.push({id:'demo-fl',date:addDays(now,-8),title:'Blueprint Full-length 1',type:'Full-length',minutes:450,source:'Blueprint',status:'Done',actual:450,cat:'',phase:0,manual:true});

  const logs=emptyLogs();const examples=tasks.filter(t=>t.date<now&&t.type==='Content').reverse().slice(0,12);
  logs.content=examples.map((t,i)=>({id:`cn-${i}`,link:t.id,date:t.date,cat:t.cat,unit:t.title,source:t.source,mins:t.actual,confidence:i%3+1,done:t.status==='Done',notes:['Revisit equations before the next timed set.','Explained the key mechanism without notes.','Make two cards for the concepts I mixed up.'][i%3]}));
  logs.cards=categories.slice(0,13).map((c,i)=>({id:`ca-${i}`,date:addDays(now,-(i%6)),cat:c.id,new:12+i,reviews:75+i*3,retention:84+i%10,mature:20+i*3,pool:70+i*2,mins:20+i%5}));
  logs.practice=['1A','4C','1D','3B','7A','5A','4B','8B','6B','2A','5B','7C','9A','4D','1B'].map((cat,i)=>({id:`p-${i}`,date:addDays(now,-(1+i%9)),cat,source:i%4?'UWorld':'AAMC',block:`Set ${String(i+8).padStart(2,'0')}`,attempted:25,correct:[20,12,14,18,22,16,13,19,17,24,17,22,14,12,23][i],missedIds:i%2?'Q4, Q11':'Q7',reviewed:i%4!==1,notes:i%2?'Redo without notes.':''}));
  logs.exams=[{id:'ex-1',link:'demo-fl',date:addDays(now,-8),source:'Blueprint',label:'Blueprint Full-length 1',scores:[125,126,126,127],reviewed:true,notes:'Timing improved in CARS.'}];
  logs.cars=carsSkills.flatMap((skill,i)=>[0,1].map(j=>({id:`cars-${i}-${j}`,date:addDays(now,-(i+j+1)),source:i%2?'AAMC':'Jack Westin',passage:['Humanities','Social sciences'][j],skill,attempted:6,correct:5-j-(i%2),mins:10+j,notes:j?'Underline the author’s stance.':'Check which evidence answers the actual question.'})));
  logs.missed=['4C','4C','1D','5A','4D','7A','3B','1B'].map((cat,i)=>({id:`m-${i}`,date:addDays(now,-(i+1)),source:i%3?'UWorld':'AAMC',question:`Q${36+i*5}`,cat,skill:skills[i%4],reason:missReasons[i%4],fix:['Compare series vs. parallel circuits from memory.','Circle the variable before choosing.','Write why each distractor fails.','Do another set with a visible timer.'][i%4],reviewed:i>3}));
  const bremm={matrix:{'Exam 1':{'1A':{count:8,pct:75},'1B':{count:6,pct:50},'1C':{count:5,pct:80},'1D':{count:10,pct:60},'CARS: HUM':{count:26,pct:73}},'Exam 2':{'1A':{count:10,pct:80},'1B':{count:5,pct:60}}},diagnostic:{post:{0:{score:125,pct:68},1:{score:127,pct:76},2:{score:126,pct:73},3:{score:128,pct:79}}},topic:{0:{level:'Competency',review:true,anki:true},1:{level:'Challenge',reviewNotes:'Review the sequence of steps.'}},mistakes:[
    {id:'sample-cp',section:'ChemPhys',question:'Practice set · Q7',cat:'4C',subject:'Circuits',mistake:'PC',fix:'Draw the circuit before choosing an equation.'},
    {id:'sample-ca',section:'CARS',question:'Passage 2 · Q3',passage:'Humanities',questionType:'Reasoning within the text',mistake:'QM',fix:'Restate the question in plain language.'},
    {id:'sample-bb',section:'BioBiochem',question:'Review set · Q4',cat:'1A',subject:'Protein structure',mistake:'QE',fix:'Check which level of structure is asked for.'},
    {id:'sample-ps',section:'PsychSoc',question:'Review set · Q2',cat:'7B',subject:'Social processes',mistake:'PMI',fix:'Distinguish the finding from the explanation.'}]};
  return {config,tasks:sorted(tasks),logs,bremm,demo:true,events:[],rebalance:null};
}
export function weekStats(tasks,week){const ts=tasks.filter(t=>weekOf(t.date)===week);const eligible=ts.filter(t=>t.type!=='Diagnostic');const planned=sum(eligible,t=>t.minutes);const logged=sum(eligible,t=>t.actual??(t.status==='Done'?t.minutes:0));return {planned,logged,done:eligible.filter(t=>t.status==='Done').length,count:eligible.length,rate:avg(eligible.filter(t=>t.status==='Done').length,eligible.length)};}
export function paceState(state,now=iso()){
  const ms=milestones(state).filter(m=>m.label.startsWith('FL')&&m.actual!=null);const last=ms.at(-1);
  const recent=scheduledTasks(state.config,state.tasks).filter(t=>t.date>=addDays(now,-7)&&t.date<now&&t.type!=='Diagnostic'&&!t.carriedTo);
  const complete=avg(recent.filter(t=>t.status==='Done').length,recent.length);
  const backlog=recent.filter(t=>t.type==='Flashcards'&&t.status!=='Done').length;
  const below=categoryRows(state).filter(r=>r.accuracy!=null&&r.accuracy<55).length;
  if(total(state.config.diagnostic.scores)==null)return ['Diagnostic due','yellow'];
  if((complete!=null&&complete<50)||backlog>=4||(ms.length>=2&&ms.slice(-2).every(m=>m.actual<m.goal)))return ['Off pace','red'];
  if((complete!=null&&complete<80)||backlog>=2||(last&&last.actual<last.goal)||below>=4)return ['Slipping','yellow'];
  return ['On pace','green'];
}
export function suggestRebalance(state,now=iso()){
  const week=weekOf(now), previous=weekOf(addDays(week,-1));
  const weak=categoryRows(state).filter(x=>x.accuracy!=null&&x.accuracy<70).sort((a,b)=>(100-b.accuracy)*b.weight-(100-a.accuracy)*a.weight).slice(0,4);
  const blackouts=(state.config.blackouts||'').split(/[,\s]+/);const projected=state.tasks.map(t=>({...t}));const eligible=scheduledTasks(state.config,projected);const allowed=new Set(eligible.map(t=>t.id));const changes=[];
  const future=Array.from({length:7},(_,i)=>addDays(now,i)).filter(d=>d>=state.config.start&&d<state.config.exam&&state.config.days.includes(date(d).getDay())&&!blackouts.includes(d)&&!eligible.some(t=>t.date===d&&['Full-length','Diagnostic'].includes(t.type)));
  for(const c of weak){const slot=projected.find(t=>allowed.has(t.id)&&future.includes(t.date)&&t.status==='To do'&&t.type==='Practice'&&!t.manual&&!t.rebalanced&&t.cat!==c.id&&!eligible.some(l=>(l.studyDay||l.date)===(t.studyDay||t.date)&&(l.type==='Content'||(l.type==='Flashcards'&&l.status!=='To do'))));if(!slot)continue;
    const skillMiss=state.logs.missed.some(r=>r.cat===c.id&&r.skill&&r.skill!==skills[0]);slot.title=`${skillMiss?'Reasoning drill':'Targeted practice'} · ${c.label}`;slot.cat=c.id;slot.rebalanced=true;changes.push({kind:'Refocus',date:slot.date,title:slot.title,minutes:slot.minutes});
  }
  return {week,previous,current:weekStats(eligible,week),last:weekStats(eligible,previous),weak,changes,tasks:sorted(projected)};
}
