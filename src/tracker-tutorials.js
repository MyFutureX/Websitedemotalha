import {reviews} from './bremm.js';

// These are sample values, not live workbook cells. Each frame demonstrates one action.
const frame=(title,caption,...cells)=>({title,caption,cells});
const mistake=(label,question,context,code,fix)=>[
 frame('Add a mistake',`In ${label}, select Add mistake and enter the question identifier.`,['Add mistake','+'],['Question # / Type',question]),
 frame('Classify it',`Record the ${context[0].toLowerCase()} and choose a mistake code. Open Mistake codes to see what each one means.`,context,['Mistake Type',code]),
 frame('Write a correction','Use Correct Steps to explain how you would solve it next time, then capture the takeaway in Lessons Learned.',['Correct Steps',fix],['Lessons Learned','What to watch for next time'])
];

export const trackerTutorials={
 matrix:[
  frame('Choose columns','Use Columns to narrow the grid to exams or AAMC weeks. Find the category you want to record.',['Columns','Exams'],['Content Category','1A']),
  frame('Enter both values','Record the question count and percent correct. For AAMC weeks, leave both blank to use the matching practice log.',['# of Qs','20'],['% Correct','75']),
  frame('Log section scores','In Section Scores, enter the scaled scores and add any notes. The sheet adds the scores you enter.',['Chem/Phys scaled score','126'],['Total Scaled Score','126 (partial)'])
 ],
 diagnostics:[
  frame('Enter your starting scores','Fill in the four pre-course scaled scores (118–132). Enter percent correct too if you have it.',['Chem/Phys','126'],['% Correct','70']),
  frame('Set Exam 0','Select Use pre-course scores as Exam 0 once all four scores are valid to update your plan baseline.',['Pre-course total','503'],['Use pre-course scores as Exam 0','Save baseline']),
  frame('Compare later','Enter post-course results when you have them. Review Change and the bars to see where you improved.',['Post-course total','508'],['Change','+5 points'])
 ],
 areas:[
  frame('Start with a scored category','Enter category percentages in the Exam & Practice Problem Tracker. Then choose the exam here.',['Exam','Exam 1'],['1A % correct','72']),
  frame('Read the tiers','Results sort automatically: Mastery is 80% or higher, Challenge is 50% or lower, and everything between is Competency.',['72%','Competency'],['45%','Challenge']),
  frame('Save a follow-up note','Write a note beside the category. It stays with that exam and category if the tier changes.',['Competency Areas','1A'],['Notes','Review inhibition graphs'])
 ],
 topics:[
  frame('Find a subtopic','Search by topic or category. Use the category and M-C-C filters to narrow the list.',['Search subtopics','Enzymes'],['Filter content category','1A']),
  frame('Rate and locate it','Pick a Mastery, Competency, or Challenge rating. Use the suggested resource or type your own reference.',['M-C-C','Challenge'],['Where to find','Kaplan, Ch. 2']),
  frame('Record your review','Check the actions you finished and add a review note. These checks don’t complete required calendar activities.',['Reviewed content','✓'],['Review notes','Redo the inhibition example'])
 ],
 ChemPhys:mistake('ChemPhys','Q18',['Subject','Physics'],'QE','Identify the units before calculating'),
 CARS:mistake('CARS','Passage 2, Q8',['Passage Type','Humanities'],'PMI','Underline the author’s main claim'),
 BioBiochem:mistake('BioBiochem','Q24',['Subject','Biochemistry'],'PC','Compare competitive and noncompetitive inhibition'),
 PsychSoc:mistake('PsychSoc','Q33',['Subject','Sociology'],'QM','Check whether the question asks for an example or a definition'),
 mistakeTypes:[
  frame('Log errors in a section sheet','This helper is read-only. Add a mistake and select its code in one of the four section tabs.',['BioBiochem question','Q24'],['Mistake Type','PC']),
  frame('Read the generated pairs','Section columns pair the category (or CARS passage type) with its mistake code. Normalized columns mark blanks with dashes.',['Bio/Biochem','1A'],['Mistake Type','PC']),
  frame('Scan the combined list','Look across all four sections in Combined for codes that recur. Go back to the section sheet to correct an entry.',['Combined','1A'],['Mistake Type','PC'])
 ],
 daily:[
  frame('Find the task','Navigate to the right week, then search or filter by status to find the item.',['Week','Jun 8–14'],['Filter rows','To do']),
  frame('Record progress','Enter Actual minutes and change Status when the row allows it. Required cards and practice must be completed in the calendar.',['Actual (m)','35'],['Status','Done']),
  frame('Open the linked entry','Use the arrow under Log to open a linked entry or the calendar step for locked activities.',['Log','↗'],['Required cards or practice','Open calendar step'])
 ],
 content:[
  frame('Add a unit','Select Add row, then enter the date, study unit, source, and AAMC category.',['Study unit','Enzyme kinetics'],['AAMC category','1A']),
  frame('Record how it went','Enter Minutes and Confidence (1–3). Check Done when the unit is complete.',['Confidence','2'],['Done','✓']),
  frame('Leave a follow-up','Use Notes for what to revisit. Tagged results feed the AAMC category grid.',['Notes','Revisit Km and Vmax'],['AAMC categories','1A · Units done'])
 ],
 cards:[
  frame('Tag a session','Select Add row for a session not already logged by the calendar. Set the date and AAMC category.',['Add row','+'],['AAMC category','1A']),
  frame('Enter the session totals','Record new cards, reviews, and retention from your session.',['New cards','8'],['Reviews','32'],['Retention %','90']),
  frame('Record deck maturity','If you know them, enter the Mature count and Deck size. The category grid uses them to show card mastery.',['Mature','40'],['Deck size','80'])
 ],
 practice:[
  frame('Identify the set','Select Add row for a set not already logged by the calendar. Enter its source, block ID, date, and category.',['Source','UWorld'],['Block / ID','Set 12'],['AAMC category','1A']),
  frame('Enter your counts','Enter Attempted and Correct. The sheet calculates accuracy, and category accuracy weights sets by question count.',['Attempted','20'],['Correct','14'],['Accuracy','70%']),
  frame('Review the misses','List Missed IDs, then check Reviewed after you go through the answers. Use a mistake sheet for detailed corrections.',['Missed IDs','Q4, Q9, …'],['Reviewed','✓'])
 ],
 exams:[
  frame('Find the full-length','Choose a scheduled exam or use Add full-length to create an extra checkpoint. Set Exam 0 first if the plan is locked.',['Exam / source','AAMC FL 1'],['Add full-length','+']),
  frame('Enter all four scores','Enter the four scaled section scores (118–132). The actual total appears when all four are valid.',['C/P · CARS · B/B · P/S','126 · 125 · 128 · 127'],['Total','506']),
  frame('Compare and review','Compare the total with Goal, which is a milestone, not a prediction. Add notes and check Reviewed after reviewing the exam.',['Total / Goal','506 / 508'],['Reviewed','✓'])
 ],
 categories:[
  frame('Find a category','Search by category or topic, or filter to a science section. This grid is computed from your logs.',['Search this sheet','Enzymes'],['Filter rows','B/B']),
  frame('Read your progress','Compare Units done, Card mastery, and Practice %. Practice accuracy uses the number of questions attempted.',['Units done','2 / 4'],['Card mastery','50%'],['Practice %','60%']),
  frame('Pick a review target','Use missed counts and practice accuracy to find a weak category. Aim for at least 70% and update the source logs, not this grid.',['Missed','4'],['Practice target','≥70%'])
 ],
 cars:[
  frame('Add a passage','Select Add row and enter the date, source, and passage type.',['Source','Jack Westin'],['Passage type','Humanities']),
  frame('Record skill and results','Choose the reasoning skill and enter your attempted and correct counts to calculate accuracy.',['CARS skill','Reasoning within the text'],['Attempted / Correct','6 / 4']),
  frame('Spot a pattern','Record minutes and note what tripped you up. Use the CARS mistake sheet for a question-by-question review.',['Minutes','10'],['Notes','Check tone before choosing'])
 ],
 missed:[
  frame('Capture a miss','Select Add row and enter the question ID, date, source, and category. Include guesses worth reviewing.',['Question ID','Q18'],['AAMC category','1A']),
  frame('Name the cause','Choose the skill and reason that best explain the mistake.',['Skill','4 · Data & statistics'],['Reason','Misread']),
  frame('Write one next action','Add a concrete Fix / next action, then mark Reviewed when you have worked through it.',['Fix / next action','Read both axes first'],['Reviewed','✓'])
 ]
};

export const tutorialSheetKeys=['matrix','diagnostics','areas','topics',...reviews,'mistakeTypes','daily','content','cards','practice','exams','categories','cars','missed'];
export const stepDuration=6500;

export const initialPlayback={mode:'closed',index:0};
export function tutorialPlayback(state,action,length){
 switch(action){
 case 'play': return {mode:'playing',index:state.mode==='paused'?state.index:0};
 case 'pause': return state.mode==='playing'?{...state,mode:'paused'}:state;
 case 'previous': return {...state,index:Math.max(0,state.index-1),mode:'paused'};
 case 'next': return {...state,index:Math.min(length-1,state.index+1),mode:'paused'};
 case 'tick':
  if(state.mode!=='playing')return state;
  return state.index<length-1?{mode:'playing',index:state.index+1}:{...state,mode:'ended'};
 case 'close': return initialPlayback;
 default: return state;
 }
}
