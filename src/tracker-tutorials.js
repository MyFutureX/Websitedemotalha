import {reviews} from './bremm.js';

const step=(target,title,caption,fallback)=>({target,title,caption,fallback});
const column=(key,title,caption)=>step(`column:${key}`,title,caption);
const mistakes=context=>[
 step('add-mistake','Add a mistake','Use Add mistake to create a row. Enter the question number or type so you can find it again.'),
 column('mistake','Classify the mistake',`Record the ${context}, then select a Mistake Type. Use Mistake codes above the grid to see what each code means.`),
 column('fix','Write the correction','In Correct Steps, write how you would solve the question next time. Save the takeaway in Lessons Learned.')
];

export const trackerTutorials={
 matrix:[
  step('matrix-columns','Choose what to compare','Use Columns to show exams, AAMC weeks, or both.'),
  step('matrix-questions','Log category performance','Enter the question count and percent correct for each category. For AAMC weeks, leave both blank to use matching practice logs.'),
  step('matrix-scores','Enter scaled scores','In Section Scores, enter the scaled score for each exam section. The grid sums the scores you enter.',
   step('matrix-columns','Show exams to log scores','Choose Exams or All columns to reveal Section Scores. You can then enter scaled scores by section and add exam notes.'))
 ],
 diagnostics:[
  step('diagnostic-pre','Enter your starting scores','Record all four pre-course scaled scores (118–132). Add percent correct if you have it.'),
  step('diagnostic-save','Set your Exam 0 baseline','Once all four starting scores are valid, use this button to update the baseline in your study plan.'),
  step('diagnostic-chart','Compare your results','After you enter post-course scores above, use these bars and the Change column to compare your results by section.')
 ],
 areas:[
  step('areas-exam','Select an exam','Enter category percentages on the Exam & Practice Problem Tracker first. Pick the exam to see how those results are grouped.'),
  step('areas-tier','Read your strengths and gaps','Mastery is 80% or above; Challenge is 50% or below. Scores in between appear under Competency.'),
  step('areas-notes','Leave yourself a note','Enter a follow-up in Notes beside any category. The note follows that category if its tier changes.')
 ],
 topics:[
  step('topics-search','Find a subtopic','Search by topic or category. Use the category and M-C-C filters to narrow the list further.'),
  column('level','Rate the topic','Choose Mastery, Competency, or Challenge. Where to find shows a suggested resource and lets you add your own reference.'),
  column('actions','Record your review','Check off the actions you took and add a note. These review checks do not complete required calendar activities.')
 ],
 ChemPhys:mistakes('subject'),
 CARS:mistakes('passage and question types'),
 BioBiochem:mistakes('subject'),
 PsychSoc:mistakes('subject'),
 mistakeTypes:[
  step('mistake-pairs','Read the section pairs','These read-only pairs pull the category or CARS passage type and the mistake code from each section’s mistake sheet.'),
  step('mistake-normalized','Understand blanks','The normalized columns use dashes for missing values. Go back to the original mistake sheet to correct an entry.'),
  step('mistake-combined','Look across sections','Combined lists mistakes from all four sections. Look for codes that keep coming up and prioritize those during review.')
 ],
 daily:[
  step('daily-week','Find the right week','Use the arrows to change weeks or Today to return to this week. Search or filter by status to find a particular task.'),
  column('actual','Record your progress','Enter the actual minutes spent and update Status where allowed. Complete required flashcards and practice in the calendar.'),
  column('log','Open the linked activity','Use the arrow in Log to open the linked entry, or the calendar step for a required activity.')
 ],
 content:[
  step('add-row','Add a study unit','Create a row, then enter the date, study unit, source, and AAMC category.'),
  column('confidence','Rate your confidence','Log the minutes you spent, rate your confidence from 1 to 3, and check Done when you finish the unit.'),
  column('notes','Leave a follow-up','Use Notes for what you want to revisit. Tag completed units by category so they count in the AAMC category grid.')
 ],
 cards:[
  step('add-row','Log a flashcard session','Add a row for a session not already logged by the calendar. Set the date and AAMC category.'),
  column('reviews','Record your session totals','Enter new cards, reviews, and retention from your session.'),
  column('mature','Track deck maturity','When you know them, enter the number of mature cards and the deck size. These feed card mastery in the AAMC category grid.')
 ],
 practice:[
  step('add-row','Identify your practice set','Add a row for a set not already logged by the calendar. Enter the source, block ID, date, and category.'),
  column('attempted','Enter your results','Record both Attempted and Correct. The sheet calculates accuracy and weights category results by questions attempted.'),
  column('missedIds','Review the questions you missed','List missed question IDs and check Reviewed after going through the answers. Use a mistake sheet for detailed corrections.')
 ],
 exams:[
  step('add-row','Find or add a full-length','Use a scheduled exam or add a full-length to create an extra checkpoint. Set Exam 0 first if the plan is locked.'),
  column('sec0','Enter all four section scores','Enter the four scaled scores (118–132) in the row for your practice exam. The actual total appears once all four are valid.'),
  column('goal','Compare with your milestone','Goal is a milestone, not a prediction. Compare it with your total, then leave notes and check Reviewed after reviewing the exam.')
 ],
 categories:[
  step('filter-rows','Find a category','Filter by science section or use Search to find a category or topic. This grid is calculated from your logs.'),
  column('mastery','Read your progress','Units done tracks completed study units. Card mastery uses mature cards and deck size from the flashcard log.'),
  column('accuracy','Pick a category to review','Look for low practice accuracy and high Missed counts. Aim for at least 70% accuracy and update the source logs, not this grid.')
 ],
 cars:[
  step('add-row','Add a passage','Create a row with the date, source, and passage type.'),
  column('skill','Record the skill and results','Choose the reasoning skill, then enter attempted and correct counts to calculate your accuracy.'),
  column('notes','Write down a pattern','Log your minutes and note what tripped you up. Use the CARS mistake sheet for question-by-question corrections.')
 ],
 missed:[
  step('add-row','Capture a miss','Add the question ID, date, source, and category. Include guesses you want to review.'),
  column('reason','Name the cause','Choose the skill and the reason that best explain why you missed the question.'),
  column('fix','Write one next action','Write a concrete fix, then check Reviewed after you have worked through it.')
 ]
};

