export const examSlots=['Exam 1','Exam 2','Exam 3','Exam 4','Exam 5','Unscored','Exam 6'];
export const weekSlots=Array.from({length:6},(_,i)=>`AAMC Week ${i+1}`);
export const sectionNames=['Chem/Phys','CARS','Bio/Biochem','Psych/Soc'];
export const reviews=['ChemPhys','CARS','BioBiochem','PsychSoc'];
export const levels=['Mastery','Competency','Challenge'];
export const mistakeTypes={PC:'Pure content',PMI:'Passage misinterpretation',PIE:'Passage interpretation error',QM:'Question misinterpretation',QE:'Question error',SM:'Silly mistake'};
export const plannerTypes=['Class','Homework - Pre Class','Homework - Post Class','Content Review','Practice Problems','Practice Exam Review','Practice Exam','Planning','Time Off','Work'];
export const has=x=>x!==''&&x!=null;
export const partialSum=xs=>xs.some(has)?xs.reduce((a,x)=>a+(Number(x)||0),0):null;
export const delta=(a,b)=>has(a)&&has(b)?Math.round((Number(b)-Number(a))*1000)/1000:null;
export const examTier=p=>!has(p)?null:p>=80?'Mastery':p>50?'Competency':'Challenge';
// Match the workbook's percentage rules, including fractional gaps between thresholds.
export const percentTone=p=>!has(p)||p<0||p>100?'':p<=60?'red':p>=75?'green':p>=61&&p<=74?'yellow':'';
export const examCategoryIds=[...Array.from({length:10},(_,i)=>Array.from({length:[4,3,2,5,5,3,3,3,2,1][i]},(_,j)=>`${i+1}${'ABCDE'[j]}`)).flat(),'CARS: HUM','CARS: SOC'];
export const examAreas=(matrix,slot,level)=>examCategoryIds.filter(cat=>examTier(matrix?.[slot]?.[cat]?.pct)===level);
export const aamcWeek=(start,day)=>{const t=(Date.parse(day)-Date.parse(start))/604800000;return t>=0&&t<6?weekSlots[Math.floor(t)]:null;};
export function practiceCell(state,slot,cat){
 const input=state.bremm?.matrix?.[slot]?.[cat]??{};
 if(!weekSlots.includes(slot))return input;
 const isCars=cat.startsWith('CARS:');
 const logs=(isCars?state.logs.cars:state.logs.practice).filter(r=>/^AAMC\b/i.test(r.source??'')&&aamcWeek(state.config.start,r.date)===slot&&(isCars?r.passage===(cat.endsWith('HUM')?'Humanities':'Social sciences'):r.cat===cat)&&Number(r.attempted)>0&&has(r.correct)&&Number(r.correct)>=0&&Number(r.correct)<=Number(r.attempted));
 const count=logs.reduce((n,r)=>n+Number(r.attempted),0),correct=logs.reduce((n,r)=>n+Number(r.correct),0);
 return {count:input.count??(count||''),pct:input.pct??(count?Math.round(correct/count*10000)/100:'')};
}
// The workbook populates all four pairs then substitutes -- for a missing field.
// CARS uses Passage Type (not a science category) in the first column.
export function mistakePairs(rows,section){return rows.filter(r=>r.section===section).map(r=>[section==='CARS'?r.passage:r.cat,r.mistake]).filter(([a,b])=>has(a)||has(b));}
export function missedByCategory(rows,cat){return rows.filter(r=>r.cat===cat&&r.section!=='CARS'&&has(r.question));}
export function dayCompleted(rows){const items=rows.filter(r=>has(r.title));return items.length>0&&items.every(r=>r.status==='Done');}
export const boardType={Content:'Content Review',Flashcards:'Content Review',Practice:'Practice Problems',CARS:'Practice Problems','Exam review':'Practice Exam Review','Full-length':'Practice Exam',Diagnostic:'Practice Exam'};
export function examSlotLinks(tasks,stored={}){
 const available=tasks.filter(t=>t.type==='Full-length').sort((a,b)=>a.date.localeCompare(b.date));
 const ids=new Set(available.map(t=>t.id));const assigned=new Set();
 return Object.fromEntries([...examSlots.filter(s=>s!=='Unscored'),'Unscored'].map(slot=>{
  const saved=stored[slot];
  const t=Object.hasOwn(stored,slot)?(ids.has(saved)?available.find(t=>t.id===saved):null):slot==='Unscored'?null:available.find(t=>!assigned.has(t.id)&&!Object.values(stored).includes(t.id)&&!/unscored/i.test(t.source||''));
  if(t)assigned.add(t.id);return [slot,t??null];
 }));
}
