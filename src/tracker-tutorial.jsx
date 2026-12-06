import React,{useId,useLayoutEffect,useRef,useState} from 'react';
import {ArrowRight,Play,X} from 'lucide-react';
import {spotlightRect,tourCardPosition,trackerTutorials} from './tracker-tutorials.js';

function findTarget(panel,key){
 const column=key.startsWith('column:');
 return panel?.querySelector(column?`[data-tour-column="${key.slice(7)}"]`:`[data-tour-target="${key}"]`);
}

function clippingAncestors(target){
 const parents=[];
 for(let el=target.parentElement;el&&el!==document.body;el=el.parentElement){
  const {overflowX,overflowY}=getComputedStyle(el);
  if(overflowX!=='visible'||overflowY!=='visible')parents.push({el,overflowX,overflowY});
 }
 return parents;
}

function measureTarget(target,parents,width,height){
 const bounds={left:0,top:0,right:width,bottom:height};
 for(const {el,overflowX,overflowY} of parents){
  const rect=el.getBoundingClientRect(), left=rect.left+el.clientLeft, top=rect.top+el.clientTop;
  if(overflowX!=='visible'){
   bounds.left=Math.max(bounds.left,left);
   bounds.right=Math.min(bounds.right,left+el.clientWidth);
  }
  if(overflowY!=='visible'){
   bounds.top=Math.max(bounds.top,top);
   bounds.bottom=Math.min(bounds.bottom,top+el.clientHeight);
  }
 }
 const {left,top,right,bottom}=target.getBoundingClientRect();
 // For a ledger column show its label and the first real cell, when there is one directly beneath it.
 let end=bottom;
 if(target.dataset.tourColumn&&target.dataset.tourColumn!=='sec0'){
  const cell=target.closest('table').tBodies[0]?.rows[0]?.cells[target.cellIndex];
  if(cell&&cell.colSpan===1){
   const rect=cell.getBoundingClientRect();
   if(Math.abs(rect.top-bottom)<2)end=Math.min(rect.bottom,bottom+94);
  }
 }
 return spotlightRect({left,top,right,bottom:end},bounds);
}

function Spotlight({active,length,onAdvance,onClose,label,playButton}){
 const {index,step,target}=active;
 const dialog=useRef(null),card=useRef(null),cutout=useRef(null),heading=useRef(null),scrollPositions=useRef(new Map());
 const captionId=useId();
 useLayoutEffect(()=>{
  const overlay=dialog.current, button=playButton.current, scrollers=scrollPositions.current;
  const x=window.scrollX,y=window.scrollY;
  overlay.showModal(); // Native modal semantics keep the rest of the workspace inert.
  return ()=>{
   overlay.close();
   for(const [el,{left,top}] of scrollers)el.scrollTo({left,top,behavior:'instant'});
   scrollers.clear();
   window.scrollTo({left:x,top:y,behavior:'instant'});
   if(button?.isConnected)button.focus({preventScroll:true});
  };
 },[playButton]);

 useLayoutEffect(()=>{
  const overlay=dialog.current, note=card.current, hole=cutout.current;
  const parents=target?clippingAncestors(target):[];
  for(const {el} of parents){
   if(!scrollPositions.current.has(el))scrollPositions.current.set(el,{left:el.scrollLeft,top:el.scrollTop});
  }
  // Sticky headers can remain visible over scrolled-away rows; reset the table section for context.
  if(target?.closest('thead'))target.closest('.ledger-scroll')?.scrollTo({top:0,behavior:'instant'});
  target?.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
  note.scrollTop=0;
  const update=()=>{
   const width=overlay.clientWidth,height=overlay.clientHeight;
   const rect=target&&measureTarget(target,parents,width,height);
   overlay.dataset.hasSpotlight=Boolean(rect);
   if(rect)Object.assign(hole.style,{left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.right-rect.left}px`,height:`${rect.bottom-rect.top}px`});
   const position=tourCardPosition(rect,note.getBoundingClientRect(),{width,height});
   note.style.left=`${position.left}px`;
   note.style.top=`${position.top}px`;
  };
  update();
  heading.current.focus({preventScroll:true});
  let frame=0;
  const schedule=()=>{
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});
  };
  const observer=new ResizeObserver(schedule);
  for(const el of [overlay,note,target,...parents.map(({el})=>el)])if(el)observer.observe(el);
  window.addEventListener('scroll',schedule,true);
  return ()=>{
   cancelAnimationFrame(frame);
   observer.disconnect();
   window.removeEventListener('scroll',schedule,true);
  };
 },[index,target]);

 const last=index===length-1;
 return <dialog ref={dialog} className="tracker-tour" aria-label={`${label} tutorial`} onCancel={e=>{e.preventDefault();onClose();}}>
  <div ref={cutout} className="tracker-tour-cutout" aria-hidden="true"/>
  <div ref={card} className="tracker-tour-card">
   <div className="tracker-tour-top"><small>Step {index+1} of {length}</small><button type="button" className="icon-btn" aria-label="Close tutorial" onClick={onClose}><X size={17} aria-hidden="true"/></button></div>
   <h3 ref={heading} tabIndex={-1} aria-describedby={captionId}>{step.title}</h3>
   <p id={captionId}>{step.caption}</p>
   <div className="tracker-tour-actions"><button type="button" className="btn primary smallbtn" onClick={last?onClose:onAdvance}>{last?'Done':<>Next <ArrowRight size={14} aria-hidden="true"/></>}</button></div>
  </div>
 </dialog>;
}

export function TrackerTutorial({sheet,label,panel}){
 const steps=trackerTutorials[sheet];
 const [active,setActive]=useState(null);
 const playButton=useRef(null);
 if(!steps)return null;
 const go=index=>{
  let step=steps[index],target=findTarget(panel.current,step.target);
  if(!target&&step.fallback){
   step=step.fallback;
   target=findTarget(panel.current,step.target);
  }
  setActive({index,step,target});
 };
 return <section className="tracker-tutorial" aria-label={`${label} tutorial controls`}>
  <button ref={playButton} type="button" className="btn smallbtn" aria-haspopup="dialog" onClick={()=>go(0)}><Play size={15} aria-hidden="true"/>Play tutorial</button>
  {active&&<Spotlight active={active} length={steps.length} label={label} playButton={playButton} onAdvance={()=>go(active.index+1)} onClose={()=>setActive(null)}/>}
 </section>;
}
