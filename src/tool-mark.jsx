import React from 'react';
import {BookOpen,CalendarCheck2,ClipboardList,Layers,Target} from 'lucide-react';
import {toolFor} from './tools.js';

const symbols={Content:BookOpen,Flashcards:Layers,Practice:Target,CARS:BookOpen,'Test day':CalendarCheck2};
export function ToolMark({type,source}){
 const tool=toolFor(type,source);
 const Symbol=symbols[type]??ClipboardList;
 return <span className="tool-mark" aria-hidden="true">{tool.asset?
  <img src={`/tool-marks/${tool.asset}`} alt="" width="32" height="32"/>:<Symbol size={18}/>}</span>;
}