export const tutorialSheetKeys=['matrix','diagnostics','areas','topics',...reviews,'mistakeTypes','daily','content','cards','practice','exams','categories','cars','missed'];

const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));

// Clip the hole to the visible page and any scroll container so it cannot expose adjacent UI.
export function spotlightRect(target,bounds){
 const x=Math.max(bounds.left,target.left), y=Math.max(bounds.top,target.top);
 const right=Math.min(bounds.right,target.right), bottom=Math.min(bounds.bottom,target.bottom);
 if(x>=right||y>=bottom)return null;
 const pad=5;
 return {left:Math.max(bounds.left,x-pad),top:Math.max(bounds.top,y-pad),right:Math.min(bounds.right,right+pad),bottom:Math.min(bounds.bottom,bottom+pad)};
}

export function tourCardPosition(hole,{width,height},{width:vw,height:vh}){
 const margin=10,gap=12;
 const x=left=>clamp(left,margin,vw-margin-width);
 const y=top=>clamp(top,margin,vh-margin-height);
 if(!hole)return {left:x((vw-width)/2),top:y((vh-height)/2)};
 const {left,right,top,bottom}=hole;
 const middleY=(top+bottom-height)/2, middleX=(left+right-width)/2;
 if(right+gap+width<=vw-margin)return {left:right+gap,top:y(middleY)};
 if(left-gap-width>=margin)return {left:left-gap-width,top:y(middleY)};
 if(bottom+gap+height<=vh-margin)return {left:x(middleX),top:bottom+gap};
 if(top-gap-height>=margin)return {left:x(middleX),top:top-gap-height};
 // In a short viewport, pin the card where it obscures the least of the target.
 return {left:x(middleX),top:vh-bottom>=top?y(bottom+gap):y(top-gap-height)};
}
