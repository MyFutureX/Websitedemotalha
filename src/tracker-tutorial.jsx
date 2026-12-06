import React,{useEffect,useId,useReducer,useRef} from 'react';
import {ChevronLeft,ChevronRight,Pause,Play,RotateCcw} from 'lucide-react';
import {initialPlayback,stepDuration,trackerTutorials,tutorialPlayback} from './tracker-tutorials.js';

export function TrackerTutorial({sheet,label}){
 const steps=trackerTutorials[sheet];
 const [state,dispatch]=useReducer((s,action)=>tutorialPlayback(s,action,steps?.length??0),initialPlayback);
 const {index,mode}=state;
 const id=useId();
 const playButton=useRef(null);
 useEffect(()=>{
  if(mode!=='playing')return;
  const timer=setTimeout(()=>dispatch('tick'),stepDuration);
  return ()=>clearTimeout(timer);
 },[index,mode]);
 if(!steps)return null;
 const open=mode!=='closed',playing=mode==='playing',paused=mode==='paused',ended=mode==='ended';
 const step=steps[index];
 const Icon=playing?Pause:ended?RotateCcw:Play;
 const controls=playing?'Pause tutorial':paused?'Resume tutorial':ended?'Replay tutorial':'Play tutorial';
 return <section className="tracker-tutorial" aria-label={`${label} tutorial`}>
  <div className="tutorial-controls">
   <button ref={playButton} className="btn smallbtn" aria-controls={id} aria-expanded={open} onClick={()=>dispatch(playing?'pause':'play')}><Icon size={15} aria-hidden="true"/>{controls}</button>
   {open&&<button className="btn smallbtn" onClick={()=>{dispatch('close');playButton.current?.focus();}}>Close tutorial</button>}
   {!open&&<small>{Math.ceil(steps.length*stepDuration/1000)} sec · sample data only</small>}
  </div>
  <div id={id} hidden={!open}>
   {open&&<div className="tutorial-demo panel">
    <div className="tutorial-frame">
     <div aria-live="polite" aria-atomic="true"><small>Step {index+1} of {steps.length}</small><h3>{step.title}</h3><p>{step.caption}</p></div>
     <dl className="tutorial-example" key={index} aria-label="Example values">{step.cells.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    </div>
    <div className="tutorial-controls">
     <button className="btn smallbtn" disabled={index===0} onClick={()=>dispatch('previous')}><ChevronLeft size={15} aria-hidden="true"/>Previous step</button>
     <button className="btn smallbtn" disabled={index===steps.length-1} onClick={()=>dispatch('next')}>Next step<ChevronRight size={15} aria-hidden="true"/></button>
     <small role="status">{ended?'Tutorial complete':paused?'Paused':''}</small>
    </div>
   </div>}
  </div>
 </section>;
}
